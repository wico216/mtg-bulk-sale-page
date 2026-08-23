# Quick Fix Plan: Deck Check “Failed to fetch”

**Date:** 2026-08-23
**Branch:** `fix/deck-check-fetch-timeout`

## Scope lock

- **Project:** Bound Spellbinder deck-check identity work.
- **Goal:** A public Moxfield link returns the existing deck-match result without a minute-long Scryfall pass over unrelated Spellbook inventory.
- **Non-goals:** No deck-check redesign, database migration, inventory mutation, release/merge, or generic Moxfield scraper rewrite.
- **Safety constraints:** Keep the public `PublicCard` boundary; do not expose binder/admin data; preserve exact cart IDs and result classification; work from `origin/main` in an isolated branch.
- **Success proof:** The user’s deck keeps the same 81 requested cards and 13 same-name matches; a regression proves unrelated inventory IDs are not sent to Scryfall; focused tests, typecheck, unit suite, lint, build, and deck-check E2E/proof pass.

## Discovery

- `/api/deck-check` loads public inventory, imports Moxfield, then calls `resolveDeckCheckIdentities`.
- `resolveDeckCheckIdentities` currently submits every public inventory `scryfallId` plus request IDs to Scryfall `/cards/collection`.
- The user’s deck reproducibly returns HTTP 200 but takes 70–72 seconds. All 13 matched rows use the same normalized name as the requested card; the expensive global oracle-identity pass does not contribute a match for this deck.
- Moxfield’s public API is Cloudflare-sensitive, but production successfully imports this deck. The observed failure is therefore not an invalid link; the fragile, long request is the actionable defect.
- No schema or permission change is required.

## Slice 1 — Bounded identity resolution

1. Add a focused unit regression around `resolveDeckCheckIdentities` with one relevant inventory card and many unrelated cards.
2. Verify RED: current code sends unrelated inventory IDs to `fetchCardsByScryfallIds`.
3. Limit inventory identity lookup candidates to exact request Scryfall IDs and normalized same-name cards; request IDs/names can still enrich request identities.
4. Keep `matchDeckToInventory`’s explicit oracle-identity behavior intact when identities are available.
5. Verify GREEN and run the broader gates.

## Tradeoff

Cross-name oracle aliases (for example, a mechanically equivalent Universes Within/reskin card with a different printed name) cannot justify resolving every inventory printing on every public request. The matcher continues to support such aliases when identity data is available, but this quick fix prioritizes reliable same-name/exact deck checking. Persisting `oracle_id` with inventory is the correct future enhancement if cross-name alias matching must be comprehensive without live global Scryfall scans.

## Rollback

Before merge/release, rollback is branch deletion. After an approved release, rollback is Vercel rollback to the production deployment immediately preceding the fix.
