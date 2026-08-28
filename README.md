# Pavex Customer Web

Customer-facing portal for Pavex Express. The existing Next.js 16 interface is preserved while its server-side API boundary is migrated to the Kotlin/Spring Boot microservices.

## Requirements

- Node.js 20.9 or newer
- pnpm 11 or newer
- A running Kotlin API Gateway

## Local development

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).


## Docker development

Start the Kotlin backend first. The API Gateway is exposed on `http://localhost:8080`.

Then run the customer web in Docker:

```bash
cp .env.example .env
docker compose up -d --build
docker compose logs -f web
```

When the frontend runs inside Docker, `API_BASE_URL` defaults to `http://host.docker.internal:8080`. Browser requests still go to the Next.js BFF on `http://localhost:3000/api/...`; access and refresh tokens remain in HttpOnly cookies.

If you run Next.js directly on the host instead, use `API_BASE_URL=http://localhost:8080` in `.env.local`.

## Quality checks

```bash
pnpm check
pnpm build
```

`pnpm check` runs ESLint with zero warnings and TypeScript without emitting files.

## Architecture

- Next.js App Router and Server Components by default.
- Kotlin/Spring Boot remains the system of record and final authorization boundary.
- Server-only API access uses `API_BASE_URL`.
- Browser code does not receive access or refresh tokens.
- Feature work is migrated incrementally from the local legacy reference.

See [docs/rewrite-plan.md](docs/rewrite-plan.md) for the migration map, API boundary, branch workflow, and definition of done.
