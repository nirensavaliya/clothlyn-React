import React, { useEffect, useMemo, useState } from 'react';
import { LucidePlus, LucideSearch, Trash2 as Trash2Icon } from 'lucide-react';
import { toast } from 'react-toastify';
import InputElement from '../../component/common/InputElement';
import SelectElement from '../../component/common/Select';
import CommonTable from '../../component/common/Table/Table';
import Button from '../../component/common/Button';
import Modal from '../../component/common/Modal';
import LoaderComponent from '../../component/common/Loader';
import usePageTitle from '../../hooks/usePageTitle';
import { formatDate } from '../../helpers/utils';
import { getInwards, createInward, deleteInward, getStockItems } from '../../apis/stockApi';
import { fmtQty, fmtMoney, unitLabel, today, exportExcel, PageToast, PageHeader, ExcelButton, StatCard, ConfirmDelete, primaryBtn } from './stockShared';

const StockInward = () => {
  usePageTitle('Purchase / Inward');
  const [rows, setRows] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({ search: '', itemId: '', from: '', to: '' });
  const [debounced, setDebounced] = useState(filters);
  const [form, setForm] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(filters), 400);
    return () => clearTimeout(t);
  }, [filters]);

  const load = async () => {
    setLoading(true);
    try {
      setRows((await getInwards(debounced)) || []);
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

  useEffect(() => {
    getStockItems().then((l) => setItems(l || [])).catch(() => {});
  }, []);

  const itemOptions = useMemo(() => items.map((i) => ({ value: i._id, label: `${i.name} (${unitLabel(i.unit)})` })), [items]);
  const selItem = form && items.find((i) => i._id === form.itemId);

  const totals = useMemo(
    () => ({ amount: rows.reduce((s, r) => s + (Number(r.amount) || 0), 0), entries: rows.length, suppliers: new Set(rows.map((r) => r.supplier).filter(Boolean)).size }),
    [rows]
  );

  const openAdd = () => {
    setErrors({});
    setForm({ date: today(), itemId: filters.itemId || '', supplier: '', billNo: '', rolls: '', qty: '', rate: '', note: '' });
  };

  const save = async () => {
    const e = {};
    if (!form.itemId) e.itemId = 'Select an item';
    if (!(Number(form.qty) > 0)) e.qty = 'Enter quantity';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await createInward(form);
      toast.success(`${fmtQty(form.qty)} ${unitLabel(selItem?.unit)} of ${selItem?.name} added to stock`);
      setForm(null);
      load();
      getStockItems().then((l) => setItems(l || [])).catch(() => {});
    } catch {
      /* toast shown */
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteInward(toDelete._id);
      toast.success('Entry deleted');
      setToDelete(null);
      load();
    } catch {
      /* toast shown */
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { header: 'Date', accessor: 'date', cell: (r) => formatDate(r.date) },
    { header: 'Item', accessor: 'itemName', cell: (r) => <span className="font-medium text-[#2E241D]">{r.itemName}</span> },
    { header: 'Supplier', accessor: 'supplier', cell: (r) => r.supplier || '-' },
    { header: 'Bill no', accessor: 'billNo', cell: (r) => r.billNo || '-' },
    { header: 'Taka / roll', accessor: 'rolls', cell: (r) => (r.rolls ? fmtQty(r.rolls) : '-') },
    { header: 'Quantity', accessor: 'qty', cell: (r) => <b>{fmtQty(r.qty)} {unitLabel(r.unit)}</b> },
    { header: 'Rate', accessor: 'rate', cell: (r) => (r.rate ? fmtMoney(r.rate) : '-') },
    { header: 'Amount', accessor: 'amount', cell: (r) => (r.amount ? fmtMoney(r.amount) : '-') },
    {
      header: '',
      id: 'del',
      cell: (r) => (
        <button type="button" title="Delete" onClick={() => setToDelete(r)} className="p-1 text-gray-500 hover:text-red-600">
          <Trash2Icon size={16} />
        </button>
      ),
    },
  ];

  const excel = () =>
    exportExcel('Purchase-inward', 'Purchase', rows.map((r) => ({
      Date: formatDate(r.date),
      Item: r.itemName,
      Supplier: r.supplier,
      'Bill no': r.billNo,
      'Taka / roll': r.rolls || '',
      Quantity: r.qty,
      Unit: unitLabel(r.unit),
      Rate: r.rate,
      Amount: r.amount,
      Note: r.note,
    })));

  return (
    <>
      {(loading || saving || deleting) && <LoaderComponent size={56} />}
      <div className="space-y-5">
        <PageToast />
        <PageHeader title="Purchase / Inward" subtitle="Fabric and accessories received from suppliers">
          <ExcelButton onClick={excel} disabled={!rows.length} />
          <Button variant="outline" size="medium" icon={<LucidePlus size={20} />} label="Add Purchase" onClick={openAdd} className={primaryBtn} />
        </PageHeader>

        <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1">
          <StatCard label="Entries" value={totals.entries} />
          <StatCard label="Purchase amount" value={fmtMoney(totals.amount)} tone="info" />
          <StatCard label="Suppliers" value={totals.suppliers} />
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-4">
            <InputElement
              type="text"
              placeholder="Search supplier, bill no, item..."
              value={filters.search}
              onChange={(v) => setFilters({ ...filters, search: v })}
              variant="size_44"
              extra_text_before={<LucideSearch size={20} className="text-light-lightGrey" />}
            />
          </div>
          <div className="col-span-12 sm:col-span-4 lg:col-span-3">
            <SelectElement options={itemOptions} value={filters.itemId} onChange={(v) => setFilters({ ...filters, itemId: v || '' })} placeholder="All items" />
          </div>
          <div className="col-span-6 sm:col-span-4 lg:col-span-2">
            <InputElement type="date" value={filters.from} onChange={(v) => setFilters({ ...filters, from: v })} placeholder="From" />
          </div>
          <div className="col-span-6 sm:col-span-4 lg:col-span-2">
            <InputElement type="date" value={filters.to} onChange={(v) => setFilters({ ...filters, to: v })} placeholder="To" />
          </div>
        </div>

        <CommonTable columns={columns} data={rows} emptyDataMessage='No purchase entries. Click "Add Purchase" when material comes in.' />
      </div>

      {form && (
        <Modal
          isOpen
          onClose={() => setForm(null)}
          title="Add Purchase / Inward"
          size="xl"
          footerContent={
            <div className="flex justify-end gap-2">
              <Button label="Cancel" variant="outline" onClick={() => setForm(null)} disabled={saving} className="focus:!ring-0" />
              <Button label="Save" variant="primary" onClick={save} loading={saving} disabled={saving} className="focus:!ring-0" />
            </div>
          }
        >
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <InputElement name="Date" type="date" value={form.date} onChange={(v) => setForm({ ...form, date: v })} is_required />
              <SelectElement
                name="Item"
                options={itemOptions}
                value={form.itemId}
                onChange={(v) => {
                  const it = items.find((i) => i._id === v);
                  setForm({ ...form, itemId: v || '', rate: form.rate || (it?.rate ? String(it.rate) : '') });
                }}
                placeholder="Select item"
                is_required
                error={errors.itemId}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputElement name="Supplier" value={form.supplier} onChange={(v) => setForm({ ...form, supplier: v })} placeholder="e.g. Shree Ganesh Mills" />
              <InputElement name="Supplier bill no" value={form.billNo} onChange={(v) => setForm({ ...form, billNo: v })} placeholder="optional" />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <InputElement name="Taka / rolls" type="number" value={form.rolls} onChange={(v) => setForm({ ...form, rolls: v })} placeholder="optional" />
              <InputElement
                name={`Quantity${selItem ? ` (${unitLabel(selItem.unit)})` : ''}`}
                type="number"
                value={form.qty}
                onChange={(v) => setForm({ ...form, qty: v })}
                is_required
                error={errors.qty}
              />
              <InputElement name="Rate (₹)" type="number" value={form.rate} onChange={(v) => setForm({ ...form, rate: v })} placeholder="per unit" />
            </div>
            <div className="rounded-lg bg-[#F7F2EA] px-4 py-2.5 text-sm flex justify-between">
              <span className="text-[#7A6F63]">Amount</span>
              <b className="text-[#2E241D]">{fmtMoney((Number(form.qty) || 0) * (Number(form.rate) || 0))}</b>
            </div>
            <InputElement name="Note (optional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} placeholder="Colour, lot of fabric, transport..." />
          </div>
        </Modal>
      )}

      <ConfirmDelete open={!!toDelete} title="Delete purchase entry?" onCancel={() => setToDelete(null)} onConfirm={confirmDelete} busy={deleting}>
        {toDelete && (
          <>
            <strong>{fmtQty(toDelete.qty)} {unitLabel(toDelete.unit)} {toDelete.itemName}</strong> from {toDelete.supplier || 'supplier'} on {formatDate(toDelete.date)} will be removed from stock.
          </>
        )}
      </ConfirmDelete>
    </>
  );
};

export default StockInward;
