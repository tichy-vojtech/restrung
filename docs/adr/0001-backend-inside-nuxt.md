# 0001: Back end inside the Nuxt app

- **Status:** Accepted
- **Date:** 2026-12-28

## Context

Restrung needs an API for accounts, the catalog, instruments, setups, reviews and chart aggregations. The estimate is 15–20 endpoints. The project is primarily a front-end showcase, but it should also show that the back end is understood and not just generated.

## Decision

The API runs as Nitro server routes inside the Nuxt project. There is no separate server.

The server code is layered:

- **Handler:** HTTP only. It reads input, validates it and sets the status code.
- **Service:** business logic in plain TypeScript with no dependency on the framework.
- **Repository:** an interface with a Drizzle implementation. Service tests replace it with an in-memory implementation.

Lint rules enforce the boundaries between the layers.

## Consequences

- One project, one build, one Docker image and one deployment.
- Types flow from the server to the client without a generated client.
- Cookies stay on the same origin, so there is no CORS setup.
- The API contract is less explicit than with a standalone service. Shared Zod schemas define the request and response shapes to compensate.
- The core does not know about Nuxt. Moving to a standalone server later means replacing only the handler layer.

## Alternatives considered

- **A separate Node server with an OpenAPI contract.** It shows work against an external API, but it adds a monorepo, a generated client, CORS, a second image and a second deployment. The extra work is infrastructure, not logic.
- **A backend-as-a-service.** It is the fastest option, but leaves very little back-end code to show.
- **A back end in another language written by an agent.** Rejected, because the author must be able to explain every line of the code.
