import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import NavLinks from "@/components/NavLinks";
import AccountMenu from "@/components/AccountMenu";
import { getSession } from "@/lib/session";

// Admin routes read cookies/DB at request time — allow blocking (Cache Components).
export const instant = false;

export default function AdminLayout({ children }) {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2.5 sm:gap-4">
          <Link href="/" className="shrink-0" title="Iqra School Office">
            <Image
              src="/school-logo.png"
              alt="Iqra"
              width={40}
              height={40}
              className="size-9 object-contain sm:size-10"
              priority
            />
          </Link>
          <div className="min-w-0 flex-1">
            <NavLinks />
          </div>
          <Suspense fallback={<div className="size-9 shrink-0 rounded-md bg-slate-100" aria-hidden="true" />}>
            <AccountMenuSlot />
          </Suspense>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 space-y-6 px-4 py-6">{children}</main>
    </>
  );
}

async function AccountMenuSlot() {
  const session = await getSession();
  const roleLabel = session?.role === "user" ? "User" : "Admin";
  return <AccountMenu roleLabel={roleLabel} />;
}
