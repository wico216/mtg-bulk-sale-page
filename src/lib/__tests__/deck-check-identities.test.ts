import { beforeEach, describe, expect, it, vi } from "vitest";
import type { PublicCard } from "@/lib/types";

const mocks = vi.hoisted(() => ({
  fetchCardsByScryfallIds: vi.fn(),
  fetchCardsByNames: vi.fn(),
}));

vi.mock("@/lib/scryfall", () => ({
  fetchCardsByScryfallIds: (...args: unknown[]) => mocks.fetchCardsByScryfallIds(...args),
  fetchCardsByNames: (...args: unknown[]) => mocks.fetchCardsByNames(...args),
}));

const { resolveDeckCheckIdentities } = await import("../deck-check");

function card(overrides: Partial<PublicCard> = {}): PublicCard {
  return {
    id: "e2e-045-normal-near_mint",
    name: "Counterspell",
    setCode: "e2e",
    setName: "E2E Masters",
    collectorNumber: "045",
    price: 2,
    condition: "near_mint",
    quantity: 1,
    colorIdentity: ["U"],
    imageUrl: null,
    backImageUrl: null,
    oracleText: "Counter target spell.",
    typeLine: "Instant",
    manaCost: "{U}{U}",
    manaValue: 2,
    rarity: "uncommon",
    finish: "normal",
    scryfallId: "inventory-counterspell",
    ...overrides,
  };
}

describe("deck-check identity resolution", () => {
  beforeEach(() => {
    mocks.fetchCardsByScryfallIds.mockReset();
    mocks.fetchCardsByNames.mockReset();
    mocks.fetchCardsByScryfallIds.mockResolvedValue(
      new Map([
        ["inventory-counterspell", { id: "inventory-counterspell", oracle_id: "oracle-counterspell" }],
        ["request-counterspell", { id: "request-counterspell", oracle_id: "oracle-counterspell" }],
      ]),
    );
    mocks.fetchCardsByNames.mockResolvedValue(new Map());
  });

  it("does not send unrelated inventory printings to Scryfall", async () => {
    const requests = [
      {
        id: "deck-0",
        name: "Counterspell",
        quantity: 1,
        section: "main" as const,
        scryfallId: "request-counterspell",
      },
    ];
    const inventory = [
      card(),
      ...Array.from({ length: 200 }, (_, index) =>
        card({
          id: `unrelated-${index}`,
          name: `Unrelated Card ${index}`,
          collectorNumber: String(index),
          scryfallId: `unrelated-scryfall-${index}`,
        }),
      ),
    ];

    const identities = await resolveDeckCheckIdentities(requests, inventory);

    expect(mocks.fetchCardsByScryfallIds).toHaveBeenCalledOnce();
    expect(mocks.fetchCardsByScryfallIds.mock.calls[0][0]).toEqual([
      "inventory-counterspell",
      "request-counterspell",
    ]);
    expect(identities.get("e2e-045-normal-near_mint")).toEqual({
      scryfallId: "inventory-counterspell",
      oracleId: "oracle-counterspell",
    });
  });
});
