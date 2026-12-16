import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Building2,
  FileSpreadsheet,
  IndianRupee,
  PackageCheck,
  Receipt,
  Warehouse,
  AlertTriangle,
  Layers,
  RefreshCw,
  ScanLine,
  Scissors,
  Upload,
  Wallet,
} from "lucide-react";
import usePageTitle from "../hooks/usePageTitle";
import useFeatures from "../hooks/useFeatures";
import { getAuthHeaders } from "../utils/authToken";

/**
 * Admin home. Everything comes from APIs the panel already uses (old and new server):
 *  - /api/dashboard/search            lots, pieces, lots per stage (status filter)
 *  - /api/dashboard/admin/salary-report-new  this month's pieces, salary, latest scans
 *  - /api/dashboard/alter-count       lots with alter pieces
 *  - /api/companies/billing/*         latest bill dates and totals
 *  - /api/paid-salaries               latest payments
 * Each block loads on its own, so a slow call never blanks the page.
 */

const BASE_URL = process.env.REACT_APP_BASE_URL;
const api = (path, params) => axios.get(`${BASE_URL}${path}`, { headers: getAuthHeaders(), params }).then((r) => r.data);

// lot stages in floor order (values of currentStatus)
const STAGES = [
  { key: "Unloading", label: "Loading", color: "#7FB2E5" },
  { key: "rc", label: "RC", color: "#A99BEA" },
  { key: "doracut", label: "Doracut sent", color: "#F2A97E" },
  { key: "Doracut Received", label: "Doracut received", color: "#EBC07A" },
  { key: "logo", label: "Logo", color: "#E89AB0" },
  { key: "checking", label: "Checking", color: "#8C7BD8" },
  { key: "press", label: "Press", color: "#7CCBA4" },
  { key: "packing", label: "Packing", color: "#6FC3C9" },
  { key: "billscan", label: "Bill scan", color: "#5C8FC7" },
];

const card = "rounded-2xl border border-[#EDE6DC] bg-[#FFFFFF] shadow-[0_10px_30px_-22px_rgba(11,28,48,0.35)]";
const nf = new Intl.NumberFormat("en-IN");
const money = (n) => {
  const v = Math.round(Number(n) || 0) || 0; // || 0 turns -0 into 0
  return v < 0 ? `−₹${nf.format(-v)}` : `₹${nf.format(v)}`;
};
// Amounts under ₹10 (piece-rate lines, alter cuts) keep paise so a −₹0.38 cut does not read as ₹0.
const moneyLine = (n) => {
  const x = Number(n) || 0;
  if (Math.abs(x) >= 10 || x === 0) return money(x);
  const s = `₹${Math.abs(x).toFixed(2)}`;
  return x < 0 ? `−${s}` : s;
};
// "PocketProcess" -> "Pocket"
const stageName = (m) => (m ? String(m).replace(/Process$/i, "").trim() || m : "-");

