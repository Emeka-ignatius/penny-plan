import Link from "next/link"
import { Icons } from "@/components/ui/icons"
import MaxWidthWrapper from "@/components/shared/max-widthwrapper"
import Image from "next/image"

export function Footer() {
  return (
    <footer className="border-t ">
        <MaxWidthWrapper>
      <div className=" flex flex-col  items-center justify-between gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-4 px-4 md:flex-row md:gap-2 md:px-4">
          <Image
          width={100}
          height={100}
          src='/assets/penny-plan-trans.png'
          alt=""
          />
          <p className="text-center text-sm leading-loose md:text-left">
            Built by{" "}
            <a
              href="https://www.websync.com.ng/"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              websync
            </a>
            
            . The source code is available on{" "}
            <a
              href="https://github.com/emeka-ignatius/"
              target="_blank"
              rel="noreferrer"
              className="font-medium underline underline-offset-4"
            >
              GitHub
            </a>
            .
          </p>
          {new Date().getFullYear()} 
        </div>
        <div className="flex flex-col items-center gap-4 md:flex-row md:px-4 md:gap-2">
          <nav className="flex gap-4">
            <Link
              href="/"
              className="text-sm font-medium underline-offset-4 hover:underline"
            >
              Dashboard
            </Link>
            <Link
              href="/support"
              className="text-sm font-medium underline-offset-4 hover:underline"
            >
              Support
            </Link>
            <Link
              href="/privacy"
              className="text-sm font-medium underline-offset-4 hover:underline"
            >
              Privacy
            </Link>
            <Link
              href="/contact"
              className="text-sm font-medium underline-offset-4 hover:underline"
            >
              Contact
            </Link>
          </nav>
          <div className="flex gap-4">
            <Link
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
            >
              <Icons.gitHub className="h-4 w-4" />
            </Link>
            <Link
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
            >
              <Icons.twitter className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
      </MaxWidthWrapper>
    </footer>
  )
}

