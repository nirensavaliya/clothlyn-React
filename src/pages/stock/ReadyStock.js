import React, { useEffect, useMemo, useState } from 'react';
import { LucideSearch } from 'lucide-react';
import InputElement from '../../component/common/InputElement';
import CommonTable from '../../component/common/Table/Table';
import LoaderComponent from '../../component/common/Loader';
import usePageTitle from '../../hooks/usePageTitle';
import { getReadyStock } from '../../apis/stockApi';
import { fmtQty, exportExcel, PageToast, PageHeader, ExcelButton, StatCard } from './stockShared';

const ReadyStock = () => {
  usePageTitle('Ready Stock');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [inStock, setInStock] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search), 400);
    return () => clearTimeout(t);
  }, [search]);

  useEffect(() => {
    let live = true;
    setLoading(true);
    getReadyStock({ search: debounced, inStock: inStock ? 'true' : '' })
      .then((d) => live && setRows(d || []))
      .catch(() => {})
      .finally(() => live && setLoading(false));
    return () => {
      live = false;
    };
  }, [debounced, inStock]);

  const totals = useMemo(
    () => ({
      balance: rows.reduce((s, r) => s + Math.max(r.balance, 0), 0),
      packed: rows.reduce((s, r) => s + r.packed, 0),
      sold: rows.reduce((s, r) => s + r.sold, 0),
      dispatched: rows.reduce((s, r) => s + r.dispatched, 0),
      designs: new Set(rows.filter((r) => r.balance > 0).map((r) => r.dNo)).size,
    }),
    [rows]
  );

  const columns = [
    { header: 'D.No', accessor: 'dNo', cell: (r) => <span className="font-medium text-[#2E241D]">{r.dNo || '-'}</span> },
    { header: 'Colour', accessor: 'colour', cell: (r) => r.colour || '-' },
    { header: 'Size', accessor: 'size', cell: (r) => r.size || '-' },
    { header: 'Lots', accessor: 'lots', cell: (r) => r.lots || '-' },
    { header: 'Packed', accessor: 'packed', cell: (r) => fmtQty(r.packed) },
    { header: 'Bill scan (dispatch)', accessor: 'dispatched', cell: (r) => (r.dispatched ? fmtQty(r.dispatched) : '-') },
    { header: 'Sold', accessor: 'sold', cell: (r) => (r.sold ? fmtQty(r.sold) : '-') },
    {
      header: 'In stock',
      accessor: 'balance',
      cell: (r) => (
        <span className={`inline-block min-w-[3rem] rounded-md px-2 py-0.5 text-center font-semibold ${r.balance > 0 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-500'}`}>
          {fmtQty(r.balance)}
        </span>
      ),
    },
  ];

  const excel = () =>
    exportExcel('Ready-stock', 'Ready stock', rows.map((r) => ({
      'D.No': r.dNo,
      Colour: r.colour,
      Size: r.size,
      Lots: r.lots,
      Packed: r.packed,
      'Bill scan (dispatch)': r.dispatched,
      Sold: r.sold,
      'In stock': r.balance,
    })));

  return (
    <>
      {loading && <LoaderComponent size={56} />}
      <div className="space-y-5">
        <PageToast />
        <PageHeader title="Ready Stock" subtitle="Packed goods in the godown, by design, colour and size. Updates by itself from packing scans and sale bills.">
          <ExcelButton onClick={excel} disabled={!rows.length} />
        </PageHeader>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <StatCard label="Ready pieces" value={fmtQty(totals.balance)} hint={`${totals.designs} designs`} tone="good" />
          <StatCard label="Packed" value={fmtQty(totals.packed)} />
          <StatCard label="Sold (sale bills)" value={fmtQty(totals.sold)} tone="info" />
          <StatCard label="Bill scan (dispatch)" value={fmtQty(totals.dispatched)} />
        </div>

        <div className="flex items-center gap-3 max-sm:flex-col max-sm:items-stretch">
          <div className="flex-grow">
            <InputElement
              type="text"
              placeholder="Search D.No, colour, size..."
              value={search}
              onChange={setSearch}
              variant="size_44"
              extra_text_before={<LucideSearch size={20} className="text-light-lightGrey" />}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-[#4C463D] whitespace-nowrap cursor-pointer">
            <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="accent-[#B5651D]" />
            Only in stock
          </label>
        </div>

        <CommonTable columns={columns} data={rows} emptyDataMessage="No packed goods yet. Lots show here once their packing scan is done." />
      </div>
    </>
  );
};

export default ReadyStock;
