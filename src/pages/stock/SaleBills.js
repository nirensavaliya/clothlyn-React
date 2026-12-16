import React, { useEffect, useMemo, useState } from 'react';
import { LucidePlus, LucideSearch, LucidePrinter, LucideEye, Trash2 as Trash2Icon, X } from 'lucide-react';
import { toast } from 'react-toastify';
import InputElement from '../../component/common/InputElement';
import SelectElement from '../../component/common/Select';
import CommonTable from '../../component/common/Table/Table';
import Button from '../../component/common/Button';
import Modal from '../../component/common/Modal';
import ActionCell from '../../component/common/Table/ActionCell';
import LoaderComponent from '../../component/common/Loader';
import usePageTitle from '../../hooks/usePageTitle';
import { formatDate } from '../../helpers/utils';
import { getSaleBills, createSaleBill, deleteSaleBill, getReadyStock } from '../../apis/stockApi';
import {
  GST_OPTIONS, fmtQty, fmtMoney, today, companyName, exportExcel,
  PageToast, PageHeader, ExcelButton, StatCard, ConfirmDelete, primaryBtn,
} from './stockShared';

const keyOf = (r) => `${r.dNo}|${r.colour}|${r.size}`;
const emptyLine = () => ({ key: '', pcs: '', rate: '' });
const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** The bill as a printable HTML page. */
export function billHtml(b) {
  const lines = b.items
    .map(
      (l, i) => `<tr><td>${i + 1}</td><td>${esc(l.dNo)}</td><td>${esc(l.colour)}</td><td>${esc(l.size)}</td>
        <td class="r">${fmtQty(l.pcs)}</td><td class="r">${fmtMoney(l.rate)}</td><td class="r">${fmtMoney(l.amount)}</td></tr>`
    )
    .join('');
  const half = round2(b.gstAmount / 2);
  return `<!DOCTYPE html><html><head><title>Bill ${b.billNo}</title><style>
    body{font-family:Arial,Helvetica,sans-serif;color:#222;margin:32px;font-size:13px}
    h1{margin:0;font-size:22px} .muted{color:#666} .row{display:flex;justify-content:space-between;gap:24px}
    table{width:100%;border-collapse:collapse;margin-top:18px} th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
    th{background:#f3eee6} .r{text-align:right} .tot td{border:none;padding:3px 8px} .grand td{font-weight:bold;font-size:15px;border-top:2px solid #222}
    .box{border:1px solid #ccc;padding:10px 12px;border-radius:6px;min-width:240px}
    @media print{body{margin:12mm}}
  </style></head><body>
    <div class="row"><div><h1>${esc(companyName() || 'Tax Invoice')}</h1><div class="muted">${b.gstPercent ? 'Tax Invoice' : 'Bill of Supply'}</div></div>
    <div class="r"><div><b>Bill no:</b> ${b.billNo}</div><div><b>Date:</b> ${formatDate(b.date)}</div></div></div>
    <div class="row" style="margin-top:18px"><div class="box"><div class="muted">Bill to</div><b>${esc(b.customerName)}</b>
      ${b.customerAddress ? `<div>${esc(b.customerAddress)}</div>` : ''}${b.customerMobile ? `<div>Mobile: ${esc(b.customerMobile)}</div>` : ''}
      ${b.customerGstin ? `<div>GSTIN: ${esc(b.customerGstin)}</div>` : ''}</div></div>
    <table><thead><tr><th>#</th><th>D.No</th><th>Colour</th><th>Size</th><th class="r">Pcs</th><th class="r">Rate</th><th class="r">Amount</th></tr></thead>
    <tbody>${lines}</tbody></table>
    <table class="tot" style="width:320px;margin-left:auto;margin-top:10px">
      <tr><td>Total pcs</td><td class="r">${fmtQty(b.totalPcs)}</td></tr>
      <tr><td>Sub total</td><td class="r">${fmtMoney(b.subTotal)}</td></tr>
      ${b.discount ? `<tr><td>Discount</td><td class="r">- ${fmtMoney(b.discount)}</td></tr>` : ''}
      ${b.gstPercent ? `<tr><td>CGST ${b.gstPercent / 2}%</td><td class="r">${fmtMoney(half)}</td></tr><tr><td>SGST ${b.gstPercent / 2}%</td><td class="r">${fmtMoney(round2(b.gstAmount - half))}</td></tr>` : ''}
      <tr class="grand"><td>Total</td><td class="r">${fmtMoney(b.total)}</td></tr>
    </table>
    ${b.note ? `<p class="muted">Note: ${esc(b.note)}</p>` : ''}
    <p class="muted" style="margin-top:48px;text-align:right">Authorised signature</p>
  </body></html>`;
}

