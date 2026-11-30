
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

export async function GET() {
  try {
    const ids = COINS.map((c) => c.id).join(",");

    const res = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true&include_last_updated_at=true`,
      { next: { revalidate: 30 } },
    );

    if (!res.ok) throw new Error(`Upstream ${res.status}`);

    const data = await res.json();

    const tickers = COINS.map((c) => {
      const row = data[c.id];

      return {
        id: c.id,
        name: c.name,
        symbol: c.symbol,
        rate: row?.usd != null ? String(row.usd) : "",
        variance24h:
          row?.usd_24h_change != null
            ? row.usd_24h_change.toFixed(2)
            : "",
        updatedAt: row?.last_updated_at
          ? new Date(row.last_updated_at * 1000).toISOString()
          : new Date().toISOString(),
      };
    });

    return NextResponse.json(tickers);
  } catch {
    return NextResponse.json(
      { message: "Market rates are temporarily unavailable." },
      { status: 502 },
    );
  }
}
