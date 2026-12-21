import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Pagination from "./Pagination";

function setup(overrides: Partial<Parameters<typeof Pagination>[0]> = {}) {
  const onPageChange = vi.fn();
  render(
    <Pagination
      page={1}
      pageSize={10}
      totalCount={25}
      hasNext={true}
      isBusy={false}
      onPageChange={onPageChange}
      {...overrides}
    />
  );
  return { onPageChange };
}

describe("Pagination", () => {
  it("shows the page count and disables Previous on page 1", () => {
    setup();

    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeEnabled();
  });

  it("disables Next when the server says there is no next page", () => {
    setup({ page: 3, hasNext: false });

    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
  });

  it("asks for the right page when a button is clicked", async () => {
    const user = userEvent.setup();
    const { onPageChange } = setup({ page: 2 });

    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });
});