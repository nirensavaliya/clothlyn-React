import React, { useEffect, useMemo, useRef, useState } from "react";
import ChangePasswordModal from "../common/ChangePassword";
import { useLocation, useNavigate } from "react-router-dom";
import classNames from "classnames";
import {
  AlertCircle,
  BarChart3,
  Boxes,
  Building2,
  ChevronDown,
  ClipboardList,
  FileSpreadsheet,
  History,
  LayoutDashboard,
  ListChecks,
  LogOut,
  KeyRound,
  Monitor,
  PackageCheck,
  PackagePlus,
  PackageX,
  Receipt,
  ScanLine,
  Scissors,
  Search,
  ShieldCheck,
  UserRound,
  Users,
  Warehouse,
  Wallet,
  WalletCards,
  X,
} from "lucide-react";
import "./sidebar.css";
import useFeatures from "../../hooks/useFeatures";

/**
 * Sidebar grouped by how often each page is used (live API traffic, Nov–Dec 2026):
 * daily work on top, salary and billing next, quality and setup at the bottom.
 */
const ADMIN_SECTIONS = [
  {
    id: "main",
    items: [{ label: "Dashboard", path: "/dashboard", icon: LayoutDashboard }],
  },
  {
    id: "production",
    title: "Production",
    items: [
      { label: "Lots", path: "/lots", icon: Boxes, hint: "Product" },
      { label: "Scan", path: "/admin-scan", icon: ScanLine },
      { label: "Product report", path: "/product-report", icon: BarChart3 },
      { label: "Non-moving lots", path: "/non-moving-item", icon: PackageX },
    ],
  },
  {
    id: "salary",
    title: "Salary",
    items: [
      { label: "Salary report", path: "/salary-report-new", icon: FileSpreadsheet },
      { label: "Salary master", path: "/salary-master-new", icon: WalletCards },
      { label: "Salary paid", path: "/salary-paid", icon: Wallet },
    ],
  },
  {
    id: "billing",
    title: "Billing",
    items: [
      { label: "Company bills", path: "/company-reports", icon: ClipboardList, hint: "Company reports" },
      { label: "Companies", path: "/companies", icon: Building2 },
    ],
  },
  {
    id: "stock",
    title: "Stock",
    feature: "stock", // shown only when the super admin ticked Stock for this client
    items: [
      { label: "Stock", path: "/stock", icon: Warehouse, hint: "Inventory", exact: true },
      { label: "Purchase / inward", path: "/stock/inward", icon: PackagePlus },
      { label: "Issue to lot", path: "/stock/issue", icon: Scissors },
      { label: "Ready stock", path: "/stock/ready", icon: PackageCheck },
      { label: "Sale bills", path: "/stock/sales", icon: Receipt },
    ],
  },
  {
    id: "quality",
    title: "Quality",
    items: [
      { label: "Alter", path: "/alter-count", icon: Scissors },
      { label: "Alter history", path: "/alter-history", icon: History },
      { label: "Reject", path: "/reject", icon: AlertCircle },
    ],
  },
  {
    id: "setup",
    title: "Setup",
    collapsible: true,
    items: [
      { label: "Design", path: "/design", icon: ListChecks },
      { label: "Process", path: "/process", icon: ClipboardList },
      { label: "Machine", path: "/machine", icon: Monitor },
      { label: "Employees", path: "/employees", icon: Users },
      { label: "Admins", path: "/admin", icon: ShieldCheck },
    ],
  },
];

const WORKER_SECTIONS = [
  {
    id: "worker",
    items: [
      { label: "Scan", path: "/user-scan", icon: ScanLine },
      { label: "My salary", path: "/user/salary-report", icon: FileSpreadsheet },
      { label: "Salary paid", path: "/user/salary-paid", icon: Wallet },
      { label: "Profile", path: "/user/profile", icon: UserRound },
    ],
  },
];

const SETUP_OPEN_KEY = "sidebar_setup_open";

const initials = (name) =>
  String(name || "?")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("") || "?";

