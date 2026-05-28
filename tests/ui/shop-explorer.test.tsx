import { render, screen } from "@testing-library/react";
import React from "react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopExplorer } from "@/components/shop-explorer";
import { sampleShops } from "@/lib/sample-data";

describe("ShopExplorer", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("filters shops, selects a pin/list item, and shows anonymous review fields", async () => {
    const user = userEvent.setup();
    render(<ShopExplorer initialShops={sampleShops} />);

    expect(screen.getByText("FoodMap Petaling Jaya")).toBeInTheDocument();
    expect(screen.getByText(/OpenStreetMap contributors/i)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Category"), "Cafe");
    expect(screen.getByRole("button", { name: /Bean Brothers PJ/i })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Village Park/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Bean Brothers PJ/i }));
    expect(screen.getByRole("heading", { name: "Bean Brothers PJ" })).toBeInTheDocument();
    expect(screen.getByLabelText("Review rating")).toBeInTheDocument();
    expect(screen.getByLabelText("Your review")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Submit for moderation" })).toBeInTheDocument();
  });

  it("submits anonymous reviews to the selected shop endpoint", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ message: "Thanks. Your review is pending moderation." }), {
        status: 201,
        headers: { "content-type": "application/json" },
      }),
    );
    render(<ShopExplorer initialShops={sampleShops} />);

    await user.type(screen.getByLabelText("Your review"), "Excellent kopi and a calm space.");
    await user.click(screen.getByRole("button", { name: "Submit for moderation" }));

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/shops/demo-restaurant-1/reviews",
      expect.objectContaining({ method: "POST" }),
    );
    expect(await screen.findByText(/pending moderation/i)).toBeInTheDocument();
  });
});
