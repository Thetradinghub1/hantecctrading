# Trade Lab API Response Reference

Each endpoint below shows the HTTP success status and the JSON body in the format the frontend receives. Values are illustrative. Dates are ISO 8601 strings, IDs are UUID strings, and amounts and balances are decimal strings. Fields such as `updatedAt` can be absent where the record has never been updated.

Paginated endpoints return `data` and `pagination`. The examples show one result on page 1. An empty result set has `data: []`, `total: 0`, and `totalPages: 0`.

The wallet endpoint returns one shared USD balance object with `currency`, `balance`, `reserved`, and `invested`; `balance` is the available USD amount. Most monetary inputs use `amountUSD`; investment inputs instead use `amount` in the selected native asset. In ledger responses, `amount` is the native-asset quote at fixed simulation rates; use `amountUSD` for its USD value and `balanceDeltaUSD` for balance changes in new ledger entries. Older records may only have a native `amount`, in which case the UI reports the USD amount as unavailable. Investment `asset` selects the wallet currency, while copy-trade `asset` selects a market and deposit/withdrawal asset fields select a network. Deposit conversion is handled by the backend; older ledger entries may retain `delta`.

Send `X-App-Request: sandbox` with mutations. The browser uses the HTTP-only `lab_access` and `lab_refresh` cookies for session handling. Enable credentialed requests where needed.

## Public and authentication endpoints

### `GET /api/v1/health`

**200 OK**

```json
{
  "ok": true,
  "mode": "simulation"
}
```

### `POST /api/v1/auth/register`

**201 Created**

```json
{
  "recoveryPhrase": [
    "amberarch",
    "applebay",
    "aquabeam",
    "arcticbell",
    "autumnbird",
    "azurebridge",
    "bamboobrook",
    "birchcandle",
    "bloomcanyon",
    "bluecave",
    "bravecoast",
    "brightcomet"
  ],
  "positions": [
    2,
    6,
    11
  ],
  "challengeToken": "example-challenge-token"
}
```

`recoveryPhrase` contains 12 words. `positions` contains three one-based indexes into that array.

### `POST /api/v1/auth/confirm`

**201 Created**

```json
{
  "user": {
    "id": "00000000-0000-4000-8000-000000000001",
    "fullName": "Alex Morgan",
    "email": "alex@example.com",
    "role": "user",
    "status": "active",
    "phoneNumber": "",
    "createdAt": "2026-01-05T12:00:00.000Z"
  }
}
```

Sets access and refresh cookies.

### `POST /api/v1/auth/login`

**201 Created**

Active account

```json
{
  "user": {
    "id": "00000000-0000-4000-8000-000000000001",
    "fullName": "Alex Morgan",
    "email": "alex@example.com",
    "role": "user",
    "status": "active",
    "phoneNumber": "",
    "createdAt": "2026-01-05T12:00:00.000Z"
  }
}
```

Pending account

```json
{
  "recoveryPhrase": [
    "amberarch",
    "applebay",
    "aquabeam",
    "arcticbell",
    "autumnbird",
    "azurebridge",
    "bamboobrook",
    "birchcandle",
    "bloomcanyon",
    "bluecave",
    "bravecoast",
    "brightcomet"
  ],
  "positions": [
    2,
    6,
    11
  ],
  "challengeToken": "example-challenge-token"
}
```

Both branches return `201`. An active account receives access and refresh cookies. A pending account receives a fresh recovery challenge.

### `POST /api/v1/auth/recover`

**201 Created**

```json
{
  "recoveryPhrase": [
    "amberarch",
    "applebay",
    "aquabeam",
    "arcticbell",
    "autumnbird",
    "azurebridge",
    "bamboobrook",
    "birchcandle",
    "bloomcanyon",
    "bluecave",
    "bravecoast",
    "brightcomet"
  ],
  "positions": [
    2,
    6,
    11
  ],
  "challengeToken": "example-challenge-token"
}
```

