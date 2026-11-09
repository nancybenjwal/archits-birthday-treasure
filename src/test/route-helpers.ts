import { act, fireEvent, screen, within } from "@testing-library/react";
import { vi } from "vitest";
export const routeClick = (name: string | RegExp) => fireEvent.click((screen.queryByRole("dialog") ? within(screen.getByRole("dialog")) : screen).getAllByRole("button", { name })[0]!);
export function arrangeRoute() {
  routeClick(/^Tile 2,/); routeClick("Swap"); routeClick(/^Tile 3,/);
  routeClick(/^Tile 2,/); routeClick(/Rotate right/);
  for (const tile of [3, 4, 5]) { routeClick(new RegExp(`^Tile ${tile},`)); routeClick(/Rotate left/); }
}
export function advanceRoute() { for (let i = 0; i < 17; i++) act(() => vi.advanceTimersByTime(500)); }
