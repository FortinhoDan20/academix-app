
import React, { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Building2,
  Users,
  GraduationCap,
  CreditCard,
  School,
  Settings,
  UserRound,
  LogOut,
  ChevronDown,
  PanelLeftClose,
  PanelLeftOpen,
  ShieldCheck,
  History,
  CircleDollarSign,
  BarChart3,
  Wallet,
  ClipboardList,
  BookOpen,
  Layers,
  DoorOpen,
  Receipt,
  FileText,
  Menu,
  X,
} from "lucide-react";

/* ================= ROLES ================= */
const ROLE = {
  SUPER_ADMIN: "super_admin",
  PROMOTER: "promoter",
  ADMIN: "admin",
  MANAGER: "manager",
  CAISSIER: "caissier",
  SECRETAIRE: "secretaire",
};

/* ================= NORMALIZE ROLE ================= */
const normalizeRole = (value) => {
  const role = String(value || "").trim().toLowerCase();

  if (role === "secretariat" || role === "secrétaire") {
    return ROLE.SECRETAIRE;
  }

  if (role === "caisse" || role === "cashier") {
    return ROLE.CAISSIER;
  }

  if (role === "promoteur") {
    return ROLE.PROMOTER;
  }

  return role;
};

/* ================= SIDEBAR ITEM ================= */
function SidebarItem({ to, label, icon: Icon, collapsed, onNavigate }) {
  return (
    <NavLink
      end
      to={to}
      onClick={onNavigate}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all duration-200 ${
          isActive
            ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`
      }
    >
      {({ isActive }) => (
        <>
          <Icon
            size={20}
            strokeWidth={1.8}
            className={`shrink-0 ${
              isActive
                ? "text-white"
                : "text-slate-400 group-hover:text-white"
            }`}
          />

          {!collapsed && (
            <span className="truncate text-sm font-medium">{label}</span>
          )}
        </>
      )}
    </NavLink>
  );
}

/* ================= SIDEBAR GROUP ================= */
function SidebarGroup({
  label,
  icon: Icon,
  items,
  collapsed,
  pathname,
  onNavigate,
}) {
  const active = items.some(
    (item) =>
      pathname === item.to || pathname.startsWith(`${item.to}/`)
  );

  const [open, setOpen] = useState(active);

  useEffect(() => {
    if (active) setOpen(true);
  }, [active]);

  return (
    <div className="mb-1">
      <button
        type="button"
        title={collapsed ? label : undefined}
        onClick={() => (collapsed ? undefined : setOpen((v) => !v))}
        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 transition-colors ${
          active
            ? "bg-slate-800 text-white"
            : "text-slate-400 hover:bg-slate-800 hover:text-white"
        }`}
      >
        <span className="flex min-w-0 items-center gap-3">
          <Icon
            size={20}
            strokeWidth={1.8}
            className={`shrink-0 ${
              active
                ? "text-blue-400"
                : "text-slate-400 group-hover:text-white"
            }`}
          />

          {!collapsed && (
            <span className="truncate text-sm font-medium">{label}</span>
          )}
        </span>

        {!collapsed && (
          <ChevronDown
            size={16}
            className={`shrink-0 transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
          />
        )}
      </button>

      {!collapsed && (
        <div
          className={`grid transition-all duration-200 ${
            open
              ? "grid-rows-[1fr] opacity-100"
              : "grid-rows-[0fr] opacity-0"
          }`}
        >
          <div className="overflow-hidden">
            <div className="ml-5 mt-1 space-y-1 border-l border-slate-700 py-1 pl-3">
              {items.map((item) => (
                <NavLink
                  key={item.to}
                  end
                  to={item.to}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `block rounded-lg px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? "bg-slate-800/80 font-medium text-blue-400"
                        : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ================= SIDEBAR ================= */
function Sidebar({ sidebarOpen, setSidebarOpen, variant = "default" }) {
  const location = useLocation();
  const pathname = location.pathname;

  const sidebar = useRef(null);
  const trigger = useRef(null);

  const authState = useSelector((state) => state.auth);
  const user = authState?.user?.user || authState?.user || {};
  const role = normalizeRole(user?.role);

  const [expanded, setExpanded] = useState(() => {
    try {
      const saved = localStorage.getItem("sidebar-expanded");
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });

  /* ================= CLOSE OUTSIDE ================= */
  useEffect(() => {
    const handler = (event) => {
      if (
        !sidebar.current ||
        !trigger.current ||
        !sidebarOpen ||
        sidebar.current.contains(event.target) ||
        trigger.current.contains(event.target)
      ) {
        return;
      }

      setSidebarOpen(false);
    };

    document.addEventListener("mousedown", handler);

    return () => document.removeEventListener("mousedown", handler);
  }, [sidebarOpen, setSidebarOpen]);

  /* ================= ESCAPE KEY ================= */
  useEffect(() => {
    const handler = (event) => {
      if (event.key === "Escape" && sidebarOpen) {
        setSidebarOpen(false);
      }
    };

    document.addEventListener("keydown", handler);

    return () => document.removeEventListener("keydown", handler);
  }, [sidebarOpen, setSidebarOpen]);

  /* ================= SIDEBAR EXPANSION ================= */
  useEffect(() => {
    try {
      localStorage.setItem("sidebar-expanded", String(expanded));
    } catch {}

    document.body.classList.toggle("sidebar-expanded", expanded);

    return () => document.body.classList.remove("sidebar-expanded");
  }, [expanded]);

  const closeMobile = () => {
    if (window.innerWidth < 1024) {
      setSidebarOpen(false);
    }
  };

  /* ================= ROLE CHECKS ================= */
  const isSuperAdmin = role === ROLE.SUPER_ADMIN;
  const isPromoter = role === ROLE.PROMOTER;
  const isAdmin = role === ROLE.ADMIN;
  const isManager = role === ROLE.MANAGER;
  const isCaissier = role === ROLE.CAISSIER;
  const isSecretaire = role === ROLE.SECRETAIRE;

  /* ================= PLATFORM MENUS ================= */
  const platformDashboard = [
    { to: "/statistique-global", label: "Statistique globale" },
    { to: "/statistique-academix", label: "Statistique Academix" },
    { to: "/statistique-par-école", label: "Statistique par école" },
    { to: "/statistique-financiere", label: "Statistique financière" },
  ];

  const platformFinance = [
    { to: "/rapport-entreprise", label: "Rapport plateforme" },
  ];

  const platformSchools = [
    { to: "/list-school", label: "Liste des écoles" },
  ];

  const platformUsers = [
    { to: "/users", label: "Utilisateurs de la plateforme" },
  ];

  /* ================= PROMOTER MENUS ================= */
  const promoterDashboard = [
    { to: "/statistique-global", label: "Tableau de bord" },
  ];

  const promoterFinance = [
    { to: "/rapport-global", label: "Rapport global" },
    { to: "/rapport-caisse", label: "Rapport caisse" },
  ];

  /* ================= ADMIN MENUS ================= */
  const adminUsers = [
    { to: "/add-new-user", label: "Ajouter un utilisateur" },
    { to: "/users", label: "Liste des utilisateurs" },
  ];

  /* ================= STUDENT MENUS ================= */
  const studentItems = [
    { to: "/list-inscrit", label: "Liste des inscrits" },
    { to: "/students", label: "Liste des élèves" },
    { to: "/student-dossier", label: "Dossiers des élèves" },
  ];

  const promoterStudentItems = [
    { to: "/list-inscrit", label: "Consulter les inscriptions" },
    { to: "/students", label: "Liste des élèves" },
    { to: "/student-dossier", label: "Dossiers des élèves" },
  ];

  /* ================= PAYMENT MENUS ================= */
  const adminPaymentItems = [
    { to: "/caisse", label: "Enregistrer un paiement" },
    { to: "/register-nofeepaid", label: "Frais d'inscription" },
    { to: "/list-current-paid", label: "Paiements en cours" },
    { to: "/list-paid", label: "Historique des paiements" },
  ];

  const consultationPaymentItems = [
    { to: "/list-current-paid", label: "Paiements en cours" },
    { to: "/list-paid", label: "Historique des paiements" },
  ];

  const cashierPaymentItems = adminPaymentItems;

  /* ================= SCHOOL MENUS ================= */
  const schoolItems = [
    { to: "/cycle-list", label: "Cycles" },
    { to: "/section-list", label: "Sections" },
    { to: "/option-list", label: "Options" },
    { to: "/classroom-list", label: "Salles de classe" },
    { to: "/classroom-group", label: "Groupes pédagogiques" },
    { to: "/fees-list", label: "Frais scolaires" },
  ];

  /* ================= MENU VISIBILITY ================= */
  const showStudentMenu =
    isAdmin || isManager || isSecretaire || isPromoter;

  const showPaymentMenu =
    isAdmin || isManager || isCaissier || isPromoter;

  const paymentItems = isAdmin
    ? adminPaymentItems
    : isCaissier
      ? cashierPaymentItems
      : consultationPaymentItems;

  const visibleStudentItems = isPromoter
    ? promoterStudentItems
    : studentItems;

  const showSchoolMenu = isAdmin || isManager;

  return (
    <div className="min-w-fit">
      {/* ================= MOBILE OVERLAY ================= */}
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden transition-opacity ${
          sidebarOpen
            ? "opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      <aside
        id="sidebar"
        ref={sidebar}
        className={`fixed inset-y-0 left-0 z-50 flex h-[100dvh] flex-col border-r border-slate-800 bg-slate-950 transition-all duration-300 ease-in-out lg:static ${
          sidebarOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        } ${expanded ? "w-72" : "w-20"} ${
          variant === "v2" ? "" : "shadow-xl"
        }`}
      >
        {/* ================= HEADER / BRAND ================= */}
        <div className="flex items-center justify-between border-b border-slate-800 px-4 py-5">
          <NavLink
            to="/"
            onClick={closeMobile}
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600 shadow-lg shadow-blue-600/20">
              <School size={22} className="text-white" />
            </span>

            {expanded && (
              <span className="min-w-0">
                <span className="block text-lg font-bold tracking-wide text-white">
                  Academix
                </span>
                <span className="block text-xs text-slate-500">
                  School Management
                </span>
              </span>
            )}
          </NavLink>

          <button
            ref={trigger}
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Fermer le menu"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* ================= ROLE BADGE ================= */}
        {expanded && (
          <div className="px-4 pt-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2">
              <p className="text-[10px] uppercase tracking-wider text-slate-500">
                Espace utilisateur
              </p>

              <p className="mt-1 text-sm font-semibold capitalize text-blue-400">
                {role.replaceAll("_", " ") || "Utilisateur"}
              </p>
            </div>
          </div>
        )}

        {/* ================= NAVIGATION ================= */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-3 py-4">
          {expanded && (
            <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
              Navigation
            </p>
          )}

          {/* ================= SUPER ADMIN ================= */}
          {isSuperAdmin && (
            <>
              <SidebarGroup
                icon={LayoutDashboard}
                label="Tableau de bord"
                items={platformDashboard}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />

              <SidebarGroup
                icon={ChartNoAxesCombined}
                label="Finance plateforme"
                items={platformFinance}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />

              <SidebarGroup
                icon={Building2}
                label="Gestion des écoles"
                items={platformSchools}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />

              <SidebarGroup
                icon={ShieldCheck}
                label="Administration utilisateurs"
                items={platformUsers}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            </>
          )}

          {/* ================= PROMOTER ================= */}
          {isPromoter && (
            <>
              <SidebarGroup
                icon={LayoutDashboard}
                label="Tableau de bord"
                items={promoterDashboard}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />

              <SidebarGroup
                icon={Wallet}
                label="Finance"
                items={promoterFinance}
                collapsed={!expanded}
                pathname={pathname}
                onNavigate={closeMobile}
              />
            </>
          )}

          {/* ================= SCHOOL USERS ================= */}
          {isAdmin && (
            <SidebarGroup
              icon={Users}
              label="Gestion des utilisateurs"
              items={adminUsers}
              collapsed={!expanded}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          )}

          {showStudentMenu && (
            <SidebarGroup
              icon={GraduationCap}
              label="Gestion des élèves"
              items={visibleStudentItems}
              collapsed={!expanded}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          )}

          {showPaymentMenu && (
            <SidebarGroup
              icon={CreditCard}
              label={
                isCaissier
                  ? "Gestion des paiements"
                  : "Consultation des paiements"
              }
              items={paymentItems}
              collapsed={!expanded}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          )}

          {showSchoolMenu && (
            <SidebarGroup
              icon={School}
              label="Gestion scolaire"
              items={schoolItems}
              collapsed={!expanded}
              pathname={pathname}
              onNavigate={closeMobile}
            />
          )}

          {/* ================= SETTINGS ================= */}
          <SidebarGroup
            icon={Settings}
            label="Paramètres"
            items={[
              { to: "/profile", label: "Mon profil" },
              { to: "change-password", label: "Changer mot de passe" },
            ]}
            collapsed={!expanded}
            pathname={pathname}
            onNavigate={closeMobile}
          />
        </nav>

        {/* ================= SIDEBAR FOOTER ================= */}
        <div className="border-t border-slate-800 px-3 py-3">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-white lg:flex"
            title={expanded ? "Réduire le menu" : "Agrandir le menu"}
          >
            {expanded ? (
              <PanelLeftClose size={20} />
            ) : (
              <PanelLeftOpen size={20} />
            )}

            {expanded && (
              <span className="text-sm font-medium">
                Réduire le menu
              </span>
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}

export default Sidebar;