Recovery revokes existing sessions and returns a fresh challenge.

### `POST /api/v1/auth/forgot-password`

Request body:

```json
{
  "email": "alex@example.com"
}
```

Returns `201 Created` after accepting the reset-link request. The frontend
shows a generic response that does not reveal whether the email is registered.

### `POST /api/v1/auth/reset-password`

Request body:

```json
{
  "token": "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef",
  "password": "a-new-password-with-at-least-12-characters",
  "confirmPassword": "a-new-password-with-at-least-12-characters"
}
```

The token must be 64 lowercase hexadecimal characters. Password and
confirmation must match and contain 12–128 characters. Returns `201 Created`
when the password is reset.

### `POST /api/v1/auth/refresh`

**201 Created**

```json
{
  "user": {
    "id": "00000000-0000-4000-8000-000000000001",
    "fullName": "Alex Morgan",
    "email": "alex@example.com",
    "role": "user",
    "status": "active",
    "phoneNumber": "",
    "createdAt": "2026-01-05T12:00:00.000Z"
  }
}
```

Uses the refresh cookie and replaces both cookies.

### `POST /api/v1/auth/logout`

**201 Created**

```json
{
  "ok": true
}
```

Clears both cookies.

### `PATCH /api/v1/auth/change-password`

**200 OK**

```json
{
  "ok": true
}
```

Requires an access cookie. Revokes sessions and clears both cookies.

## Signed-in endpoints

### `GET /api/v1/users/me`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000001",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "fullName": "Alex Morgan",
  "email": "alex@example.com",
  "role": "user",
  "status": "active",
  "phoneNumber": "0000000000",
  "updatedAt": "2026-01-06T12:00:00.000Z",
  "currency": "USD",
  "balance": "300.00"
}
```

`phoneNumber` and `updatedAt` can be absent. The response body can be empty if the user record disappears after authentication.

### `PATCH /api/v1/users/me`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000001",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "fullName": "Alex Morgan",
  "email": "alex@example.com",
  "role": "user",
  "status": "active",
  "phoneNumber": "0000000000",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

`phoneNumber` is present if it was previously stored or supplied in the update. The response body can be empty if the user record disappears after authentication.

### `GET /api/v1/dashboard`

**200 OK**

```json
{
  "mode": "simulation",
  "currency": "USD",
  "balance": "300.00",
  "reserved": "0.00",
  "invested": "300.00",
  "activeInvestments": 1,
  "pendingInvestments": 0,
  "closedInvestments": 0,
  "pendingDeposits": "0.00",
  "pendingWithdrawals": "0.00",
  "recentTransactions": [
    {
      "_id": "00000000-0000-4000-8000-000000000009",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "300.00",
      "balanceDeltaUSD": "-300.00",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "status": "completed",
      "mode": "simulation"
    }
  ]
}
```

`recentTransactions` contains up to 10 ledger entries and can be `[]`. `pendingDeposits` is the USD total awaiting review. `pendingWithdrawals` is the USD total for pending and approved withdrawals awaiting completion. Both totals are decimal strings and return `"0.00"` when empty. The investment indicators are record counts. The balance fields are USD-denominated; `balance` is the shared available amount.

### `GET /api/v1/market-tickers`

Returns the public fixed simulation quotes as an array:

```json
[
  {
    "id": "42e00c89-1818-4a3b-8cf2-e7b9330f642b",
    "symbol": "BTCUSD",
    "name": "Bitcoin",
    "rate": "58904.00",
    "variance24h": "-1.65",
    "createdAt": "2026-11-30T13:00:00.000Z",
    "updatedAt": "2026-11-30T13:00:00.000Z"
  }
]
```

`rate` is a USD decimal string and `variance24h` is a signed percentage string; display the latter with a `%` suffix.

### `GET /api/v1/wallets`

**200 OK**

```json
{
  "currency": "USD",
  "balance": "300.00",
  "reserved": "0.00",
  "invested": "300.00"
}
```

`balance`, `reserved`, and `invested` are decimal strings in USD.

### `GET /api/v1/balance`

Use this endpoint when the UI only needs the signed-in user's available USD balance.

**200 OK**

```json
{
  "currency": "USD",
  "balance": "300.00"
}
```

`balance` is a decimal string in USD.


### `GET /api/v1/deposits/assets`

**200 OK**

```json
[
  {
    "asset": "BTC",
    "network": "Bitcoin Native",
    "label": "DEMO-BTC-LAB-001",
    "mode": "simulation"
  },
  {
    "asset": "ETH",
    "network": "Ethereum (ERC20)",
    "label": "DEMO-ETH-LAB-001",
    "mode": "simulation"
  },
  {
    "asset": "USDT",
    "network": "TRON (TRC20)",
    "label": null,
    "mode": "simulation"
  }
]
```

One entry per supported asset.

### `GET /api/v1/deposits/addresses/{asset}`

**200 OK**

```json
{
  "asset": "BTC",
  "network": "Bitcoin Native",
  "label": "DEMO-BTC-LAB-001",
  "mode": "simulation"
}
```

`label` is `null` when the asset has no active address.

### `POST /api/v1/deposits`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "draft",
  "mode": "simulation"
}
```

