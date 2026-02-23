"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type MarketQuote = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePercent: number;
};

const QuoteCard = ({ q }: { q: MarketQuote }) => (
  <div
    className="shrink-0 w-[160px] sm:w-[180px] bg-[#0B0F19] rounded-xl border border-white/10 p-4 hover:border-primary/40 transition"
  >
    <p className="text-gray-400 text-xs sm:text-sm truncate">{q.name}</p>
    <p className="text-lg sm:text-xl font-bold text-white mt-1 truncate">
      ${q.price.toFixed(2)}
    </p>
    <p
      className={
        q.change >= 0 ? "text-green-400 text-xs sm:text-sm mt-1" : "text-red-400 text-xs sm:text-sm mt-1"
      }
    >
      {q.change >= 0 ? "+" : ""}
      {q.change.toFixed(2)} ({q.changePercent >= 0 ? "+" : ""}
      {q.changePercent.toFixed(2)}%)
    </p>
  </div>
);

export default function LiveMarket() {
  const [quotes, setQuotes] = useState<MarketQuote[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchMarket = () => {
      fetch("/api/market")
        .then((res) => res.json())
        .then((data) => {
          if (cancelled) return;
          setQuotes(Array.isArray(data) ? data : []);
        })
        .catch(() => {
          if (!cancelled) setQuotes([]);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };
    fetchMarket();
    const interval = setInterval(fetchMarket, 60 * 1000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <section className="py-16 md:py-20 border-t border-white/10 overflow-hidden" id="live-market">
      <div className="container mx-auto lg:max-w-screen-xl px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-8 sm:mb-10"
        >
          <p className="text-primary text-sm font-medium uppercase tracking-wider mb-2">
            Live data
          </p>
          <h2 className="text-3xl md:text-4xl font-semibold text-white">
            Markets
          </h2>
          <p className="text-gray-400 mt-2 max-w-xl mx-auto text-sm sm:text-base">
            Stocks &amp; crypto — delayed quotes (refreshes periodically).
          </p>
        </motion.div>

        {loading ? (
          <div className="flex gap-4 overflow-hidden">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div
                key={i}
                className="shrink-0 w-[160px] sm:w-[180px] bg-[#0B0F19] rounded-xl border border-white/10 p-4 animate-pulse"
              >
                <div className="h-4 bg-white/10 rounded w-20 mb-2" />
                <div className="h-6 bg-white/10 rounded w-16 mb-2" />
                <div className="h-3 bg-white/10 rounded w-14" />
              </div>
            ))}
          </div>
        ) : quotes.length === 0 ? (
          <div className="bg-[#0B0F19] rounded-xl border border-white/10 p-8 text-center text-gray-400">
            <p>Market data is not available right now.</p>
            <p className="text-sm mt-2">
              Configure ALPHA_VANTAGE_API_KEY in your environment for live data.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile & tablet: horizontal strip – swipe to see all, or auto-scroll ticker */}
            <div className="md:hidden overflow-x-auto scrollbar-hide -mx-4 px-4 touch-pan-x">
              <div className="flex gap-4 pb-2 min-w-max" style={{ scrollSnapType: "x proximity" }}>
                {quotes.map((q) => (
                  <div key={q.symbol} style={{ scrollSnapAlign: "start" }} className="shrink-0">
                    <QuoteCard q={q} />
                  </div>
                ))}
              </div>
            </div>
            {/* Desktop: grid */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="hidden md:grid md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4"
            >
              {quotes.map((q) => (
                <QuoteCard key={q.symbol} q={q} />
              ))}
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
}
