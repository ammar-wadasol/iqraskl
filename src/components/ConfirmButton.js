"use client";

import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";

// Submit button for a parent <form> that asks before submitting.
export default function ConfirmButton({ message, children, "aria-label": ariaLabel }) {
  const { pending } = useFormStatus();
  const iconOnly = children == null || children === false;

  return (
    <button
      type="submit"
      disabled={pending}
      aria-label={ariaLabel || (typeof children === "string" ? children : "Delete")}
      title={ariaLabel || (typeof children === "string" ? children : "Delete")}
      onClick={(e) => {
        if (!window.confirm(message)) e.preventDefault();
      }}
      className={`inline-flex items-center text-red-600 hover:text-red-700 disabled:opacity-50 ${
        iconOnly
          ? "rounded-md p-1.5 hover:bg-red-50"
          : "gap-1 text-xs hover:underline"
      }`}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {iconOnly ? null : pending ? "Removing…" : children}
    </button>
  );
}
