"use client";

import { toast } from "sonner";

// Simple mock/implementation of confirmDeleteToast if missing
export const confirmDeleteToast = async (onConfirm: () => Promise<void>, message: string = "Are you sure you want to delete this?") => {
  if (window.confirm(message)) {
    try {
      await onConfirm();
      toast.success("Deleted successfully");
    } catch (err: any) {
      toast.error(err.message || "Error deleting");
    }
  }
};

