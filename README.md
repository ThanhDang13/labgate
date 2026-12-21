# LabGate

Backend for a lab access-control system: JWT-based identity with roles, per-user device
keypairs acting as the "lab pass", door readers, rooms, and a full audit trail of every
access decision.

The API (`apps/api`) is the product of this monorepo; the labgate packages provide the shared
API surface, database runtime, and cross-cutting constants.

## Repository layout

| Path                                               | Package                     | Role                                                                       |
| -------------------------------------------------- | --------------------------- | -------------------------------------------------------------------------- |
| `apps/api`                                         | `@labgate/api`              | The HTTP API (NestJS + Fastify) — documented below                         |
| `packages/contracts/http`                          | `@labgate/contracts-http`   | Contract-first route + zod schemas for every endpoint (shared API surface) |
| `packages/contracts/policy`                        | `@labgate/contracts-policy` | Shared policy rules (`hasRole`, `sameId`)                                  |
| `packages/runtime/drizzle`                         | `@labgate/runtime-drizzle`  | Drizzle schemas, migrations, and runtime helpers                           |
| `packages/runtime/{error,logger,trace}`            | `@labgate/runtime-*`        | Process-level error / logging / tracing runtimes                           |
| `packages/shared`                                  | `@labgate/shared`           | Cross-cutting constants (roles, statuses) and types                        |

## Tech stack

NestJS 10 on Fastify, `@nestjs/cqrs`, Drizzle ORM + PostgreSQL, zod, argon2, pino,
OpenTelemetry, throttler; monorepo tooling: pnpm + Nx + SWC.

## Architecture

### Request lifecycle

```
HTTP request
  └─ ContractRoute(contract)            route + path/body/response validation (zod), JwtGuard when .protected("jwt")
       └─ @Authorize(Policy)            policy check before the handler runs
            ├─ subject resolvers        who is calling (JWT claims → CallerSubject)
            └─ resource resolvers       what is being acted on (payload/DB → resource fields)
       └─ Controller (thin)             maps DTOs ↔ command/query payloads, no business logic
            └─ CommandBus / QueryBus    one command or query class per use case
                 └─ Handler             @Authorize + @Transactional(primaryDatabase)
                      ├─ domain         entities / value objects enforce invariants
                      └─ port (DI)      repository interface injected by symbol
                           └─ adapter   Drizzle repository implementation → PostgreSQL
```

### Module layout

Every module (`src/modules/identity`, `src/modules/access-control`) follows the same layering:

```
<module>/
├── <module>.module.ts            wiring: controllers, handlers, ports → adapters, resolvers
├── application/
│   ├── commands/                 one class per state-changing use case (+ handlers/)
│   ├── queries/                  one class per read use case (+ handlers/)
│   ├── policies/                 authorization policy + resource resolver per use case
│   ├── ports/                    repository interfaces (DI symbol + interface per port)
│   └── errors/                   application error factories
├── domain/
│   ├── entities/                 aggregates extending BaseEntity
│   ├── value-objects/            typed IDs and validated values
│   ├── ports/                    domain services (e.g. SIGNATURE_VERIFIER)
│   └── errors/                   domain error factories
├── infrastructure/persistence/   Drizzle repository adapters for the ports
└── presentation/
    ├── controllers/              bind contracts to buses
    └── dto/                      request/response DTOs mirroring the contract schemas
```

### Conventions

- **Contracts first.** Every endpoint is declared in `packages/contracts/http/src/<module>/` as a
  `contract("area.action")` with method, path, version, zod body/response schemas, and
  `.protected("jwt")` when authenticated. Controllers attach the contract with
  `ContractRoute(...)`; Swagger is generated from the same definitions. The contracts package is
  the single source of truth for the API surface and is what clients consume.
- **Ports & adapters.** Handlers depend only on interfaces from `application/ports`
  (`DEVICE_REPOSITORY`, `USER_REPOSITORY`, …) bound to Drizzle adapters in the module file.
  Domain services (e.g. `SIGNATURE_VERIFIER`, `PUBLIC_KEY_VALIDATOR`) live in `domain/ports`.
- **Authorization.** Policies compose named rules with `and`/`or`/`hasRole` over a subject
  (caller) and a resource (target). Rule names are stable identifiers: denied access-control
  policies surface as machine-readable `reasonCode`s on access logs (see
  `application/policies/access-denial-codes.ts`).
- **Transactions.** Handlers that mutate state are `@Transactional(primaryDatabase)`; adapters
  receive the transaction through `@DatabaseTransaction(primaryDatabase)` and use
  `select ... for("update")` for concurrency-sensitive reads. Timestamps are stored as ISO-8601
  text; cast with `::timestamptz` when comparing against SQL time functions.
- **Errors.** Domain/application errors are thrown as typed factories (`USER_NOT_FOUND.create()`)
  and translated to HTTP responses by the error integration.

## Modules

### identity

Authentication and user administration.

- **Auth**: login (argon2 + JWT access/refresh), refresh, logout, one-time super-admin init.
- **Password reset**: request reset → OTP → verify and set new password; change password.
- **Users**: CRUD restricted to admins, paginated/sorted listing, current-user (`me`) endpoint
  returning role, email, fullname, studentId, and device-registration lock state.

### access-control

Rooms, readers, and the device lifecycle.

- **Devices** (the lab pass): the client requests a challenge (nonce), signs it with the
  device's ECDSA P-256 key, and registers. A user has at most one active device; registration
  is only allowed while the user's `canRegisterDevice` flag is open, and it closes after a
  successful registration (plus revokes any prior device). Re-registration requires an admin
  unlock: the user files an unlock request (idempotent, one pending per user, optional reason),
  an admin approves/rejects it.
