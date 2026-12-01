import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { WhatsAppContact } from "./WhatsAppContact";

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-01T12:00:00Z"));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  localStorage.clear();
});

it("opens the company WhatsApp and blocks repeat openings for 30 seconds, including after remount", () => {
  const view = render(
    <MemoryRouter>
      <WhatsAppContact />
    </MemoryRouter>,
  );
  const link = screen.getByRole("link");
  expect(link.getAttribute("href")).toMatch(
    /^https:\/\/wa.me\/5492664320295\?text=/,
  );
  // Prevent external navigation while exercising the handler.
  link.addEventListener("click", (event) => event.preventDefault(), {
    once: true,
  });
  fireEvent.click(link);
  expect(link).toHaveAttribute("aria-disabled", "true");
  expect(fireEvent.click(link)).toBe(false);
  view.unmount();
  render(
    <MemoryRouter>
      <WhatsAppContact />
    </MemoryRouter>,
  );
  expect(screen.getByRole("link")).toHaveAttribute("aria-disabled", "true");
  act(() => vi.advanceTimersByTime(30_000));
  expect(screen.getByRole("link")).toHaveAttribute("aria-disabled", "false");
});

it("does not appear in the administrative panel", () => {
  render(
    <MemoryRouter initialEntries={["/admin"]}>
      <WhatsAppContact />
    </MemoryRouter>,
  );
  expect(screen.queryByRole("link")).not.toBeInTheDocument();
});
