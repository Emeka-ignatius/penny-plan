import Image from "next/image";
import Link from "next/link";
import { cookies } from "next/headers";
import { hasSessionCookie } from "@/lib/session";
import { LINKS } from "./parts";

const ANCHORS = [
  { href: "#how", label: "How it works" },
  { href: "#trust", label: "Privacy" },
  { href: "#orgs", label: "For organisations" },
];

/** The top bar of the landing page. Signed-in visitors are offered their diary instead of sign-up. */
export async function LandingNav() {
  const jar = await cookies();
  const session = hasSessionCookie((name) => jar.get(name));
  return (
    <nav className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-4 py-6">
      <Link href="/" aria-label="PennyPlan home" className="flex shrink-0">
        <Image src="/assets/penny-plan-trans.png" alt="PennyPlan" width={150} height={44} priority className="h-9 w-auto" />
      </Link>
      <div className="flex flex-wrap items-center gap-6 text-[15px]">
        {ANCHORS.map((a) => (
          <a key={a.href} href={a.href} className="hidden text-slate-300 hover:text-white md:inline">
            {a.label}
          </a>
        ))}
        {session ? (
          <a href="/app" className="rounded-xl bg-orange-700 px-5 py-3 font-semibold text-white hover:bg-orange-800">
            My diary
          </a>
        ) : (
          <>
            <a href={LINKS.signIn} className="font-semibold text-white">
              Log in
            </a>
            <a href={LINKS.signUp} className="rounded-xl bg-orange-700 px-5 py-3 font-semibold text-white hover:bg-orange-800">
              Start free
            </a>
          </>
        )}
      </div>
    </nav>
  );
}