- **Revocation**: device revoke is admin-only (a device is the physical pass — owners must use
  the signed `self-revoke` endpoint instead, which proves possession of the device key).
- **Rooms**: CRUD and status changes, access grants per user with expiry, room managers.
- **Readers**: admin-managed door readers; a reader session evaluates room access and every
  attempt — granted or denied — is persisted to `access_logs` with decision, human reason, and
  `reasonCode`.
- **Me (self-service)**: my access logs, my access summary, my latest unlock request.

Endpoint-by-endpoint details (paths, payloads, response shapes) live in the contracts:
`packages/contracts/http/src/{identity,access-control}/contracts/`, or in the generated
Swagger UI at `/api/docs` (enabled by default outside production).

## Cross-cutting (`src/integrations`)

| Integration | Purpose                                                                                                                                                         |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `config`    | Typed env config (`appConfig`, `databaseConfig`, `loggerConfig`, `otelConfig`), zod-validated, secret-aware                                                        |
| `database`  | Global Drizzle module over the primary Postgres database, transactions enabled (read committed)                                                                 |
| `security`  | Global JWT module + `ContractRoute` decorator mapping `.protected("jwt")` to `JwtGuard`                                                                         |
| `policy`    | Global policy engine with HTTP/internal identity sources; caller-subject resolution from JWT claims                                                             |
| `error`     | `@labgate/runtime-error` module mapping domain errors to HTTP; also drives process-level `uncaughtException`/`unhandledRejection`/SIGTERM handling in `main.ts` |
| `logger`    | Pino-backed runtime logger (`@labgate/runtime-logger`), structured `.log()` call sites                                                                          |
| `trace`     | Optional OpenTelemetry SDK (`instrumentation.ts`, loaded when `otelConfig.enabled`), with hot-path URLs excluded from tracing/CLS                               |

Also global: `ThrottlerModule` (short/medium/long tiers), `nestjs-cls` context, random
per-instance request IDs (`genReqId`), global prefix `/api`, CORS with credentials.

## Configuration

All configuration comes from environment variables (see `apps/api/src/integrations/config/app.config.ts`):

| Variable                                                      | Default             | Notes                                            |
| ------------------------------------------------------------- | ------------------- | ------------------------------------------------ |
| `PORT`                                                        | `3000`              |                                                  |
| `NODE_ENV`                                                    | `development`       | disables Swagger and pretty logs in `production` |
| `DB_USER` / `DB_PASSWORD` / `DB_HOST` / `DB_PORT` / `DB_NAME` | —                   | required; assembled into the Postgres URL        |
| `LOG_LEVEL`, `LOG_PRETTY`, `SERVICE_NAME`                     | `info`, auto, `api` |                                                  |
| `REFRESH_TOKEN_EXPIRES_IN_DAYS`                               | `30`                |                                                  |
| `SWAGGER_ENABLED`, `SWAGGER_PATH`                             | on, `api/docs`      |                                                  |
| `APP_HOT_PATH_URLS`                                           | health/ping/readyz  | exempt from CLS + OTEL overhead                  |
| `OTEL_*`                                                      | see `otelConfig`    | traces/metrics on, logs off, sampled at 0.1      |

## Running

```bash
pnpm install
nx serve @labgate/api            # dev server on http://localhost:3000/api
nx build @labgate/api            # production build (SWC)
nx lint @labgate/api && nx test @labgate/api
```

Database migrations (Drizzle Kit, config in `packages/runtime/drizzle/drizzle.config.ts`):

```bash
nx run @labgate/runtime-drizzle:db:generate   # generate from packages/runtime/drizzle/src/schemas
nx run @labgate/runtime-drizzle:db:migrate    # apply to the database
```

## Adding a feature (recipe)

1. Declare the contract + zod schemas in `packages/contracts/http/src/<module>/` and export them
   from the module's `contracts/index.ts` / `schemas/index.ts`.
2. Define the command or query class in `apps/api/src/modules/<module>/application/`.
3. Write the handler (`@CommandHandler`/`@QueryHandler`), policy, and resource resolver; add the
   policy's denied rule names to `access-denial-codes.ts` if it should map to a stable reason code.
4. Add/extend domain entities and value objects; throw typed domain errors for invariant
   violations.
5. Add a port (symbol + interface) in `application/ports/` and a Drizzle adapter in
   `infrastructure/persistence/`; bind it in `<module>.module.ts` and register the handler,
   controller, and resolvers there.
6. Add presentation DTOs mirroring the contract schemas and export the handler from the
   `handlers/index.ts` barrel.
7. If the database schema changed, update `packages/runtime/drizzle/src/schemas` and generate a
   migration.

## Further docs

- `docs/LEARNED_PATTERNS.md` — working notes on patterns used across the codebase (local,
  untracked).

## Test API HTTPS on local Kubernetes

The local Kustomize overlay publishes the API at `https://api.labgate.localhost`
through Traefik. There is no HTTP route for this hostname. With the LabGate k3d
cluster running and its kubeconfig at `.kube/config`:

```sh
make tls-local                        # OpenSSL is included in the Nix dev shell
tilt trigger api                      # in the running LabGate Tilt instance
curl --fail --cacert .kube/tls/ca.crt \
  --resolve api.labgate.localhost:443:127.0.0.1 \
  https://api.labgate.localhost/api/ping
```

The script installs the leaf certificate and private key as the `api-local-tls`
Secret in namespace `labgate`. Certificate files stay under the ignored
`.kube/tls/` directory. Only the public `ca.crt` is used to verify the server;
don't install it system-wide or reuse it for production. The local k3d port
mapping listens on loopback only. The production overlay is unchanged.
