# Trade Lab API Response Reference

Each endpoint below shows the HTTP success status and the JSON body in the format the frontend receives. Values are illustrative. Dates are ISO 8601 strings, IDs are UUID strings, and amounts and balances are decimal strings. Fields such as `updatedAt` can be absent where the record has never been updated.

Paginated endpoints return `data` and `pagination`. The examples show one result on page 1. An empty result set has `data: []`, `total: 0`, and `totalPages: 0`.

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
  "updatedAt": "2026-01-06T12:00:00.000Z"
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
  "wallets": [
    {
      "asset": "BTC",
      "available": "0.00500000",
      "reserved": "0.00000000",
      "invested": "0.00500000",
      "availableUsdDemo": "300.00"
    },
    {
      "asset": "ETH",
      "available": "0.000000000000000000",
      "reserved": "0.000000000000000000",
      "invested": "0.000000000000000000",
      "availableUsdDemo": "0.00"
    },
    {
      "asset": "USDT",
      "available": "0.000000",
      "reserved": "0.000000",
      "invested": "0.000000",
      "availableUsdDemo": "0.00"
    }
  ],
  "activeInvestments": 1,
  "closedInvestments": 0,
  "pendingDeposits": 0,
  "pendingWithdrawals": 0,
  "recentTransactions": [
    {
      "_id": "00000000-0000-4000-8000-000000000009",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "asset": "BTC",
      "amount": "0.00500000",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "delta": {
        "available": "-500000",
        "invested": "500000"
      },
      "status": "completed",
      "mode": "simulation"
    }
  ]
}
```

`recentTransactions` contains up to 10 ledger entries and can be `[]`. `pendingWithdrawals` counts both `pending` and `approved` requests. Wallet balance fields use native asset units. `availableUsdDemo` uses the fixed sandbox USD rate.

### `GET /api/v1/wallets`

**200 OK**

```json
[
  {
    "asset": "BTC",
    "available": "0.00500000",
    "reserved": "0.00000000",
    "invested": "0.00500000",
    "availableUsdDemo": "300.00"
  },
  {
    "asset": "ETH",
    "available": "0.000000000000000000",
    "reserved": "0.000000000000000000",
    "invested": "0.000000000000000000",
    "availableUsdDemo": "0.00"
  },
  {
    "asset": "USDT",
    "available": "0.000000",
    "reserved": "0.000000",
    "invested": "0.000000",
    "availableUsdDemo": "0.00"
  }
]
```

`available`, `reserved`, and `invested` are strings in native asset units. `availableUsdDemo` is a two-decimal USD string.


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
  "amount": "0.01000000",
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
  "amount": "0.01000000",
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
  "amount": "0.00500000",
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

`reviewedBy`, `reviewedAt`, and `reason` are present after review. Older records can omit `amountUSD`.

### `GET /api/v1/investment-plans`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000005",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "name": "Bronze Demo",
      "description": "Simulated allocation exercise",
      "durationDays": 7,
      "minUsdCents": 10000,
      "maxUsdCents": 1000000,
      "market": "MIXED",
      "assets": [
        "Gold",
        "Crypto"
      ],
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

Active plans.

### `GET /api/v1/investment-plans/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000005",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Bronze Demo",
  "description": "Simulated allocation exercise",
  "durationDays": 7,
  "minUsdCents": 10000,
  "maxUsdCents": 1000000,
  "market": "MIXED",
  "assets": [
    "Gold",
    "Crypto"
  ],
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation"
}
```

Active plan.

### `POST /api/v1/investments`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000007",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000005",
  "targetName": "Bronze Demo",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000005",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Bronze Demo",
    "description": "Simulated allocation exercise",
    "durationDays": 7,
    "minUsdCents": 10000,
    "maxUsdCents": 1000000,
    "market": "MIXED",
    "assets": [
      "Gold",
      "Crypto"
    ],
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amount": "0.00500000",
  "status": "active",
  "mode": "simulation",
  "maturityDate": "2026-01-14T12:00:00.000Z"
}
```

### `GET /api/v1/investments`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000007",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "targetId": "00000000-0000-4000-8000-000000000005",
      "targetName": "Bronze Demo",
      "targetSnapshot": {
        "_id": "00000000-0000-4000-8000-000000000005",
        "createdAt": "2026-01-05T12:00:00.000Z",
        "name": "Bronze Demo",
        "description": "Simulated allocation exercise",
        "durationDays": 7,
        "minUsdCents": 10000,
        "maxUsdCents": 1000000,
        "market": "MIXED",
        "assets": [
          "Gold",
          "Crypto"
        ],
        "active": true,
        "updatedBy": "00000000-0000-4000-8000-000000000002",
        "mode": "simulation"
      },
      "asset": "BTC",
      "amount": "0.00500000",
      "status": "closed",
      "mode": "simulation",
      "maturityDate": "2026-01-14T12:00:00.000Z",
      "closedAt": "2026-01-08T12:00:00.000Z"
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

Open investments use `status: active` and omit `closedAt`. `targetSnapshot` contains the plan at opening time, and `minUsdCents` and `maxUsdCents` are integer cents.

