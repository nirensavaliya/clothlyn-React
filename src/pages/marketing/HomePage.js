import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Plus } from "lucide-react";
import SiteChrome from "../../component/marketing/SiteChrome";
import { CONTACT, faqs, processStages, whatsappLink } from "../../component/marketing/siteContent";

/* ---------------------------------------------------------------- lot tag */

const DONE = processStages.findIndex((s) => s.name === "RC"); // stages before RC are done

const LotTag = () => (
  <div className="relative mx-auto w-full max-w-[360px] pt-12">
    <div className="swing">
      <div className="tag px-7 pb-7 pt-12">
        <span className="tag-string" aria-hidden />
        <span className="tag-hole" aria-hidden />

        <div className="flex items-baseline justify-between">
          <span className="text-xs text-[#7D766C]">Lot no.</span>
          <span className="mono text-xs text-[#7D766C]">25-11-2026</span>
        </div>
        <p className="mono mt-1 text-[40px] font-medium leading-none tracking-tight">2511A</p>
        <p className="mt-2 text-sm text-[#4C463D]">Y-312 · Navy · L · 120 pcs</p>

        <div className="barcode mt-5" aria-hidden />

        <ol className="mt-6 grid grid-cols-3 gap-x-3 gap-y-2.5">
          {processStages.map((s, i) => (
            <li key={s.name} className="flex items-center gap-1.5 text-[12px] leading-tight">
              <span className={i < DONE ? "text-[#2E241D]" : i === DONE ? "font-semibold text-[#2E241D]" : "text-[#B8AE9F]"}>
                {s.name}
              </span>
              {i < DONE && (
                <span
                  className="stamp h-[18px] w-[18px] shrink-0 text-[9px]"
                  style={{ transform: `rotate(${(i * 37) % 30 - 15}deg)` }}
                  aria-label="done"
                >
                  ✓
                </span>
              )}
            </li>
          ))}
        </ol>

        <div className="mt-6 border-t border-dashed border-[#D8CDBD] pt-4 text-[13px] text-[#4C463D]">
          <span className="font-semibold text-[#2E241D]">At RC</span>, machine 7, two operators. Scanned 10:42.
        </div>
      </div>
    </div>
  </div>
);

/* ---------------------------------------------------------------- salary slip */

// sample worker, 1–15 Nov. Every number adds up.
const slipRows = [
  ["03 Nov", "2507B", "Cutting", 120, 2, 1.5],
  ["06 Nov", "2509A", "Cutting", 160, 2, 1.5],
  ["09 Nov", "2511A", "Pocket", 120, 1, 2.0],
  ["12 Nov", "2514C", "Cutting", 200, 2, 1.5],
];
const amountOf = ([, , , pcs, workers, rate]) => (pcs * rate) / workers;
const earned = slipRows.reduce((s, r) => s + amountOf(r), 0);
const upad = 200;
const inr = (n) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;

const SalarySlip = () => (
  <div className="slip mx-auto w-full max-w-[440px] px-6 pb-8 pt-6 text-[13px]">
    <div className="flex items-baseline justify-between border-b border-dashed border-[#D8CDBD] pb-3">
      <div>
        <p className="font-semibold text-[#2E241D]">Salary · 1 to 15 Nov</p>
        <p className="text-[#7D766C]">Worker: Ramesh (sample)</p>
      </div>
      <span className="mono text-xs text-[#7D766C]">half-month</span>
    </div>
    <table className="mono mt-3 w-full text-[12px]">
      <thead>
        <tr className="text-left text-[#7D766C]">
          <th className="pb-2 font-normal">Date</th>
          <th className="pb-2 font-normal">Lot</th>
          <th className="pb-2 font-normal">Stage</th>
          <th className="pb-2 text-right font-normal">Pcs</th>
          <th className="pb-2 text-right font-normal">₹</th>
        </tr>
      </thead>
      <tbody className="text-[#2E241D]">
        {slipRows.map((r) => (
          <tr key={r[1]} className="align-top">
            <td className="py-1 pr-2">{r[0]}</td>
            <td className="py-1 pr-2">{r[1]}</td>
            <td className="py-1 pr-2">
              {r[2]}
              {r[4] > 1 && <span className="block text-[10px] text-[#7D766C]">÷ {r[4]} workers</span>}
            </td>
            <td className="py-1 text-right">{r[3]}</td>
            <td className="py-1 text-right">{amountOf(r).toFixed(0)}</td>
          </tr>
        ))}
      </tbody>
    </table>
    <div className="mono mt-3 space-y-1 border-t border-dashed border-[#D8CDBD] pt-3 text-[12px]">
      <p className="flex justify-between"><span>Earned</span><span>{inr(earned)}</span></p>
      <p className="flex justify-between text-[#A4502F]"><span>Upad (8 Nov)</span><span>− {inr(upad)}</span></p>
      <p className="flex justify-between pt-1 text-[14px] font-medium text-[#2E241D]"><span>To pay</span><span>{inr(earned - upad)}</span></p>
    </div>
  </div>
);

