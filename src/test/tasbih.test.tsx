import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { Tasbih } from "@/components/tasbih";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

it("adds a custom dhikr and restores its count after remounting", () => {
  const view = render(<Tasbih />);
  fireEvent.change(screen.getByPlaceholderText("اكتب الذكر هنا"), {
    target: { value: "سبحان الله وبحمده" },
  });
  fireEvent.click(screen.getByRole("button", { name: "إضافة الذكر" }));
  fireEvent.click(screen.getByRole("button", { name: /تسبيح، العدد الحالي/ }));
  view.unmount();
  render(<Tasbih />);
  expect(screen.getByRole("combobox")).toHaveValue("سبحان الله وبحمده");
  expect(screen.getByRole("button", { name: /تسبيح، العدد الحالي 1/ })).toBeInTheDocument();
});
