"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CircleUserRound, LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";

export default function AccountMenu({ roleLabel = "Admin" }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        className="btn inline-flex size-9 items-center justify-center p-0"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        title="Account"
        onClick={() => setOpen((value) => !value)}
      >
        <CircleUserRound className="size-5" aria-hidden="true" />
        <span className="sr-only">Account menu</span>
      </button>
      {open ? (
        <div
          id={menuId}
          role="menu"
          className="absolute right-0 z-40 mt-2 w-44 overflow-hidden rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          <p className="px-3 py-2 text-xs font-medium tracking-wide text-slate-500 uppercase">
            {roleLabel}
          </p>
          <form action={logout}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <LogOut className="size-4 shrink-0" aria-hidden="true" />
              Sign out
            </button>
          </form>
        </div>
      ) : null}
    </div>
  );
}
