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
import { getIssues, createIssue, deleteIssue, getStockItems, getLotOptions } from '../../apis/stockApi';
import { fmtQty, unitLabel, today, exportExcel, PageToast, PageHeader, ExcelButton, StatCard, ConfirmDelete, primaryBtn } from './stockShared';

const perPiece = (r) => (r.lotPcs > 0 ? Math.round((r.qty / r.lotPcs) * 100) / 100 : null);

const StockIssue = () => {
  usePageTitle('Issue to Lot');
  const [rows, setRows] = useState([]);
  const [items, setItems] = useState([]);
  const [lots, setLots] = useState([]);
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
      setRows((await getIssues(debounced)) || []);
    } catch {
      /* toast shown */
    } finally {
      setLoading(false);
    }
  };

  const loadItems = () => getStockItems().then((l) => setItems(l || [])).catch(() => {});

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => {
    loadItems();
  }, []);

  const itemOptions = useMemo(
    () => items.map((i) => ({ value: i._id, label: `${i.name} — ${fmtQty(i.balance)} ${unitLabel(i.unit)} in stock` })),
    [items]
  );
  const lotOptions = useMemo(
    () => lots.map((l) => ({ value: l.lotNo, label: `Lot ${l.lotNo}${l.dNo ? ` · D.No ${l.dNo}` : ''} · ${fmtQty(l.pcs)} pcs` })),
    [lots]
  );
  const selItem = form && items.find((i) => i._id === form.itemId);
  const selLot = form && lots.find((l) => l.lotNo === form.lotNo);

  const fabricTotal = useMemo(() => rows.filter((r) => r.unit === 'meter').reduce((s, r) => s + Number(r.qty || 0), 0), [rows]);

  const openAdd = async () => {
    setErrors({});
    setForm({ date: today(), itemId: '', lotNo: '', qty: '', note: '' });
    try {
      setLots((await getLotOptions()) || []);
    } catch {
      /* toast shown */
    }
  };

  const save = async () => {
    const e = {};
    if (!form.itemId) e.itemId = 'Select an item';
    if (!form.lotNo) e.lotNo = 'Select a lot';
    if (!(Number(form.qty) > 0)) e.qty = 'Enter quantity';
    else if (selItem && Number(form.qty) > selItem.balance) e.qty = `Only ${fmtQty(selItem.balance)} ${unitLabel(selItem.unit)} in stock`;
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      await createIssue(form);
      toast.success(`${fmtQty(form.qty)} ${unitLabel(selItem.unit)} ${selItem.name} given to lot ${form.lotNo}`);
      setForm(null);
      load();
      loadItems();
    } catch {
      /* toast shown */
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteIssue(toDelete._id);
      toast.success('Entry deleted, stock returned');
      setToDelete(null);
      load();
      loadItems();
    } catch {
      /* toast shown */
    } finally {
      setDeleting(false);
    }
  };

  const columns = [
    { header: 'Date', accessor: 'date', cell: (r) => formatDate(r.date) },
    { header: 'Lot no', accessor: 'lotNo', cell: (r) => <span className="font-medium text-[#2E241D]">{r.lotNo}</span> },
    { header: 'D.No', accessor: 'dNo', cell: (r) => r.dNo || '-' },
    { header: 'Lot pcs', accessor: 'lotPcs', cell: (r) => (r.lotPcs ? fmtQty(r.lotPcs) : '-') },
    { header: 'Item', accessor: 'itemName', cell: (r) => r.itemName },
    { header: 'Given', accessor: 'qty', cell: (r) => <b>{fmtQty(r.qty)} {unitLabel(r.unit)}</b> },
    { header: 'Per piece', accessor: 'per', cell: (r) => (perPiece(r) != null ? `${fmtQty(perPiece(r))} ${unitLabel(r.unit)}` : '-') },
    { header: 'Note', accessor: 'note', cell: (r) => r.note || '' },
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
    exportExcel('Issue-to-lot', 'Issue to lot', rows.map((r) => ({
      Date: formatDate(r.date),
      'Lot no': r.lotNo,
      'D.No': r.dNo,
      'Lot pcs': r.lotPcs,
      Item: r.itemName,
      Given: r.qty,
      Unit: unitLabel(r.unit),
      'Per piece': perPiece(r) ?? '',
      Note: r.note,
    })));

  return (
    <>
      {(loading || saving || deleting) && <LoaderComponent size={56} />}
      <div className="space-y-5">
        <PageToast />
        <PageHeader title="Issue to Lot" subtitle="Fabric and accessories given for cutting, lot by lot">
          <ExcelButton onClick={excel} disabled={!rows.length} />
          <Button variant="outline" size="medium" icon={<LucidePlus size={20} />} label="Give to Lot" onClick={openAdd} className={primaryBtn} />
        </PageHeader>

        <div className="grid grid-cols-3 gap-3 max-sm:grid-cols-1">
          <StatCard label="Entries" value={rows.length} />
          <StatCard label="Fabric given" value={`${fmtQty(fabricTotal)} m`} tone="info" />
          <StatCard label="Lots" value={new Set(rows.map((r) => r.lotNo)).size} />
        </div>

        <div className="grid grid-cols-12 gap-3">
          <div className="col-span-12 lg:col-span-4">
            <InputElement
              type="text"
              placeholder="Search lot no, D.No, item..."
              value={filters.search}
              onChange={(v) => setFilters({ ...filters, search: v })}
              variant="size_44"
              extra_text_before={<LucideSearch size={20} className="text-light-lightGrey" />}
            />
          </div>
          <div className="col-span-12 sm:col-span-4 lg:col-span-3">
            <SelectElement
              options={items.map((i) => ({ value: i._id, label: i.name }))}
              value={filters.itemId}
              onChange={(v) => setFilters({ ...filters, itemId: v || '' })}
              placeholder="All items"
            />
          </div>
          <div className="col-span-6 sm:col-span-4 lg:col-span-2">
            <InputElement type="date" value={filters.from} onChange={(v) => setFilters({ ...filters, from: v })} />
          </div>
          <div className="col-span-6 sm:col-span-4 lg:col-span-2">
            <InputElement type="date" value={filters.to} onChange={(v) => setFilters({ ...filters, to: v })} />
          </div>
        </div>

        <CommonTable columns={columns} data={rows} emptyDataMessage='Nothing given to lots yet. Click "Give to Lot" when fabric goes for cutting.' />
      </div>

      {form && (
        <Modal
          isOpen
          onClose={() => setForm(null)}
          title="Give Material to Lot"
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
              <SelectElement name="Lot" options={lotOptions} value={form.lotNo} onChange={(v) => setForm({ ...form, lotNo: v || '' })} placeholder="Search lot no" is_required error={errors.lotNo} />
            </div>
            <SelectElement name="Item" options={itemOptions} value={form.itemId} onChange={(v) => setForm({ ...form, itemId: v || '' })} placeholder="Select fabric / accessory" is_required error={errors.itemId} />
            <InputElement
              name={`Quantity${selItem ? ` (${unitLabel(selItem.unit)})` : ''}`}
              type="number"
              value={form.qty}
              onChange={(v) => setForm({ ...form, qty: v })}
              is_required
              error={errors.qty}
            />
            {selItem && (
              <div className="rounded-lg bg-[#F7F2EA] px-4 py-2.5 text-sm grid grid-cols-2 gap-y-1">
                <span className="text-[#7A6F63]">In stock now</span>
                <b className="text-right">{fmtQty(selItem.balance)} {unitLabel(selItem.unit)}</b>
                <span className="text-[#7A6F63]">Left after this</span>
                <b className={`text-right ${selItem.balance - (Number(form.qty) || 0) < 0 ? 'text-red-600' : ''}`}>
                  {fmtQty(selItem.balance - (Number(form.qty) || 0))} {unitLabel(selItem.unit)}
                </b>
                {selLot && Number(form.qty) > 0 && selLot.pcs > 0 && (
                  <>
                    <span className="text-[#7A6F63]">Per piece ({fmtQty(selLot.pcs)} pcs)</span>
                    <b className="text-right">{fmtQty(Number(form.qty) / selLot.pcs)} {unitLabel(selItem.unit)}</b>
                  </>
                )}
              </div>
            )}
            <InputElement name="Note (optional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} placeholder="Cutting master, table no..." />
          </div>
        </Modal>
      )}

      <ConfirmDelete open={!!toDelete} title="Delete entry?" onCancel={() => setToDelete(null)} onConfirm={confirmDelete} busy={deleting}>
        {toDelete && (
          <>
            <strong>{fmtQty(toDelete.qty)} {unitLabel(toDelete.unit)} {toDelete.itemName}</strong> given to lot {toDelete.lotNo} will go back into stock.
          </>
        )}
      </ConfirmDelete>
    </>
  );
};

export default StockIssue;
