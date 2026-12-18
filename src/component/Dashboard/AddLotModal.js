import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { LucidePlus, Trash2 } from 'lucide-react';
import Modal from '../common/Modal';
import InputElement from '../common/InputElement';
import SelectElement from '../common/Select';
import Button from '../common/Button';
import { getDesigns } from '../../apis/designApi';
import { getStockItems } from '../../apis/stockApi';
import { createLot } from '../../apis/dashboardApi';
import useFeatures from '../../hooks/useFeatures';

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const emptyForm = () => ({
  date: todayStr(),
  lotNo: '',
  dNo: '',
  colour: '',
  size: '',
  pic: '',
  layer: '',
  master: '',
  category: 'main',
  layering: '',
  cutting: '',
  sorting: '',
  pocket: '',
});

/** "012, 013" -> ['012','013'] */
const codes = (v) => String(v || '').split(/[,\s]+/).map((x) => x.trim()).filter(Boolean);

const qtyFmt = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 });

/** Add one lot by hand, giving fabric from stock with it (same as one Excel row). */
const AddLotModal = ({ isOpen, onClose, onCreated }) => {
  const { features } = useFeatures();
  const stockOn = !!features?.stock;
  const [form, setForm] = useState(emptyForm());
  const [fabric, setFabric] = useState([{ itemId: '', qty: '' }]);
  const [designs, setDesigns] = useState([]);
  const [items, setItems] = useState([]);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setForm(emptyForm());
    setFabric([{ itemId: '', qty: '' }]);
    setErrors({});
    getDesigns({ limit: 1000 })
      .then((r) => setDesigns(Array.isArray(r?.data) ? r.data : []))
      .catch(() => {});
    if (stockOn) {
      getStockItems()
        .then((l) => setItems(l || []))
        .catch(() => {});
    }
  }, [isOpen, stockOn]);

  const designOptions = useMemo(() => {
    const seen = new Set();
    return designs
      .map((d) => String(d.designNumber || '').trim())
      .filter((n) => n && !seen.has(n) && seen.add(n))
      .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
      .map((n) => ({ value: n, label: n }));
  }, [designs]);

  const itemOptions = useMemo(
    () => items.map((i) => ({ value: i._id, label: `${i.name} — ${qtyFmt.format(i.balance)} ${i.unit} in stock` })),
    [items]
  );

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    const e = {};
    if (!form.date) e.date = 'Required';
    if (!form.lotNo.trim()) e.lotNo = 'Required';
    if (!form.dNo) e.dNo = 'Select a design';
    if (!form.colour.trim()) e.colour = 'Required';
    if (!form.size.trim()) e.size = 'Required';
    if (!(Number(form.layer) > 0)) e.layer = 'Enter layer';
    if (!form.master.trim()) e.master = 'Required';
    const picked = fabric.filter((f) => f.itemId || f.qty);
    picked.forEach((f) => {
      const it = items.find((i) => i._id === f.itemId);
      if (!f.itemId) e.fabric = 'Select the fabric';
      else if (!(Number(f.qty) > 0)) e.fabric = 'Enter fabric quantity';
      else if (it && Number(f.qty) > it.balance) e.fabric = `Only ${qtyFmt.format(it.balance)} ${it.unit} of ${it.name} in stock`;
    });
    setErrors(e);
    if (Object.keys(e).length) return;

    setSaving(true);
    try {
      const data = await createLot({
        ...form,
        lotNo: form.lotNo.trim(),
        layering: codes(form.layering),
        cutting: codes(form.cutting),
        sorting: codes(form.sorting),
        pocket: codes(form.pocket),
        fabric: picked,
      });
      toast.success(`Lot ${form.lotNo.trim()} added`);
      (data?.fabricErrors || []).forEach((m) => toast.error(`Fabric: ${m}`));
      onCreated?.(form.lotNo.trim());
      onClose();
    } catch {
      /* toast shown */
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Add Lot"
      size="xl"
      footerContent={
        <div className="flex justify-end gap-2">
          <Button label="Cancel" variant="outline" onClick={onClose} disabled={saving} className="focus:!ring-0" />
          <Button label="Save Lot" variant="primary" onClick={save} loading={saving} disabled={saving} className="focus:!ring-0" />
        </div>
      }
    >
      <div className="p-6 space-y-4">
        <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          <InputElement name="Date" type="date" value={form.date} onChange={set('date')} is_required error={errors.date} />
          <InputElement name="Lot No." value={form.lotNo} onChange={set('lotNo')} is_required error={errors.lotNo} />
          <SelectElement name="D. No." options={designOptions} value={form.dNo} onChange={(v) => set('dNo')(v || '')} placeholder="Select design" is_required error={errors.dNo} />
          <InputElement name="Colour" value={form.colour} onChange={set('colour')} is_required error={errors.colour} />
          <InputElement name="Size" value={form.size} onChange={set('size')} is_required error={errors.size} />
          <InputElement name="Pic" type="number" value={form.pic} onChange={set('pic')} />
          <InputElement name="Layer" type="number" value={form.layer} onChange={set('layer')} is_required error={errors.layer} />
          <InputElement name="Master" value={form.master} onChange={set('master')} is_required error={errors.master} />
          <InputElement name="Category" value={form.category} onChange={set('category')} />
        </div>

        <div>
          <p className="text-sm font-semibold text-[#2E241D] mb-1">Workers (optional)</p>
          <p className="text-xs text-[#7A6F63] mb-2">Worker codes, separated by comma. Example: 012, 013</p>
          <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
            <InputElement name="Layering" value={form.layering} onChange={set('layering')} />
            <InputElement name="Cutting" value={form.cutting} onChange={set('cutting')} />
            <InputElement name="Sorting" value={form.sorting} onChange={set('sorting')} />
            <InputElement name="Pocket" value={form.pocket} onChange={set('pocket')} />
          </div>
        </div>

        {stockOn && (
          <div>
            <p className="text-sm font-semibold text-[#2E241D] mb-1">Fabric from stock (optional)</p>
            <p className="text-xs text-[#7A6F63] mb-2">This much fabric is taken out of stock for this lot.</p>
            <div className="space-y-2">
              {fabric.map((f, idx) => {
                const it = items.find((i) => i._id === f.itemId);
                return (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-end">
                    <div className="col-span-7">
                      <SelectElement
                        options={itemOptions}
                        value={f.itemId}
                        onChange={(v) => setFabric((l) => l.map((x, i) => (i === idx ? { ...x, itemId: v || '' } : x)))}
                        placeholder="Select fabric / accessory"
                      />
                    </div>
                    <div className="col-span-4">
                      <InputElement
                        type="number"
                        placeholder={it ? `Qty (${it.unit})` : 'Qty'}
                        value={f.qty}
                        onChange={(v) => setFabric((l) => l.map((x, i) => (i === idx ? { ...x, qty: v } : x)))}
                      />
                    </div>
                    <button
                      type="button"
                      title="Remove"
                      disabled={fabric.length === 1}
                      onClick={() => setFabric((l) => l.filter((_, i) => i !== idx))}
                      className="col-span-1 pb-3 text-gray-500 hover:text-red-600 disabled:opacity-30"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
            {errors.fabric && <p className="text-xs text-red-600 mt-1">{errors.fabric}</p>}
            <button
              type="button"
              onClick={() => setFabric((l) => [...l, { itemId: '', qty: '' }])}
              className="mt-2 inline-flex items-center gap-1 text-sm text-light-primary hover:underline"
            >
              <LucidePlus size={14} /> Add another fabric
            </button>
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AddLotModal;
