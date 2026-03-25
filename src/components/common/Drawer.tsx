"use client";

import { X } from "lucide-react";
import React from "react";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  className?: string;
  description?: string;
  width?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
  side?: "left" | "right";
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  width = "md",
  side = "right",
  children,
  footer,
}: DrawerProps) {
  if (!open) return null;

  const widthClass = {
    sm: "w-[90vw] md:w-[420px]",
    md: "w-[80vw] md:w-[630px]",
    lg: "w-[95vw] md:w-[900px] lg:w-[1100px] xl:w-[1300px]",
    xl: "w-[97vw] md:w-[1000px] lg:w-[1200px] xl:w-[1400px]",
    "2xl": "w-[98vw] md:w-[1200px] lg:w-[1400px] xl:w-[1600px]",
    full: "w-screen",
  }[width];

  const sideClass = side === "left"
    ? "left-0 border-r border-gray-200 slide-in-from-left rounded-r-2xl"
    : "right-0 border-l border-gray-200 slide-in-from-right rounded-l-2xl";

  return (
    <>

      <div
        className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            onClose();
          }
        }}
      />


      <div
        className={`
          fixed top-0 z-50 h-full
          ${sideClass}
          ${widthClass}
          bg-[#F8FAFF]
          shadow-2xl
          flex flex-col
          animate-in duration-300
        `}
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"

      >
        {/* ================= HEADER ================= */}
        <div className="
          px-5 py-2.5 border-b-2 border-blue-200
          flex items-start justify-between
        ">
          <div className="flex items-start gap-3">
            {/* ICON SLOT (from title JSX) */}
            {title}
          </div>

          <button
            onClick={onClose}
            className="
              p-2 rounded-lg
              text-gray-400 hover:text-gray-600
              transition
            "
          >
            <X className="w-5 h-5 text-gray-500 hover:text-gray-600" />
          </button>
        </div>

        {/* ================= BODY ================= */}
        <div className="flex-1 overflow-y-auto">
          <div className="min-h-full">
            {children}
          </div>
        </div>

        {/* ================= FOOTER ================= */}
        {footer && (
          <div className="
            px-6 py-4
            bg-white
            border-t border-[#DCEAFF]
            flex justify-end gap-3
          ">
            {footer}
          </div>
        )}
      </div>
    </>
  );
}