/** Prints the bill (or saves it as PDF from the print dialog) through a hidden frame: no pop-up needed. */
function printBill(b) {
  document.getElementById('sale-bill-print')?.remove();
  const frame = document.createElement('iframe');
  frame.id = 'sale-bill-print';
  frame.title = `Bill ${b.billNo}`;
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
  document.body.appendChild(frame);
  const doc = frame.contentWindow.document;
  doc.open();
  doc.write(billHtml(b));
  doc.close();
  setTimeout(() => {
    frame.contentWindow.focus();
    frame.contentWindow.print();
  }, 250);
}

const SaleBills = () => {
  usePageTitle('Sale Bills');
  const [bills, setBills] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', from: '', to: '' });
  const [debounced, setDebounced] = useState(filters);
  const [ready, setReady] = useState([]);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [view, setView] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters), 400);
    return () => clearTimeout(t);
  }, [filters]);

  const load = async () => {
    setLoading(true);
    try {
      setBills((await getSaleBills(debounced)) || []);
    } catch {
      /* toast shown */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  const readyByKey = useMemo(() => new Map(ready.map((r) => [keyOf(r), r])), [ready]);
  const stockOptions = useMemo(
    () => ready.map((r) => ({ value: keyOf(r), label: `${r.dNo} · ${r.colour || '-'} · ${r.size || '-'}  (${fmtQty(r.balance)} pcs)` })),
    [ready]
  );

  const calc = useMemo(() => {
    if (!form) return null;
    const lines = form.lines.map((l) => ({ ...l, amount: round2((Number(l.pcs) || 0) * (Number(l.rate) || 0)) }));
    const subTotal = round2(lines.reduce((s, l) => s + l.amount, 0));
    const taxable = round2(subTotal - (Number(form.discount) || 0));
    const gstAmount = round2((taxable * (Number(form.gstPercent) || 0)) / 100);
    return { lines, subTotal, taxable, gstAmount, total: round2(taxable + gstAmount), pcs: lines.reduce((s, l) => s + (Number(l.pcs) || 0), 0) };
  }, [form]);

  const openNew = async () => {
    setErrors({});
    setForm({ date: today(), customerName: '', customerMobile: '', customerGstin: '', customerAddress: '', gstPercent: 5, discount: '', note: '', lines: [emptyLine()] });
    try {
      setReady((await getReadyStock({ inStock: 'true' })) || []);
    } catch {
      /* toast shown */
    }
  };

  const setLine = (i, patch) => setForm((f) => ({ ...f, lines: f.lines.map((l, j) => (j === i ? { ...l, ...patch } : l)) }));
  // editing a row clears that row's old error
  const editLine = (i, patch) => {
    setLine(i, patch);
    setErrors((e) => {
      if (!e[`line${i}`]) return e;
      const n = { ...e };
      delete n[`line${i}`];
      return n;
    });
  };

  const save = async () => {
    const e = {};
    if (!form.customerName.trim()) e.customerName = 'Customer name is required';
    const used = new Map();
    form.lines.forEach((l, i) => {
      if (!l.key && !l.pcs) return;
      if (!l.key) e[`line${i}`] = 'Select design';
      else if (!(Number(l.pcs) > 0) || !Number.isInteger(Number(l.pcs))) e[`line${i}`] = 'Enter pieces';
      else {
        used.set(l.key, (used.get(l.key) || 0) + Number(l.pcs));
        const have = readyByKey.get(l.key)?.balance || 0;
        if (used.get(l.key) > have) e[`line${i}`] = `Only ${fmtQty(have)} pcs in stock`;
      }
    });
    const filled = form.lines.filter((l) => l.key && Number(l.pcs) > 0);
    if (!filled.length && !Object.keys(e).some((k) => k.startsWith('line'))) e.line0 = 'Add at least one design';
    if ((Number(form.discount) || 0) > calc.subTotal) e.discount = 'More than bill amount';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const bill = await createSaleBill({
        ...form,
        items: filled.map((l) => {
          const r = readyByKey.get(l.key);
          return { dNo: r.dNo, colour: r.colour, size: r.size, pcs: Number(l.pcs), rate: Number(l.rate) || 0 };
        }),
      });
      toast.success(`Bill no ${bill.billNo} saved — ${fmtMoney(bill.total)}`);
      setForm(null);
      setView(bill);
      load();
    } catch {
      /* toast shown */
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteSaleBill(toDelete._id);
      toast.success(`Bill no ${toDelete.billNo} deleted, pieces back in ready stock`);
      setToDelete(null);
      load();
    } catch {
      /* toast shown */
    } finally {
      setDeleting(false);
    }
  };

  const totals = useMemo(
    () => ({ amount: bills.reduce((s, b) => s + b.total, 0), gst: bills.reduce((s, b) => s + b.gstAmount, 0), pcs: bills.reduce((s, b) => s + b.totalPcs, 0) }),
    [bills]
  );

  const columns = [
    { header: 'Bill no', accessor: 'billNo', cell: (r) => <span className="font-semibold text-[#2E241D]">#{r.billNo}</span> },
    { header: 'Date', accessor: 'date', cell: (r) => formatDate(r.date) },
    { header: 'Customer', accessor: 'customerName', cell: (r) => r.customerName },
    { header: 'Designs', accessor: 'items', cell: (r) => [...new Set(r.items.map((l) => l.dNo))].join(', ') },
    { header: 'Pcs', accessor: 'totalPcs', cell: (r) => fmtQty(r.totalPcs) },
    { header: 'GST', accessor: 'gstAmount', cell: (r) => (r.gstPercent ? `${fmtMoney(r.gstAmount)} (${r.gstPercent}%)` : '-') },
    { header: 'Total', accessor: 'total', cell: (r) => <b>{fmtMoney(r.total)}</b> },
    {
      header: 'Actions',
      id: 'actions',
      cell: (r) => (
        <ActionCell
          row={r}
          options={[
            { label: 'View', icon: <LucideEye size={16} />, action: () => setView(r), className: 'text-gray-700 hover:text-blue-600' },
            { label: 'Print', icon: <LucidePrinter size={16} />, action: () => printBill(r), className: 'text-gray-700 hover:text-blue-600' },
            { label: 'Delete', icon: <Trash2Icon size={16} />, action: () => setToDelete(r), className: 'text-gray-700 hover:text-red-600' },
          ]}
        />
      ),
    },
  ];

  const excel = () =>
    exportExcel('Sale-bills', 'Sale bills', bills.flatMap((b) =>
      b.items.map((l) => ({
        'Bill no': b.billNo,
        Date: formatDate(b.date),
        Customer: b.customerName,
        GSTIN: b.customerGstin,
        'D.No': l.dNo,
        Colour: l.colour,
        Size: l.size,
        Pcs: l.pcs,
        Rate: l.rate,
        Amount: l.amount,
        'GST %': b.gstPercent,
        'Bill total': b.total,
      }))
    ));

  return (
    <>
      {(loading || saving || deleting) && <LoaderComponent size={56} />}
      <div className="space-y-5">
        <PageToast />
        <PageHeader title="Sale Bills" subtitle="Offline sales of ready goods. Saving a bill takes the pieces out of ready stock.">
          <ExcelButton onClick={excel} disabled={!bills.length} />
          <Button variant="outline" size="medium" icon={<LucidePlus size={20} />} label="New Bill" onClick={openNew} className={primaryBtn} />
        </PageHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Bills" value={bills.length} />
          <StatCard label="Sales amount" value={fmtMoney(totals.amount)} tone="good" />
          <StatCard label="GST" value={fmtMoney(totals.gst)} />
          <StatCard label="Pieces sold" value={fmtQty(totals.pcs)} tone="info" />
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-6">
            <InputElement
              type="text"
              placeholder="Search customer or bill no..."
              value={filters.search}
              onChange={(v) => setFilters({ ...filters, search: v })}
              variant="size_44"
              extra_text_before={<LucideSearch size={20} className="text-light-lightGrey" />}
            />
          </div>
          <div className="col-span-6 lg:col-span-3">
            <InputElement type="date" value={filters.from} onChange={(v) => setFilters({ ...filters, from: v })} />
          </div>
          <div className="col-span-6 lg:col-span-3">
            <InputElement type="date" value={filters.to} onChange={(v) => setFilters({ ...filters, to: v })} />
          </div>
        </div>

        <CommonTable columns={columns} data={bills} emptyDataMessage='No sale bills yet. Click "New Bill" to sell ready goods.' onRowClick={(r) => setView(r)} />
      </div>

      {form && (
        <Modal
          isOpen
          onClose={() => setForm(null)}
          title="New Sale Bill"
          size="4xl"
          footerContent={
            <div className="flex items-center justify-between gap-2 w-full">
              <div className="text-sm text-[#4C463D]">
                {fmtQty(calc.pcs)} pcs · <b className="text-base text-[#2E241D]">{fmtMoney(calc.total)}</b>
              </div>
              <div className="flex gap-2">
                <Button label="Cancel" variant="outline" onClick={() => setForm(null)} disabled={saving} className="focus:!ring-0" />
                <Button label="Save Bill" variant="primary" onClick={save} loading={saving} disabled={saving} className="focus:!ring-0" />
              </div>
            </div>
          }
        >
          <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-12 md:col-span-5">
                <InputElement name="Customer / party" value={form.customerName} onChange={(v) => setForm({ ...form, customerName: v })} placeholder="e.g. Patel Traders" is_required error={errors.customerName} />
              </div>
              <div className="col-span-6 md:col-span-3">
                <InputElement name="Mobile" value={form.customerMobile} onChange={(v) => setForm({ ...form, customerMobile: v })} placeholder="optional" />
              </div>
              <div className="col-span-6 md:col-span-4">
                <InputElement name="Date" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} is_required />
              </div>
              <div className="col-span-12 md:col-span-5">
                <InputElement name="GSTIN" value={form.customerGstin} onChange={(v) => setForm({ ...form, customerGstin: v.toUpperCase() })} placeholder="optional" />
              </div>
              <div className="col-span-12 md:col-span-7">
                <InputElement name="Address" value={form.customerAddress} onChange={(v) => setForm({ ...form, customerAddress: v })} placeholder="optional" />
              </div>
            </div>

            <div className="rounded-lg border border-[#E8DFD4]">
              <div className="grid grid-cols-12 gap-2 bg-[#EFE7DC] px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#2E241D] rounded-t-lg">
                <div className="col-span-6">Design · Colour · Size (in stock)</div>
                <div className="col-span-2">Pcs</div>
                <div className="col-span-2">Rate</div>
                <div className="col-span-2 text-right">Amount</div>
              </div>
              {form.lines.map((l, i) => (
                <div key={i} className="grid grid-cols-12 gap-2 px-3 py-2 border-t border-[#E8DFD4] items-start">
                  <div className="col-span-6">
                    <SelectElement
                      options={stockOptions}
                      value={l.key}
                      onChange={(v) => editLine(i, { key: v || '' })}
                      placeholder="Search D.No"
                      error={errors[`line${i}`]}
                      menuPortalTarget={document.body}
                    />
                  </div>
                  <div className="col-span-2">
                    <InputElement type="number" value={l.pcs} onChange={(v) => editLine(i, { pcs: v })} placeholder="0" />
                  </div>
                  <div className="col-span-2">
                    <InputElement type="number" value={l.rate} onChange={(v) => editLine(i, { rate: v })} placeholder="₹" />
                  </div>
                  <div className="col-span-2 flex items-center justify-end gap-1 pt-2.5">
                    <span className="text-sm font-medium tabular-nums">{fmtMoney(calc.lines[i].amount)}</span>
                    {form.lines.length > 1 && (
                      <button type="button" onClick={() => setForm({ ...form, lines: form.lines.filter((_, j) => j !== i) })} className="p-0.5 text-gray-400 hover:text-red-600" title="Remove">
                        <X size={16} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
              <div className="px-3 py-2 border-t border-[#E8DFD4]">
                <button type="button" onClick={() => setForm({ ...form, lines: [...form.lines, emptyLine()] })} className="text-sm font-medium text-light-primary hover:underline">
                  + Add design
                </button>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-6 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <SelectElement name="GST" options={GST_OPTIONS} value={Number(form.gstPercent)} onChange={(v) => setForm({ ...form, gstPercent: v ?? 0 })} isClearable={false} />
                  <InputElement name="Discount (₹)" type="number" value={form.discount} onChange={(v) => setForm({ ...form, discount: v })} placeholder="0" error={errors.discount} />
                </div>
                <InputElement name="Note (optional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} placeholder="Transport, LR no..." />
              </div>
              <div className="col-span-12 md:col-span-6 rounded-lg bg-[#F7F2EA] px-4 py-3 text-sm space-y-1.5 self-start">
                <div className="flex justify-between"><span className="text-[#7A6F63]">Sub total ({fmtQty(calc.pcs)} pcs)</span><span>{fmtMoney(calc.subTotal)}</span></div>
                {Number(form.discount) > 0 && <div className="flex justify-between"><span className="text-[#7A6F63]">Discount</span><span>- {fmtMoney(form.discount)}</span></div>}
                <div className="flex justify-between"><span className="text-[#7A6F63]">GST {form.gstPercent}% (CGST + SGST)</span><span>{fmtMoney(calc.gstAmount)}</span></div>
                <div className="flex justify-between border-t border-[#E0D5C6] pt-1.5 text-base font-semibold text-[#2E241D]"><span>Total</span><span>{fmtMoney(calc.total)}</span></div>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {view && (
        <Modal
          isOpen
          onClose={() => setView(null)}
          title={`Bill #${view.billNo}`}
          size="3xl"
          footerContent={
            <div className="flex justify-end gap-2">
              <Button label="Close" variant="outline" onClick={() => setView(null)} className="focus:!ring-0" />
              <Button label="Print / PDF" variant="primary" icon={<LucidePrinter size={16} />} onClick={() => printBill(view)} className="focus:!ring-0" />
            </div>
          }
        >
          <div className="p-5 space-y-4">
            <div className="flex justify-between gap-4 text-sm">
              <div>
                <div className="text-[#7A6F63]">Bill to</div>
                <div className="font-semibold text-[#2E241D]">{view.customerName}</div>
                {view.customerMobile && <div>{view.customerMobile}</div>}
                {view.customerGstin && <div>GSTIN: {view.customerGstin}</div>}
                {view.customerAddress && <div>{view.customerAddress}</div>}
              </div>
              <div className="text-right">
                <div>Date: <b>{formatDate(view.date)}</b></div>
                <div>Pieces: <b>{fmtQty(view.totalPcs)}</b></div>
              </div>
            </div>
            <CommonTable
              showPagination={false}
              columns={[
                { header: 'D.No', accessor: 'dNo', cell: (l) => l.dNo },
                { header: 'Colour', accessor: 'colour', cell: (l) => l.colour || '-' },
                { header: 'Size', accessor: 'size', cell: (l) => l.size || '-' },
                { header: 'Pcs', accessor: 'pcs', cell: (l) => fmtQty(l.pcs) },
                { header: 'Rate', accessor: 'rate', cell: (l) => fmtMoney(l.rate) },
                { header: 'Amount', accessor: 'amount', cell: (l) => fmtMoney(l.amount) },
              ]}
              data={view.items}
            />
            <div className="ml-auto w-72 text-sm space-y-1">
              <div className="flex justify-between"><span className="text-[#7A6F63]">Sub total</span><span>{fmtMoney(view.subTotal)}</span></div>
              {view.discount > 0 && <div className="flex justify-between"><span className="text-[#7A6F63]">Discount</span><span>- {fmtMoney(view.discount)}</span></div>}
              <div className="flex justify-between"><span className="text-[#7A6F63]">GST {view.gstPercent}%</span><span>{fmtMoney(view.gstAmount)}</span></div>
              <div className="flex justify-between border-t pt-1 text-base font-semibold"><span>Total</span><span>{fmtMoney(view.total)}</span></div>
            </div>
          </div>
        </Modal>
      )}

      <ConfirmDelete open={!!toDelete} title={`Delete bill #${toDelete?.billNo}?`} onCancel={() => setToDelete(null)} onConfirm={confirmDelete} busy={deleting}>
        {toDelete && (
          <>
            Bill of <strong>{toDelete.customerName}</strong> ({fmtMoney(toDelete.total)}) will be deleted and its {fmtQty(toDelete.totalPcs)} pcs go back to ready stock.
          </>
        )}
      </ConfirmDelete>
    </>
  );
};

export default SaleBills;
