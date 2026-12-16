import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { LucideInfo, LucidePencil, LucideRefreshCw, LucideSearch, LucideSmartphone, LucideTrash2 } from "lucide-react";
import LoaderComponent from "../common/Loader";
import Modal from "../common/Modal";
import { listClientPhones, listClientPlans, removeClientPhone, setClientPlan } from "../../apis/superAdminApi";

/**
 * Client plans (super admin): give each client a plan (Starter / Growth / Pro) and change its limits
 * for that client. A client with no plan has no limits (for example Sitaram).
 * Limits only stop NEW workers, machines, admins and phones; nothing that exists is removed.
 */

const cardClass = "bg-[#F9F6F1] rounded-2xl border border-[#E8DFD4] shadow-[0_8px_24px_-12px_rgba(75,68,58,0.18)]";
const thClass = "px-3 py-2 text-left font-semibold text-[11px] uppercase tracking-wider text-[#2E241D] whitespace-nowrap";
const tdClass = "px-3 py-2.5 text-left text-[13px] leading-tight text-[#4C463D] align-middle";
const inputClass =
  "w-full rounded-xl border border-[#E8DFD4] bg-white px-3 py-2 text-[14px] text-[#2E241D] outline-none focus:border-[#C5B396] disabled:bg-[#F1ECE5] disabled:text-[#9A9288]";
const btn = "inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors disabled:opacity-50";

const LIMITS = [
  { key: "workers", label: "Workers", hint: "active karigars" },
  { key: "machines", label: "Machines", hint: "" },
  { key: "admins", label: "Admins", hint: "web panel logins" },
  { key: "phones", label: "Mobile phones", hint: "workers using the app" },
  { key: "sms", label: "OTP SMS / month", hint: "shown only, never blocks login" },
];

const money = (n) => (n == null ? "Custom price" : `₹${Number(n).toLocaleString("en-IN")} / year`);

function UsageCell({ used, limit, plan }) {
  if (!plan) return <span className="text-[#4C463D]">{used}</span>;
  if (limit == null) return <span>{used} <span className="text-[#9A9288]">/ no limit</span></span>;
  const full = used >= limit;
  const near = !full && used >= limit * 0.8;
  return (
    <span className={full ? "font-semibold text-red-700" : near ? "font-semibold text-amber-700" : ""}>
      {used} <span className={full || near ? "" : "text-[#9A9288]"}>/ {limit}</span>
    </span>
  );
}