### `GET /api/v1/investments/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000007",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000005",
  "targetName": "Bronze Demo",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000005",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Bronze Demo",
    "description": "Simulated allocation exercise",
    "durationDays": 7,
    "minUsdCents": 10000,
    "maxUsdCents": 1000000,
    "market": "MIXED",
    "assets": [
      "Gold",
      "Crypto"
    ],
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amount": "0.00500000",
  "status": "active",
  "mode": "simulation",
  "maturityDate": "2026-01-14T12:00:00.000Z"
}
```

After closing, a detail read returns `status: closed` and `closedAt`.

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
  "amount": "0.00500000",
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
      "amount": "0.00500000",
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
  "amount": "0.00500000",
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
  "amount": "0.00500000",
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
      "amount": "0.00500000",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "delta": {
        "available": "-500000",
        "invested": "500000"
      },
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

`delta` values are signed integer strings in the asset's smallest units. The keys present depend on which balances the operation supplied.

### `GET /api/v1/transactions/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000009",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "asset": "BTC",
  "amount": "0.00500000",
  "kind": "demo_allocation",
  "reference": "00000000-0000-4000-8000-000000000007",
  "operation": "investments:00000000-0000-4000-8000-000000000007:open",
  "delta": {
    "available": "-500000",
    "invested": "500000"
  },
  "status": "completed",
  "mode": "simulation"
}
```

`amount` uses native asset units. `delta` values use the asset's smallest units.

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

`status` can be `pending`, `active`, or `suspended`. `role` can be `user` or `admin`. `phoneNumber` and `updatedAt` can be absent.

### `PATCH /api/v1/admin/users/{id}/status`

**200 OK**

```json
{
  "ok": true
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

### `GET /api/v1/admin/investment-plans`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000005",
      "createdAt": "2026-01-05T12:00:00.000Z",
      "name": "Bronze Demo",
      "description": "Simulated allocation exercise",
      "durationDays": 7,
      "minUsdCents": 10000,
      "maxUsdCents": 1000000,
      "market": "MIXED",
      "assets": [
        "Gold",
        "Crypto"
      ],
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

Includes inactive plans.

### `POST /api/v1/admin/investment-plans`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000005",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Bronze Demo",
  "description": "Simulated allocation exercise",
  "durationDays": 7,
  "minUsdCents": 10000,
  "maxUsdCents": 1000000,
  "market": "MIXED",
  "assets": [
    "Gold",
    "Crypto"
  ],
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation"
}
```

### `PATCH /api/v1/admin/investment-plans/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000005",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Bronze Demo",
  "description": "Simulated allocation exercise",
  "durationDays": 7,
  "minUsdCents": 10000,
  "maxUsdCents": 1000000,
  "market": "MIXED",
  "assets": [
    "Gold",
    "Crypto"
  ],
  "active": true,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

### `DELETE /api/v1/admin/investment-plans/{id}`

**200 OK**

```json
{
  "_id": "00000000-0000-4000-8000-000000000005",
  "createdAt": "2026-01-05T12:00:00.000Z",
  "name": "Bronze Demo",
  "description": "Simulated allocation exercise",
  "durationDays": 7,
  "minUsdCents": 10000,
  "maxUsdCents": 1000000,
  "market": "MIXED",
  "assets": [
    "Gold",
    "Crypto"
  ],
  "active": false,
  "updatedBy": "00000000-0000-4000-8000-000000000002",
  "mode": "simulation",
  "updatedAt": "2026-01-06T12:00:00.000Z"
}
```

Updated plan with `active: false`.

### `GET /api/v1/admin/investments`

**200 OK**

```json
{
  "data": [
    {
      "_id": "00000000-0000-4000-8000-000000000007",
      "createdAt": "2026-01-07T12:00:00.000Z",
      "userId": "00000000-0000-4000-8000-000000000001",
      "targetId": "00000000-0000-4000-8000-000000000005",
      "targetName": "Bronze Demo",
      "targetSnapshot": {
        "_id": "00000000-0000-4000-8000-000000000005",
        "createdAt": "2026-01-05T12:00:00.000Z",
        "name": "Bronze Demo",
        "description": "Simulated allocation exercise",
        "durationDays": 7,
        "minUsdCents": 10000,
        "maxUsdCents": 1000000,
        "market": "MIXED",
        "assets": [
          "Gold",
          "Crypto"
        ],
        "active": true,
        "updatedBy": "00000000-0000-4000-8000-000000000002",
        "mode": "simulation"
      },
      "asset": "BTC",
      "amount": "0.00500000",
      "status": "closed",
      "mode": "simulation",
      "maturityDate": "2026-01-14T12:00:00.000Z",
      "closedAt": "2026-01-08T12:00:00.000Z"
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

Open investments use `status: active` and omit `closedAt`.

### `POST /api/v1/admin/investments/{id}/close`

**201 Created**

```json
{
  "_id": "00000000-0000-4000-8000-000000000007",
  "createdAt": "2026-01-07T12:00:00.000Z",
  "userId": "00000000-0000-4000-8000-000000000001",
  "targetId": "00000000-0000-4000-8000-000000000005",
  "targetName": "Bronze Demo",
  "targetSnapshot": {
    "_id": "00000000-0000-4000-8000-000000000005",
    "createdAt": "2026-01-05T12:00:00.000Z",
    "name": "Bronze Demo",
    "description": "Simulated allocation exercise",
    "durationDays": 7,
    "minUsdCents": 10000,
    "maxUsdCents": 1000000,
    "market": "MIXED",
    "assets": [
      "Gold",
      "Crypto"
    ],
    "active": true,
    "updatedBy": "00000000-0000-4000-8000-000000000002",
    "mode": "simulation"
  },
  "asset": "BTC",
  "amount": "0.00500000",
  "status": "closed",
  "mode": "simulation",
  "maturityDate": "2026-01-14T12:00:00.000Z"
}
```

`status` is `closed`. Reload the list for `closedAt`.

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
      "amount": "0.00500000",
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
  "amount": "0.00500000",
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
      "amount": "0.00500000",
      "kind": "demo_allocation",
      "reference": "00000000-0000-4000-8000-000000000007",
      "operation": "investments:00000000-0000-4000-8000-000000000007:open",
      "delta": {
        "available": "-500000",
        "invested": "500000"
      },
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
