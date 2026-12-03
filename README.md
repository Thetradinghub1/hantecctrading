# Hantecmarket

Hantecmarket is a Next.js client for the Trade Lab simulation API. Account, wallet, investment, deposit, withdrawal, and admin data come from the backend.

## Run locally

```bash
npm install
npm run dev
```

Browser API calls use the same-origin Next.js proxy at `/api/v1/*` so the backend's HTTP-only session cookies work on localhost and the deployed app. The proxy forwards requests to `https://hantecctrading-backend.onrender.com` by default. Set the server-side `TRADE_API_ORIGIN` to a different backend origin if needed; do not include `/api/v1`. `NEXT_PUBLIC_API_URL` is also accepted by the proxy for compatibility. Set `NEXT_PUBLIC_API_DIRECT=true` only to bypass the proxy during debugging. Mutations include `X-App-Request: sandbox`.

## Organization

- `app/` defines routes and role-specific layouts.
- `screens/` contains the page compositions and UI components.
- `features/<entity>/types.ts` defines backend request and response types.
- `features/<entity>/hooks.ts` contains React Query hooks for that entity's API calls.
- `shared/api/axios.ts` contains the shared credentialed fetch client.
- `features/auth/store.ts` contains the Zustand session-user store. The server session remains in HTTP-only cookies; the store is UI state only.

The API response examples are the source of truth for response envelopes and fields. Paginated list endpoints return `{ data, pagination }`; the wallet endpoint returns a shared USD balance object. Its `balance` field is the available balance, and `reserved` and `invested` are also USD amounts. All entered and displayed financial amounts use `amountUSD`; native-asset `amount` quotes are not shown as USD. Investment and copy-trade assets identify the selected market, while deposit and withdrawal assets identify the network. Deposits are entered in USD and converted by the backend.

The backend is a simulation. The client does not represent real trades or blockchain transfers.
