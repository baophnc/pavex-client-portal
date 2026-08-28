# Pavex Client Portal

Frontend Next.js 16 cho hệ thống Pavex. Ứng dụng gọi Kotlin/Spring Boot thông qua API Gateway và giữ access/refresh token trong cookie `HttpOnly` ở lớp BFF của Next.js.

## Chạy local

Yêu cầu Node.js 20.9+ và pnpm 11+.

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Frontend chạy tại `http://localhost:3000`; API Gateway mặc định tại `http://localhost:8080`.

```bash
pnpm check
pnpm build
```

Xem [kế hoạch rewrite](docs/rewrite-plan.md) và [hợp đồng API](docs/api-contract.md).
