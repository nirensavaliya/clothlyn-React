import React, { useState } from "react";
import { toast } from "react-toastify";
import Modal from "../Modal";
import { changePasswordApi } from "../../../apis/loginApi";

const inputClass =
  "w-full rounded-xl border border-[#E8DFD4] bg-white px-3 py-2.5 text-[14px] text-[#2E241D] outline-none focus:border-[#C5B396]";

/** "Change password" for the logged-in admin or super admin. */
const ChangePasswordModal = ({ isOpen, onClose }) => {
  const [form, setForm] = useState({ current: "", next: "", again: "" });
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const close = () => {
    if (saving) return;
    setForm({ current: "", next: "", again: "" });
    setError("");
    onClose();
  };

  const save = async (e) => {
    e?.preventDefault();
    if (form.next.length < 6) return setError("New password must be at least 6 characters.");
    if (form.next !== form.again) return setError("The two new passwords do not match.");
    setSaving(true);
    setError("");
    try {
      await changePasswordApi({ currentPassword: form.current, newPassword: form.next });
      toast.success("Password changed", { toastId: "password-changed" });
      setSaving(false);
      setForm({ current: "", next: "", again: "" });
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || "Could not change the password");
      setSaving(false);
    }
  };

  const field = (key, label, autoComplete, hint) => (
    <label className="block">
      <span className="mb-1 block text-sm font-semibold text-[#4C463D]">{label}</span>
      <input
        type="password"
        autoComplete={autoComplete}
        value={form[key]}
        onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
        className={inputClass}
      />
      {hint && <span className="mt-1 block text-xs text-[#7D766C]">{hint}</span>}
    </label>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title="Change password"
      size="md"
      footerContent={
        <>
          <button type="button" onClick={close} disabled={saving} className="rounded-xl border border-[#E8DFD4] bg-white px-4 py-2 text-sm text-[#4C463D]">
            Cancel
          </button>
          <button type="button" onClick={save} disabled={saving} className="rounded-xl bg-[#7D766C] px-5 py-2 text-sm font-medium text-white hover:bg-[#6A645B] disabled:opacity-50">
            {saving ? "Saving..." : "Save"}
          </button>
        </>
      }
    >
      <form onSubmit={save} className="space-y-4">
        {field("current", "Current password", "current-password", "Leave empty if you have never set a password.")}
        {field("next", "New password", "new-password", "At least 6 characters.")}
        {field("again", "New password again", "new-password")}
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
};

export default ChangePasswordModal;
