import React, { useState } from "react";
import { Link } from "react-router-dom";
import SiteChrome from "../../component/marketing/SiteChrome";
import { ADMIN_LOGIN_PATH, CONTACT, EMPLOYEE_LOGIN_PATH, whatsappLink } from "../../component/marketing/siteContent";

const emptyForm = { name: "", company: "", phone: "", workers: "", message: "" };
const interests = ["Lots and scanning", "Piece-rate salary", "Bills and challan", "All of it"];

const fieldClass =
  "mt-2 w-full rounded-md border border-[#D8CDBD] bg-[#FBF8F3] px-3.5 py-3 text-[15px] outline-none transition-colors placeholder:text-[#B8AE9F] focus:border-[#2E241D]";

/** The enquiry goes to Gelai Infotech as a WhatsApp message. Nothing is stored on this site. */
const ContactPage = () => {
  const [form, setForm] = useState(emptyForm);
  const [interest, setInterest] = useState(interests[3]);
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setError("");
  };

  const buildMessage = () =>
    [
      "Hi, I would like a Clothlyn demo.",
      `Name: ${form.name.trim()}`,
      `Factory: ${form.company.trim()}`,
      `Phone: ${form.phone.replace(/\D/g, "")}`,
      form.workers.trim() ? `Workers: ${form.workers.trim()}` : null,
      `Interested in: ${interest}`,
      form.message.trim() ? `Note: ${form.message.trim()}` : null,
    ]
      .filter(Boolean)
      .join("\n");

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.company.trim()) {
      setError("Please add your name and factory name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    window.open(whatsappLink(buildMessage()), "_blank", "noopener,noreferrer");
    setOpened(true);
  };

  const mailHref = `mailto:${CONTACT.email}?subject=${encodeURIComponent("Clothlyn demo")}&body=${encodeURIComponent(buildMessage())}`;

  return (
    <SiteChrome>
      <section className="mx-auto grid max-w-6xl gap-14 px-5 pb-24 pt-16 sm:px-8 lg:grid-cols-[0.95fr_1.05fr] lg:pt-20">
        <div>
          <p className="text-sm text-[#7D766C]">Book a demo</p>
          <h1 className="serif mt-5 max-w-[14ch] text-[42px] font-medium leading-[1.06] sm:text-[56px]">
            Show us a few of your lots.
          </h1>
          <p className="mt-6 max-w-md text-[17px] leading-8 text-[#4C463D]">
            We will set Clothlyn up with your designs and walk you through scanning, salary and
            the party bill.
          </p>

          <dl className="mt-10 border-t border-[#2E241D] text-[15px]">
            <div className="flex items-baseline justify-between gap-4 border-b border-[#D8CDBD] py-4">
              <dt className="text-[#7D766C]">Call</dt>
              <dd><a href={`tel:${CONTACT.phoneTel}`} className="mono hover:underline">{CONTACT.phoneDisplay}</a></dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#D8CDBD] py-4">
              <dt className="text-[#7D766C]">WhatsApp</dt>
              <dd><a href={whatsappLink()} target="_blank" rel="noreferrer" className="mono hover:underline">{CONTACT.phoneDisplay}</a></dd>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#D8CDBD] py-4">
              <dt className="text-[#7D766C]">Email</dt>
              <dd><a href={`mailto:${CONTACT.email}`} className="hover:underline">{CONTACT.email}</a></dd>
            </div>
          </dl>

          <p className="mt-8 text-[14px] text-[#7D766C]">
            Already on Clothlyn?{" "}
            <Link to={ADMIN_LOGIN_PATH} className="text-[#2E241D] underline underline-offset-4">Admin log in</Link>
            {" or "}
            <Link to={EMPLOYEE_LOGIN_PATH} className="text-[#2E241D] underline underline-offset-4">worker log in</Link>.
          </p>
        </div>

        <div className="rounded-lg border border-[#E2D8CA] bg-[#FBF8F3] p-6 sm:p-9">
          {opened ? (
            <div>
              <h2 className="serif text-[28px] font-medium">One more step on WhatsApp.</h2>
              <p className="mt-4 text-[15px] leading-7 text-[#4C463D]">
                WhatsApp opened with your details typed in. Press send there and we will call you back.
                If it did not open, send the same details by email or just call.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
                <a
                  href={whatsappLink(buildMessage())}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-md bg-[#7D766C] px-5 py-3 font-medium text-[#F7F3EE]"
                >
                  Open WhatsApp again
                </a>
                <a href={mailHref} className="underline decoration-[#C5B396] decoration-2 underline-offset-[6px]">
                  Send by email
                </a>
              </div>
              <button
                type="button"
                className="mt-8 text-[14px] text-[#7D766C] underline underline-offset-4"
                onClick={() => {
                  setOpened(false);
                  setForm(emptyForm);
                }}
              >
                Start again
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block text-[14px] font-medium">
                  Your name
                  <input value={form.name} onChange={update("name")} className={fieldClass} />
                </label>
                <label className="block text-[14px] font-medium">
                  Mobile
                  <input value={form.phone} onChange={update("phone")} inputMode="numeric" placeholder="10 digits" className={`${fieldClass} mono`} />
                </label>
              </div>
              <div className="grid gap-5 sm:grid-cols-[1.4fr_0.6fr]">
                <label className="block text-[14px] font-medium">
                  Factory name
                  <input value={form.company} onChange={update("company")} className={fieldClass} />
                </label>
                <label className="block text-[14px] font-medium">
                  Workers
                  <input value={form.workers} onChange={update("workers")} inputMode="numeric" placeholder="about" className={fieldClass} />
                </label>
              </div>
              <fieldset>
                <legend className="text-[14px] font-medium">Most interested in</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {interests.map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setInterest(i)}
                      aria-pressed={interest === i}
                      className={`rounded-md border px-3.5 py-2 text-[14px] transition-colors ${
                        interest === i
                          ? "border-[#2E241D] bg-[#7D766C] text-[#F7F3EE]"
                          : "border-[#D8CDBD] text-[#4C463D] hover:border-[#2E241D]"
                      }`}
                    >
                      {i}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label className="block text-[14px] font-medium">
                Anything else <span className="font-normal text-[#7D766C]">(optional)</span>
                <textarea value={form.message} onChange={update("message")} rows={3} className={`${fieldClass} resize-y`} />
              </label>
              {error && <p className="text-[14px] text-[#A4502F]">{error}</p>}
              <button type="submit" className="w-full rounded-md bg-[#7D766C] py-3.5 text-[15px] font-medium text-[#F7F3EE] hover:bg-[#6A645C]">
                Send on WhatsApp
              </button>
              <p className="text-center text-[13px] text-[#7D766C]">
                This opens WhatsApp with your details. Nothing is saved on this website.
              </p>
            </form>
          )}
        </div>
      </section>
    </SiteChrome>
  );
};

export default ContactPage;
