"use client";

import Link from "next/link";

interface CartSummaryBarProps {
  totalItems: number;
  totalPrice: number;
}

export default function CartSummaryBar({
  totalItems,
  totalPrice,
}: CartSummaryBarProps) {
  return (
    <div
      className="wiko-cart-summary-bar wiko-gilt-edge wiko-gilt-edge--top"
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 40,
        borderTop: "1px solid var(--border)",
        background: "color-mix(in oklab, var(--surface) 88%, transparent)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        padding: "14px 16px",
      }}
    >
      <div
        className="wiko-cart-summary-inner"
        style={{
          maxWidth: 780,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div className="wiko-cart-summary-total" style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
          <span
            style={{
              fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
              fontSize: 10,
              color: "var(--muted)",
            }}
          >
            {totalItems} {totalItems === 1 ? "card" : "cards"} · Subtotal
          </span>
          <span
            style={{
              fontFamily: "var(--font-display)",
              fontSize: 26,
              fontWeight: 440,
              color: "var(--gold)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            ${totalPrice.toFixed(2)}
          </span>
        </div>
        <Link
          className="wiko-cart-checkout-link"
          href="/checkout"
          style={{
            background: "var(--accent)",
            color: "var(--accent-fg)",
            padding: "12px 26px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
            letterSpacing: "0.02em",
            textDecoration: "none",
            fontFamily: "inherit",
            boxShadow: "0 6px 18px color-mix(in oklch, var(--accent) 25%, transparent)",
          }}
        >
          Proceed to checkout
        </Link>
      </div>
    </div>
  );
}