### `POST /api/v1/deposits/{id}/submit`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "pending",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

`status` is `pending`, including a repeat submission while pending.

### `GET /api/v1/deposits`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000003",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "600.00",
      "label": "DEMO-BTC-LAB-001",
      "network": "Bitcoin Native",
      "status": "approved",
      "mode": "simulation",
      "updatedAt": "2026-01-06T12:00:00.000Z",
      "reviewedBy": "00000000-0000-4000-8000-000000000002",
      "reviewedAt": "2026-01-07T12:00:00.000Z",
      "reason": ""
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Deposit statuses are `draft`, `pending`, `approved`, and `rejected`. Older records can omit `amountUSD`. Older deposits may contain `demoReference`. Review fields appear after review, and `updatedAt` can be absent.

### `GET /api/v1/deposits/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.01000000",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

`reviewedBy`, `reviewedAt`, `reason`, and `updatedAt` depend on the record's history. Older records can omit `amountUSD`. Older deposits may contain `demoReference`.

### `POST /api/v1/withdrawals`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "pending",
  "mode": "simulation"
}
```

### `GET /api/v1/withdrawals`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000004",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "300.00",
      "fullName": "Alex Morgan",
      "phoneNumber": "0000000000",
      "destination": "DEMO-PAYOUT-001",
      "network": "Bitcoin Native",
      "status": "approved",
      "mode": "simulation",
      "reviewedBy": "00000000-0000-4000-8000-000000000002",
      "reviewedAt": "2026-01-07T12:00:00.000Z",
      "reason": ""
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Withdrawal statuses are `pending`, `approved`, `completed`, and `rejected`. Older records can omit `amountUSD`. Review fields appear after review.

### `GET /api/v1/withdrawals/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

`reviewedBy`, `reviewedAt`, and `reason` are present after review. Older records can omit `amountUSD`.

## Investments and investment plans

These are the current DTOs and response fields. All routes require the
`lab_access` session cookie. Mutations require `X-App-Request: sandbox`;
`/admin` routes additionally require an administrator session.

### Routes

| Method | Route | Access | Description |
| --- | --- | --- | --- |
| GET | `/api/v1/investment-plans?page=1` | Signed in | List active plans |
| GET | `/api/v1/investment-plans/{id}` | Signed in | Get an active plan |
| GET | `/api/v1/admin/investment-plans?page=1` | Admin | List plans, including inactive plans |
| POST | `/api/v1/admin/investment-plans` | Admin | Create a plan |
| PATCH | `/api/v1/admin/investment-plans/{id}` | Admin | Replace all plan fields |
| DELETE | `/api/v1/admin/investment-plans/{id}` | Admin | Delete a plan |
| POST | `/api/v1/investments` | Signed in | Open an investment |
| GET | `/api/v1/investments?page=1&status=active` | Signed in | List own investments |
| GET | `/api/v1/investments/{id}` | Owner | Get an owned investment |
| GET | `/api/v1/admin/investments?page=1&status=active` | Admin | List investments |
| POST | `/api/v1/admin/investments` | Admin | Open an investment for a user |
| DELETE | `/api/v1/admin/investments/{id}` | Admin | Delete an investment (existing frontend action) |
| POST | `/api/v1/admin/investments/{id}/close` | Admin | Close and return principal |

