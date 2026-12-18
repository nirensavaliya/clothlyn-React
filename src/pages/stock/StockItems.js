import React, { useEffect, useMemo, useState } from 'react';
import { LucidePlus, LucideSearch, LucideEdit, LucideHistory, Trash2 as Trash2Icon, AlertTriangle } from 'lucide-react';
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
import { getStockItems, createStockItem, updateStockItem, deleteStockItem, getStockLedger, getStockSummary } from '../../apis/stockApi';
import {
  UNIT_OPTIONS, CATEGORY_OPTIONS, fmtQty, fmtMoney, unitLabel, exportExcel,
  PageToast, PageHeader, ExcelButton, StatCard, ConfirmDelete, primaryBtn,
} from './stockShared';

const EMPTY = { name: '', category: 'fabric', unit: 'meter', minQty: '', rate: '', note: '' };

const StockItems = () => {
  usePageTitle('Stock');
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [onlyLow, setOnlyLow] = useState(false);

  const [form, setForm] = useState(null); // { ...fields, _id? }
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [ledger, setLedger] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [list, sum] = await Promise.all([getStockItems(), getStockSummary()]);
      setItems(list || []);
      setSummary(sum);
    } catch {
      /* toast shown by the api helper */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const shown = useMemo(() => {
    const s = search.trim().toLowerCase();
    return items.filter(
      (i) => (!category || i.category === category) && (!onlyLow || i.lowStock) && (!s || i.name.toLowerCase().includes(s))
    );
  }, [items, search, category, onlyLow]);

  const openLedger = async (row) => {
    try {
      setLedger({ item: row, entries: null });
      const data = await getStockLedger(row._id);
      setLedger({ item: row, entries: data.entries });
    } catch {
      setLedger(null);
    }
  };

  const save = async () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Item name is required';
    if (form.minQty !== '' && Number(form.minQty) < 0) e.minQty = 'Must be 0 or more';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      const body = { name: form.name.trim(), category: form.category, unit: form.unit, minQty: form.minQty, rate: form.rate, note: form.note };
      if (form._id) await updateStockItem(form._id, body);
      else await createStockItem(body);
      toast.success(form._id ? 'Item updated' : `"${body.name}" added`);
      setForm(null);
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
      await deleteStockItem(toDelete._id);
      toast.success('Item deleted');
      setToDelete(null);
      load();
    } catch {
      /* toast shown */
    } finally {
      setDeleting(false);
    }
  };

  const columns = useMemo(
    () => [
      { header: 'ID', accessor: 'code', cell: (r) => <span className="font-mono text-xs text-[#7A6F63]">{r.code || '-'}</span> },
      {
        header: 'Item',
        accessor: 'name',
        cell: (r) => (
          <button type="button" onClick={() => openLedger(r)} className="font-medium text-[#2E241D] hover:text-light-primary text-left">
            {r.name}
          </button>
        ),
      },
      { header: 'Type', accessor: 'category', cell: (r) => (r.category === 'fabric' ? 'Fabric' : 'Accessory') },
      { header: 'In (purchase)', accessor: 'inward', cell: (r) => `${fmtQty(r.inward)} ${unitLabel(r.unit)}` },
      { header: 'Given to lots', accessor: 'issued', cell: (r) => `${fmtQty(r.issued)} ${unitLabel(r.unit)}` },
      {
        header: 'Balance',
        accessor: 'balance',
        cell: (r) => (
          <span className={`inline-flex items-center gap-1 font-semibold ${r.lowStock ? 'text-red-600' : 'text-[#2E241D]'}`}>
            {r.lowStock && <AlertTriangle size={14} />}
            {fmtQty(r.balance)} {unitLabel(r.unit)}
          </span>
        ),
      },
      { header: 'Low stock at', accessor: 'minQty', cell: (r) => (r.minQty ? `${fmtQty(r.minQty)} ${unitLabel(r.unit)}` : '-') },
      { header: 'Avg rate', accessor: 'avgRate', cell: (r) => (r.avgRate ? fmtMoney(r.avgRate) : '-') },
      { header: 'Stock value', accessor: 'stockValue', cell: (r) => (r.stockValue ? fmtMoney(r.stockValue) : '-') },
      {
        header: 'Actions',
        id: 'actions',
        cell: (r) => (
          <ActionCell
            row={r}
            options={[
              { label: 'History', icon: <LucideHistory size={16} />, action: () => openLedger(r), className: 'text-gray-700 hover:text-blue-600' },
              {
                label: 'Edit',
                icon: <LucideEdit size={16} />,
                action: () => {
                  setErrors({});
                  setForm({ _id: r._id, name: r.name, category: r.category, unit: r.unit, minQty: r.minQty || '', rate: r.rate || '', note: r.note || '' });
                },
                className: 'text-gray-700 hover:text-blue-600',
              },
              { label: 'Delete', icon: <Trash2Icon size={16} />, action: () => setToDelete(r), className: 'text-gray-700 hover:text-red-600' },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const excel = () =>
    exportExcel('Stock-balance', 'Stock', shown.map((r) => ({
      ID: r.code || '',
      Item: r.name,
      Type: r.category === 'fabric' ? 'Fabric' : 'Accessory',
      Unit: unitLabel(r.unit),
      'In (purchase)': r.inward,
      'Given to lots': r.issued,
      Balance: r.balance,
      'Low stock at': r.minQty || 0,
      'Avg rate': r.avgRate,
      'Stock value': r.stockValue,
      'Low stock': r.lowStock ? 'Yes' : '',
    })));

  return (
    <>
      {(loading || saving || deleting) && <LoaderComponent size={56} />}
      <div className="space-y-5">
        <PageToast />
        <PageHeader title="Stock" subtitle="Fabric and accessories: purchase, given to lots, balance">
          <ExcelButton onClick={excel} disabled={!shown.length} />
          <Button
            variant="outline"
            size="medium"
            icon={<LucidePlus size={20} />}
            label="Add Item"
            onClick={() => {
              setErrors({});
              setForm({ ...EMPTY });
            }}
            className={primaryBtn}
          />
        </PageHeader>

        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatCard label="Fabric in stock" value={`${fmtQty(summary.fabricMeters)} m`} hint={`${summary.items} items`} tone="info" />
            <StatCard label="Stock value" value={fmtMoney(summary.stockValue)} hint="at average purchase rate" />
            <StatCard
              label="Low stock"
              value={summary.lowStock.length}
              hint={summary.lowStock.length ? summary.lowStock.slice(0, 2).map((i) => i.name).join(', ') : 'All items OK'}
              tone={summary.lowStock.length ? 'warn' : 'good'}
              onClick={() => setOnlyLow((v) => !v)}
            />
            <StatCard label="Ready goods" value={`${fmtQty(summary.readyPcs)} pcs`} hint={`${summary.readyDesigns} designs packed`} tone="good" />
          </div>
        )}

        <div className="flex items-center gap-3 w-full max-lg:flex-col">
          <div className="flex-grow w-full">
            <InputElement
              type="text"
              placeholder="Search item..."
              value={search}
              onChange={setSearch}
              variant="size_44"
              className="w-full"
              extra_text_before={<LucideSearch size={20} className="text-light-lightGrey" />}
            />
          </div>
          <div className="w-56 max-lg:w-full">
            <SelectElement
              options={[{ value: '', label: 'All types' }, { value: 'fabric', label: 'Fabric' }, { value: 'accessory', label: 'Accessory' }]}
              value={category}
              onChange={(v) => setCategory(v || '')}
              placeholder="Type"
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#4C463D] whitespace-nowrap cursor-pointer">
            <input type="checkbox" checked={onlyLow} onChange={(e) => setOnlyLow(e.target.checked)} className="accent-[#B5651D]" />
            Only low stock
          </label>
        </div>

        <CommonTable
          columns={columns}
          data={shown}
          emptyDataMessage={items.length ? 'No items match.' : 'No stock items yet. Click "Add Item" to add fabric or accessories.'}
          getRowBgClassName={(r) => (r.lowStock ? 'bg-red-50' : null)}
        />
      </div>

      {form && (
        <Modal
          isOpen
          onClose={() => setForm(null)}
          title={form._id ? 'Edit Item' : 'Add Item'}
          size="md"
          footerContent={
            <div className="flex justify-end gap-2">
              <Button label="Cancel" variant="outline" onClick={() => setForm(null)} disabled={saving} className="focus:!ring-0" />
              <Button label={form._id ? 'Update' : 'Add'} variant="primary" onClick={save} loading={saving} disabled={saving} className="focus:!ring-0" />
            </div>
          }
        >
          <div className="p-6 space-y-4">
            <InputElement name="Item name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} placeholder="e.g. Denim 12oz Blue" is_required error={errors.name} />
            <div className="grid grid-cols-2 gap-3">
              <SelectElement name="Type" options={CATEGORY_OPTIONS} value={form.category} onChange={(v) => setForm({ ...form, category: v || 'fabric' })} isClearable={false} />
              <SelectElement name="Unit" options={UNIT_OPTIONS} value={form.unit} onChange={(v) => setForm({ ...form, unit: v || 'meter' })} isClearable={false} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <InputElement name="Low stock alert at" type="number" value={form.minQty} onChange={(v) => setForm({ ...form, minQty: v })} placeholder="e.g. 200" error={errors.minQty} />
              <InputElement name="Usual rate (₹)" type="number" value={form.rate} onChange={(v) => setForm({ ...form, rate: v })} placeholder="per unit" />
            </div>
            <InputElement name="Note (optional)" value={form.note} onChange={(v) => setForm({ ...form, note: v })} placeholder="Colour, GSM, width..." />
          </div>
        </Modal>
      )}

      {ledger && (
        <Modal isOpen onClose={() => setLedger(null)} title={`${ledger.item.name} — history`} size="3xl">
          <div className="p-5 space-y-3">
            <div className="flex flex-wrap gap-4 text-sm text-[#4C463D]">
              <span>In: <b>{fmtQty(ledger.item.inward)} {unitLabel(ledger.item.unit)}</b></span>
              <span>Given to lots: <b>{fmtQty(ledger.item.issued)} {unitLabel(ledger.item.unit)}</b></span>
              <span>Balance: <b>{fmtQty(ledger.item.balance)} {unitLabel(ledger.item.unit)}</b></span>
            </div>
            {!ledger.entries ? (
              <div className="py-10 text-center text-sm text-gray-500">Loading...</div>
            ) : (
              <CommonTable
                columns={[
                  { header: 'Date', accessor: 'date', cell: (r) => formatDate(r.date) },
                  {
                    header: 'Entry',
                    accessor: 'type',
                    cell: (r) =>
                      r.type === 'in' ? (
                        <span className="text-green-700">Purchase{r.supplier ? ` — ${r.supplier}` : ''}{r.billNo ? ` (${r.billNo})` : ''}</span>
                      ) : (
                        <span className="text-orange-700">Lot {r.lotNo}{r.dNo ? ` · D.No ${r.dNo}` : ''}</span>
                      ),
                  },
                  { header: 'In', accessor: 'in', cell: (r) => (r.type === 'in' ? fmtQty(r.qty) : '') },
                  { header: 'Out', accessor: 'out', cell: (r) => (r.type === 'out' ? fmtQty(r.qty) : '') },
                  { header: 'Balance', accessor: 'balance', cell: (r) => <b>{fmtQty(r.balance)}</b> },
                ]}
                data={ledger.entries}
                emptyDataMessage="No entries yet."
                initialRowsPerPage={25}
              />
            )}
          </div>
        </Modal>
      )}

      <ConfirmDelete open={!!toDelete} title="Delete item?" onCancel={() => setToDelete(null)} onConfirm={confirmDelete} busy={deleting}>
        <strong>{toDelete?.name}</strong> will be removed. Items with purchase or lot entries cannot be deleted.
      </ConfirmDelete>
    </>
  );
};

export default StockItems;
