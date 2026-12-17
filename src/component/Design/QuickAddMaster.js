import React, { useState } from "react";
import { toast } from "react-toastify";
import { PlusIcon } from "lucide-react";
import Modal from "../common/Modal";
import InputElement from "../common/InputElement";
import Button from "../common/Button";
import AddProcessModal from "../common/AddProcessModal";
import { addProcess } from "../../apis/processApi";
import { addMachine } from "../../apis/machineApi";

const Link = ({ label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="mt-1 inline-flex items-center gap-1 text-[13px] font-medium text-[#7D766C] hover:text-[#2E241D]"
  >
    <PlusIcon size={14} />
    {label}
  </button>
);

const errorText = (err, fallback) => err?.response?.data?.message || fallback;

/** Creates a process without leaving the design form. onCreated gets its name. */
export const NewProcess = ({ onCreated }) => {
  const [open, setOpen] = useState(false);

  const save = async (input) => {
    const processName = input.processName.trim();
    try {
      await addProcess({ ...input, processName });
      await onCreated(processName);
    } catch (err) {
      toast.error(errorText(err, "Could not add the process"), { toastId: "quick-process" });
    }
  };

  return (
    <>
      <Link label="Create new process" onClick={() => setOpen(true)} />
      {open && <AddProcessModal isOpen onClose={() => setOpen(false)} onAddProcess={save} />}
    </>
  );
};

/** Creates a machine without leaving the design form. onCreated gets its name. */
export const NewMachine = ({ onCreated }) => {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);

  const close = () => {
    setOpen(false);
    setName("");
  };

  const save = async () => {
    const machineName = name.trim();
    if (!machineName || saving) return;
    setSaving(true);
    try {
      await addMachine({ machineName });
      close();
      await onCreated(machineName);
    } catch (err) {
      toast.error(errorText(err, "Could not add the machine"), { toastId: "quick-machine" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Link label="Add new machine" onClick={() => setOpen(true)} />
      {open && (
        <Modal
          isOpen
          onClose={close}
          title="Add New Machine"
          size="md"
          footerContent={
            <div className="flex justify-end gap-3">
              <Button type="button" variant="default" label="Cancel" className="focus:!ring-0" onClick={close} />
              <Button type="button" variant="primary" label={saving ? "Adding..." : "Add Machine"} onClick={save} disabled={saving || !name.trim()} />
            </div>
          }
        >
          <div className="p-4" onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), save())}>
            <InputElement name="Machine Name" placeholder="Enter machine name" value={name} onChange={setName} is_required />
          </div>
        </Modal>
      )}
    </>
  );
};
