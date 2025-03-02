"use client";
import { ChevronDown, ChevronUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import React from "react";

export default function BaseDropNav({
  children,
}: {
  children?: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = React.useState(false);
  const pathName = usePathname();
  const check = [
    pathName === "/dashboard",
    pathName === "/expenses",
    pathName === "/goals",
    pathName === "/trends",
    pathName === "/settings",
  ];

  const closeNav = pathName === "/";

  const onClickOpen = () => {
    setIsOpen(true);
  };
  const onClickClose = () => {
    setIsOpen(!isOpen);
  };

  //   if (!check) {
  //     setIsOpen(false);
  //   }

  return (
    <div
      className={`md:hidden inline ${check.includes(true) ? "hidden" : "inline"} `}
    >
      <div onClick={onClickOpen} className=" p-[10px] rounded-md bg-[#C2410C] ">
        <ChevronDown />
      </div>
      <div
        className={`absolute top-0 w-full rounded-b-[10px] left-0 bg-secondary overflow-clip ${isOpen || closeNav ? " h-[300px] " : "  h-0 "} `}
      >
        <div className=" pl-[30px] pt-[20px] absolute ">
          <Link href="/" className=" flex shrink-0">
            <Image
              width={100}
              height={100}
              src="/assets/penny-plan-trans.png"
              alt=""
              className="w-auto h-8"
            />
          </Link>
        </div>
        <div
          onClick={onClickClose}
          className=" absolute right-0 mt-[20px] mr-[30px] p-[10px] rounded-md bg-[#C2410C] "
        >
          <ChevronUp />
        </div>
        <div className=" pl-[30px] pt-[70px] left-0 absolute">{children}</div>
      </div>
    </div>
  );
}
