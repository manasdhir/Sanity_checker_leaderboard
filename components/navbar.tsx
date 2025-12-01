"use client";

import Image from "next/image";
import Link from "next/link";
import React from "react";
import { usePathname } from "next/navigation";

const Navbar = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 flex justify-between items-center p-4 bg-white dark:bg-black border-b border-gray-300 dark:border-gray-600">
      <div className="flex items-center">
        <Image
          src="/misaHub.png"
          alt="RARE-VISION 2026 Logo"
          width={70}
          height={70}
        />
        <div className="ml-3">
          <h1 className="text-xl font-bold text-black dark:text-white">
            RARE-VISION 2026
          </h1>
          <p className="text-xs text-gray-600 dark:text-gray-400">
            ICPR Competition
          </p>
        </div>
      </div>
      <div className="flex gap-6 text-base font-medium">
        <Link
          href="/"
          className={`text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors px-3 py-2 rounded-lg border ${
            pathname === "/"
              ? "border-black dark:border-white"
              : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
          }`}
        >
          Leaderboard
        </Link>
        <Link
          href="/submit"
          className={`text-black dark:text-white hover:text-gray-600 dark:hover:text-gray-400 transition-colors px-3 py-2 rounded-lg border ${
            pathname === "/submit"
              ? "border-black dark:border-white"
              : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"
          }`}
        >
          Submit Results
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
