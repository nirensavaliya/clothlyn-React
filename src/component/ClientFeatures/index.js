import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { LucideInfo, LucideRefreshCw, LucideSearch } from "lucide-react";
import LoaderComponent from "../common/Loader";
import { listClientFeatures, setClientFeature, setClientLoginMethod, setClientMobileWeb, listMobileDevices, removeMobileDevice } from "../../apis/superAdminApi";

/**
 * Client features (super admin): tick which optional modules each client gets.
 * The list of modules comes from the server, so a new module shows here as a new column by itself.
 * A ticked module shows in that client's menu at their next page load; an unticked one is hidden
 * and its API refuses requests.
 */

const cardClass = "bg-[#F9F6F1] rounded-2xl border border-[#E8DFD4] shadow-[0_8px_24px_-12px_rgba(75,68,58,0.18)]";
const thClass = "px-3 py-2 text-left font-semibold text-[11px] uppercase tracking-wider text-[#2E241D] whitespace-nowrap";
const tdClass = "px-3 py-2.5 text-left text-[13px] leading-tight text-[#4C463D] align-middle";

const ClientFeatures = () => {
  const [data, setData] = useState({ features: [], tenants: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({}); // "tenantId:key" -> true
  const [search, setSearch] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData((await listClientFeatures()) || { features: [], tenants: [] });
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not load client features");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = async (tenant, feature, on) => {
    const id = `${tenant._id}:${feature.key}`;
    setSaving((s) => ({ ...s, [id]: true }));
    // show the tick at once; put it back if the server says no
    const apply = (value) =>
      setData((d) => ({
        ...d,
        tenants: d.tenants.map((t) => (t._id === tenant._id ? { ...t, features: { ...t.features, [feature.key]: value } } : t)),
      }));
    apply(on);
    try {
      await setClientFeature(tenant._id, feature.key, on);
      toast.success(`${feature.label} ${on ? "turned on" : "turned off"} for ${tenant.clientCode}`, { toastId: id });
    } catch (e) {
      apply(!on);
      toast.error(e?.response?.data?.message || "Could not save");
    } finally {
      setSaving((s) => {
        const n = { ...s };
        delete n[id];
        return n;
      });
    }
  };

  const changeLogin = async (tenant, method) => {
    const before = tenant.loginMethod;
    const apply = (m) => setData((d) => ({ ...d, tenants: d.tenants.map((t) => (t._id === tenant._id ? { ...t, loginMethod: m } : t)) }));
    apply(method);
    try {
      await setClientLoginMethod(tenant._id, method);
      toast.success(`${tenant.clientCode} now logs in with ${method === "otp" ? "OTP" : "mobile number + password"}`, { toastId: `login-${tenant._id}` });
    } catch (e) {
      apply(before);
      toast.error(e?.response?.data?.message || "Could not save");
    }
  };

  const [deviceModal, setDeviceModal] = useState(null); // { tenant, devices, loading }

  const patchMobile = (tenant, patch) =>
    setData((d) => ({ ...d, tenants: d.tenants.map((t) => (t._id === tenant._id ? { ...t, mobileWeb: { ...t.mobileWeb, ...patch } } : t)) }));

  const changeMobileWeb = async (tenant, body) => {
    const before = tenant.mobileWeb;
    patchMobile(tenant, body);
    try {
      await setClientMobileWeb(tenant._id, body);
      toast.success(
        body.enabled !== undefined
          ? `Website on phone browsers ${body.enabled ? "allowed" : "blocked"} for ${tenant.clientCode}`
          : `${tenant.clientCode} can use ${body.maxDevices} phone${body.maxDevices === 1 ? "" : "s"}`,
        { toastId: `mw-${tenant._id}` }
      );
    } catch (e) {
      patchMobile(tenant, before);
      toast.error(e?.response?.data?.message || "Could not save");
    }
  };

  const openDevices = async (tenant) => {
    setDeviceModal({ tenant, devices: [], loading: true });
    try {
      const r = await listMobileDevices(tenant._id);
      setDeviceModal({ tenant, devices: r?.devices || [], loading: false });
    } catch (e) {
      setDeviceModal(null);
      toast.error(e?.response?.data?.message || "Could not load the phones");
    }
  };

  const removeDevice = async (device) => {
    const tenant = deviceModal.tenant;
    try {
      await removeMobileDevice(tenant._id, device.id);
      const devices = deviceModal.devices.filter((d) => d.id !== device.id);
      setDeviceModal({ ...deviceModal, devices });
      patchMobile(tenant, { used: devices.length });
      toast.success("Phone removed");
    } catch (e) {
      toast.error(e?.response?.data?.message || "Could not remove the phone");
    }
  };

  const q = search.trim().toLowerCase();
  const tenants = data.tenants.filter((t) => !q || `${t.clientCode} ${t.name}`.toLowerCase().includes(q));

  return (
    <div className="space-y-4">
      {loading && <LoaderComponent size={48} />}
      <div className={`${cardClass} p-4 flex items-start gap-3 text-[13px] text-[#4C463D]`}>
        <LucideInfo size={18} className="mt-0.5 shrink-0 text-[#7D766C]" />
        <div>
          <b className="text-[#2E241D]">Admin login:</b> Password = mobile number + password (new clients start here); OTP = SMS code. Workers' mobile app always uses OTP.
          <br />
          <br />
          <b className="text-[#2E241D]">Mobile web:</b> by default a client's users can use the website on a laptop or PC only. Tick "Mobile web" to let them use it in a phone browser too, on up to the number of phones you set.
          A phone takes a slot the first time someone logs in from it; remove it under "Phones" to free the slot. The Clothlyn app is not affected.
          <br />
          Tick a module to give it to a client. It shows in that client's menu the next time they open or refresh the panel.
          Untick to take it away (their data stays saved and comes back if you tick it again).
          {data.features.length > 0 && (
            <ul className="mt-2 space-y-0.5">
              {data.features.map((f) => (
                <li key={f.key}>
                  <b className="text-[#2E241D]">{f.label}:</b> {f.description}
                </li>
              ))}
            </ul>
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
          <button
            type="button"
            onClick={load}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DFD4] bg-white px-3 py-2 text-[13px] text-[#4C463D] hover:border-[#C5B396]"
          >
            <LucideRefreshCw size={15} /> Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-[#EFE7DC]">
              <tr>
                <th className={thClass}>Client code</th>
                <th className={thClass}>Company</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Admin login</th>
                <th className={`${thClass} text-center`}>Mobile web</th>
                <th className={thClass}>Phones</th>
                {data.features.map((f) => (
                  <th key={f.key} className={`${thClass} text-center`}>{f.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tenants.map((t) => (
                <tr key={t._id} className="border-t border-[#E8DFD4]">
                  <td className={`${tdClass} font-semibold text-[#2E241D]`}>{t.clientCode}</td>
                  <td className={tdClass}>{t.name}</td>
                  <td className={tdClass}>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${t.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {t.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className={tdClass}>
                    <select
                      aria-label={`Login method for ${t.clientCode}`}
                      value={t.loginMethod || "password"}
                      onChange={(e) => changeLogin(t, e.target.value)}
                      className="rounded-lg border border-[#E8DFD4] bg-white px-2 py-1 text-[13px] outline-none focus:border-[#C5B396]"
                    >
                      <option value="password">Password</option>
                      <option value="otp">OTP (SMS)</option>
                    </select>
                  </td>
                  <td className={`${tdClass} text-center`}>
                    <label className="inline-flex cursor-pointer items-center justify-center p-1">
                      <input
                        type="checkbox"
                        aria-label={`Mobile web for ${t.clientCode}`}
                        checked={!!t.mobileWeb?.enabled}
                        onChange={(e) => changeMobileWeb(t, { enabled: e.target.checked })}
                        className="h-5 w-5 cursor-pointer accent-[#7D766C]"
                      />
                    </label>
                  </td>
                  <td className={tdClass}>
                    {t.mobileWeb?.enabled ? (
                      <div className="flex items-center gap-2 whitespace-nowrap">
                        <input
                          type="number"
                          min="0"
                          max="100"
                          aria-label={`Phones allowed for ${t.clientCode}`}
                          defaultValue={t.mobileWeb?.maxDevices ?? 3}
                          key={`${t._id}-${t.mobileWeb?.maxDevices}`}
                          onBlur={(e) => {
                            const n = Number(e.target.value);
                            if (Number.isInteger(n) && n >= 0 && n <= 100 && n !== t.mobileWeb?.maxDevices) changeMobileWeb(t, { maxDevices: n });
                            else e.target.value = t.mobileWeb?.maxDevices ?? 3;
                          }}
                          className="w-16 rounded-lg border border-[#E8DFD4] bg-white px-2 py-1 text-[13px] outline-none focus:border-[#C5B396]"
                        />
                        <button type="button" onClick={() => openDevices(t)} className="text-[12px] underline text-[#7D766C] hover:text-[#2E241D]">
                          {t.mobileWeb?.used || 0} used
                        </button>
                      </div>
                    ) : (
                      <span className="text-[12px] text-[#7D766C]">Laptop / PC only</span>
                    )}
                  </td>
                  {data.features.map((f) => {
                    const id = `${t._id}:${f.key}`;
                    return (
                      <td key={f.key} className={`${tdClass} text-center`}>
                        <label className="inline-flex cursor-pointer items-center justify-center p-1">
                          <input
                            type="checkbox"
                            aria-label={`${f.label} for ${t.clientCode}`}
                            checked={!!t.features?.[f.key]}
                            disabled={!!saving[id]}
                            onChange={(e) => toggle(t, f, e.target.checked)}
                            className="h-5 w-5 cursor-pointer accent-[#7D766C] disabled:opacity-50"
                          />
                        </label>
                      </td>
                    );
                  })}
                </tr>
              ))}
              {!loading && tenants.length === 0 && (
                <tr>
                  <td colSpan={6 + data.features.length} className={`${tdClass} py-6 text-center text-[#7D766C]`}>
                    No clients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {deviceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDeviceModal(null)}>
          <div className={`${cardClass} w-full max-w-md p-4`} onClick={(e) => e.stopPropagation()}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-[15px] font-semibold text-[#2E241D]">Phones of {deviceModal.tenant.clientCode}</h3>
              <button type="button" onClick={() => setDeviceModal(null)} className="text-[13px] text-[#7D766C] hover:text-[#2E241D]">Close</button>
            </div>
            {deviceModal.loading ? (
              <p className="py-4 text-center text-[13px] text-[#7D766C]">Loading...</p>
            ) : deviceModal.devices.length === 0 ? (
              <p className="py-4 text-center text-[13px] text-[#7D766C]">No phone has logged in yet.</p>
            ) : (
              <ul className="divide-y divide-[#E8DFD4]">
                {deviceModal.devices.map((d) => (
                  <li key={d.id} className="flex items-center justify-between gap-3 py-2 text-[13px] text-[#4C463D]">
                    <div>
                      <div className="font-medium text-[#2E241D]">{d.label}</div>
                      <div className="text-[12px] text-[#7D766C]">
                        Added {new Date(d.addedAt).toLocaleDateString("en-GB")} · last login {new Date(d.lastSeen).toLocaleDateString("en-GB")}
                      </div>
                    </div>
                    <button type="button" onClick={() => removeDevice(d)} className="rounded-lg border border-[#E8DFD4] bg-white px-2.5 py-1 text-[12px] text-red-700 hover:border-red-300">
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientFeatures;
