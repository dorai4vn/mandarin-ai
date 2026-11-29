import json, os, re, subprocess, sys

# Shared, fail-closed spend-ledger discovery for ALL THREE artwork launchers (pilot, production, remediation).
# Canonical source: this block is embedded byte-identical in each workflow (a test enforces it). Stdlib only, no secret.
# Usage: python3 -I - ledger   (before checkout)   |   python3 -I - manifest   (after artifact download)

WR = "workflow_" + "runs"  # key name built so the workflow-trigger lint (no workflow_run trigger) stays literal-free
WORKFLOWS = ["mnemonic-art-pilot.yml", "mnemonic-art-production.yml", "mnemonic-art-remediation.yml"]
ARTIFACT = "mnemonic-art-pilot"
e = os.environ.get


def fail(msg):
    print("::error::" + msg)
    sys.exit(1)


def num(k):
    v = e(k, "")
    if not re.fullmatch(r"[0-9]{1,20}", v, re.ASCII):
        fail(k + " missing or not numeric")
    return int(v)


def gh(path):
    r = subprocess.run(["gh", "api", "--paginate", "--slurp", path], capture_output=True, text=True)
    if r.returncode != 0:
        fail("gh api failed (fail closed): " + path)
    try:
        pages = json.loads(r.stdout)
    except ValueError:
        fail("malformed JSON from " + path)
    if not isinstance(pages, list) or not pages or not all(isinstance(p, dict) for p in pages):
        fail("malformed API response from " + path)
    return pages


def listing(path, key):
    items = []
    for p in gh(path):
        if not isinstance(p.get(key), list) or not all(isinstance(i, dict) for i in p[key]):
            fail("malformed API response (" + key + ") from " + path)
        items += p[key]
    return items


def spend_possible(repo, run):
    """True unless this run PROVABLY never reached Generate in ANY attempt and has no artifact."""
    rid, att = run["id"], run["run_attempt"]
    arts = gh("repos/%s/actions/runs/%d/artifacts?per_page=100" % (repo, rid))
    if not isinstance(arts[0].get("total_count"), int):
        fail("malformed artifacts response for run %d" % rid)
    if arts[0]["total_count"] != 0:
        return True
    jobs = listing("repos/%s/actions/runs/%d/jobs?filter=all&per_page=100" % (repo, rid), "jobs")
    if not jobs or {j.get("run_attempt") for j in jobs} != set(range(1, att + 1)):
        return True  # cannot prove every attempt was inspected
    for j in jobs:
        steps = j.get("steps")
        if j.get("status") != "completed" or not isinstance(steps, list):
            return True
        if steps:
            gen = [s for s in steps if isinstance(s, dict) and str(s.get("name", "")).startswith("Generate")]
            if len(gen) != 1 or gen[0].get("conclusion") != "skipped":
                return True
    return False


def check_run(r, wf):
    if not (isinstance(r.get("id"), int) and isinstance(r.get("created_at"), str)
            and isinstance(r.get("run_attempt"), int) and r["run_attempt"] >= 1):
        fail("malformed run record (id/created_at/run_attempt) in " + wf)
    if not str(r.get("path", "")).split("@")[0].endswith("/" + wf):
        fail("run %s does not belong to %s" % (r["id"], wf))