const useLoad = (fn, deps = []) => {
  const [state, setState] = useState({ loading: true, data: null, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    fn()
      .then((data) => alive && setState({ loading: false, data, error: null }))
      .catch((error) => alive && setState({ loading: false, data: null, error }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return [state, () => setTick((t) => t + 1)];
};

const Skeleton = ({ className = "" }) => <span className={`block animate-pulse rounded bg-[#EFE7DC] ${className}`} />;

// very light tones (card background, icon chip, accent text, wave lines)
const TONES = {
  lavender: { bg: "#F3F0FD", chip: "#E4DEFA", ink: "#5B4BB7", line: "#D9D1F7" },
  peach: { bg: "#FDF2EA", chip: "#FADDCB", ink: "#B5562B", line: "#F6D7C4" },
  mint: { bg: "#ECF7F1", chip: "#D3EEDF", ink: "#2E7A57", line: "#CBE8D8" },
  sky: { bg: "#EDF5FC", chip: "#D6E8F8", ink: "#2C6494", line: "#CFE2F4" },
  rose: { bg: "#FCEFF2", chip: "#F7D9E0", ink: "#A33E5A", line: "#F3D2DA" },
  sand: { bg: "#FAF4E8", chip: "#F1E4C8", ink: "#8A6A2E", line: "#EEDFC2" },
};

const Waves = ({ color }) => (
  <svg className="pointer-events-none absolute right-0 top-0 h-full w-2/3" viewBox="0 0 200 120" preserveAspectRatio="none" aria-hidden>
    <path d="M10 18 C 60 0, 90 40, 140 22 S 200 10, 210 30" fill="none" stroke={color} strokeWidth="1.6" />
    <path d="M30 42 C 80 24, 110 64, 160 46 S 210 34, 220 54" fill="none" stroke={color} strokeWidth="1.2" opacity="0.8" />
    <path d="M50 66 C 100 48, 130 88, 180 70 S 220 58, 230 78" fill="none" stroke={color} strokeWidth="1" opacity="0.6" />
  </svg>
);

const Kpi = ({ icon: Icon, label, value, sub, loading, to, tone = "lavender" }) => {
  const t = TONES[tone];
  const body = (
    <div
      className="relative h-full overflow-hidden rounded-2xl p-4 shadow-[0_1px_2px_rgba(11,28,48,0.04)] transition-transform duration-200 hover:-translate-y-0.5"
      style={{ background: t.bg, border: `1px solid ${t.line}` }}
    >
      <Waves color={t.line} />
      <div className="relative flex items-center justify-between">
        <span className="text-[13px] font-medium" style={{ color: t.ink }}>{label}</span>
        <span className="flex h-9 w-9 items-center justify-center rounded-xl" style={{ background: t.chip, color: t.ink }}>
          <Icon size={17} />
        </span>
      </div>
      {loading ? (
        <Skeleton className="relative mt-3 h-8 w-24" />
      ) : (
        <p className="relative mt-2 text-[28px] font-semibold tracking-tight text-[#2E241D]">{value}</p>
      )}
      <p className="relative mt-1 text-[12px] text-[#5F6B78]">{loading ? <Skeleton className="h-3 w-32" /> : sub}</p>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
};

// soft color per worker name, for the initials circle
const AVATAR_TONES = ["lavender", "peach", "mint", "sky", "rose", "sand"];
const toneFor = (name = "") => TONES[AVATAR_TONES[[...String(name)].reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR_TONES.length]];
const Avatar = ({ name }) => {
  const t = toneFor(name);
  const letters = String(name || "?").trim().slice(0, 2).toUpperCase();
  return (
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold" style={{ background: t.chip, color: t.ink }}>
      {letters}
    </span>
  );
};

const SectionTitle = ({ title, to, linkLabel = "Open" }) => (
  <div className="flex items-center justify-between px-4 pt-4">
    <h2 className="text-[15px] font-semibold text-[#2E241D]">{title}</h2>
    {to && (
      <Link to={to} className="inline-flex items-center gap-0.5 text-[13px] text-[#7D766C] hover:text-[#2E241D]">
        {linkLabel} <ArrowUpRight size={14} />
      </Link>
    )}
  </div>
);

const timeAgo = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" });
};

const workerName = (u) => (u && (u.nickname || [u.firstName, u.lastName].filter(Boolean).join(" ") || u.employeeName)) || "-";

const AdminDashboard = () => {
  usePageTitle("Dashboard");

  const user = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user")) || {};
    } catch {
      return {};
    }
  }, []);

  const now = new Date();
  const hour = now.getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const monthName = now.toLocaleDateString("en-IN", { month: "long" });

  // lots: total, complete, pieces, and count per stage
  const [lots, reloadLots] = useLoad(async () => {
    const one = (status) =>
      api("/api/dashboard/search", { limit: 1, exactTotal: 1, ...(status ? { status } : {}) }).then((r) => r?.data || {});
    const [all, complete, ...stages] = await Promise.all([one(""), one("Complete"), ...STAGES.map((s) => one(s.key))]);
    const total = all.pagination?.total || 0;
    const done = complete.pagination?.total || 0;
    return {
      total,
      inProduction: Math.max(total - done, 0),
      pieces: all.dashboardStats?.totalPicInSystem || 0,
      stages: STAGES.map((s, i) => ({ ...s, count: stages[i]?.pagination?.total || 0 })),
    };
  });

  // this month: salary report totals + latest lines
  const [month, reloadMonth] = useLoad(() => api("/api/dashboard/admin/salary-report-new", { page: 1, limit: 8 }));
  const [alter, reloadAlter] = useLoad(() => api("/api/dashboard/alter-count", { page: 1, limit: 1 }));
  const [paid, reloadPaid] = useLoad(() => api("/api/paid-salaries", { page: 1, limit: 6 }));
  const [bills, reloadBills] = useLoad(async () => {
    const dates = await api("/api/companies/billing/dates", { page: 1, limit: 4 });
    const list = dates?.data || [];
    const totals = await Promise.all(
      list.map((d) =>
        api("/api/companies/billing/details", { date: d.date, limit: 1 })
          .then((r) => ({ date: d.date, total: r?.grandTotal || 0, lots: r?.pagination?.total || 0 }))
          .catch(() => ({ date: d.date, total: null, lots: null }))
      )
    );
    return totals;
  });

  // stock module (only when the super admin turned it on for this client)
  const { features } = useFeatures();
  const [stock, reloadStock] = useLoad(
    () => (features.stock ? api("/api/stock/summary").then((r) => r?.data) : Promise.resolve(null)),
    [features.stock]
  );

  const refreshAll = () => {
    if (features.stock) reloadStock();
    reloadLots();
    reloadMonth();
    reloadAlter();
    reloadPaid();
    reloadBills();
  };

  const maxStage = Math.max(1, ...(lots.data?.stages || []).map((s) => s.count));
  const totals = month.data?.totalsOverall || {};
  const recentLines = month.data?.data || [];
  const payments = paid.data?.data?.paidSalaries || [];

  return (
    <div className="relative z-10 w-full space-y-5 text-left">
      {/* header */}
      <div className="flex flex-col justify-between gap-3 md:flex-row md:items-center">
        <h1 className="text-[24px] font-semibold tracking-tight text-[#2E241D]">
          {greeting}
          {user?.username ? `, ${user.username}` : ""}
        </h1>
        <div className="flex flex-wrap gap-2">
          {[
            { to: "/lots", label: "Lots & import", icon: Upload },
            { to: "/admin-scan", label: "Scan", icon: ScanLine },
            { to: "/salary-paid", label: "Pay salary", icon: Wallet },
            { to: "/company-reports", label: "Bills", icon: FileSpreadsheet },
          ].map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="inline-flex items-center gap-2 rounded-lg border border-[#E8DFD4] bg-[#FFFFFF] px-3 py-2 text-[13px] font-medium text-[#2E241D] transition-colors hover:border-[#C5B396]"
            >
              <Icon size={15} className="text-[#7D766C]" /> {label}
            </Link>
          ))}
          <button
            type="button"
            onClick={refreshAll}
            className="inline-flex items-center gap-2 rounded-lg bg-[#7D766C] px-3 py-2 text-[13px] font-medium text-[#F7F3EE] hover:bg-[#6A645C]"
            title="Refresh"
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          icon={Layers}
          label="Lots in production"
          tone="lavender"
          loading={lots.loading}
          value={lots.data ? nf.format(lots.data.inProduction) : "-"}
          sub={lots.data ? `${nf.format(lots.data.total)} lots in total` : lots.error ? "Could not load" : ""}
          to="/lots"
        />
        <Kpi
          icon={ScanLine}
          label={`Pieces scanned in ${monthName}`}
          tone="sky"
          loading={month.loading}
          value={month.data ? nf.format(totals.totalPic || 0) : "-"}
          sub={month.data ? `${nf.format(month.data.pagination?.total || 0)} salary lines` : month.error ? "Could not load" : ""}
          to="/salary-report-new"
        />
        <Kpi
          icon={IndianRupee}
          label={`Salary earned in ${monthName}`}
          tone="mint"
          loading={month.loading}
          value={month.data ? money(totals.totalAllPrice) : "-"}
          sub={month.data ? "piece-rate, all workers" : month.error ? "Could not load" : ""}
          to="/salary-master-new"
        />
        <Kpi
          icon={Scissors}
          label="Lots with alter"
          tone="peach"
          loading={alter.loading}
          value={alter.data ? nf.format(alter.data.pagination?.total ?? alter.data.total ?? 0) : "-"}
          sub={alter.data ? "open alter pieces to finish" : alter.error ? "Could not load" : ""}
          to="/alter-count"
        />
      </div>

      {features.stock && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Kpi
            icon={Warehouse}
            label="Fabric in stock"
            tone="sand"
            loading={stock.loading}
            value={stock.data ? `${nf.format(Math.round(stock.data.fabricMeters))} m` : "-"}
            sub={stock.data ? `${money(stock.data.stockValue)} stock value` : stock.error ? "Could not load" : ""}
            to="/stock"
          />
          <Kpi
            icon={AlertTriangle}
            label="Low stock items"
            tone={stock.data?.lowStock?.length ? "rose" : "mint"}
            loading={stock.loading}
            value={stock.data ? nf.format(stock.data.lowStock.length) : "-"}
            sub={
              stock.data
                ? stock.data.lowStock.length
                  ? stock.data.lowStock.slice(0, 2).map((i) => i.name).join(", ")
                  : "all items above limit"
                : stock.error ? "Could not load" : ""
            }
            to="/stock"
          />
          <Kpi
            icon={PackageCheck}
            label="Ready goods"
            tone="mint"
            loading={stock.loading}
            value={stock.data ? `${nf.format(stock.data.readyPcs)} pcs` : "-"}
            sub={stock.data ? `${nf.format(stock.data.readyDesigns)} designs packed` : stock.error ? "Could not load" : ""}
            to="/stock/ready"
          />
          <Kpi
            icon={Receipt}
            label={`Sales in ${monthName}`}
            tone="sky"
            loading={stock.loading}
            value={stock.data ? money(stock.data.salesThisMonth.amount) : "-"}
            sub={stock.data ? `${nf.format(stock.data.salesThisMonth.bills)} sale bills` : stock.error ? "Could not load" : ""}
            to="/stock/sales"
          />
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* stages */}
        <section className={card}>
          <SectionTitle title="Lots at each stage" to="/lots" linkLabel="All lots" />
          <div className="space-y-2.5 p-4">
            {lots.loading
              ? STAGES.map((s) => <Skeleton key={s.key} className="h-6 w-full" />)
              : (lots.data?.stages || []).map((s) => (
                  <div key={s.key} className="grid grid-cols-[8.5rem_1fr_3.5rem] items-center gap-3 text-[13px]">
                    <span className="flex items-center gap-2 truncate text-[#4C463D]">
                      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} />
                      {s.label}
                    </span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-[#F4EFE8]">
                      <span
                        className="block h-full rounded-full"
                        style={{ width: `${Math.max(s.count ? 3 : 0, (s.count / maxStage) * 100)}%`, background: s.color }}
                      />
                    </span>
                    <span className="text-right font-medium tabular-nums text-[#2E241D]">{nf.format(s.count)}</span>
                  </div>
                ))}
            {lots.data && (
              <p className="pt-2 text-[12px] text-[#7D766C]">
                {nf.format(lots.data.pieces)} pieces in the system · {nf.format(lots.data.total - lots.data.inProduction)} lots complete
              </p>
            )}
          </div>
        </section>

        {/* bills */}
        <section className={card}>
          <SectionTitle title="Latest bills" to="/company-reports" linkLabel="All bills" />
          <div className="p-2">
            {bills.loading ? (
              <div className="space-y-2 p-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : (bills.data || []).length === 0 ? (
              <p className="p-4 text-[13px] text-[#7D766C]">{bills.error ? "Could not load bills." : "No bills yet."}</p>
            ) : (
              <ul>
                {bills.data.map((b, bi) => (
                  <li key={b.date}>
                    <Link to="/company-reports" className="flex items-center justify-between rounded-lg px-3 py-3 hover:bg-[#F7F3EE]">
                      <span className="flex items-center gap-3">
                        <span
                          className="flex h-9 w-9 items-center justify-center rounded-xl"
                          style={{ background: TONES[["sky", "mint", "lavender", "sand"][bi % 4]].chip, color: TONES[["sky", "mint", "lavender", "sand"][bi % 4]].ink }}
                        >
                          <Building2 size={16} />
                        </span>
                        <span>
                          <span className="block text-[14px] font-medium text-[#2E241D]">{b.date}</span>
                          <span className="block text-[12px] text-[#7D766C]">{b.lots != null ? `${b.lots} lots` : "-"}</span>
                        </span>
                      </span>
                      <span className="text-[14px] font-semibold tabular-nums text-[#2E241D]">{b.total != null ? money(b.total) : "-"}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* latest scans */}
        <section className={card}>
          <SectionTitle title="Latest work" to="/salary-report-new" linkLabel="Salary report" />
          <div className="overflow-x-auto p-2">
            {month.loading ? (
              <div className="space-y-2 p-2">{[0, 1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-8 w-full" />)}</div>
            ) : recentLines.length === 0 ? (
              <p className="p-4 text-[13px] text-[#7D766C]">{month.error ? "Could not load." : `No work recorded in ${monthName} yet.`}</p>
            ) : (
              <table className="w-full min-w-[520px] text-[13px]">
                <thead>
                  <tr className="text-left text-[12px] text-[#7D766C]">
                    <th className="px-3 py-2 font-normal">Worker</th>
                    <th className="px-3 py-2 font-normal">Lot</th>
                    <th className="px-3 py-2 font-normal">Stage</th>
                    <th className="px-3 py-2 text-right font-normal">Pcs</th>
                    <th className="px-3 py-2 text-right font-normal">Amount</th>
                    <th className="px-3 py-2 text-right font-normal">When</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLines.map((r) => (
                    <tr key={r._id} className="border-t border-[#F1EBE2]">
                      <td className="px-3 py-2.5 font-medium text-[#2E241D]">
                        <span className="flex items-center gap-2.5">
                          <Avatar name={workerName(r.user)} />
                          {workerName(r.user)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-[#4C463D]">
                        {r.lotNo}
                        <span className="block text-[11px] text-[#7D766C]">{r.dNo}</span>
                      </td>
                      <td className="px-3 py-2.5 text-[#4C463D]">
                        {stageName(r.model)}
                        {Number(r.effectivePic ?? r.totalPic ?? r.pic) < 0 && (
                          <span className="block text-[11px] text-[#B5562B]">alter cut</span>
                        )}
                      </td>
                      <td className="px-3 py-2.5 text-right tabular-nums">{nf.format(r.effectivePic ?? r.totalPic ?? r.pic ?? 0)}</td>
                      <td className={`px-3 py-2.5 text-right font-semibold tabular-nums ${(r.netAmount ?? r.totalPicPrice) < 0 ? "text-[#B5562B]" : "text-[#2E7A57]"}`}>
                        {moneyLine(r.netAmount ?? r.totalPicPrice)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-[#7D766C]">{timeAgo(r.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>

        {/* payments */}
        <section className={card}>
          <SectionTitle title="Latest payments" to="/salary-paid" linkLabel="Salary paid" />
          <div className="p-2">
            {paid.loading ? (
              <div className="space-y-2 p-2">{[0, 1, 2, 3].map((i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            ) : payments.length === 0 ? (
              <p className="p-4 text-[13px] text-[#7D766C]">{paid.error ? "Could not load." : "No payments yet."}</p>
            ) : (
              <ul>
                {payments.map((p) => {
                  const type = p.paymentType || (p.isUpad ? "upad" : "salary");
                  const tone =
                    type === "upad" ? "bg-[#FDF0DF] text-[#B45309]" : type === "bonus" ? "bg-[#E6ECF5] text-[#1E3A8A]" : "bg-[#E8F0E6] text-[#3D5C3A]";
                  return (
                    <li key={p._id} className="flex items-center justify-between rounded-lg px-3 py-2.5">
                      <span className="flex items-center gap-3">
                        <Avatar name={workerName(p.employeeId)} />
                        <span>
                          <span className="block text-[14px] font-medium text-[#2E241D]">{workerName(p.employeeId)}</span>
                          <span className="block text-[12px] text-[#7D766C]">{timeAgo(p.createdAt)}</span>
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium capitalize ${tone}`}>{type}</span>
                        <span className="w-20 text-right text-[14px] font-semibold tabular-nums text-[#2E241D]">{money(p.paid)}</span>
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
