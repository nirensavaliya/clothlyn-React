import React from 'react';
import * as XLSX from 'xlsx';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { Trash2 as Trash2Icon, LucideDownload } from 'lucide-react';
import Modal from '../../component/common/Modal';
import Button from '../../component/common/Button';

export const UNIT_OPTIONS = [
  { value: 'meter', label: 'Meter' },
  { value: 'kg', label: 'Kg' },
  { value: 'pcs', label: 'Pcs' },
  { value: 'roll', label: 'Roll' },
  { value: 'dozen', label: 'Dozen' },
  { value: 'box', label: 'Box' },
];

export const CATEGORY_OPTIONS = [
  { value: 'fabric', label: 'Fabric (kapad)' },
  { value: 'accessory', label: 'Accessory (button, zip, label...)' },
];

export const GST_OPTIONS = [0, 5, 12, 18].map((v) => ({ value: v, label: `${v}%` }));

const qtyFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });
const moneyFmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtQty = (n) => qtyFmt.format(Number(n) || 0);
export const fmtMoney = (n) => `₹${moneyFmt.format(Number(n) || 0)}`;
export const unitLabel = (u) => UNIT_OPTIONS.find((o) => o.value === u)?.label || u || '';

/** yyyy-mm-dd of today in local time (for date inputs). */
export const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const companyName = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}')?.company || '';
  } catch {
    return '';
  }
};

/** Download rows (array of plain objects, keys = column headers) as an Excel file. */
export function exportExcel(fileName, sheetName, rows) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, `${fileName}.xlsx`);
}

export const PageToast = () => (
  <ToastContainer position="top-right" autoClose={3000} newestOnTop closeOnClick pauseOnHover theme="light" />
);

export const primaryBtn =
  'flex items-center space-x-2 shadow-none font-normal !rounded-md bg-light-primary px-4 py-2 text-light-white hover:bg-light-primary_hover transition-colors duration-200 focus:!ring-0 max-sm:w-full max-sm:justify-center';
export const outlineBtn = 'flex items-center gap-2 !rounded-md px-4 py-2 font-normal focus:!ring-0 max-sm:w-full max-sm:justify-center';

export function PageHeader({ title, subtitle, children }) {
  return (
    <div className="flex items-center justify-between !mt-0 gap-3 max-sm:flex-col max-sm:items-start">
      <div className="text-left max-sm:w-full">
        <h1 className="text-2xl text-left font-bold text-light-darkGrey font-roboto cursor-default">{title}</h1>
        {subtitle && <p className="text-sm text-left text-[#7A6F63] mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex gap-2 max-sm:w-full max-sm:flex-col">{children}</div>
    </div>
  );
}

export function ExcelButton({ onClick, disabled }) {
  return (
    <Button
      variant="outline"
      size="medium"
      icon={<LucideDownload size={18} />}
      label="Excel"
      onClick={onClick}
      disabled={disabled}
      className={outlineBtn}
    />
  );
}

const TONES = {
  default: 'bg-white border-[#E8DFD4]',
  warn: 'bg-[#FFF4ED] border-[#F5C9A9]',
  good: 'bg-[#F1F8F1] border-[#C9E3C9]',
  info: 'bg-[#F2F6FB] border-[#CFDCEC]',
};

export function StatCard({ label, value, hint, tone = 'default', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`rounded-xl border px-4 py-3 ${TONES[tone] || TONES.default} ${onClick ? 'cursor-pointer hover:shadow-sm' : ''}`}
    >
      <div className="text-xs font-medium uppercase tracking-wide text-[#7A6F63]">{label}</div>
      <div className="text-2xl font-semibold text-[#2E241D] mt-1 tabular-nums">{value}</div>
      {hint && <div className="text-xs text-[#7A6F63] mt-0.5">{hint}</div>}
    </div>
  );
}

export function ConfirmDelete({ open, title, children, onCancel, onConfirm, busy }) {
  if (!open) return null;
  return (
    <Modal
      isOpen={open}
      onClose={onCancel}
      title=""
      size="sm"
      footerContent={
        <div className="flex justify-center space-x-3 w-full">
          <Button variant="outline" size="medium" label="Cancel" onClick={onCancel} disabled={busy} className="flex-1 focus:!ring-0" />
          <Button
            variant="primary"
            size="medium"
            label="Yes, Delete"
            onClick={onConfirm}
            loading={busy}
            disabled={busy}
            className="flex-1 bg-red-500 hover:bg-red-600 text-white focus:!ring-0"
          />
        </div>
      }
    >
      <div className="p-6 flex flex-col items-center text-center">
        <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center mb-2">
          <Trash2Icon size={28} className="text-orange-500" />
        </div>
        <h3 className="text-lg font-semibold text-gray-800 mb-2">{title}</h3>
        <div className="text-sm text-gray-600 mb-2 w-full">{children}</div>
      </div>
    </Modal>
  );
}
