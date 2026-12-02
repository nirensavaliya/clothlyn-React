/**
 * Website copy for clothlyn.in. Every feature named here exists in the product (admin panel,
 * employee scan app, super admin). No invented numbers, customers or prices.
 */

export const ADMIN_LOGIN_PATH = "/panel/login";
export const EMPLOYEE_LOGIN_PATH = "/user/login";
/** Kept for older imports. */
export const LOGIN_PATH = ADMIN_LOGIN_PATH;

/** Public contact details of Gelai Infotech (gelaiinfotech.com). */
export const CONTACT = {
  phoneDisplay: "+91 93281 23420",
  phoneTel: "+919328123420",
  whatsapp: "919328123420",
  email: "gelaiinfotech@gmail.com",
};

export const navLinks = [
  { to: "/", label: "Home" },
  { to: "/services", label: "Features" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

/** The production line exactly as Clothlyn tracks it, in order. */
export const processStages = [
  { name: "Layering", where: "Cutting room" },
  { name: "Cutting", where: "Cutting room" },
  { name: "Sorting", where: "Cutting room" },
  { name: "Pocket", where: "Cutting room" },
  { name: "Loading", where: "To stitching" },
  { name: "RC", where: "Stitching, by machine" },
  { name: "Doracut", where: "Thread cutting" },
  { name: "Logo", where: "Finishing" },
  { name: "Checking", where: "Alter & reject" },
  { name: "Press", where: "Finishing" },
  { name: "Packing", where: "Finishing" },
  { name: "Bill scan", where: "Dispatch to party" },
];

export const howItWorks = [
  {
    step: "01",
    title: "Upload the lots",
    text: "Import lots from the Excel sheet you already keep: lot no., design, colour, size, pieces and the cutting-room workers. Print a label for every lot.",
  },
  {
    step: "02",
    title: "Scan at every stage",
    text: "Workers and supervisors scan the lot on the Android app or the web. Each scan records the stage, the worker or machine, the pieces and the time.",
  },
  {
    step: "03",
    title: "Salary builds itself",
    text: "Every scan adds a salary line: the design's rate × pieces, shared among the workers on that stage. Alter and reject are counted on the way.",
  },
  {
    step: "04",
    title: "Bill and pay",
    text: "Bill-scanned lots become a date-wise bill and a design-wise challan for each party. Salary, upad and bonus are paid against the same records.",
  },
];

export const featureGroups = [
  {
    id: "production",
    kicker: "Production floor",
    title: "Every lot, at every stage",
    intro:
      "A lot is opened once and followed through all twelve stages, so the office always knows where every piece is.",
    items: [
      {
        title: "Lots from Excel",
        text: "Import new lots with their cutting-room workers in one upload. Upload the sheet again to update existing lots.",
      },
      {
        title: "QR & barcode labels",
        text: "Print a QR or barcode label for each lot. Nobody types a lot number by hand.",
      },
      {
        title: "Scan app for the floor",
        text: "An Android app for workers and supervisors, plus web scanning in the office. App updates are published from the panel.",
      },
      {
        title: "Machines at stitching",
        text: "At RC the scan records which machine and which operators did the lot, with a photo of the lot sticker.",
      },
      {
        title: "Doracut send & receive",
        text: "Lots sent out for thread cutting are tracked when they leave and when they come back.",
      },
      {
        title: "Live lot status",
        text: "Search any lot by number, design, colour, size or stage and see its last process, last scan and who worked on it.",
      },
    ],
  },
  {
    id: "quality",
    kicker: "Quality",
    title: "Alter and reject, never lost",
    intro:
      "Rework and rejected pieces are counted where they happen, so finished numbers and bills stay honest.",
    items: [
      {
        title: "Alter",
        text: "Record alter pieces at checking and send them back to the right stage.",
      },
      {
        title: "Alter history",
        text: "See which lots came back, how many pieces, and when the alter was done.",
      },
      {
        title: "Reject",
        text: "Rejected pieces are kept apart from good output and deducted from the bill.",
      },
      {
        title: "Non-moving lots",
        text: "Find lots that have stopped moving before they turn into forgotten stock.",
      },
    ],
  },
  {
    id: "salary",
    kicker: "Salary & payments",
    title: "Piece-rate salary without the calculator",
    intro:
      "Pay comes straight from the scans: the design's rate for that stage, the pieces, and the workers who did it.",
    items: [
      {
        title: "Design rates",
        text: "A rate for every stage of every design. Give a new rate a start and end date and it switches on its own.",
      },
      {
        title: "Salary master",
        text: "Each worker's earned salary, paid amount and pending balance, by half-month or full-month period.",
      },
      {
        title: "Salary report",
        text: "Every salary line with lot, design, stage and amount. Filter by worker, date or lot and export to Excel.",
      },
      {
        title: "Upad, salary & bonus",
        text: "Enter advances, salary and bonus one by one or from an Excel sheet. What is owed updates straight away.",
      },
      {
        title: "Worker's own view",
        text: "Each worker logs in with their phone and sees their own work, salary and payments.",
      },
    ],
  },
  {
    id: "billing",
    kicker: "Billing & reports",
    title: "Bills and challans from finished work",
    intro:
      "The office reads production and billing numbers without asking the floor to write them again.",
    items: [
      {
        title: "Party-wise billing",
        text: "Bill-scanned lots grouped by date for each party, with alter and reject deductions.",
      },
      {
        title: "Lot bill & challan",
        text: "A lot-wise bill and a design-wise challan for the same date, both downloadable in Excel.",
      },
      {
        title: "Product report",
        text: "Output by design, so a busy style and a slow style are not mixed into one total.",
      },
      {
        title: "Process reports",
        text: "What each worker and each stage did over any period, ready for the owner's review.",
      },
    ],
  },
  {
    id: "control",
    kicker: "Access & security",
    title: "One product, every factory on its own",
    intro:
      "Owners, admins and workers each see only what they need, and every factory's data stays its own.",
    items: [
      {
        title: "Client code per factory",
        text: "Each factory logs in with its own client code. Its lots, members, salary and bills are kept separate from every other factory.",
      },
      {
        title: "OTP login",
        text: "Admins and workers sign in with their mobile number and an OTP by SMS. No shared passwords.",
      },
      {
        title: "Roles",
        text: "Admins run the unit; workers see only their own scans and pay.",
      },
      {
        title: "Set up and supported",
        text: "Gelai Infotech sets up each factory, its admins and the scan app, and keeps the system running.",
      },
    ],
  },
];

export const audiences = [
  {
    title: "Owner",
    text: "Billing, salary totals and pending payments for any day or period, without asking anyone.",
  },
  {
    title: "Supervisor",
    text: "Where every lot is, what is stuck, and which pieces came back for alter.",
  },
  {
    title: "Worker",
    text: "Scan the lot, then see the work and the salary it earned on their own phone.",
  },
];

export const faqs = [
  {
    q: "Do we have to type our old lots in again?",
    a: "No. Lots come in from Excel, with the same columns you already keep, including who did layering, cutting, sorting and pocket.",
  },
  {
    q: "How is a worker's salary calculated?",
    a: "Each stage of each design has a rate. When a lot is scanned at a stage, rate × pieces is credited to the workers who did it, shared equally when there is more than one. Upad, salary payments and bonus are then subtracted to show what is pending.",
  },
  {
    q: "What do workers need?",
    a: "An Android phone with the Clothlyn scan app, or a supervisor who scans for them. Workers log in with their own mobile number and OTP.",
  },
  {
    q: "Can rates change in the middle of the month?",
    a: "Yes. Add the new rate on the design with a start and end date; Clothlyn uses it from that date and switches back afterwards.",
  },
  {
    q: "We run more than one unit. Can each keep its own data?",
    a: "Yes. Every factory gets its own client code, and its lots, members, salary and bills stay separate.",
  },
  {
    q: "How do we start?",
    a: "Call or WhatsApp us. We set up your factory, designs and admins, import your lots and give your workers the scan app.",
  },
];

/** WhatsApp link with a ready message. */
export const whatsappLink = (text = "Hi, I would like a Clothlyn demo for my factory.") =>
  `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
