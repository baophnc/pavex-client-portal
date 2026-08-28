# Kotlin API Contract

Base URL local: `http://localhost:8080` (Spring Cloud Gateway).

## Authentication

| Method | Path | Body / response |
| --- | --- | --- |
| POST | `/api/v1/auth/register` | `{ email, password }` → `{ id, email, status, emailVerified, emailVerificationRequired, createdAt }` |
| POST | `/api/v1/auth/login` | `{ email, password }` → `{ accessToken, refreshToken, tokenType, expiresIn }` |
| POST | `/api/v1/auth/refresh` | `{ refreshToken }` → token response |
| POST | `/api/v1/auth/logout` | `{ refreshToken }` → 204 |
| GET | `/api/v1/auth/me` | Bearer token → current user |
| PATCH | `/api/v1/auth/me/profile` | Bearer token + profile body → current user |

Current user trả `roles` và `permissions` (không dùng tên cũ `roleCodes`/`permissionCodes`).

## Browser/BFF mapping

Browser chỉ gọi cùng origin:

```text
/api/auth/* -> Next.js Route Handler -> http://localhost:8080/api/v1/auth/*
```

Next.js nhận token response và lưu trong cookie `HttpOnly`, `SameSite=Lax`, `Secure` ở production. Mọi endpoint cần Bearer token đều thực hiện server-side và tự thử refresh một lần khi nhận 401.
