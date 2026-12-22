# Engineering Quality Gate (EQG) v1.0 — Mandarin AI

Bổ sung cho `CLAUDE.md` (không thay thế). Mục tiêu: sửa lỗi sớm, rẻ — thiết kế trước, QC hẹp-nhanh trước, gate đầy đủ sau.
Stage 2A: tài liệu + `check:eqg` (advisory). **Chưa nối vào CI/workflow**; nối sau khi Owner duyệt.

## Risk tier

```mermaid
flowchart TD
  A[Diff base...HEAD] --> B{pnpm check:eqg}
  B -->|T1: docs, UI thường| C[Narrow QC: format:check + test liên quan]
  B -->|T2: apps/api, packages, e2e, supabase/tests| D[Design-first nếu không tầm thường]
  B -->|T3: migrations, workflows, auth/secret scripts, deps, config.toml, CLAUDE/AGENTS| D
  D --> E[Independent review, vd /egm:egm-review]
  E --> F[Narrow QC]
  C --> G
  F --> G[Full gate: pnpm preflight + check:secrets + db:test nếu schema]
  G --> H[CI xanh -> Owner merge]
```

`check:eqg [base-ref]` (mặc định `origin/main`): exit 0 = đã phân loại, 1 = không phân loại được (diff lỗi/quá
`MAX_PATHS=2000`, không cắt âm thầm), 2 = sai tham số. Đọc diff `-z` (an toàn NUL/xuống dòng). Từ khoá SQL
(policy/grant/constraint…) chỉ là gợi ý, **không** fail — người review quyết định.

## Test matrix

| Thay đổi                                  | Tối thiểu (nhanh)                         | Gate đầy đủ                                     |
| ----------------------------------------- | ----------------------------------------- | ----------------------------------------------- |
| docs / UI nhỏ                             | `pnpm format:check`                       | `pnpm preflight`                                |
| `apps/api`, `packages/*`                  | `pnpm --filter <pkg> test`, `pnpm check:deps` | `pnpm preflight`                            |
| `supabase/migrations`, `supabase/tests`   | `pnpm db:reset` + `pnpm db:test` (local)  | + `pnpm db:lint`, `pnpm db:test:auth`           |
| auth / secrets / config                   | `pnpm check:secrets`                      | + `pnpm db:test:auth`, `pnpm check:bundle-secrets` |
| workflows                                 | review thủ công (Owner)                   | CI                                              |
| `scripts/check-eqg*`                      | `pnpm test:eqg`                           | `pnpm preflight`                                |

## Bất biến schema/auth (nguồn: migrations + `supabase/tests/*.test.sql`)

- Mọi bảng `public` bật RLS; policy dùng `(select auth.uid())` và mọi predicate RLS có index (D-032).
- `revoke all … from public, anon, authenticated` rồi `grant` tối thiểu theo cột (vd `sync_operations`: select + insert theo cột, không update/delete).
- `sync_operations`: `operation_id ~ '^[0-9A-Za-z-]{16,64}$'`, `op_type in (create,update,delete,event)`, `payload` là object ≤ 16384 byte; trùng id = no-op, id của user khác = rejected và không lộ hàng.
- API gọi PostgREST bằng JWT của user, không dùng secret key cho bảng này; sign-up công khai tắt (invite-only), mật khẩu ≥ 12 ký tự.
- Mỗi bất biến mới cần pgTAP có **cả** ca dương và ca âm, chạy bằng role `authenticated` (không bằng superuser).

## DB fixture preflight

Dùng đúng đường hiện có: `pnpm db:start` → `pnpm db:reset` → `pnpm db:test` (pgTAP) trên Supabase local dùng một lần; CI đã làm
đúng bước này (`supabase db reset` + `test db` + `db lint`). Không có wrapper riêng. Không chạy trên project thật; không dùng provider.

## Nhãn bằng chứng

`VERIFIED` (chạy thật, kèm lệnh + exit) · `MOCKED` (adapter giả, ghi rõ) · `BLOCKED` (không chạy được vì môi trường, nêu bước tiếp) ·
`UNRUN` (chưa chạy). Không PASS giả; không bỏ/yếu hóa test để xanh.

## Rollback

Stage 2A chỉ thêm file + 2 script npm: revert PR là đủ (không đổi runtime, workflow, deps, branch protection).
Node 22 / pnpm 10.28 giữ nguyên.
