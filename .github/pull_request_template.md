## Tóm tắt

## Risk tier (docs/ENGINEERING_QUALITY_GATE.md)

- [ ] `pnpm check:eqg` đã chạy; tier: T_
- [ ] T2/T3 không tầm thường: có design-first (issue/comment) được duyệt trước khi code

## Bằng chứng (lệnh thật + exit; nhãn VERIFIED / MOCKED / BLOCKED / UNRUN)

- [ ] `pnpm preflight`
- [ ] `pnpm check:secrets` (nếu đụng config)
- [ ] `pnpm db:test` trên Supabase local dùng một lần (nếu đụng schema/RLS)
- [ ] Không yếu hóa test / branch protection; giữ nguyên `data-testid`

## Rollback