### Plan create/update request

`PATCH` replaces the plan; all fields below are required and unknown fields
are rejected.

```json
{
  "name": "Bronze",
  "description": "Fictional forex allocation exercise.",
  "durationDays": 7,
  "minUsdCents": 100000,
  "maxUsdCents": 499900,
  "market": "FOREX",
  "assets": ["Stocks", "Forex"],
  "ticker": "EUR/USD",
  "tradeType": "BUY",
  "expectedYield": 12,
  "active": true
}
```

`name` and `market` are non-empty strings up to 120 characters;
`description` is non-empty up to 1000 characters; `durationDays` is an integer
from 1 through 3650; `minUsdCents` is integer cents from 0 to 100,000,000,000;
`maxUsdCents` is integer cents from 1 to 100,000,000,000 and at least the
minimum; `assets` contains 1–10
non-empty strings of at most 40 characters; `tradeType` is `BUY` or `SELL`;
`ticker` is a required Twelve Data instrument symbol such as `EUR/USD`,
`XAU/USD`, or `SPY`; `expectedYield` is from 0 to 10,000 with at most two
decimal places; and `active` is boolean. `ticker` identifies the single
instrument used for the plan's quote. `assets` remains descriptive metadata.

Plan responses add `_id`, `createdAt`, optional `updatedAt`, `updatedBy`, and
`mode: "simulation"` to the saved fields. User plan routes return active plans;
admin listing includes inactive plans. Delete returns the plan with
`active: false`, `updatedAt`, and `updatedBy`.

### Open investment request

User request:

```json
{
  "targetId": "5b2ca90e-a3cd-49b0-b8bf-24be46a9bd7a",
  "asset": "USDT",
  "amount": "1000.000000"
}
```

Admin request adds `userId`:

```json
{
  "userId": "94dfdc7d-9e40-4f3e-b9f0-98b6f44854ec",
  "targetId": "5b2ca90e-a3cd-49b0-b8bf-24be46a9bd7a",
  "asset": "USDT",
  "amount": "1000.000000"
}
```

`targetId` and admin `userId` are UUIDs. `asset` is `BTC`, `ETH`, or `USDT`.
`amount` is a positive native-asset decimal string, up to 8 decimals for BTC,
18 for ETH, and 6 for USDT. Plan `assets` are plan categories/symbols and are
not the wallet asset being debited. The backend converts the native amount at
fixed demo prices and checks plan USD limits and available funds.

### Investment response

Before starting the database transaction, the backend fetches a quote for the
plan's `ticker` from Twelve Data. It stores that quote as both `entryPrice` and
the initial `currentMarketPrice`, and stores a snapshot of the plan. The
`TWELVE_DATA_API_KEY` environment variable must be configured. Quote
availability, delay, and exchange entitlements depend on the Twelve Data
account. Provider failures are returned as API errors; the backend does not
substitute a fabricated price.

