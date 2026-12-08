"use client";

import { memo, useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";

type TradingViewCanvasProps = {
  symbol: string;
};

function TradingViewCanvasInner({ symbol }: TradingViewCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    setLoadError(false);
    container.innerHTML = "";

    const widgetSlot = document.createElement("div");
    widgetSlot.className = "tradingview-widget-container__widget";
    widgetSlot.style.height = "100%";
    widgetSlot.style.width = "100%";

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
      autosize: true,
      symbol,
      interval: "D",
      timezone: "Etc/UTC",
      theme: "dark",
      style: "1",
      locale: "en",
      backgroundColor: "#0e0e12",
      gridColor: "rgba(255, 255, 255, 0.05)",
      hide_top_toolbar: false,
      hide_side_toolbar: true,
      allow_symbol_change: false,
      calendar: false,
      support_host: "https://www.tradingview.com",
    });

    script.onerror = () => setLoadError(true);

    container.appendChild(widgetSlot);
    container.appendChild(script);

    return () => {
      container.innerHTML = "";
    };
  }, [symbol]);

  if (loadError) {
    return (
      <div className="h-[340px] w-full flex flex-col items-center justify-center gap-2 text-xs text-white/65 bg-black/30 px-4 text-center">
        <AlertCircle className="h-5 w-5 text-[#e8945a]" />
        <p>Unable to load live TradingView chart for {symbol}.</p>
        <p className="text-[11px] text-white/45">
          Check your internet connection or disable script/ad blockers for tradingview.com.
        </p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className="tradingview-widget-container h-[340px] w-full"
      style={{ height: "340px", width: "100%" }}
    />
  );
}

const TradingViewCanvas = memo(TradingViewCanvasInner);
export default TradingViewCanvas;
