import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { vi } from "vitest";
import Pricing from "../pages/Pricing";
import * as api from "../services/api";

describe("Pricing page", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  test("renders all three credit plans", () => {
    render(
      <MemoryRouter>
        <Pricing />
      </MemoryRouter>,
    );

    expect(screen.getByText("Starter")).toBeInTheDocument();
    expect(screen.getByText("Popular")).toBeInTheDocument();
    expect(screen.getByText("Pro Learner")).toBeInTheDocument();
  });

  test("shows error message if checkout request fails", async () => {
    vi.spyOn(api, "createCreditOrder").mockRejectedValue(
      new Error("Stripe unavailable"),
    );

    render(
      <MemoryRouter>
        <Pricing />
      </MemoryRouter>,
    );

    const user = userEvent.setup();
    const buyButtons = screen.getAllByRole("button", { name: /buy now/i });
    await user.click(buyButtons[0]);

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent("Stripe unavailable");
    });
  });
});