```json
{
  "_id": "9ceaa49b-673c-456b-9db0-6477fb6d30e7",
  "createdAt": "2026-12-01T10:00:00.000Z",
  "updatedAt": "2026-12-01T10:00:00.000Z",
  "userId": "94dfdc7d-9e40-4f3e-b9f0-98b6f44854ec",
  "targetId": "5b2ca90e-a3cd-49b0-b8bf-24be46a9bd7a",
  "targetName": "Bronze",
  "targetSnapshot": {
    "_id": "5b2ca90e-a3cd-49b0-b8bf-24be46a9bd7a",
    "createdAt": "2026-12-01T09:00:00.000Z",
    "name": "Bronze",
    "description": "Fictional forex allocation exercise.",
    "durationDays": 7,
    "minUsdCents": 100000,
    "maxUsdCents": 499900,
    "market": "FOREX",
    "assets": ["Stocks", "Forex"],
    "ticker": "EUR/USD",
    "tradeType": "BUY",
    "expectedYield": 12,
    "active": true,
    "updatedBy": "94dfdc7d-9e40-4f3e-b9f0-98b6f44854ec",
    "mode": "simulation"
  },
  "market": "FOREX",
  "assets": ["Stocks", "Forex"],
  "ticker": "EUR/USD",
  "tradeType": "BUY",
  "entryPrice": 1.08125,
  "currentMarketPrice": 1.08125,
  "priceUpdatedAt": "2026-12-01T10:00:00.000Z",
  "maturityTarget": 1120,
  "expectedYield": 12,
  "positionId": "9ceaa49b-673c-456b-9db0-6477fb6d30e7",
  "asset": "USDT",
  "amount": "1000.000000",
  "status": "active",
  "mode": "simulation",
  "maturityDate": "2026-12-08T10:00:00.000Z",
  "closedAt": null,
  "openedByAdminId": null
}
```

User investment lists are scoped to the signed-in user; admin lists are across
users. Both use the standard `data`/`pagination` envelope. Open records use
`status: "active"`; closed records use `status: "closed"` and include
`closedAt`. `maturityDate` is creation time plus plan duration.

`entryPrice` is the provider quote captured when the position opens.
`currentMarketPrice` and `priceUpdatedAt` are refreshed by the API on
investment detail, list, and close responses. Quotes are cached for up to five
seconds per backend process. `maturityTarget` is the invested USD principal
multiplied by `(1 + expectedYield / 100)`, rounded to cents using the backend's
fixed demo conversion rates for BTC, ETH, and USDT.

`expectedYield` is a projection, not guaranteed or paid return. `floatingProfit`
is not stored or returned; if displayed, calculate the price component from
trade direction, position size, entry price, and current quote: for `BUY`,
`(currentPrice - entryPrice) * quantity`; for `SELL`,
`(entryPrice - currentPrice) * quantity`. Closing an investment returns only
the original principal. Quote data does not execute trades or pay projected
yield.

The admin investment delete action sends no body. Its response status and body
are not specified by the supplied investment contract.

### `GET /api/v1/expert-traders`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000006",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "name": "Demo Trader",
      "description": "Fictional profile for testing",
      "specialization": "Crypto",
      "active": true,
      "updatedBy": "00000000-0000-4000-8000-000000000002",
      "mode": "simulation",
      "tradeStyle": "Trend following",
      "percentageChange": 18.5,
      "winRate": 71,
      "copiers": 3,
      "risk": "low"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Active profiles.

### `GET /api/v1/expert-traders/following`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000010",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "traderId": "00000000-0000-4000-8000-000000000006"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Each record has a `traderId`. Fetch the profile separately when needed.

### `GET /api/v1/expert-traders/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000006",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Demo Trader",
  "description": "Fictional profile for testing",
  "specialization": "Crypto",
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation",
  "tradeStyle": "Trend following",
  "percentageChange": 18.5,
  "winRate": 71,
  "copiers": 3,
  "risk": "low"
}
```

Active profile.

### `POST /api/v1/expert-traders/{id}/follow`

**201 Created**

```json
{
  "ok": true
}
```

### `DELETE /api/v1/expert-traders/{id}/follow`

**200 OK**

```json
{
  "ok": true
}
```

### `POST /api/v1/copy-trading`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000008",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000006",
  "targetName": "Demo Trader",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000006",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Demo Trader",
    "description": "Fictional profile for testing",
    "specialization": "Crypto",
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation",
    "tradeStyle": "Trend following",
    "percentageChange": 18.5,
    "winRate": 71,
    "copiers": 3,
    "risk": "low"
  },
  "asset": "BTC",
  "amountUSD": "300.00",
  "status": "active",
  "mode": "simulation"
}
```

