"use client";

import type { MouseEvent } from "react";

interface DestructiveSubmitProps {
  label: string;
  confirmMessage: string;
  className?: string;
}

export function DestructiveSubmit({ label, confirmMessage, className }: DestructiveSubmitProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (!window.confirm(confirmMessage)) {
      event.preventDefault();
    }
  }

  return (
    <button type="submit" onClick={handleClick} className={className ?? "rounded-2xl bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100"}>
      {label}
    </button>
  );
}
