import React, { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { LucideInfo, LucideRefreshCw } from "lucide-react";
import Button from "../common/Button";
import InputElement from "../common/InputElement";
import LoaderComponent from "../common/Loader";
import ToggleSwitch from "../common/ToggleSwitch";
import {
  addDevOtpNumber,
  deleteDevOtpNumber,
  listDevOtpNumbers,
  updateDevOtpNumber,
} from "../../apis/superAdminApi";

/**
 * Developer OTP numbers (super admin).
 * In the login LOCAL mode the OTP is shown on screen only for numbers on this list that are
 * switched on and not expired. Every other number gets the OTP by SMS.
 * Server rules: 1-30 days (default 7), never a super admin number, the number must belong to a
 * registered admin / employee to log in.
 */

const MAX_DAYS = 30;
const DEFAULT_DAYS = 7;

const cardClass =
  "bg-[#F9F6F1] rounded-2xl border border-[#E8DFD4] shadow-[0_8px_24px_-12px_rgba(75,68,58,0.18)]";
const thClass = "px-3 py-2 text-left font-semibold text-[11px] uppercase tracking-wider text-[#2E241D] whitespace-nowrap";
const tdClass = "px-3 py-2 text-left text-[13px] leading-tight text-[#4C463D] align-top";
const btnClass =
  "!bg-[#7D766C] hover:!bg-[#6A645C] !text-[#FFFFFF] !rounded-xl focus:!ring-[#C5B396]";

const ROLE_LABELS = { admin: "Admin", employee: "Employee", superadmin: "Super Admin", user: "User" };

const formatDateTime = (value) => {
  if (!value) return "-";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const remainingText = (expiresAt) => {
  const ms = new Date(expiresAt).getTime() - Date.now();
  if (!(ms > 0)) return "";
  const hours = Math.floor(ms / 3600000);
  if (hours >= 24) return `${Math.floor(hours / 24)} day(s) left`;
  return `${Math.max(hours, 0)} hour(s) left`;
};

const errorMessage = (error, fallback) => error?.response?.data?.message || fallback;

const DevOtpNumbers = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notAvailable, setNotAvailable] = useState(false);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [form, setForm] = useState({ phoneNumber: "", name: "", days: String(DEFAULT_DAYS) });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listDevOtpNumbers();
      setRows(res?.data || []);
      setNotAvailable(false);
    } catch (error) {
      if (error?.response?.status === 404) setNotAvailable(true);
      else toast.error(errorMessage(error, "Failed to load developer OTP numbers"));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleAdd = async () => {
    const phone = form.phoneNumber.replace(/\D/g, "");
    const days = Number(form.days);
    if (!/^[6-9]\d{9}$/.test(phone)) {
      toast.error("Enter a valid 10 digit mobile number");
      return;
    }
    if (!Number.isInteger(days) || days < 1 || days > MAX_DAYS) {
      toast.error(`Days must be from 1 to ${MAX_DAYS}`);
      return;
    }
    setSaving(true);
    try {
      await addDevOtpNumber({ phoneNumber: phone, name: form.name.trim(), days });
      setForm({ phoneNumber: "", name: "", days: String(DEFAULT_DAYS) });
      await load();
    } catch (error) {
      toast.error(errorMessage(error, "Could not save the number"));
    } finally {
      setSaving(false);
    }
  };

  const update = async (row, payload) => {
    setBusyId(row._id);
    try {
      await updateDevOtpNumber(row._id, payload);
      await load();
    } catch (error) {
      toast.error(errorMessage(error, "Could not update the number"));
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm(`Remove ${row.phoneNumber} from the developer OTP list?`)) return;
    setBusyId(row._id);
    try {
      await deleteDevOtpNumber(row._id);
      await load();
    } catch (error) {
      toast.error(errorMessage(error, "Could not remove the number"));
    } finally {
      setBusyId(null);
    }
  };

  if (notAvailable) {
    return (
      <div className={`${cardClass} p-6 text-[#4C463D]`}>
        Developer OTP numbers are available on the new (PostgreSQL) server only.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className={`${cardClass} p-4 flex gap-3 items-start text-[13px] text-[#4C463D]`}>
        <LucideInfo size={18} className="shrink-0 mt-0.5 text-[#7D766C]" />
        <p>
          In the login <b>LOCAL</b> mode the OTP is shown on screen only for the numbers below that are
          switched on and not expired. Every other number gets the OTP by SMS. The number must be
          registered as an admin, employee or super admin (for testing, add it as an admin in the Demo
          client first). Each entry switches off by itself after its days (1–{MAX_DAYS}).{" "}
          <b className="text-[#8B3A32]">
            A super admin number on this list can open the whole platform without SMS while it is on —
            keep it short and switch it off when done.
          </b>
        </p>
      </div>

      <div className={`${cardClass} p-5 space-y-4 max-w-3xl`}>
        <h3 className="font-semibold text-lg text-[#2E241D]">Add Developer Number</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <InputElement
            name="Phone Number"
            is_required
            value={form.phoneNumber}
            placeholder="10 digit mobile number"
            onChange={(v) => setForm((p) => ({ ...p, phoneNumber: v.replace(/\D/g, "").slice(0, 10) }))}
          />
          <InputElement
            name="Developer Name"
            value={form.name}
            placeholder="Who uses it"
            onChange={(v) => setForm((p) => ({ ...p, name: v }))}
          />
          <InputElement
            name={`Days (1–${MAX_DAYS})`}
            is_required
            value={form.days}
            onChange={(v) => setForm((p) => ({ ...p, days: v.replace(/\D/g, "").slice(0, 2) }))}
          />
        </div>
        <Button
          label={saving ? "Saving..." : "Add / Renew"}
          onClick={handleAdd}
          disabled={saving}
          className={btnClass}
        />
      </div>

      <div className="flex justify-end">
        <Button
          label="Refresh"
          icon={<LucideRefreshCw size={16} />}
          onClick={load}
          disabled={loading}
          className={`${btnClass} flex items-center gap-2 !py-2 !px-4`}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <LoaderComponent size={48} />
        </div>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="min-w-full text-sm">
            <thead className="bg-[#EFE7DC] border-b border-[#E8DFD4]">
              <tr className="text-left">
                <th className={thClass}>Phone</th>
                <th className={thClass}>Developer</th>
                <th className={thClass}>Registered As</th>
                <th className={thClass}>Status</th>
                <th className={thClass}>Valid Till</th>
                <th className={thClass}>On / Off</th>
                <th className={thClass}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const busy = busyId === row._id;
                const status = row.expired ? "Expired" : row.enabled ? "On" : "Off";
                const statusClass = row.active
                  ? "bg-[#E8F0E6] text-[#3D5C3A]"
                  : row.expired
                  ? "bg-[#F5E8E6] text-[#8B3A32]"
                  : "bg-[#FDF0DF] text-[#B45309]";
                return (
                  <tr key={row._id} className="border-b border-[#E8DFD4] hover:bg-[#F3EEE7]">
                    <td className={`${tdClass} font-medium text-[#2E241D] whitespace-nowrap`}>
                      {row.phoneNumber}
                      {row.isSuperAdmin ? (
                        <span className="block mt-1 w-fit px-2 py-0.5 rounded-md text-[11px] font-medium bg-[#F5E8E6] text-[#8B3A32]">
                          Super Admin – full access
                        </span>
                      ) : null}
                    </td>
                    <td className={tdClass}>{row.name || "-"}</td>
                    <td className={tdClass}>
                      {row.registeredAs?.length ? (
                        row.registeredAs.map((r, i) => (
                          <span key={i} className="block whitespace-nowrap">
                            {r.clientCode || "-"} · {ROLE_LABELS[r.role] || r.role}
                            {r.name ? ` · ${r.name}` : ""}
                            {r.status === "inactive" ? " (inactive)" : ""}
                          </span>
                        ))
                      ) : (
                        <span className="text-[#8B3A32]">Not registered — cannot log in</span>
                      )}
                    </td>
                    <td className={tdClass}>
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${statusClass}`}>{status}</span>
                    </td>
                    <td className={`${tdClass} whitespace-nowrap`}>
                      {formatDateTime(row.expiresAt)}
                      {!row.expired ? (
                        <span className="block text-[11px] text-[#7D766C]">{remainingText(row.expiresAt)}</span>
                      ) : null}
                    </td>
                    <td className={tdClass}>
                      <ToggleSwitch
                        enabled={row.enabled}
                        onChange={(next) => !busy && update(row, { enabled: next })}
                      />
                    </td>
                    <td className={tdClass}>
                      <div className="flex gap-2 flex-wrap">
                        <Button
                          variant="primary"
                          size="small"
                          label={`Renew ${DEFAULT_DAYS} days`}
                          disabled={busy}
                          onClick={() => update(row, { days: DEFAULT_DAYS, enabled: true })}
                          className={btnClass}
                        />
                        <Button
                          variant="primary"
                          size="small"
                          label="Delete"
                          disabled={busy}
                          onClick={() => handleDelete(row)}
                          className={btnClass}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {rows.length === 0 && (
            <p className="p-6 text-center text-[#7D766C]">
              No developer numbers. In LOCAL mode every number gets the OTP by SMS.
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default DevOtpNumbers;