### `GET /api/v1/copy-trading`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000008",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "targetId": "00000000-0000-4000-8000-000000000006",
      "targetName": "Demo Trader",
      "targetSnapshot": {
        "_id": "00000000-0000-4000-8000-000000000006",
        "createdAt": "2026-01-05T12:00:00.000Z",
        "name": "Demo Trader",
        "description": "Fictional profile for testing",
        "specialization": "Crypto",
        "active": true,
        "updatedBy": "00000000-0000-4000-8000-000000000002",
        "mode": "simulation"
      },
      "asset": "BTC",
      "amountUSD": "300.00",
      "status": "active",
      "mode": "simulation"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Closed records include `closedAt`. `targetSnapshot` contains the trader profile at opening time.

### `GET /api/v1/copy-trading/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000008",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000006",
  "targetName": "Demo Trader",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000006",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Demo Trader",
    "description": "Fictional profile for testing",
    "specialization": "Crypto",
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amountUSD": "300.00",
  "status": "active",
  "mode": "simulation"
}
```

After closing, a detail read returns `status: closed` and `closedAt`.

### `PATCH /api/v1/copy-trading/{id}/stop`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000008",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000006",
  "targetName": "Demo Trader",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000006",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Demo Trader",
    "description": "Fictional profile for testing",
    "specialization": "Crypto",
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amountUSD": "300.00",
  "status": "closed",
  "mode": "simulation"
}
```

`status` is `closed`. Reload the record for `closedAt`.

### `GET /api/v1/transactions`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000009",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "300.00",
      "balanceDeltaUSD": "-300.00",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "status": "completed",
      "mode": "simulation"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

New ledger entries use `balanceDeltaUSD` for the shared USD balance change. Older records may retain a legacy `delta` object.

### `GET /api/v1/transactions/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000009",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amountUSD": "300.00",
  "balanceDeltaUSD": "-300.00",
  "kind": "demo_allocation",
  "reference": "00000000-0000-4000-8000-000000000007",
  "operation": "investments:00000000-0000-4000-8000-000000000007:open",
  "status": "completed",
  "mode": "simulation"
}
```

`amountUSD` is the USD amount used for display. Older records may include only a native-asset `amount` and cannot be displayed as USD.

## Admin endpoints

### `GET /api/v1/admin/dashboard`

**200 OK**

```json
{
  "mode": "simulation",
  "counts": {
    "users": 2,
    "deposits": 1,
    "withdrawals": 1,
    "plans": 1,
    "investments": 1,
    "traders": 1,
    "copies": 1,
    "transactions": 5
  }
}
```

### `GET /api/v1/admin/users`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000001",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "fullName": "Alex Morgan",
      "email": "alex@example.com",
      "role": "user",
      "status": "active",
      "phoneNumber": "0000000000",
      "updatedAt": "2026-01-06T12:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

`status` can be `pending`, `active`, or `suspended`. `role` can be `user` or `admin`. `phoneNumber` and `updatedAt` can be absent. User rows include the available USD `balance` and `currency`.

### `PATCH /api/v1/admin/users/{id}/status`

**200 OK**

```json
{
  "ok": true
}
```

### `GET /api/v1/admin/users/{id}/balance`

**200 OK**

```json
{
  "currency": "USD",
  "balance": "300.00",
  "reserved": "20.00",
  "invested": "50.00"
}
```

### `PATCH /api/v1/admin/users/{id}/balance`

Send `{ "balance": "250.00", "reason": "Balance correction" }` to set the user's available USD balance. `reason` is optional, zero is valid, and reserved and invested balances are preserved. The change is recorded in the ledger and audit log.

**200 OK**

```json
{
  "currency": "USD",
  "balance": "250.00",
  "reserved": "20.00",
  "invested": "50.00"
}
```

### `GET /api/v1/admin/deposits`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000003",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amount": "0.01000000",
      "amountUSD": "600.00",
      "label": "DEMO-BTC-LAB-001",
      "network": "Bitcoin Native",
      "status": "approved",
      "mode": "simulation",
      "updatedAt": "2026-01-06T12:00:00.000Z",
      "reviewedBy": "00000000-0000-4000-8000-000000000002",
      "reviewedAt": "2026-01-07T12:00:00.000Z",
      "reason": ""
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Older records can omit `amountUSD`. Older deposits may contain `demoReference`. Review fields appear after review.

### `GET /api/v1/admin/deposits/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.01000000",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