/* ---------------------------------------------------------------- page */

const compare = [
  ["Where is lot 2511A?", "Ask on the floor, check two registers.", "Search it. Last stage, last scan, who has it."],
  ["Cutting pay for 15 days", "Add up the book at month end.", "Already added, scan by scan."],
  ["Alter pieces", "Noted somewhere, often lost.", "Counted at checking, sent back to the stage."],
  ["Party bill", "Typed from delivery notes.", "Made from bill-scanned lots, with challan, in Excel."],
];

const HomePage = () => (
  <SiteChrome>
    {/* hero */}
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[1.15fr_0.85fr] lg:pt-20">
      <div>
        <p className="text-sm text-[#7D766C]">Clothlyn · for garment factories</p>
        <h1 className="serif mt-5 max-w-[15ch] text-[44px] font-medium leading-[1.04] text-[#2E241D] sm:text-[64px]">
          From the cutting table to the <span className="mark">salary slip</span>.
        </h1>
        <p className="mt-7 max-w-[34rem] text-[17px] leading-8 text-[#4C463D]">
          Workers scan the lot at every stage. Clothlyn knows where each lot is, who worked on it and
          what they earned for it. The party bill comes out of the same scans.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link
            to="/contact"
            className="rounded-md bg-[#7D766C] px-6 py-3.5 text-[15px] font-medium text-[#F7F3EE] transition-colors hover:bg-[#6A645C]"
          >
            Book a demo
          </Link>
          <a
            href={whatsappLink()}
            target="_blank"
            rel="noreferrer"
            className="text-[15px] text-[#4C463D] underline decoration-[#C5B396] decoration-2 underline-offset-[6px] hover:text-[#2E241D]"
          >
            or WhatsApp {CONTACT.phoneDisplay}
          </a>
        </div>
      </div>
      <LotTag />
    </section>

    {/* the line */}
    <section className="border-t border-[#E2D8CA] bg-[#EFE7DC]/60">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <div className="grid gap-6 md:grid-cols-[1fr_1.2fr] md:items-end">
          <h2 className="serif text-[34px] font-medium leading-tight sm:text-[42px]">
            A lot passes twelve tables. It gets scanned at each one.
          </h2>
          <p className="max-w-md text-[16px] leading-7 text-[#4C463D] md:justify-self-end">
            Same order your floor already works in. Labels are printed when the lot is opened, so
            nobody types a lot number by hand.
          </p>
        </div>

        {/* desktop: two rows on a seam */}
        <div className="mt-14 hidden md:block">
          {[processStages.slice(0, 6), processStages.slice(6)].map((row, r) => (
            <div key={r} className={`relative ${r ? "mt-12" : ""}`}>
              <div className="seam absolute left-0 right-0 top-[7px] h-[2px]" aria-hidden />
              <ol className="relative grid grid-cols-6">
                {row.map((s, i) => (
                  <li key={s.name} className="pr-4">
                    <span className="block h-4 w-4 rounded-full border-2 border-[#2E241D] bg-[#F7F3EE]" aria-hidden />
                    <p className="mono mt-4 text-xs text-[#7D766C]">{String(r * 6 + i + 1).padStart(2, "0")}</p>
                    <p className="serif mt-1 text-[22px] font-medium">{s.name}</p>
                    <p className="mt-1 text-[13px] text-[#7D766C]">{s.where}</p>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        {/* mobile: one seam down the side */}
        <ol className="relative mt-10 space-y-5 pl-8 md:hidden">
          <span className="seam-v absolute bottom-2 left-[7px] top-2 w-[2px]" aria-hidden />
          {processStages.map((s, i) => (
            <li key={s.name} className="relative">
              <span className="absolute -left-8 top-1.5 block h-4 w-4 rounded-full border-2 border-[#2E241D] bg-[#F7F3EE]" aria-hidden />
              <p className="serif text-xl font-medium">
                <span className="mono mr-2 text-xs text-[#7D766C]">{String(i + 1).padStart(2, "0")}</span>
                {s.name}
              </p>
              <p className="text-[13px] text-[#7D766C]">{s.where}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    {/* salary */}
    <section className="mx-auto grid max-w-6xl items-center gap-14 px-5 py-24 sm:px-8 lg:grid-cols-2">
      <div>
        <h2 className="serif text-[34px] font-medium leading-tight sm:text-[42px]">
          Piece-rate pay, worked out while the work is being done.
        </h2>
        <div className="mt-7 space-y-5 text-[16px] leading-7 text-[#4C463D]">
          <p>
            Each design has a rate for every stage. When a worker scans a lot, the pieces times the rate
            goes on their account. If two people cut the lot together, it is split between them.
          </p>
          <p>
            Upad, salary and bonus are entered as they are paid, one by one or from an Excel sheet.
            What is still owed is always on screen, by half month or full month.
          </p>
          <p>
            Rates change? Put the new rate on the design with the dates it applies. It switches on its
            own.
          </p>
        </div>
      </div>
      <SalarySlip />
    </section>

    {/* billing + compare */}
    <section className="border-t border-[#E2D8CA]">
      <div className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
        <h2 className="serif max-w-2xl text-[34px] font-medium leading-tight sm:text-[42px]">
          What changes on the floor and in the office.
        </h2>
        {/* phones: one block per question */}
        <div className="mt-10 border-t border-[#2E241D] md:hidden">
          {compare.map(([q, before, after]) => (
            <div key={q} className="border-b border-[#E2D8CA] py-5">
              <p className="serif text-[19px] font-medium">{q}</p>
              <p className="mt-2 text-[14px] text-[#7D766C]">
                <span className="mr-1.5 text-[#B8AE9F]">Registers:</span>
                {before}
              </p>
              <p className="mt-1 text-[15px] text-[#2E241D]">
                <span className="mr-1.5 text-[#7D766C]">Clothlyn:</span>
                {after}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-12 hidden md:block">
          <table className="w-full text-left text-[15px]">
            <thead>
              <tr className="border-b border-[#2E241D] text-sm text-[#7D766C]">
                <th className="w-[26%] py-3 pr-6 font-normal" />
                <th className="w-[34%] py-3 pr-6 font-normal">With registers</th>
                <th className="py-3 font-normal">With Clothlyn</th>
              </tr>
            </thead>
            <tbody>
              {compare.map(([q, before, after]) => (
                <tr key={q} className="border-b border-[#E2D8CA] align-top">
                  <td className="serif py-5 pr-6 text-[18px] font-medium">{q}</td>
                  <td className="py-5 pr-6 text-[#7D766C]">{before}</td>
                  <td className="py-5 text-[#2E241D]">{after}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Link to="/services" className="mt-10 inline-flex items-center gap-1 text-[15px] font-medium underline decoration-[#C5B396] decoration-2 underline-offset-[6px]">
          Everything that is in Clothlyn <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>

    {/* faq */}
    <section className="border-t border-[#E2D8CA] bg-[#EFE7DC]/60">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 sm:px-8 lg:grid-cols-[0.8fr_1.2fr]">
        <h2 className="serif text-[34px] font-medium leading-tight sm:text-[42px]">Asked by factory owners</h2>
        <div className="border-t border-[#2E241D]">
          {faqs.map((f) => (
            <details key={f.q} className="group border-b border-[#D8CDBD] py-5">
              <summary className="flex cursor-pointer items-start justify-between gap-6 text-[17px] font-medium">
                {f.q}
                <Plus size={18} className="mt-1 shrink-0 text-[#7D766C] transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-3 max-w-xl text-[15px] leading-7 text-[#4C463D]">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>

    {/* contact */}
    <section className="mx-auto max-w-6xl px-5 py-24 sm:px-8">
      <p className="text-sm text-[#7D766C]">See it on your own lots</p>
      <a href={`tel:${CONTACT.phoneTel}`} className="serif mt-4 block text-[40px] font-medium leading-none hover:text-[#4C463D] sm:text-[72px]">
        {CONTACT.phoneDisplay}
      </a>
      <p className="mt-6 max-w-xl text-[16px] leading-7 text-[#4C463D]">
        Call or WhatsApp. We set up your factory and designs, bring in your lots from Excel and show
        your team how to scan.
      </p>
      <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-[15px]">
        <a href={whatsappLink()} target="_blank" rel="noreferrer" className="rounded-md bg-[#7D766C] px-6 py-3.5 font-medium text-[#F7F3EE] hover:bg-[#6A645C]">
          WhatsApp us
        </a>
        <Link to="/contact" className="self-center underline decoration-[#C5B396] decoration-2 underline-offset-[6px]">
          Or fill a short form
        </Link>
      </div>
    </section>
  </SiteChrome>
);

export default HomePage;
