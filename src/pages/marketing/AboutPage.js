import React from "react";
import { Link } from "react-router-dom";
import SiteChrome from "../../component/marketing/SiteChrome";
import { CONTACT, whatsappLink } from "../../component/marketing/siteContent";
import gelaiLogo from "../../assets/login/gelai-infotech-logo.png";

const beliefs = [
  {
    title: "The floor is the source.",
    text: "A scan at the table is worth more than a number typed in the office that evening. So Clothlyn records work where it happens.",
  },
  {
    title: "Pay follows the work.",
    text: "Salary comes from the lots a worker actually finished, at the design's rate, for the pieces they scanned. Not from memory at month end.",
  },
  {
    title: "Each factory keeps its own books.",
    text: "Many factories use the same product. None of them sees another's lots, workers or bills. Each one has its own client code.",
  },
];

const AboutPage = () => (
  <SiteChrome>
    <section className="mx-auto max-w-6xl px-5 pb-16 pt-16 sm:px-8 lg:pt-20">
      <p className="text-sm text-[#7D766C]">About</p>
      <h1 className="serif mt-5 max-w-[18ch] text-[42px] font-medium leading-[1.06] sm:text-[58px]">
        Made on a factory floor, not in a meeting room.
      </h1>
      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1fr]">
        <p className="text-[17px] leading-8 text-[#4C463D]">
          Clothlyn started in one working garment unit. Lots moved from cutting to packing and
          someone wrote each move in a register. At month end the same pieces were counted again to
          work out salary, and alter pieces went missing somewhere between the two books.
        </p>
        <p className="text-[17px] leading-8 text-[#4C463D]">
          So the register became a scan. The twelve stages, the piece rates, the half-month salary,
          the party bill: each one was added because the floor asked for it. New parts still come
          the same way.
        </p>
      </div>
    </section>

    <section className="border-t border-[#E2D8CA] bg-[#EFE7DC]/60">
      <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8">
        <h2 className="serif text-[30px] font-medium sm:text-[36px]">Three things we hold to</h2>
        <ol className="mt-10 border-t border-[#2E241D]">
          {beliefs.map((b, i) => (
            <li key={b.title} className="grid gap-2 border-b border-[#D8CDBD] py-7 md:grid-cols-[4rem_18rem_1fr] md:gap-8">
              <span className="mono text-sm text-[#7D766C]">{String(i + 1).padStart(2, "0")}</span>
              <p className="serif text-[22px] font-medium leading-snug">{b.title}</p>
              <p className="text-[16px] leading-7 text-[#4C463D]">{b.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>

    <section className="border-t border-[#E2D8CA]">
      <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 sm:px-8 md:grid-cols-[1.3fr_0.7fr] md:items-center">
        <div>
          <h2 className="serif text-[30px] font-medium sm:text-[36px]">Who is behind it</h2>
          <p className="mt-5 max-w-xl text-[16px] leading-7 text-[#4C463D]">
            Clothlyn is built and run by Gelai Infotech. We set up each factory, its designs and its
            admins, bring in the first lots and stay on call while the team gets used to scanning.
          </p>
          <p className="mt-6 text-[15px] text-[#4C463D]">
            <a href={`tel:${CONTACT.phoneTel}`} className="mono text-[#2E241D] hover:underline">{CONTACT.phoneDisplay}</a>
            <span className="mx-3 text-[#C5B396]">/</span>
            <a href={`mailto:${CONTACT.email}`} className="text-[#2E241D] hover:underline">{CONTACT.email}</a>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
            <Link to="/contact" className="rounded-md bg-[#7D766C] px-6 py-3.5 font-medium text-[#F7F3EE] hover:bg-[#6A645C]">
              Book a demo
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="underline decoration-[#C5B396] decoration-2 underline-offset-[6px]">
              WhatsApp
            </a>
          </div>
        </div>
        <img src={gelaiLogo} alt="Gelai Infotech" className="h-14 w-auto object-contain md:h-20 md:justify-self-end" />
      </div>
    </section>
  </SiteChrome>
);

export default AboutPage;