Older records can omit `amountUSD`. Older deposits may contain `demoReference`. Review fields appear after review.

### `POST /api/v1/admin/deposits/{id}/approve`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.01000000",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

The response contains the new `status` and the fields from before the review. Fetch the detail endpoint for current `reviewedBy`, `reviewedAt`, and `reason`.

### `POST /api/v1/admin/deposits/{id}/reject`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000003",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.01000000",
  "amountUSD": "600.00",
  "label": "DEMO-BTC-LAB-001",
  "network": "Bitcoin Native",
  "status": "rejected",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

The response contains the new `status` and the fields from before the review. Fetch the detail endpoint for current `reviewedBy`, `reviewedAt`, and `reason`.

### `GET /api/v1/admin/withdrawals`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000004",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "300.00",
      "fullName": "Alex Morgan",
      "phoneNumber": "0000000000",
      "destination": "DEMO-PAYOUT-001",
      "network": "Bitcoin Native",
      "status": "approved",
      "mode": "simulation",
      "reviewedBy": "00000000-0000-4000-8000-000000000002",
      "reviewedAt": "2026-01-07T12:00:00.000Z",
      "reason": ""
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Older records can omit `amountUSD`. Review fields appear after review.

### `GET /api/v1/admin/withdrawals/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.00500000",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

Older records can omit `amountUSD`. Review fields appear after review.

### `POST /api/v1/admin/withdrawals/{id}/approve`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.00500000",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "approved",
  "mode": "simulation"
}
```

The response contains the new `status` and the fields from before the review. Fetch the detail endpoint for current `reviewedBy`, `reviewedAt`, and `reason`.

### `POST /api/v1/admin/withdrawals/{id}/reject`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.00500000",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "rejected",
  "mode": "simulation",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

The response contains the new `status` and the fields from before the review. Fetch the detail endpoint for current `reviewedBy`, `reviewedAt`, and `reason`. This example starts with a previously approved request, so the returned metadata belongs to the approval. A request rejected directly from `pending` usually omits those fields.

### `POST /api/v1/admin/withdrawals/{id}/complete`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000004",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.00500000",
  "amountUSD": "300.00",
  "fullName": "Alex Morgan",
  "phoneNumber": "0000000000",
  "destination": "DEMO-PAYOUT-001",
  "network": "Bitcoin Native",
  "status": "completed",
  "mode": "simulation",
  "reviewedBy": "00000000-0000-4000-8000-000000000002",
  "reviewedAt": "2026-01-07T12:00:00.000Z",
  "reason": ""
}
```

The response contains the new `status` and the fields from before the review. Fetch the detail endpoint for current `reviewedBy`, `reviewedAt`, and `reason`. The metadata in this example belongs to the preceding approval.

### `GET /api/v1/admin/deposit-addresses`

**200 OK**

```json
[
  {
    "asset": "BTC",
    "network": "Bitcoin Native",
    "label": "DEMO-BTC-LAB-001",
    "mode": "simulation"
  },
  {
    "asset": "ETH",
    "network": "Ethereum (ERC20)",
    "label": "DEMO-ETH-LAB-001",
    "mode": "simulation"
  },
  {
    "asset": "USDT",
    "network": "TRON (TRC20)",
    "label": null,
    "mode": "simulation"
  }
]
```

