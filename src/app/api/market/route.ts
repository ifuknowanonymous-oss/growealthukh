import { NextResponse } from "next/server";

const CACHE_MS = 5 * 60 * 1000; // 5 minutes to respect free-tier limits
let cache: { data: MarketQuote[]; at: number } | null = null;

export type MarketQuote = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
};

const STOCKS: { symbol: string; name: string }[] = [
  { symbol: "TSLA", name: "Tesla" },
  { symbol: "AAPL", name: "Apple" },
  { symbol: "META", name: "Meta" },
  { symbol: "NVDA", name: "Nvidia" },
  { symbol: "MSFT", name: "Microsoft" },
  { symbol: "BTCUSD", name: "Bitcoin" },
  { symbol: "ETHUSD", name: "Ethereum" },
];

async function fetchAlphaVantageQuote(symbol: string): Promise<MarketQuote | null> {
  const key = process.env.ALPHA_VANTAGE_API_KEY || process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
  if (!key) return null;

  const url = `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${key}`;
  const res = await fetch(url, { next: { revalidate: 300 } });
  const json = await res.json();
  const q = json["Global Quote"];
  if (!q || !q["05. price"]) return null;

  const price = parseFloat(q["05. price"]) || 0;
  const change = parseFloat(q["09. change"]) || 0;
  const changePercentRaw = String(q["10. change percent"] || "0").replace("%", "");
  const changePercent = parseFloat(changePercentRaw) || 0;

  const meta = STOCKS.find((i) => i.symbol === symbol);
  return {
    symbol,
    name: meta?.name ?? symbol,
    price,
    change,
    changePercent,
  };
}

export async function GET() {
  if (cache && Date.now() - cache.at < CACHE_MS) {
    return NextResponse.json(cache.data);
  }

  const key = process.env.ALPHA_VANTAGE_API_KEY || process.env.NEXT_PUBLIC_ALPHA_VANTAGE_API_KEY;
  if (!key) {
    return NextResponse.json([]);
  }

  const quotes: MarketQuote[] = [];
  for (const { symbol } of STOCKS) {
    const quote = await fetchAlphaVantageQuote(symbol);
    if (quote) quotes.push(quote);
    // Alpha Vantage free tier: 5 req/min — delay between requests
    await new Promise((r) => setTimeout(r, 600));
  }

  cache = { data: quotes, at: Date.now() };
  return NextResponse.json(quotes);
}