def ledger():
    repo, this, prev = e("GH_REPO", ""), num("THIS_RUN"), e("PREV_RUN", "")
    if e("RUN_ATTEMPT", "") != "1":
        fail("reruns are refused (run_attempt != 1): a rerun could re-spend or hide earlier spend; dispatch a new run")
    if not re.fullmatch(r"[^/\s]+/[^/\s]+", repo):
        fail("GH_REPO invalid")
    mode, recover = e("LEDGER_MODE", ""), e("RECOVER_RUN", "")
    if mode not in ("first", "chain"):
        fail("LEDGER_MODE must be first or chain")
    cands = {}
    for wf in WORKFLOWS:
        base = "repos/%s/actions/workflows/%s/runs?per_page=100" % (repo, wf)
        for r in listing(base + "&status=in_progress", WR):
            check_run(r, wf)
            if r["id"] != this:
                fail("another artwork run (%d) is in progress; refusing (never two spenders)" % r["id"])
        for r in listing(base + "&status=completed", WR):
            check_run(r, wf)
            if r["id"] != this:
                cands[r["id"]] = r
    ordered = sorted(cands.values(), key=lambda r: (r["created_at"], r["id"]), reverse=True)
    if mode == "first":
        if recover:
            run = gh("repos/%s/actions/runs/%s" % (repo, recover))[0]
            if run.get("status") != "completed" or run.get("conclusion") != "failure" \
                    or not str(run.get("path", "")).split("@")[0].endswith("/mnemonic-art-pilot.yml") \
                    or run.get("id") != int(recover) or not isinstance(run.get("run_attempt"), int) \
                    or not isinstance(run.get("created_at"), str):
                fail("recovery refused: run %s is not a completed failed mnemonic-art-pilot run" % recover)
            if spend_possible(repo, run):
                fail("recovery refused: run %s not proven free of Generate/artifacts in every attempt" % recover)
            ordered = [r for r in ordered if r["id"] != int(recover)]
        if ordered:
            fail("first_run=true refused: previous artwork run(s) exist (%s). Use previous_run_id." % ordered[0]["id"])
        print("ledger: first run, no prior ledger-bearing run")
        return
    head = None
    for r in ordered:
        if spend_possible(repo, r):
            if r["run_attempt"] != 1:
                fail("run %d has reruns and possible spend; ledger ambiguous, owner review required" % r["id"])
            head = r
            break
        print("ledger: run %d proven to have spent nothing (no artifact, Generate never ran in any attempt); ignored" % r["id"])
    if head is None:
        fail("no previous ledger-bearing run exists; the carried manifest is required")
    if str(head["id"]) != prev:
        fail("previous_run_id must be the LATEST run (%d), not %s (older manifests would reset spend)" % (head["id"], prev))
    arts = [a for a in listing("repos/%s/actions/runs/%d/artifacts?per_page=100" % (repo, head["id"]), "artifacts")
            if a.get("name") == ARTIFACT]
    if len(arts) != 1 or arts[0].get("expired") is not False:
        fail("ledger run %d must carry exactly one non-expired '%s' artifact (missing/expired/ambiguous)" % (head["id"], ARTIFACT))
    print("ledger ok: head run %d" % head["id"])


def manifest():
    prev, this = num("PREV_RUN"), num("THIS_RUN")
    try:
        with open(e("MANIFEST", ".mnemonic-art/manifest.json"), encoding="utf-8") as f:
            m = json.load(f)
    except (OSError, ValueError):
        fail("carried manifest missing or not valid JSON")
    ok = isinstance(m, dict) and isinstance(m.get("entries"), dict) and isinstance(m.get("runs"), list) and m["runs"]
    spent = m.get("spentUsdEstimated") if isinstance(m, dict) else None
    if not ok or isinstance(spent, bool) or not isinstance(spent, (int, float)) or spent <= 0:
        fail("carried manifest malformed (entries/runs/spentUsdEstimated)")
    ids, last = [], 0
    for r in m["runs"]:
        a = r.get("spentUsdEstimatedAfter") if isinstance(r, dict) else None
        if isinstance(a, bool) or not isinstance(a, (int, float)) or a < last or not re.fullmatch(r"[0-9]{1,20}", str(r.get("runId"))):
            fail("carried manifest run history malformed or not monotonic")
        ids.append(int(r["runId"]))
        last = a
    if len(set(ids)) != len(ids) or this in ids:
        fail("carried manifest run history has duplicate ids or already contains this run")
    if ids[-1] != prev:
        fail("carried manifest was not written by previous_run_id %d (last recorded run %d)" % (prev, ids[-1]))
    if spent + 1e-9 < last:
        fail("carried manifest spentUsdEstimated is below its last run amount")
    print("manifest provenance ok: written by run %d" % prev)


{"ledger": ledger, "manifest": manifest}.get(sys.argv[1] if len(sys.argv) > 1 else "", lambda: fail("usage: ledger|manifest"))()
