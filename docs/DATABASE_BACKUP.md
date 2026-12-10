# Mandarin AI — Weekly database backup

Workflow: .github/workflows/database-backup.yml. Adapted from ContentPilot AI run 47826425790; Mandarin AI first successful manual run verified on 2026-12-10.

Schedule Saturday 09:00 Asia/Singapore (01:00 UTC); manual dispatch from main. Postgres 17 custom-format logical dump, GPG AES256, SHA256, decrypt/hash verification, archive catalog check, encrypted-only GitHub artifact (3 days), Google Drive metadata/checksum readback. No production writes. Database project guard: lzkdguedfsqhvdpitpqx, direct/session pooler port 5432. No plaintext dump uploaded.

## Setup
Create the following repository Actions secrets in Settings > Secrets and variables > Actions. Do not paste values into chat, logs or repo.

- SUPABASE_DB_URL: Mandarin AI only; session pooler/direct URL, port 5432, SSL. Never use ContentPilot DB URL.
- BACKUP_ENCRYPTION_PASSWORD: strong independent password, retain offline in password manager.
- GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN: authorized OAuth credentials; reuse existing Drive integration only if it has access to this folder and the owner approves. Never copy DB credentials between projects.
- GDRIVE_FOLDER_ID: 1cWtB9LhzS3KYj1ko4rRn2AVutjFdtNxn (Mandarin AI Database Backups). Folder: https://drive.google.com/drive/folders/1cWtB9LhzS3KYj1ko4rRn2AVutjFdtNxn.

First run: after review, full CI and Owner GO merge, run Database backup on main manually; verify all steps, both Drive files, and checksum. Save run ID in release evidence. Manual execution verified; first scheduled execution remains pending. Restore only into isolated local/test DB, never overwrite production as a test. Keep encryption password recoverable separately from Drive; periodically test restore. No automatic Drive deletion/retention until approved.

## R4.2 evidence — 2026-12-10

- [Run 48567508472](https://github.com/dorai4vn/mandarin-ai/actions/runs/48567508472), attempt 2, job 149239152944: success, all steps passed.
- Attempt 1 failed at Drive HTTP 404; corrected destination folder, no workflow code change.
- Archive catalog, AES256 encryption, SHA256 and decrypt/hash round trip passed. GitHub encrypted artifact 16418170065 (94673 bytes).
- Drive readback verification passed for both files. Independent folder listing confirmed private files `mandarin-ai-20261210T144249Z-48567508472.dump.gpg` (94130 bytes) and matching `.sha256` (116 bytes) in the corrected owner-controlled folder.
- First scheduled run expected 2026-12-12 01:00 UTC. Actual isolated database restore from this new backup has not been performed; archive catalog and decryption verification are not a restore test.
