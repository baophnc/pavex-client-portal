# Client Portal Rewrite Plan

## Nguyên tắc

- `develop` là nhánh nền duy nhất.
- Mỗi phần hoàn chỉnh nằm trên một nhánh `chore/*`, `feature/*` hoặc `fix/*` tạo từ `develop`.
- Hoàn thành, chạy `pnpm check` và `pnpm build`, commit rồi mới merge về `develop`.
- Frontend không gọi thẳng Auth hoặc Identity service; mọi request đi qua API Gateway.
- Token không được đưa vào `localStorage`, session storage hoặc JavaScript phía browser.
- Server Component là mặc định; Client Component chỉ dùng cho form và tương tác.

## Thứ tự nhánh

| Phần | Nhánh | Kết quả |
| --- | --- | --- |
| 1 | `chore/project-foundation` | Tooling, env, tài liệu và contract nền |
| 2 | `feature/app-shell` | Brand, landing page, responsive shell |
| 3 | `feature/auth-session` | BFF, HttpOnly cookie, refresh rotation, Kotlin API client |
| 4 | `feature/auth-flow` | Đăng nhập, đăng ký, đăng xuất và current user |
| 5 | `feature/identity-self-service` | Hồ sơ cá nhân và cập nhật profile |
| 6 | `feature/account-settings` | Đổi mật khẩu và quản lý session |
| 7 | `feature/customer-shipment` | Shipment sau khi backend công bố contract |
| 8 | `feature/customer-billing` | Billing sau khi backend công bố contract |

Các nhánh sau phần 4 chỉ bắt đầu khi endpoint tương ứng đã tồn tại trong Kotlin backend.

## Definition of done

- Có loading, success và error state phù hợp.
- Không lộ token hoặc chi tiết exception backend.
- Responsive và dùng được bằng bàn phím.
- `pnpm check` và `pnpm build` chạy xanh.
- Commit tập trung đúng một phạm vi và có patch riêng.
