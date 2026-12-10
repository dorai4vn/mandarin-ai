# R4.2-B — Production security acceptance evidence

Baseline: main 119ae422c8b2ce6db60dfb73f1f02d7c548302d2 (PR #77), Vercel production dpl_9CArZ1EjnGJQAHPPAoJ29EGxJwNT READY. CI #265 passed 6/6 on PR #77. Evidence collected 2026-12-10/11. No production configuration or database mutations performed.

## Production Auth (owner-provided dashboard screenshots)
- Allow new users to sign up OFF; anonymous sign-ins OFF; manual linking OFF; confirm email ON.
- Email provider ON; secure email change ON; magic links/email OTP ON. Other provider list and third-party Auth settings were not shown; exclusive email-only provider status is not independently established.
- Detect and revoke potentially compromised refresh tokens ON; reuse interval 10 seconds.
- Minimum password length 6 (repository local config 12); owner explicitly accepts production exception. Do not change local CI policy or production setting without separate approval.
- Secure password change OFF and require current password when updating OFF: owner explicitly elects to retain both. These settings reduce protection relative to reauthentication/current-password checks.
- Leaked password protection OFF; dashboard states feature requires Pro or above. Owner does not request upgrade. Record residual risk; recommend strong unique actual passwords.
- Confirm email production ON differs from local config OFF; production setting retained.
- Owner exceptions do not establish that original 12-character gate passed; they record a deliberate deviation.

## Production database (read-only catalog queries)
- Project lzkdguedfsqhvdpitpqx: RLS enabled on all seven public tables: chapters, courses, lesson_lexemes, lessons, lexemes, profiles, sync_operations.
- Nine policies, all authenticated. Content SELECT only; profiles SELECT/UPDATE own id with UPDATE USING and WITH CHECK; sync_operations SELECT/INSERT own user_id.
- Security Advisor reported three WARN findings: anon_security_definer_function_executable, authenticated_security_definer_function_executable, auth_leaked_password_protection.
- First two relate to public.rls_auto_enable(), a SECURITY DEFINER function returning event_trigger, with search_path pg_catalog, attached to enabled ensure_rls on ddl_command_end. Catalog confirms anon/authenticated EXECUTE privilege. It is not an ordinary directly callable RPC function; advisor wording alone does not establish an exploitable endpoint. Retain automatic RLS behavior; privilege hardening evaluation remains open. No grant changes or invocation tests performed.
- Leaked password warning recorded above.
- Advisor remediation: https://supabase.com/docs/guides/database/database-linter?lint=0028_anon_security_definer_function_executable and https://supabase.com/docs/guides/database/database-linter?lint=0029_authenticated_security_definer_function_executable ; https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection

## Disposition
Evidence supports invite-only signup restriction, email authentication, refresh token protection, and public table RLS. Owner-approved password-policy deviations are retained. Other provider inventory and final disposition of event-trigger privilege warnings remain open. No claim of zero security findings or full V1 acceptance. Performance and physical-device acceptance remain separate.
