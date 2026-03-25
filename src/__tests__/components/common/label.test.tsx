
import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import { Label } from "@/components/common/label";

describe("Label Component", () => {
  it("renders label text", () => {
    render(<Label>Test Label</Label>);
    expect(screen.getByText("Test Label")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    const { container } = render(<Label className="custom-class">Test Label</Label>);
    expect(container.firstChild).toHaveClass("custom-class");
  });

  it("forwards props to label element", () => {
    render(<Label htmlFor="test-input">Input Label</Label>);
    const label = screen.getByText("Input Label");
    expect(label).toHaveAttribute("for", "test-input");
  });
});
