import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import SiteChrome from "../../component/marketing/SiteChrome";
import { featureGroups, processStages, whatsappLink } from "../../component/marketing/siteContent";

const ServicesPage = () => {
  const { hash } = useLocation();

  // links like /services#salary open at that section
  useEffect(() => {
    if (!hash) return;
    const t = setTimeout(() => {
      const el = document.getElementById(hash.slice(1));
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 150);
    return () => clearTimeout(t);
  }, [hash]);

  return (
    <SiteChrome>
      <section className="mx-auto max-w-6xl px-5 pb-14 pt-16 sm:px-8 lg:pt-20">
        <p className="text-sm text-[#7D766C]">Features</p>
        <h1 className="serif mt-5 max-w-[20ch] text-[42px] font-medium leading-[1.06] sm:text-[58px]">
          What is in Clothlyn today.
        </h1>
        <p className="mt-6 max-w-xl text-[17px] leading-8 text-[#4C463D]">
          Five parts of one system. Nothing here is on a roadmap; all of it is used on a factory floor.
        </p>
        <nav className="mt-10 flex flex-wrap gap-x-7 gap-y-2 text-[15px]" aria-label="Sections">
          {featureGroups.map((g, i) => (
            <a key={g.id} href={`#${g.id}`} className="text-[#4C463D] hover:text-[#2E241D]">
              <span className="mono mr-1.5 text-xs text-[#B8AE9F]">{String(i + 1).padStart(2, "0")}</span>
              {g.kicker}
            </a>
          ))}
        </nav>
      </section>

      {featureGroups.map((group, gi) => (
        <section
          key={group.id}
          id={group.id}
          className={`scroll-mt-20 border-t border-[#E2D8CA] ${gi % 2 ? "bg-[#EFE7DC]/60" : ""}`}
        >
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.85fr_1.15fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="mono text-xs text-[#7D766C]">
                {String(gi + 1).padStart(2, "0")} · {group.kicker}
              </p>
              <h2 className="serif mt-3 text-[30px] font-medium leading-tight sm:text-[36px]">{group.title}</h2>
              <p className="mt-4 max-w-md text-[16px] leading-7 text-[#4C463D]">{group.intro}</p>
              {group.id === "production" && (
                <p className="mt-6 max-w-md text-[13px] leading-6 text-[#7D766C]">
                  {processStages.map((s) => s.name).join("  ·  ")}
                </p>
              )}
            </div>
            <dl className="border-t border-[#2E241D]">
              {group.items.map((item) => (
                <div key={item.title} className="grid gap-1 border-b border-[#D8CDBD] py-5 sm:grid-cols-[11rem_1fr] sm:gap-6">
                  <dt className="text-[16px] font-semibold">{item.title}</dt>
                  <dd className="text-[15px] leading-7 text-[#4C463D]">{item.text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      ))}

      <section className="border-t border-[#E2D8CA]">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-16 sm:px-8 md:flex-row md:items-center">
          <h2 className="serif max-w-lg text-[30px] font-medium leading-tight sm:text-[36px]">
            Easier to show than to read. Bring a few of your lots.
          </h2>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
            <Link to="/contact" className="rounded-md bg-[#7D766C] px-6 py-3.5 font-medium text-[#F7F3EE] hover:bg-[#6A645C]">
              Book a demo
            </Link>
            <a href={whatsappLink()} target="_blank" rel="noreferrer" className="underline decoration-[#C5B396] decoration-2 underline-offset-[6px]">
              WhatsApp
            </a>
          </div>
        </div>
      </section>
    </SiteChrome>
  );
};

export default ServicesPage;