One entry per supported asset. Inactive addresses have `label: null`.

### `PATCH /api/v1/admin/deposit-addresses/{asset}`

**200 OK**

```json
{
  "ok": true
}
```

Investment-plan and investment routes, DTOs, response fields, and lifecycle
behavior are documented in [Investments and investment plans](#investments-and-investment-plans).
This includes the admin plan and investment routes listed there.

### `GET /api/v1/admin/expert-traders`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000006",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "name": "Demo Trader",
      "description": "Fictional profile for testing",
      "specialization": "Crypto",
      "active": true,
      "updatedBy": "00000000-0000-4000-8000-000000000002",
      "mode": "simulation"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Includes inactive profiles.

### `POST /api/v1/admin/expert-traders`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000006",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Demo Trader",
  "description": "Fictional profile for testing",
  "specialization": "Crypto",
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation"
}
```

### `PATCH /api/v1/admin/expert-traders/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000006",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Demo Trader",
  "description": "Fictional profile for testing",
  "specialization": "Crypto",
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation",
  "tradeStyle": "Trend following",
  "percentageChange": 18.5,
  "winRate": 71,
  "copiers": 3,
  "risk": "low",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

### `DELETE /api/v1/admin/expert-traders/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000006",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Demo Trader",
  "description": "Fictional profile for testing",
  "specialization": "Crypto",
  "active": false,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

Updated profile with `active: false`.

### `GET /api/v1/admin/copy-trading`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000008",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "targetId": "00000000-0000-4000-8000-000000000006",
      "targetName": "Demo Trader",
      "targetSnapshot": {
        "_id": "00000000-0000-4000-8000-000000000006",
        "createdAt": "2026-01-05T12:00:00.000Z",
        "name": "Demo Trader",
        "description": "Fictional profile for testing",
        "specialization": "Crypto",
        "active": true,
        "updatedBy": "00000000-0000-4000-8000-000000000002",
        "mode": "simulation"
      },
      "asset": "BTC",
      "amountUSD": "300.00",
      "status": "active",
      "mode": "simulation"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

Closed records include `closedAt`.

### `POST /api/v1/admin/copy-trading/{id}/close`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000008",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000006",
  "targetName": "Demo Trader",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000006",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Demo Trader",
    "description": "Fictional profile for testing",
    "specialization": "Crypto",
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amountUSD": "300.00",
  "status": "closed",
  "mode": "simulation"
}
```

`status` is `closed`. Reload the list for `closedAt`.

### `GET /api/v1/admin/transactions`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000009",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amountUSD": "300.00",
      "balanceDeltaUSD": "-300.00",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "status": "completed",
      "mode": "simulation"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

### `GET /api/v1/admin/audit-logs`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000011",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "actorId": "00000000-0000-4000-8000-000000000002",
      "action": "deposit.approve",
      "target": "00000000-0000-4000-8000-000000000003"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPreviousPage": false
  }
}
```

`target` is usually a record ID. For `address.update`, it is the asset code.

## Error responses

`400 Bad Request` with validation issues

```json
{
  "statusCode": 400,
  "message": [
    "asset: Invalid option: expected one of \"BTC\"|\"ETH\"|\"USDT\""
  ],
  "error": "Bad Request"
}
```

`401 Unauthorized` when an access cookie is missing or invalid

```json
{
  "message": "Sign in required",
  "error": "Unauthorized",
  "statusCode": 401
}
```

`403 Forbidden` from the mutation header check

```json
{
  "message": "X-App-Request: sandbox required"
}
```

Use the HTTP status to handle failures. Standard application errors include `statusCode` and `message`, which can be a string or an array of strings. Some include `error`. The mutation header check returns only `message`. Other statuses include `403` for missing administrator access, `404` for missing records, `409` for conflicting state, `429` for rate limits, `500` for unexpected errors, and `503` for temporary infrastructure failures.
