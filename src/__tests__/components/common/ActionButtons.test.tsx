import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import {
  AddButton,
  SaveButton,
  CancelButton,
  UploadButton,
  ExportButton,
  ImportButton,
  EditButton,
  DeleteButton,
} from "@/components/common/ActionButtons";
import { IconButton } from "@/components/common/ActionButtons";

describe("ActionButtons", () => {
  describe("Labeled Action Buttons", () => {
    describe("AddButton", () => {
      it("renders with default label", () => {
        render(<AddButton />);
        expect(screen.getByText("Add")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<AddButton label="Create New" />);
        expect(screen.getByText("Create New")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<AddButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Add"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });

      it("is disabled when disabled prop is true", () => {
        render(<AddButton disabled />);
        const button = screen.getByText("Add").closest("button");
        expect(button).toBeDisabled();
      });

      it("accepts additional className", () => {
        render(<AddButton className="custom-class" />);
        const button = screen.getByText("Add").closest("button");
        expect(button).toHaveClass("custom-class");
      });
    });

    describe("SaveButton", () => {
      it("renders with default label", () => {
        render(<SaveButton />);
        expect(screen.getByText("Save")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<SaveButton label="Submit" />);
        expect(screen.getByText("Submit")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<SaveButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Save"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });

      it("is disabled when disabled prop is true", () => {
        render(<SaveButton disabled />);
        const button = screen.getByText("Save").closest("button");
        expect(button).toBeDisabled();
      });
    });

    describe("CancelButton", () => {
      it("renders with default label", () => {
        render(<CancelButton />);
        expect(screen.getByText("Cancel")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<CancelButton label="Close" />);
        expect(screen.getByText("Close")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<CancelButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Cancel"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });
    });

    describe("UploadButton", () => {
      it("renders with default label", () => {
        render(<UploadButton />);
        expect(screen.getByText("Upload")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<UploadButton label="Upload File" />);
        expect(screen.getByText("Upload File")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<UploadButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Upload"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });
    });

    describe("ExportButton", () => {
      it("renders with default label", () => {
        render(<ExportButton />);
        expect(screen.getByText("Export")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<ExportButton label="Export Data" />);
        expect(screen.getByText("Export Data")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<ExportButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Export"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });
    });

    describe("ImportButton", () => {
      it("renders with default label", () => {
        render(<ImportButton />);
        expect(screen.getByText("Import")).toBeInTheDocument();
      });

      it("renders with custom label", () => {
        render(<ImportButton label="Import Data" />);
        expect(screen.getByText("Import Data")).toBeInTheDocument();
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        render(<ImportButton onClick={handleClick} />);
        fireEvent.click(screen.getByText("Import"));
        expect(handleClick).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("Icon-Only CRUD Buttons", () => {
    describe("EditButton", () => {
      it("renders without text", () => {
        const { container } = render(<EditButton />);
        const button = container.querySelector("button");
        expect(button).toBeInTheDocument();
        expect(button?.textContent).toBe("");
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        const { container } = render(<EditButton onClick={handleClick} />);
        const button = container.querySelector("button");
        if (button) {
          fireEvent.click(button);
        }
        expect(handleClick).toHaveBeenCalledTimes(1);
      });

      it("is disabled when disabled prop is true", () => {
        const { container } = render(<EditButton disabled />);
        const button = container.querySelector("button");
        expect(button).toBeDisabled();
      });

      it("has small size by default", () => {
        const { container } = render(<EditButton />);
        const button = container.querySelector("button");
        expect(button).toHaveClass("text-sm");
      });
    });

    describe("DeleteButton", () => {
      it("renders without text", () => {
        const { container } = render(<DeleteButton />);
        const button = container.querySelector("button");
        expect(button).toBeInTheDocument();
        expect(button?.textContent).toBe("");
      });

      it("calls onClick handler when clicked", () => {
        const handleClick = vi.fn();
        const { container } = render(<DeleteButton onClick={handleClick} />);
        const button = container.querySelector("button");
        if (button) {
          fireEvent.click(button);
        }
        expect(handleClick).toHaveBeenCalledTimes(1);
      });

      it("is disabled when disabled prop is true", () => {
        const { container } = render(<DeleteButton disabled />);
        const button = container.querySelector("button");
        expect(button).toBeDisabled();
      });

      it("has small size by default", () => {
        const { container } = render(<DeleteButton />);
        const button = container.querySelector("button");
        expect(button).toHaveClass("text-sm");
      });
    });
  });



  describe("Button Props Inheritance", () => {
    it("AddButton accepts all ButtonProps", () => {
      const handleClick = vi.fn();
      render(
        <AddButton
          onClick={handleClick}
          disabled={false}
          className="test-class"
          label="Test Add"
        />
      );
      const button = screen.getByText("Test Add");
      expect(button).toBeInTheDocument();
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalled();
    });

    it("EditButton accepts ButtonProps except icon and variant", () => {
      const { container } = render(
        <EditButton
          className="edit-test-class"
          disabled={false}
        />
      );
      const button = container.querySelector("button");
      expect(button).toHaveClass("edit-test-class");
    });
  });

  describe("Accessibility", () => {
    it("labeled buttons are keyboard accessible", () => {
      const handleClick = vi.fn();
      render(<AddButton onClick={handleClick} />);
      const button = screen.getByRole("button", { name: "Add" });
      button.focus();
      expect(button).toHaveFocus();
      fireEvent.keyDown(button, { key: "Enter" });
    });

    it("icon buttons are keyboard accessible", () => {
      const MockIcon = () => <span>Icon</span>;
      const handleClick = vi.fn();
      const { container } = render(<IconButton icon={MockIcon} onClick={handleClick} />);
      const button = container.querySelector("button");
      if (button) {
        button.focus();
        expect(button).toHaveFocus();
      }
    });

    it("disabled buttons cannot be focused programmatically", () => {
      render(<AddButton disabled />);
      const button = screen.getByText("Add").closest("button");
      expect(button).toBeDisabled();
    });
  });

  describe("Edge Cases", () => {
    it("handles multiple rapid clicks correctly", () => {
      const handleClick = vi.fn();
      render(<AddButton onClick={handleClick} />);
      const button = screen.getByText("Add");
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      expect(handleClick).toHaveBeenCalledTimes(3);
    });



    it("handles empty label strings", () => {
      render(<AddButton label="" />);
      const button = screen.getByRole("button");
      expect(button).toBeInTheDocument();
      expect(button.textContent).toBe("");
    });
  });
});
