# Mandarin AI — Weekly database backup

Workflow: .github/workflows/database-backup.yml. Adapted from ContentPilot AI run 47826425790; Mandarin AI first run NOT YET VERIFIED.

Schedule Saturday 09:00 Asia/Singapore (01:00 UTC); manual dispatch from main. Postgres 17 custom-format logical dump, GPG AES256, SHA256, decrypt/hash verification, archive catalog check, encrypted-only GitHub artifact (3 days), Google Drive metadata/checksum readback. No production writes. Database project guard: lzkdguedfsqhvdpitpqx, direct/session pooler port 5432. No plaintext dump uploaded.

## Setup
Create the following repository Actions secrets in Settings > Secrets and variables > Actions. Do not paste values into chat, logs or repo.

- SUPABASE_DB_URL: Mandarin AI only; session pooler/direct URL, port 5432, SSL. Never use ContentPilot DB URL.
- BACKUP_ENCRYPTION_PASSWORD: strong independent password, retain offline in password manager.
- GDRIVE_CLIENT_ID, GDRIVE_CLIENT_SECRET, GDRIVE_REFRESH_TOKEN: authorized OAuth credentials; reuse existing Drive integration only if it has access to this folder and the owner approves. Never copy DB credentials between projects.
- GDRIVE_FOLDER_ID: 1kDhG_k9P7FyJJAC6CC2LTIRDsE_8I0uN (Mandarin AI Database Backups). Folder: https://drive.google.com/drive/folders/1kDhG_k9P7FyJJAC6CC2LTIRDsE_8I0uN.

First run: after review, full CI and Owner GO merge, run Database backup on main manually; verify all steps, both Drive files, and checksum. Save run ID in release evidence. Schedule not considered operational until verified. Restore only into isolated local/test DB, never overwrite production as a test. Keep encryption password recoverable separately from Drive; periodically test restore. No automatic Drive deletion/retention until approved.
