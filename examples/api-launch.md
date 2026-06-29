# Payments API Quick Start

Quick start: make your first request in 5 minutes.

Base URL: `https://api.example.com`. Authenticate with `Authorization: Bearer <token>` or API key.

```http
POST /v1/payments
Authorization: Bearer sk_test_123
Content-Type: application/json

{"amount":1200,"currency":"usd"}
```

```json
{"id":"pay_123","status":"succeeded","request_id":"req_abc"}
```

Errors use HTTP status codes 400, 401, 403, 404, 409, 422, 429, and 500 with machine-readable code and message. Pagination uses opaque cursor and page size limit 100. Rate limit quota returns 429 with Retry-After. Webhook events notify `payment.succeeded`. SDKs, OpenAPI, Postman collection, sandbox, mock server, and CI test examples are available. Owner: Developer Experience; contact support@example.com.
