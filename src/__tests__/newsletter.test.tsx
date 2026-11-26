import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Newsletter } from "@/components/Newsletter";
import { validateEmail } from "@/lib/validation";

describe("validateEmail", () => {
  it.each([
    ["", false],
    ["nope", false],
    ["a@b", false],
    ["  Hello@Nitro.io ", true],
  ])("%p → valid=%p", (input, valid) => {
    expect(validateEmail(input).ok).toBe(valid);
  });

  it("normalises the address", () => {
    expect(validateEmail("  Hi@Example.COM ")).toEqual({ ok: true, email: "hi@example.com" });
  });
});

describe("<Newsletter />", () => {
  afterEach(() => jest.restoreAllMocks());

  it("shows an inline error and does not call the API for bad input", async () => {
    const fetchSpy = jest.fn();
    global.fetch = fetchSpy as unknown as typeof fetch;
    render(<Newsletter />);

    await userEvent.type(screen.getByLabelText(/get drops/i), "not-an-email");
    await userEvent.click(screen.getByRole("button", { name: /subscribe/i }));

    expect(screen.getByRole("alert")).toHaveTextContent(/doesn.t look right/i);
    expect(screen.getByLabelText(/get drops/i)).toHaveAttribute("aria-invalid", "true");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("posts to /api/subscribe and shows the success message", async () => {
    const fetchSpy = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, message: "You're on the list!" }),
    });
    global.fetch = fetchSpy as unknown as typeof fetch;
    render(<Newsletter />);

    await userEvent.type(screen.getByLabelText(/get drops/i), "fan@nitro.io");
    await userEvent.click(screen.getByRole("button", { name: /subscribe/i }));

    expect(await screen.findByText("You're on the list!")).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledWith(
      "/api/subscribe",
      expect.objectContaining({ method: "POST", body: JSON.stringify({ email: "fan@nitro.io" }) }),
    );
    expect(screen.getByLabelText(/get drops/i)).toHaveValue("");
  });
});
