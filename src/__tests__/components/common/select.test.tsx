
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/common/select";

// Mock PointerEvent since it's not implemented in JSDOM
class MockPointerEvent extends Event {
  button: number;
  ctrlKey: boolean;
  pointerType: string;

  constructor(type: string, props: PointerEventInit) {
    super(type, props);
    this.button = props.button || 0;
    this.ctrlKey = props.ctrlKey || false;
    this.pointerType = props.pointerType || "mouse";
  }
}

// Stub the global PointerEvent
window.PointerEvent = MockPointerEvent as any;

// Mock window.HTMLElement.prototype.scrollIntoView
window.HTMLElement.prototype.scrollIntoView = vi.fn();

// Mock releasePointerCapture
window.HTMLElement.prototype.releasePointerCapture = vi.fn();

// Mock hasPointerCapture
window.HTMLElement.prototype.hasPointerCapture = vi.fn();


describe("Select Component", () => {
  it("renders trigger with placeholder", () => {
    render(
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
    );

    expect(screen.getByText("Select a fruit")).toBeInTheDocument();
  });

  it("opens content on click and selects an item", async () => {
    const handleValueChange = vi.fn();

    render(
      <Select onValueChange={handleValueChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
          <SelectItem value="banana">Banana</SelectItem>
        </SelectContent>
      </Select>
    );

    // Open dropdown
    fireEvent.pointerDown(screen.getByText("Select a fruit"), { button: 0, pointerType: 'mouse' });

    // Check if options are visible
    // Note: Radix UI renders content in a Portal, so it might be outside the main container
    // We can query by role 'option'
    expect(screen.getByText("Apple")).toBeInTheDocument();
    expect(screen.getByText("Banana")).toBeInTheDocument();

    // Select 'Apple'
    fireEvent.click(screen.getByText("Apple"));

    // Check if onChange was called
    expect(handleValueChange).toHaveBeenCalledWith("apple");

    // Check if the value is updated in the trigger (Shadcn SelectValue updates automatically)
    expect(screen.getByText("Apple")).toBeInTheDocument();
  });

  it("renders disabled state", () => {
    render(
      <Select disabled>
        <SelectTrigger>
          <SelectValue placeholder="Select a fruit" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="apple">Apple</SelectItem>
        </SelectContent>
      </Select>
    );

    const trigger = screen.getByRole("combobox");
    expect(trigger).toBeDisabled();
  });
});
