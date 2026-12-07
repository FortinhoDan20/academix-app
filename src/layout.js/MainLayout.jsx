
import React, { useEffect, useState } from "react";
import Sidebar from "../partials/Sidebar";
import Header from "../partials/Header";
import { Outlet } from "react-router-dom";
import Banner from "../partials/Banner";

const MainLayout = () => {
  // Sidebar ouverte par défaut sur desktop
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth >= 1024
  );

  // Ajustement de la sidebar selon la taille de l'écran
  useEffect(() => {
    const handleResize = () => {
      setSidebarOpen(window.innerWidth >= 1024);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="
      flex h-screen overflow-hidden
      bg-gray-100 text-gray-900
      transition-colors duration-300
      dark:bg-gray-950 dark:text-gray-100
    ">
      {/* SIDEBAR */}
      <Sidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* MAIN CONTAINER */}
      <div className="
        relative flex min-w-0 flex-1 flex-col
        overflow-x-hidden overflow-y-auto
        bg-gray-100 transition-colors duration-300
        dark:bg-gray-950
      ">

        {/* HEADER */}
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* MAIN CONTENT */}
        <main className="grow">
          <div className="
            mx-auto w-full max-w-9xl
            px-4 py-6 sm:px-6 sm:py-8 lg:px-8
            transition-colors duration-300
          ">
            <Outlet />
          </div>
        </main>

        {/* BANNER */}
        <Banner />
      </div>
    </div>
  );
};

export default MainLayout;