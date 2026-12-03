import { NextResponse } from "next/server";

const COINS = [
  { id: "bitcoin", symbol: "BTCUSD", name: "Bitcoin" },
  { id: "ethereum", symbol: "ETHUSD", name: "Ethereum" },
  { id: "solana", symbol: "SOLUSD", name: "Solana" },
  { id: "binancecoin", symbol: "BNBUSD", name: "Binance Coin" },
  { id: "ripple", symbol: "XRPUSD", name: "XRP" },
  { id: "dogecoin", symbol: "DOGEUSD", name: "Dogecoin" },
  { id: "cardano", symbol: "ADAUSD", name: "Cardano" },
];

const API_ORIGIN = (
  process.env.TRADE_API_ORIGIN ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://hantecctrading-backend.onrender.com"
).replace(/\/$/, "");

type Ticker = {
  id: string;
  name: string;
  symbol: string;
  rate: string;
  variance24h: string;
  createdAt: string;
  updatedAt: string;
};

async function fromCoinGecko(): Promise<Ticker[]> {
  const ids = COINS.map((c) => c.id).join(",");
  const res = await fetch(
    `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`,
    {
      headers: {
        Accept: "application/json",
        "User-Agent": "Mozilla/5.0 (compatible; TradeApp/1.0)",
        // Optional free demo key (https://www.coingecko.com/en/api) avoids shared-IP rate limits on hosts.
        ...(process.env.COINGECKO_API_KEY ? { "x-cg-demo-api-key": process.env.COINGECKO_API_KEY } : {}),
      },
      signal: AbortSignal.timeout(6000),
      cache: "no-store",
    },
  );
  if (!res.ok) throw new Error(`CoinGecko responded ${res.status}`);
  const data = await res.json();
  const rows = COINS.map((c) => {
    const row = data[c.id];
    const updatedAt = row?.last_updated_at
      ? new Date(row.last_updated_at * 1000).toISOString()
      : new Date().toISOString();
    return {
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      rate: row?.usd != null ? String(row.usd) : "",
      variance24h: row?.usd_24h_change != null ? Number(row.usd_24h_change).toFixed(2) : "",
      createdAt: updatedAt,
      updatedAt,
    };
  }).filter((t) => t.rate !== "");
  if (rows.length === 0) throw new Error("CoinGecko returned no prices");
  return rows;
}

// Second source: Binance's public market-data mirror (no key needed, works from most hosts).
async function fromBinance(): Promise<Ticker[]> {
  const pairs = COINS.map((c) => `${c.symbol.replace("USD", "")}USDT`);
  const url = `https://data-api.binance.vision/api/v3/ticker/24hr?symbols=${encodeURIComponent(JSON.stringify(pairs))}`;
  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Binance responded ${res.status}`);
  const list: Array<{ symbol: string; lastPrice: string; priceChangePercent: string }> = await res.json();
  const now = new Date().toISOString();
  const rows = COINS.flatMap((c) => {
    const row = list.find((t) => t.symbol === `${c.symbol.replace("USD", "")}USDT`);
    if (!row) return [];
    return [{
      id: c.id,
      name: c.name,
      symbol: c.symbol,
      rate: String(Number(row.lastPrice)),
      variance24h: Number(row.priceChangePercent).toFixed(2),
      createdAt: now,
      updatedAt: now,
    }];
  });
  if (rows.length === 0) throw new Error("Binance returned no prices");
  return rows;
}

// Last resort: the Nest backend's own market snapshot (GET /api/v1/market/price).
async function fromBackend(): Promise<Ticker[]> {
  const res = await fetch(`${API_ORIGIN}/api/v1/market/price`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(6000),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Backend market/price responded ${res.status}`);
  const body = await res.json();
  const list: Array<{ category: string; price: number; change: number }> = body?.ticker ?? [];
  const now = new Date().toISOString();
  const rows = list.map((t) => ({
    id: t.category,
    name: t.category,
    symbol: t.category,
    rate: String(t.price),
    variance24h: Number(t.change).toFixed(2),
    createdAt: now,
    updatedAt: now,
  }));
  if (rows.length === 0) throw new Error("Backend returned no tickers");
  return rows;
}

// Serve the last good result if every source fails briefly (e.g. a rate limit).
let lastGood: { rows: Ticker[]; at: number } | null = null;

export async function GET() {
  const errors: string[] = [];
  for (const source of [fromCoinGecko, fromBinance, fromBackend]) {
    try {
      const rows = await source();
      lastGood = { rows, at: Date.now() };
      return NextResponse.json(rows, {
        headers: { "Cache-Control": "s-maxage=30, stale-while-revalidate=60" },
      });
    } catch (e) {
      const msg = `${source.name}: ${e instanceof Error ? e.message : String(e)}`;
      errors.push(msg);
      console.error("[market-rates]", msg);
    }
  }
  if (lastGood && Date.now() - lastGood.at < 10 * 60_000)
    return NextResponse.json(lastGood.rows, { headers: { "Cache-Control": "no-store" } });
  return NextResponse.json(
    { message: "Market rates are temporarily unavailable.", details: errors },
    { status: 502, headers: { "Cache-Control": "no-store" } },
  );
}