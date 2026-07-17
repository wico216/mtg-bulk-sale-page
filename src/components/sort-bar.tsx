"use client";

import { useMemo } from "react";
import {
  filterAndSortCards,
  type SortOption,
  useFilterStore,
} from "@/lib/store/filter-store";
import { groupCardVariants } from "@/lib/card-variants";
import type { PublicCard } from "@/lib/types";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "recent-desc", label: "Newest added" },
  { value: "name-asc", label: "Name (A–Z)" },
  { value: "name-desc", label: "Name (Z–A)" },
  { value: "price-desc", label: "Price (high → low)" },
  { value: "price-asc", label: "Price (low → high)" },
  { value: "set", label: "Set" },
  { value: "rarity", label: "Rarity" },
];

function IconSearch({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" strokeLinecap="round" />
    </svg>
  );
}

interface SortBarProps {
  cards?: PublicCard[];
}

export default function SortBar({ cards }: SortBarProps) {
  const allCards = useFilterStore((s) => s.allCards);
  const searchQuery = useFilterStore((s) => s.searchQuery);
  const setSearchQuery = useFilterStore((s) => s.setSearchQuery);
  const selectedColors = useFilterStore((s) => s.selectedColors);
  const selectedSets = useFilterStore((s) => s.selectedSets);
  const selectedRarities = useFilterStore((s) => s.selectedRarities);
  const selectedTypes = useFilterStore((s) => s.selectedTypes);
  const selectedFinishes = useFilterStore((s) => s.selectedFinishes);
  const priceRange = useFilterStore((s) => s.priceRange);
  const sortBy = useFilterStore((s) => s.sortBy);
  const setSortBy = useFilterStore((s) => s.setSortBy);
  const storeCardsMatchProps = useMemo(
    () =>
      cards !== undefined &&
      allCards.length === cards.length &&
      allCards.every((storeCard, index) => storeCard.id === cards[index]?.id),
    [allCards, cards],
  );
  const sourceCards = cards === undefined || storeCardsMatchProps ? allCards : cards;
  const filteredCount = groupCardVariants(
    filterAndSortCards(sourceCards, {
      searchQuery,
      selectedColors,
      selectedSets,
      selectedRarities,
      selectedTypes,
      selectedFinishes,
      priceRange,
      sortBy,
    }),
  ).length;

  return (
    <div
      className="wiko-sort-bar"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "16px 32px 0",
        gap: 16,
        flexWrap: "wrap",
      }}
    >
      <div className="wiko-sort-search" style={{ position: "relative", flex: "1 1 560px", minWidth: 220, maxWidth: 760 }}>
        <span
          style={{
            position: "absolute",
            left: 15,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--muted)",
          }}
        >
          <IconSearch />
        </span>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search cards or Scryfall syntax..."
          style={{
            width: "100%",
            padding: "10px 16px 10px 38px",
            border: "1px solid var(--border)",
            borderRadius: 999,
            background: "var(--surface)",
            color: "var(--ink)",
            fontSize: 13,
            fontFamily: "inherit",
            boxSizing: "border-box",
            outline: "none",
            transition: "border-color 0.15s ease, box-shadow 0.15s ease",
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor =
              "color-mix(in oklch, var(--accent) 70%, var(--border))";
            e.currentTarget.style.boxShadow =
              "0 0 0 3px color-mix(in oklch, var(--accent) 16%, transparent)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = "var(--border)";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>
      <div
        className="wiko-sort-meta"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 14,
          fontSize: 11,
          color: "var(--muted)",
          flexWrap: "wrap",
        }}
      >
        <span
          style={{
            fontVariantNumeric: "tabular-nums",
            fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          {filteredCount.toLocaleString()} {filteredCount === 1 ? "card" : "cards"} in stock
        </span>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
              letterSpacing: "0.08em",
              textTransform: "uppercase",
            }}
          >
            Sort
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            style={{
              background: "var(--surface)",
              color: "var(--ink)",
              border: "1px solid var(--border)",
              padding: "7px 10px",
              fontSize: 12,
              borderRadius: 9,
              fontFamily: "inherit",
            }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}
