import React, { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import clothlynLogo from "../../assets/login/clothlyn-logo.png";
import gelaiLogo from "../../assets/login/gelai-infotech-logo.png";
import { ADMIN_LOGIN_PATH, CONTACT, EMPLOYEE_LOGIN_PATH, navLinks, whatsappLink } from "./siteContent";
import "./site.css";

const pageTitles = {
  "/": "Clothlyn · Lot tracking and piece-rate salary for garment factories",
  "/services": "Features · Clothlyn",
  "/about": "About · Clothlyn",
  "/contact": "Book a demo · Clothlyn",
};

const linkClass = ({ isActive }) =>
  `text-[15px] transition-colors ${isActive ? "text-[#2E241D] font-semibold" : "text-[#7D766C] hover:text-[#2E241D]"}`;

const SiteChrome = ({ children }) => {
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.title = pageTitles[location.pathname] || "Clothlyn";
    // a link to a section (/services#salary) is scrolled by that page
    if (!location.hash) window.scrollTo(0, 0);
    setOpen(false);
  }, [location.pathname, location.hash]);

  return (
    <div className="site min-h-screen bg-[#F7F3EE] text-left text-[#2E241D] antialiased">
      <header className="sticky top-0 z-40 border-b border-[#E2D8CA] bg-[#F7F3EE]/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link to="/" className="shrink-0" aria-label="Clothlyn home">
            <img src={clothlynLogo} alt="Clothlyn" className="h-9 w-auto object-contain sm:h-10" draggable={false} />
          </Link>

          <nav className="hidden items-center gap-9 md:flex" aria-label="Primary">
            {navLinks.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.to === "/"} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-5 md:flex">
            <Link to={ADMIN_LOGIN_PATH} className="text-[15px] text-[#4C463D] hover:text-[#2E241D]">
              Log in
            </Link>
            <Link
              to="/contact"
              className="rounded-md bg-[#7D766C] px-4 py-2 text-[15px] font-medium text-[#F7F3EE] transition-colors hover:bg-[#6A645C]"
            >
              Book a demo
            </Link>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-[#E2D8CA] md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {open && (
          <div className="border-t border-[#E2D8CA] bg-[#F7F3EE] px-5 pb-5 pt-2 md:hidden">
            <nav className="flex flex-col" aria-label="Mobile">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  className="border-b border-[#E2D8CA] py-3 text-base text-[#2E241D]"
                >
                  {item.label}
                </NavLink>
              ))}
              <Link to={ADMIN_LOGIN_PATH} className="border-b border-[#E2D8CA] py-3 text-base text-[#2E241D]">
                Admin log in
              </Link>
              <Link to={EMPLOYEE_LOGIN_PATH} className="border-b border-[#E2D8CA] py-3 text-base text-[#2E241D]">
                Worker log in
              </Link>
            </nav>
            <Link
              to="/contact"
              className="mt-4 block rounded-md bg-[#7D766C] py-3 text-center text-base font-medium text-[#F7F3EE]"
            >
              Book a demo
            </Link>
          </div>
        )}
      </header>

      <main>{children}</main>

      <footer className="border-t border-[#E2D8CA]">
        <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <img src={clothlynLogo} alt="Clothlyn" className="h-10 w-auto object-contain" />
            <p className="mt-4 max-w-xs text-sm leading-6 text-[#4C463D]">
              Lots, scans, piece-rate salary and party bills for garment factories.
            </p>
          </div>
          <div className="text-sm">
            <p className="text-[#7D766C]">Pages</p>
            <ul className="mt-3 space-y-2">
              {navLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="hover:underline hover:underline-offset-4">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to={ADMIN_LOGIN_PATH} className="hover:underline hover:underline-offset-4">Admin log in</Link>
              </li>
              <li>
                <Link to={EMPLOYEE_LOGIN_PATH} className="hover:underline hover:underline-offset-4">Worker log in</Link>
              </li>
            </ul>
          </div>
          <div className="text-sm">
            <p className="text-[#7D766C]">Talk to us</p>
            <ul className="mt-3 space-y-2">
              <li>
                <a href={`tel:${CONTACT.phoneTel}`} className="mono hover:underline hover:underline-offset-4">{CONTACT.phoneDisplay}</a>
              </li>
              <li>
                <a href={whatsappLink()} target="_blank" rel="noreferrer" className="hover:underline hover:underline-offset-4">
                  WhatsApp
                </a>
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="hover:underline hover:underline-offset-4">{CONTACT.email}</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#E2D8CA]">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-3 px-5 py-5 text-xs text-[#7D766C] sm:flex-row sm:items-center sm:px-8">
            <p>© {new Date().getFullYear()} Clothlyn</p>
            <p className="flex items-center gap-2">
              Made by
              <img src={gelaiLogo} alt="Gelai Infotech" className="h-6 w-auto object-contain" />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default SiteChrome;