const Sidebar = ({ isWorker, collapsed, mobileOpen, onCloseMobile, onLogout, onContextMenu, companyName }) => {
  const [pwOpen, setPwOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const searchRef = useRef(null);
  const [query, setQuery] = useState("");
  const [setupOpen, setSetupOpen] = useState(() => localStorage.getItem(SETUP_OPEN_KEY) === "1");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  const { features } = useFeatures();
  const sections = useMemo(
    () => (isWorker ? WORKER_SECTIONS : ADMIN_SECTIONS.filter((sec) => !sec.feature || features[sec.feature])),
    [isWorker, features]
  );
  const showLabels = !collapsed || mobileOpen;

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(`${path}/`);

  // keep Setup open while one of its pages is open
  const setupActive = ADMIN_SECTIONS.find((s) => s.id === "setup").items.some((i) => isActive(i.path));
  useEffect(() => {
    if (setupActive) setSetupOpen(true);
  }, [setupActive]);

  // Ctrl/⌘ + K jumps to the menu search
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k" && showLabels) {
        e.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showLabels]);

  const q = query.trim().toLowerCase();
  const visibleSections = sections
    .map((s) => ({
      ...s,
      items: q ? s.items.filter((i) => `${i.label} ${i.hint || ""}`.toLowerCase().includes(q)) : s.items,
    }))
    .filter((s) => s.items.length);

  const go = (path) => {
    navigate(path);
    setQuery("");
    onCloseMobile?.();
  };

  const toggleSetup = () => {
    setSetupOpen((v) => {
      localStorage.setItem(SETUP_OPEN_KEY, v ? "0" : "1");
      return !v;
    });
  };

  const name = companyName || user?.company || "Clothlyn";
  const roleLabel = isWorker ? "Worker" : "Admin";

  return (
    <aside
      className={classNames(
        "fixed inset-y-0 left-0 z-50 flex flex-col bg-[#7D766C] text-left transition-all duration-300 lg:relative lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
        collapsed && !mobileOpen ? "lg:w-[76px]" : "w-[256px]"
      )}
    >
      {/* company */}
      <div className={classNames("flex h-[72px] shrink-0 items-center gap-3", showLabels ? "px-5" : "justify-center px-2")}>
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#D9C6A2] to-[#B89D6E] text-[13px] font-bold text-[#5E574E] shadow-[0_6px_14px_-6px_rgba(0,0,0,0.6)]">
          {initials(name)}
        </span>
        {showLabels && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15px] font-semibold text-[#F7F3EE]">{name}</span>
            <span className="block text-[11px] tracking-wide text-[#EFE7DC]">{user?.clientCode || roleLabel}</span>
          </span>
        )}
        {mobileOpen && (
          <button type="button" onClick={onCloseMobile} className="rounded-md p-1.5 text-[#EFE7DC] hover:bg-[rgba(255,255,255,0.16)] lg:hidden" aria-label="Close menu">
            <X size={18} />
          </button>
        )}
      </div>

      {/* search */}
      {showLabels && !isWorker && (
        <div className="px-4 pb-1">
          <label className="flex items-center gap-2 rounded-xl bg-[rgba(255,255,255,0.12)] px-3 py-2 text-[13px] text-[#EFE7DC] ring-1 ring-[rgba(255,255,255,0.18)] focus-within:ring-[#C5B396]/70">
            <Search size={14} className="shrink-0" />
            <input
              ref={searchRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && visibleSections[0]?.items[0]) go(visibleSections[0].items[0].path);
                if (e.key === "Escape") setQuery("");
              }}
              placeholder="Go to…"
              className="w-full appearance-none border-0 !bg-[transparent] p-0 text-[13px] text-[#F7F3EE] shadow-none outline-none ring-0 placeholder:text-[#E3D8C7] focus:border-0 focus:ring-0"
            />
            <kbd className="hidden rounded border border-[rgba(255,255,255,0.15)] px-1 text-[10px] text-[#E3D8C7] xl:inline">⌘K</kbd>
          </label>
        </div>
      )}

      {/* menu: the open page is a light tab joined to the page on the right */}
      <nav className={classNames("sb-nav flex-1 overflow-y-auto pb-4 pt-1", showLabels ? "pl-4" : "pl-3")} aria-label="Main">
        {visibleSections.map((section) => {
          const collapsedSection = section.collapsible && !setupOpen && !q;
          return (
            <div key={section.id} className={section.title ? "mt-5" : "mt-2"}>
              {section.title &&
                (showLabels ? (
                  section.collapsible ? (
                    <button
                      type="button"
                      onClick={toggleSetup}
                      className="mb-1.5 flex w-full items-center justify-between pl-2 pr-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F3EBDD]/80 hover:text-[#FFFFFF]"
                    >
                      {section.title}
                      <ChevronDown size={14} className={classNames("transition-transform", { "-rotate-90": collapsedSection })} />
                    </button>
                  ) : (
                    <p className="mb-1.5 pl-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F3EBDD]/80">{section.title}</p>
                  )
                ) : (
                  <span className="mb-2 ml-2 block h-px w-8 bg-[rgba(255,255,255,0.16)]" />
                ))}
              {!(collapsedSection && showLabels) && (
                <ul className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const active = item.exact ? location.pathname === item.path : isActive(item.path);
                    return (
                      <li key={item.path} className="relative">
                        {active && (
                          <>
                            <span className="sb-corner sb-corner-top" aria-hidden />
                            <span className="sb-corner sb-corner-bottom" aria-hidden />
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => go(item.path)}
                          onContextMenu={(e) => onContextMenu?.(e, item)}
                          title={showLabels ? undefined : item.label}
                          className={classNames(
                            "group relative flex w-full items-center text-[14px] transition-colors",
                            showLabels ? "gap-3 py-2.5 pl-3 pr-4" : "justify-center py-3",
                            active
                              ? "rounded-l-full bg-[#F7F3EE] font-semibold text-[#5E574E]"
                              : "mr-4 w-[calc(100%-1rem)] rounded-xl text-[#FBF7F1] hover:bg-[rgba(255,255,255,0.12)] hover:text-[#FFFFFF]"
                          )}
                        >
                          <Icon
                            size={18}
                            className={classNames("shrink-0", active ? "text-[#B08D52]" : "text-[#EFE7DC] group-hover:text-[#FFFFFF]")}
                          />
                          {showLabels && <span className="truncate">{item.label}</span>}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
        {q && visibleSections.length === 0 && <p className="px-2 pt-4 text-[13px] text-[#EFE7DC]">Nothing matches “{query}”.</p>}
      </nav>

      {/* user */}
      <div className={classNames("shrink-0 border-t border-[rgba(255,255,255,0.18)] p-3", { "flex justify-center": !showLabels })}>
        {showLabels ? (
          <div className="flex items-center gap-3 rounded-xl px-2 py-1.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FBF7F1]/20 text-[12px] font-semibold text-[#FBF7F1] ring-2 ring-[#FBF7F1]/40">
              {initials(user?.username || user?.nickname || user?.firstName || roleLabel)}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-[#F7F3EE]">
                {user?.username || user?.nickname || user?.firstName || roleLabel}
              </span>
              <span className="block text-[11px] text-[#EFE7DC]">{roleLabel}</span>
            </span>
            {!isWorker && (
              <button type="button" onClick={() => setPwOpen(true)} className="rounded-lg p-2 text-[#EFE7DC] hover:bg-[rgba(255,255,255,0.16)] hover:text-[#FFFFFF]" title="Change password" aria-label="Change password">
                <KeyRound size={16} />
              </button>
            )}
            <button type="button" onClick={onLogout} className="rounded-lg p-2 text-[#EFE7DC] hover:bg-[rgba(255,255,255,0.16)] hover:text-[#FFFFFF]" title="Log out" aria-label="Log out">
              <LogOut size={17} />
            </button>
          </div>
        ) : (
          <button type="button" onClick={onLogout} className="rounded-lg p-2.5 text-[#EFE7DC] hover:bg-[rgba(255,255,255,0.16)] hover:text-[#FFFFFF]" title="Log out" aria-label="Log out">
            <LogOut size={18} />
          </button>
        )}
      </div>
      <ChangePasswordModal isOpen={pwOpen} onClose={() => setPwOpen(false)} />
    </aside>
  );
};

export default Sidebar;