const ClientPlans = () => {
  const [data, setData] = useState({ plans: [], tenants: [] });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [edit, setEdit] = useState(null); // { tenant, plan, limits: { key: "50" } }
  const [saving, setSaving] = useState(false);
  const [phones, setPhones] = useState(null); // { tenant, list, loading }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData((await listClientPlans()) || { plans: [], tenants: [] });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not load client plans");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const planByKey = (k) => data.plans.find((p) => p.key === k);

  const openEdit = (t) => {
    const limits = {};
    LIMITS.forEach(({ key }) => {
      const v = t.plan?.limits?.[key];
      limits[key] = v == null ? "" : String(v);
    });
    setEdit({ tenant: t, plan: t.plan?.key || "", limits });
  };

  const choosePlan = (key) => {
    const p = planByKey(key);
    const limits = {};
    LIMITS.forEach(({ key: k }) => {
      limits[k] = p ? String(p.limits[k]) : "";
    });
    setEdit((e) => ({ ...e, plan: key, limits }));
  };

  const save = async () => {
    const { tenant, plan, limits } = edit;
    const body = {};
    for (const { key, label } of LIMITS) {
      const raw = String(limits[key] ?? "").trim();
      if (raw === "") {
        body[key] = null;
        continue;
      }
      if (!/^\d+$/.test(raw)) {
        toast.error(`${label}: enter a whole number, or leave it empty for no limit`);
        return;
      }
      body[key] = Number(raw);
    }
    setSaving(true);
    try {
      const row = await setClientPlan(tenant._id, plan || null, plan ? body : undefined);
      setData((d) => ({ ...d, tenants: d.tenants.map((t) => (t._id === row._id ? row : t)) }));
      toast.success(plan ? `${planByKey(plan)?.label} plan saved for ${tenant.clientCode}` : `Plan removed for ${tenant.clientCode}: no limits now`);
      setEdit(null);
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not save the plan");
    } finally {
      setSaving(false);
    }
  };

  const openPhones = async (t) => {
    setPhones({ tenant: t, list: [], loading: true });
    try {
      const list = await listClientPhones(t._id);
      setPhones({ tenant: t, list, loading: false });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not load phones");
      setPhones(null);
    }
  };

  const removePhone = async (p) => {
    const t = phones.tenant;
    try {
      await removeClientPhone(t._id, p._id);
      toast.success(`Phone of ${p.name || p.mobileNumber} removed: the slot is free`);
      setPhones((s) => ({ ...s, list: s.list.filter((x) => x._id !== p._id) }));
      setData((d) => ({
        ...d,
        tenants: d.tenants.map((x) => (x._id === t._id ? { ...x, usage: { ...x.usage, phones: Math.max(0, x.usage.phones - 1) } } : x)),
      }));
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not remove the phone");
    }
  };

  const q = search.trim().toLowerCase();
  const tenants = data.tenants.filter((t) => !q || `${t.clientCode} ${t.name}`.toLowerCase().includes(q));
  const chosen = edit && planByKey(edit.plan);

  return (
    <div className="space-y-4">
      {loading && <LoaderComponent size={48} />}

      <div className={`${cardClass} p-4 flex items-start gap-3 text-[13px] text-[#4C463D]`}>
        <LucideInfo size={18} className="mt-0.5 shrink-0 text-[#7D766C]" />
        <div className="space-y-1">
          <div>
            Give a client a plan to set its limits. Choosing a plan fills in that plan's numbers; you can change any number for
            this client only. Leave a number empty for no limit.
          </div>
          <div>
            <b className="text-[#2E241D]">No plan = no limits</b> (for clients on their own deal, like Sitaram). Limits only stop
            new workers, machines, admins and phones; nothing that already exists is removed.
          </div>
          {data.plans.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {data.plans.map((p) => (
                <span key={p.key} className="rounded-lg border border-[#E8DFD4] bg-white px-2.5 py-1">
                  <b className="text-[#2E241D]">{p.label}</b> {money(p.priceYear)}: {p.limits.workers} workers, {p.limits.machines} machines,{" "}
                  {p.limits.admins} admins, {p.limits.phones} phones, {p.limits.sms} SMS{p.features?.stock ? ", Stock included" : ""}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={`${cardClass} overflow-hidden`}>
        <div className="flex items-center gap-2 p-3 border-b border-[#E8DFD4]">
          <div className="relative flex-1">
            <LucideSearch size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7D766C]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search client code or name..."
              className="w-full rounded-xl border border-[#E8DFD4] bg-white py-2 pl-9 pr-3 text-[13px] outline-none focus:border-[#C5B396]"
            />
          </div>
          <button type="button" onClick={load} className={`${btn} border border-[#E8DFD4] bg-white text-[#4C463D] hover:border-[#C5B396]`}>
            <LucideRefreshCw size={15} /> Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-[#EFE7DC]">
              <tr>
                <th className={thClass}>Client code</th>
                <th className={thClass}>Company</th>
                <th className={thClass}>Plan</th>
                {LIMITS.map((l) => (
                  <th key={l.key} className={thClass}>{l.label}</th>
                ))}
                <th className={thClass}>Stock</th>
                <th className={`${thClass} text-right`}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t._id} className="border-t border-[#E8DFD4]">
                  <td className={`${tdClass} font-semibold text-[#2E241D]`}>{t.clientCode}</td>
                  <td className={tdClass}>{t.name}</td>
                  <td className={tdClass}>
                    {t.plan ? (
                      <span className="rounded-full bg-[#E9DFD1] px-2 py-0.5 text-[12px] font-semibold text-[#5C4A36]">{t.plan.label}</span>
                    ) : (
                      <span className="whitespace-nowrap text-[12px] text-[#9A9288]">No plan</span>
                    )}
                  </td>
                  {LIMITS.map((l) => (
                    <td key={l.key} className={`${tdClass} whitespace-nowrap`}>
                      <UsageCell used={t.usage?.[l.key] ?? 0} limit={t.plan?.limits?.[l.key]} plan={t.plan} />
                    </td>
                  ))}
                  <td className={tdClass}>{t.features?.stock ? "On" : <span className="text-[#9A9288]">Off</span>}</td>
                  <td className={`${tdClass} text-right whitespace-nowrap`}>
                    <button type="button" onClick={() => openPhones(t)} className={`${btn} text-[#4C463D] hover:bg-[#EFE7DC]`} title="Phones using the app">
                      <LucideSmartphone size={15} /> Phones
                    </button>
                    <button type="button" onClick={() => openEdit(t)} className={`${btn} ml-1 bg-[#7D766C] text-white hover:bg-[#6A645B]`}>
                      <LucidePencil size={14} /> Edit plan
                    </button>
                  </td>
                </tr>
              ))}
              {!loading && tenants.length === 0 && (
                <tr>
                  <td colSpan={5 + LIMITS.length} className={`${tdClass} py-6 text-center text-[#7D766C]`}>
                    No clients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={!!edit}
        onClose={() => !saving && setEdit(null)}
        title={edit ? `Plan: ${edit.tenant.clientCode} – ${edit.tenant.name}` : ""}
        size="xl"
        footerContent={
          <>
            <button type="button" onClick={() => setEdit(null)} disabled={saving} className={`${btn} border border-[#E8DFD4] bg-white text-[#4C463D]`}>
              Cancel
            </button>
            <button type="button" onClick={save} disabled={saving} className={`${btn} bg-[#7D766C] px-5 text-white hover:bg-[#6A645B]`}>
              {saving ? "Saving..." : "Save"}
            </button>
          </>
        }
      >
        {edit && (
          <div className="space-y-4">
            <div>
              <div className="mb-1 text-sm font-semibold text-[#4C463D]">Plan</div>
              <select value={edit.plan} onChange={(e) => choosePlan(e.target.value)} className={inputClass}>
                <option value="">No plan (no limits)</option>
                {data.plans.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.label} – {money(p.priceYear)}
                  </option>
                ))}
              </select>
              {chosen?.features?.stock && (
                <div className="mt-1 text-[12px] text-[#7D766C]">{chosen.label} includes Stock inventory: saving turns it on for this client.</div>
              )}
              {!edit.plan && (
                <div className="mt-1 text-[12px] text-[#7D766C]">This client can add any number of workers, machines, admins and phones.</div>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {LIMITS.map((l) => {
                const used = edit.tenant.usage?.[l.key] ?? 0;
                const raw = String(edit.limits[l.key] ?? "").trim();
                const over = edit.plan && raw !== "" && /^\d+$/.test(raw) && used > Number(raw) && l.key !== "sms";
                return (
                  <label key={l.key} className="block">
                    <span className="mb-1 flex items-baseline justify-between text-sm font-semibold text-[#4C463D]">
                      <span>
                        {l.label} {l.hint && <span className="font-normal text-[12px] text-[#9A9288]">({l.hint})</span>}
                      </span>
                      <span className="text-[12px] font-normal text-[#7D766C]">now {used}</span>
                    </span>
                    <input
                      inputMode="numeric"
                      value={edit.limits[l.key]}
                      disabled={!edit.plan}
                      placeholder={edit.plan ? "No limit" : ""}
                      onChange={(e) => setEdit((s) => ({ ...s, limits: { ...s.limits, [l.key]: e.target.value } }))}
                      className={inputClass}
                    />
                    {over && <span className="mt-1 block text-[12px] text-amber-700">Already has {used}: nothing is removed, but new ones are blocked.</span>}
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </Modal>

      <Modal isOpen={!!phones} onClose={() => setPhones(null)} title={phones ? `Phones using the app: ${phones.tenant.clientCode}` : ""} size="2xl">
        {phones && (
          <div className="space-y-3 text-[13px] text-[#4C463D]">
            <div>
              A worker takes a phone slot at the first mobile app login. Remove a worker who left or changed phone to free the slot;
              they get a slot again at their next login if one is free.
            </div>
            {phones.loading ? (
              <div className="py-6 text-center text-[#7D766C]">Loading...</div>
            ) : phones.list.length === 0 ? (
              <div className="py-6 text-center text-[#7D766C]">No worker has logged in to the app yet.</div>
            ) : (
              <table className="min-w-full overflow-hidden rounded-xl border border-[#E8DFD4]">
                <thead className="bg-[#EFE7DC]">
                  <tr>
                    <th className={thClass}>Worker</th>
                    <th className={thClass}>Mobile</th>
                    <th className={thClass}>Since</th>
                    <th className={thClass}>Status</th>
                    <th className={`${thClass} text-right`}></th>
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {phones.list.map((p) => (
                    <tr key={p._id} className="border-t border-[#E8DFD4]">
                      <td className={tdClass}>{p.name || "-"}</td>
                      <td className={tdClass}>{p.mobileNumber || "-"}</td>
                      <td className={tdClass}>{p.since ? new Date(p.since).toLocaleDateString("en-GB") : "-"}</td>
                      <td className={tdClass}>{p.status === "inactive" ? "Inactive" : "Active"}</td>
                      <td className={`${tdClass} text-right`}>
                        <button type="button" onClick={() => removePhone(p)} className={`${btn} text-red-700 hover:bg-red-50`}>
                          <LucideTrash2 size={14} /> Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ClientPlans;
