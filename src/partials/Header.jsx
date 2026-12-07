
import React, { useState } from "react";

import SearchModal from "../components/ModalSearch";
import Notifications from "../components/DropdownNotifications";
import Help from "../components/DropdownHelp";
import UserMenu from "../components/DropdownProfile";
import ThemeToggle from "../components/ThemeToggle";

function Header({
  sidebarOpen,
  setSidebarOpen,
  variant = "default",
}) {
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const isSpecialVariant = variant === "v2" || variant === "v3";

  const headerClasses = `
    sticky top-0 z-30
    before:absolute before:inset-0 before:-z-10 before:backdrop-blur-md
    ${
      isSpecialVariant
        ? "before:bg-white/90 dark:before:bg-gray-900/90"
        : "before:bg-gray-100/90 dark:before:bg-gray-950/90"
    }
    ${
      isSpecialVariant
        ? "after:absolute after:inset-x-0 after:top-full after:-z-10 after:h-px after:bg-gray-200 dark:after:bg-gray-700/70"
        : "max-lg:shadow-sm"
    }
  `;

  return (
    <header className={headerClasses}>
      <div className="px-4 sm:px-6 lg:px-8">
        <div
          className={`
            flex h-16 items-center justify-between
            ${
              isSpecialVariant
                ? ""
                : "border-b border-gray-200 dark:border-gray-800"
            }
          `}
        >
          {/* LEFT SIDE */}
          <div className="flex min-w-0 items-center">
            {/* MOBILE SIDEBAR BUTTON */}
            <button
              type="button"
              className="
                inline-flex h-10 w-10 items-center justify-center
                rounded-xl text-gray-600 transition-colors
                hover:bg-gray-200/70 hover:text-gray-900
                focus:outline-none focus:ring-2 focus:ring-blue-500
                dark:text-gray-300 dark:hover:bg-gray-800
                dark:hover:text-white lg:hidden
              "
              aria-label={sidebarOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-controls="sidebar"
              aria-expanded={sidebarOpen}
              onClick={(e) => {
                e.stopPropagation();
                setSidebarOpen(!sidebarOpen);
              }}
            >
              <svg
                className="h-6 w-6 fill-current"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                {sidebarOpen ? (
                  <path d="M18.3 5.7a1 1 0 0 0-1.4 0L12 10.6 7.1 5.7a1 1 0 1 0-1.4 1.4l4.9 4.9-4.9 4.9a1 1 0 1 0 1.4 1.4l4.9-4.9 4.9 4.9a1 1 0 0 0 1.4-1.4L13.4 12l4.9-4.9a1 1 0 0 0 0-1.4Z" />
                ) : (
                  <>
                    <rect x="4" y="5" width="16" height="2" rx="1" />
                    <rect x="4" y="11" width="16" height="2" rx="1" />
                    <rect x="4" y="17" width="16" height="2" rx="1" />
                  </>
                )}
              </svg>
            </button>
          </div>

          {/* RIGHT SIDE */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">

            {/* SEARCH */}
            <div className="relative">
              <button
                type="button"
                className={`
                  flex h-10 w-10 items-center justify-center
                  rounded-xl transition-colors
                  focus:outline-none focus:ring-2 focus:ring-blue-500
                  ${
                    searchModalOpen
                      ? "bg-gray-200 text-gray-900 dark:bg-gray-800 dark:text-white"
                      : "text-gray-500 hover:bg-gray-200/70 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                  }
                `}
                onClick={(e) => {
                  e.stopPropagation();
                  setSearchModalOpen(true);
                }}
                aria-label="Ouvrir la recherche"
                aria-controls="search-modal"
                aria-expanded={searchModalOpen}
              >
                <svg
                  className="h-5 w-5 fill-current"
                  viewBox="0 0 16 16"
                  xmlns="http://www.w3.org/2000/svg"
                  aria-hidden="true"
                >
                  <path d="M7 14c-3.86 0-7-3.14-7-7s3.14-7 7-7 7 3.14 7 7-3.14 7-7 7ZM7 2C4.243 2 2 4.243 2 7s2.243 5 5 5 5-2.243 5-5-2.243-5-5-5Z" />
                  <path d="m13.314 11.9 2.393 2.393a.999.999 0 1 1-1.414 1.414L11.9 13.314a8.019 8.019 0 0 0 1.414-1.414Z" />
                </svg>
              </button>

              <SearchModal
                id="search-modal"
                searchId="search"
                modalOpen={searchModalOpen}
                setModalOpen={setSearchModalOpen}
              />
            </div>

            {/* NOTIFICATIONS */}
            <div className="flex h-10 w-10 items-center justify-center">
              <Notifications align="right" />
            </div>

            {/* HELP */}
            <div className="flex h-10 w-10 items-center justify-center">
              <Help align="right" />
            </div>

            {/* THEME */}
            <div className="flex h-10 w-10 items-center justify-center">
              <ThemeToggle />
            </div>

            {/* DIVIDER */}
            <div className="mx-1 hidden h-7 w-px bg-gray-200 dark:bg-gray-700 sm:block" />

            {/* USER PROFILE */}
            <UserMenu align="right" />
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
