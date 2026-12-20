import type { Dictionary } from './types';

export const en: Dictionary = {
  brand: 'Bhunia Medical',
  demoBadge: 'Demo',
  tagline: 'Smart clinic and doctor appointments',
  skipLink: 'Skip to main content',
  languageNavigation: 'Language',
  header: {
    primaryNavigation: 'Primary navigation',
    mobileNavigation: 'Mobile navigation',
    menu: 'Menu',
    openMenu: 'Open navigation menu',
  },
  nav: {
    home: 'Home',
    about: 'About',
    services: 'Services',
    pharmacy: 'Pharmacy',
    faq: 'FAQ',
    contact: 'Contact',
    designKit: 'Design kit',
  },
  demo: {
    banner:
      'DEMO MODE — Synthetic sample content only. Do not enter real patient data. No live bookings or messages are sent.',
  },
  footer: {
    navLabel: 'Footer navigation',
    noteDemo: 'Bhunia Medical (Demo) · Synthetic samples only · No analytics trackers.',
    noteStandard: 'Bhunia Medical · No analytics trackers.',
    whatsappButton: 'Safe WhatsApp demo',
    whatsappDialogTitle: 'WhatsApp is safely disabled',
    whatsappDialogBody:
      'This preview never opens WhatsApp or contacts a real number. No message is created or sent.',
    whatsappClose: 'Close notice',
  },
  common: {
    sampleData: 'Sample data',
    findDoctor: 'Find a sample doctor',
    contactUs: 'Contact us',
    clearFilters: 'Clear filters',
    seeAllQuestions: 'See all questions',
    loadFailedHeading: 'Sample content could not be loaded',
    loadFailedBody: 'The demo database did not answer. Please try again in a moment.',
    notRecorded: 'Not recorded yet',
    demoDataNotice: 'Synthetic sample data for demonstration only — not a real clinic record.',
    backToHome: 'Back to home',
    doctorTitle: 'Dr.',
    weekdays: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  },
  card: {
    fee: 'Fee',
    days: 'Days',
    chamber: 'Chamber',
    experienceValue: '{years} yrs experience',
    sampleService: 'Sample service',
    demoTag: 'Demo',
    monogramAlt: 'Monogram avatar for {name}',
    roomLabel: 'Room',
  },
  home: {
    titleDemo: 'Bhunia Medical (Demo) — Sample clinic and doctor directory',
    titleStandard: 'Bhunia Medical — Clinic and doctor directory',
    description:
      'Bilingual demo clinic website with six synthetic sample doctors, sample services, a privacy-masked queue teaser and a demo contact form.',
    eyebrow: 'DEMO CLINIC PREVIEW',
    heading: 'Meet the sample doctors and see how clinic visits will work.',
    body:
      'Bhunia Medical (Demo) is a bilingual clinic website prototype. Every doctor, fee, schedule and token on this site is synthetic sample data, shown so the clinic workflow can be reviewed before anything is real.',
    ctaFind: 'Find a sample doctor',
    ctaServices: 'Explore medical services',
    statsLabel: 'Sample dataset at a glance',
    statDoctors: 'Sample doctors',
    statSpecialties: 'Specialties',
    statServices: 'Sample services',
    statLanguages: 'Languages',
    statLanguagesValue: 'English & Bengali',
    honestNote: 'No real clinic claims, prices or patient records appear on this site.',
    finderEyebrow: 'QUICK SEARCH',
    finderHeading: 'Find a sample doctor',
    finderIntro:
      'Search the six synthetic profiles by name or specialty, or pick a specialty chip. Results are filtered on the server, so the search works without JavaScript.',
    searchLabel: 'Doctor name or specialty',
    searchPlaceholder: 'e.g. Sen, Pediatrics, ENT',
    searchButton: 'Search sample doctors',
    chipsLabel: 'Filter by specialty',
    chipAll: 'All specialties',
    featuredHeading: 'Featured sample doctors',
    resultsHeading: 'Matching sample doctors',
    resultsSummaryOne: '1 sample doctor matches your search.',
    resultsSummary: '{count} sample doctors match your search.',
    featuredSummary: '{total} sample profiles · first {shown} shown',
    noResultsHeading: 'No sample doctors match',
    noResultsBody: 'Try a different name or specialty, or clear the filters to see all six synthetic profiles.',
    doctorsNote:
      'Full doctor profiles and online booking are planned for later phases of this demo.',
    highlightsHeading: 'What this demo gets right',
    highlights: [
      {
        title: 'English and Bengali, side by side',
        body: 'Every page exists at an /en/ and a /bn/ address with a matching language toggle, so families can read in the language they use at home.',
      },
      {
        title: 'Fees and days shown upfront',
        body: 'Each sample doctor card lists the consultation fee, specialty, experience and chamber days before anyone has to ask.',
      },
      {
        title: 'Privacy-masked queue',
        body: 'Queue previews show only a token number and initials — never a full patient name or phone number.',
      },
      {
        title: 'Honest demonstration data',
        body: 'Sample records are labelled throughout, and the demo never sends WhatsApp messages, takes payments or contacts anyone.',
      },
    ],
    stepsHeading: 'How booking will work in three steps',
    stepsNote:
      'Online booking is planned for a later phase of this demo. The steps below describe the planned flow; no appointment can be booked yet.',
    steps: [
      {
        title: 'Choose a doctor and a slot',
        body: 'Compare sample doctors, then pick a date and a tappable morning, afternoon or evening slot. A database lock prevents two people from taking the same slot.',
      },
      {
        title: 'Add patient details and consent',
        body: 'Enter the patient details for the visit and tick an unticked consent box that explains exactly what the clinic stores and why.',
      },
      {
        title: 'Keep your Booking ID and token',
        body: 'Receive a Booking ID, a daily token number and a printable slip, then follow the masked queue to see when your turn is near.',
      },
    ],
    faqHeading: 'Common questions',
    faqIntro: 'Short answers about this demo. The FAQ page has the full list.',
  },
  queue: {
    heading: 'Today’s sample queue',
    intro:
      'A privacy-masked preview built from today’s synthetic bookings. Only token numbers and initials are shown.',
    dateLabel: 'Sample date',
    nowServing: 'Now serving',
    notStarted: 'Not started yet',
    nextUp: 'Next up',
    noNext: 'No one waiting',
    stillWaiting: 'Waiting',
    patientsUnit: 'tokens',
    tokenLabel: 'Token',
    initialsLabel: 'Initials',
    emptyHeading: 'No sample queue right now',
    emptyBody: 'No synthetic bookings are scheduled for today in the demo dataset.',
    privacyNote:
      'Privacy: token number and initials only. Full names, phone numbers and reasons are never shown on public queue previews.',
  },
  about: {
    titleDemo: 'About this demo — Bhunia Medical (Demo)',
    titleStandard: 'About us — Bhunia Medical',
    description:
      'What this bilingual clinic demo is, which sample facts it shows, and what is live versus planned for later phases.',
    eyebrow: 'ABOUT',
    heading: 'A clear clinic website, built as an honest demo first.',
    intro:
      'Bhunia Medical (Demo) is a working prototype of a neighbourhood clinic website and appointment system. It exists to show the shopkeeper and the clinic team how the finished workflow could feel, using only synthetic sample data.',
    clinicHeading: 'Clinic details on this page',
    clinicNote:
      'These values are labelled demo placeholders stored in the demo database. They are not a verified clinic address, phone number or opening time.',
    labels: {
      name: 'Clinic name',
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      hours: 'Opening hours',
    },
    pillarsHeading: 'What the clinic cares about',
    pillars: [
      {
        title: 'Simple access to the right doctor',
        body: 'Patients should find the right specialty, fee and chamber day quickly, in the language they read most comfortably.',
      },
      {
        title: 'A calm, readable interface',
        body: 'High-contrast Navy, white and medical green keep fees, timings and tokens easy to scan on a mid-range phone.',
      },
      {
        title: 'Privacy by default',
        body: 'Public screens show tokens and initials only, and the demo never collects real patient information.',
      },
    ],
    statusHeading: 'What is live in this demo, and what is planned',
    liveHeading: 'Live now',
    liveItems: [
      'Six bilingual public pages in English and Bengali',
      'Sample doctor search and specialty filters',
      'Sample services list stored in the demo database',
      'Demo contact form that saves into the demo database',
      'Privacy-masked queue preview with token and initials only',
    ],
    plannedHeading: 'Planned for later phases',
    plannedItems: [
      'Doctor profiles, answers page and search-engine files',
      'Online booking with double-booking protection',
      'Role-based dashboards for admin, doctor, receptionist and patient',
      'Live queue display screen and cash receipts',
      'Online pharmacy, prescriptions and reports (Post-v1)',
    ],
    ctaTitle: 'See what is inside the demo',
    ctaBody:
      'Browse the sample services or find a sample doctor to see how the directory looks in both languages.',
  },
  services: {
    titleDemo: 'Medical services (sample) — Bhunia Medical (Demo)',
    titleStandard: 'Medical services — Bhunia Medical',
    description:
      'Sample outpatient services stored in the demo database: general OPD, child care, women’s health, orthopedics, skin care and ENT.',
    eyebrow: 'SERVICES',
    heading: 'Medical services under one roof',
    intro:
      'Every service below is read from the demo database. Titles, summaries and fees are synthetic samples for demonstration, not offers from a real clinic.',
    primaryHeading: 'Main outpatient services',
    secondaryHeading: 'Also available in the clinic',
    secondaryIntro: 'Compact extras and the planned pharmacy counter.',
    pharmacyLink: 'See the pharmacy preview',
    sampleNote:
      'Sample content only. Prices, timings and availability must be verified by the clinic before any real launch.',
    ctaHeading: 'Ready to look around?',
    ctaBody: 'Find a sample doctor, or send the demo desk a sample question.',
    ctaFind: 'Find a sample doctor',
    ctaContact: 'Contact the demo desk',
  },
  pharmacy: {
    titleDemo: 'Pharmacy coming soon — Bhunia Medical (Demo)',
    titleStandard: 'Pharmacy — Bhunia Medical',
    description:
      'Honest preview of the planned pharmacy module. Online medicine ordering is Post-v1; no checkout, prices or orders exist here.',
    eyebrow: 'PHARMACY · COMING SOON',
    heading: 'A pharmacy counter is planned, not launched.',
    intro:
      'The clinic plans an in-store medicine counter, and online medicine ordering is a Post-v1 idea. This page previews that direction honestly so nobody mistakes it for a live shop.',
    plannedHeading: 'What is planned for Post-v1',
    plannedItems: [
      'A medicine catalogue linked to the clinic’s approved list',
      'Stock visibility and low-stock alerts for the counter',
      'A prescription check step before any medicine is handed over',
      'Pickup at the clinic counter with cash payment',
    ],
    notHereHeading: 'What this page does not do',
    notHereBody:
      'There is no cart, no checkout, no online payment, no medicine price list and no order form. Nothing can be bought or reserved here.',
    todayHeading: 'What you can explore today',
    todayBody:
      'Browse the sample outpatient services, look through the sample doctor profiles, or send the demo desk a question.',
    ctaServices: 'View sample services',
    ctaDoctors: 'Find a sample doctor',
    ctaContact: 'Contact the demo desk',
  },
  faq: {
    titleDemo: 'Frequently asked questions — Bhunia Medical (Demo)',
    titleStandard: 'Frequently asked questions — Bhunia Medical',
    description:
      'Answers about this demo clinic site: sample doctors, fees, booking plans, tokens and queue privacy, cancellation, languages and demo data.',
    eyebrow: 'FAQ',
    heading: 'Frequently asked questions',
    intro:
      'Plain answers about what this demo does today and what is planned. Tap a question to open it.',
    items: [
      {
        question: 'What is Bhunia Medical (Demo)?',
        answer:
          'It is a bilingual prototype of a neighbourhood clinic website and appointment system, built to show the planned workflow to the clinic owner. Every record on the site is synthetic sample data.',
      },
      {
        question: 'Is any of the information on this site real?',
        answer:
          'No. Doctor names, qualifications, fees, schedules, clinic address, phone number and bookings are labelled sample placeholders. Do not treat them as real clinic facts.',
      },
      {
        question: 'Can I book an appointment here right now?',
        answer:
          'Not yet. Online booking is planned for a later phase of this demo. Until then, the booking guide explains the planned steps and the contact form records sample inquiries only.',
      },
      {
        question: 'How will online booking prevent double booking?',
        answer:
          'The plan uses a database-level unique lock on the doctor, date and slot, so two people cannot hold the same slot at once. A second attempt will be told the slot was just taken and will see fresh availability.',
      },
      {
        question: 'How are consultation fees shown?',
        answer:
          'Each sample doctor card shows the consultation fee in rupees up front, along with the specialty, experience and chamber days, so there are no surprises later.',
      },
      {
        question: 'What does the queue preview show?',
        answer:
          'Only a token number and the patient’s initials, plus how many tokens are waiting. Full names, phone numbers and reasons for the visit are never shown on public queue screens.',
      },
      {
        question: 'What happens if a patient needs to cancel or reschedule?',
        answer:
          'The planned flow lets a patient look up a booking with the Booking ID and mobile number, then cancel or reschedule before a cutoff time. Cancelling releases the slot for someone else.',
      },
      {
        question: 'Can walk-in patients get a token?',
        answer:
          'Yes, in the planned reception workflow. A receptionist can register a walk-in and issue a token from the same daily sequence used by online bookings.',
      },
      {
        question: 'Which languages are supported?',
        answer:
          'Every page is available in English and Bengali. Use the EN | বাংলা toggle in the header; it keeps you on the same page.',
      },
      {
        question: 'Does the site use analytics or trackers?',
        answer:
          'No. There are no analytics tools, advertising scripts or third-party trackers. The planned live site uses only an essential, secure session cookie after login.',
      },
      {
        question: 'What does the contact form save?',
        answer:
          'It stores the name, mobile number, optional email, message and your consent record in the demo database so the workflow can be demonstrated. Please use sample details only.',
      },
      {
        question: 'What is planned after this demo?',
        answer:
          'Post-v1 ideas include Razorpay online payments, digital prescriptions and reports, automated WhatsApp or SMS reminders, and the pharmacy store. Each of those needs separate approval before it is built.',
      },
    ],
    note:
      'Still unsure about something? Send the demo desk a sample question through the contact page.',
    ctaTitle: 'Have another question?',
    ctaBody: 'Use the contact page to send a sample inquiry to the demo database.',
  },
  contact: {
    titleDemo: 'Contact us (demo info) — Bhunia Medical (Demo)',
    titleStandard: 'Contact us — Bhunia Medical',
    description:
      'Labeled demo contact details, a click-to-load map preview and an inquiry form that saves to the demo database with your consent.',
    eyebrow: 'CONTACT',
    heading: 'Contact the demo clinic desk',
    intro:
      'The details below are labelled sample values from the demo database. Use the form to send a sample inquiry — it is stored in the demo database so the workflow can be shown.',
    infoHeading: 'Demo clinic details',
    infoNote:
      'Sample placeholders only — not verified. No real address, phone number or email is published on this demo site.',
    labels: {
      address: 'Address',
      phone: 'Phone',
      email: 'Email',
      hours: 'Opening hours',
    },
    formHeading: 'Send a sample inquiry',
    formIntro:
      'Fields marked with an asterisk are required. Please use sample details — never enter real patient information.',
    nameLabel: 'Your name',
    namePlaceholder: 'e.g. Sample Visitor',
    mobileLabel: 'Mobile number',
    mobileHint: '10-digit sample number. Stored in the demo database only.',
    emailLabel: 'Email (optional)',
    emailHint: 'Optional. Use a placeholder address such as visitor@demo.invalid.',
    messageLabel: 'Message',
    messageHint: '10 to 1,000 characters.',
    messagePlaceholder: 'Ask about sample timings, services or the demo itself.',
    consentLabel: 'I agree that this demo may store my inquiry details in its sample database.',
    consentHint:
      'Required. This is an unticked consent box — nothing is stored unless you tick it. Use sample details only, never real patient information.',
    honeypotLabel: 'Leave this field empty',
    submit: 'Send sample inquiry',
    errors: {
      summary: 'Please correct the highlighted fields and try again.',
      summaryBody: 'Fix the fields marked below, then send the sample inquiry again. Nothing has been stored yet.',
      name: 'Enter a name between 2 and 80 characters.',
      mobile: 'Enter a 10-digit mobile number (spaces and +91 are fine).',
      email: 'Enter a valid email address, or leave this field empty.',
      message: 'Enter a message between 10 and 1,000 characters.',
      consent: 'Please tick the consent box so the demo may store your inquiry.',
      generic: 'The inquiry could not be saved. Please try again.',
    },
    successTitle: 'Sample inquiry saved',
    successBody:
      'Thank you. Your sample inquiry was stored in the demo database with reference #{id}. Nothing was emailed or messaged anywhere.',
    storedNote: 'Stored in the demo database only',
    privacyNote:
      'What is stored: name, mobile number, optional email, message and a consent record (form type, notice version, language and time). No analytics, no third-party scripts, no real patient data.',
    mapHeading: 'Map preview',
    mapIntro:
      'The map loads only after you choose to open it. Until then, this page makes no request to Google Maps.',
    mapPlaceholderTitle: 'Map is not loaded yet',
    mapPlaceholderBody:
      'This is a synthetic demo address, so the preview opens a general region map rather than a real clinic location.',
    mapLoadButton: 'Load map preview',
    mapLoadHint: 'Opens an embedded Google Map from Google. No map request is made until you press this button.',
    mapLoadedNote: 'Map preview loaded from Google. The location shown is a demo region, not a verified clinic.',
    mapPending: 'A verified clinic map link has not been added yet.',
  },
  tokens: {
    title: 'Design tokens & component specimen — Bhunia Medical (Demo)',
    description:
      'Preview-only specimen of Bhunia Medical design tokens and bilingual interface components.',
    eyebrow: 'PHASE 0-D · PREVIEW SPECIMEN',
    heading: 'One calm, consistent interface.',
    introduction:
      'A working sample of the frozen palette, type, navigation, forms, tables, alerts, and page states. All sample content is synthetic and nothing here is submitted.',
    paletteHeading: 'Navy, white, and medical green',
    paletteIntro:
      'Semantic warning and error colors are reserved for state communication; everyday surfaces stay calm and high-contrast.',
    paletteNavy: 'Navy · trust and structure',
    paletteGreen: 'Medical green · action and confirmation',
    paletteWhite: 'White · clear content surface',
    paletteSurface: 'Canvas · soft neutral background',
    paletteInk: 'Muted ink · supporting copy',
    paletteBorder: 'Border · visible component edges',
    paletteWarning: 'Warning · demo notices',
    paletteError: 'Error · actionable failures',
    componentsHeading: 'Shared components',
    buttonsHeading: 'Buttons and badges',
    primaryButton: 'Return to home',
    secondaryButton: 'See form patterns',
    quietButton: 'Review page states',
    badgesHeading: 'Status badges',
    badgeSuccess: 'Ready',
    badgeInfo: 'Information',
    badgeWarning: 'Demo only',
    badgeError: 'Needs attention',
    formHeading: 'Labeled input and validation',
    inputLabel: 'Synthetic example field',
    inputValue: 'Synthetic sample only',
    inputHelp: 'Read-only preview. Nothing is stored or submitted.',
    inputError: 'Example validation message; no data has been sent.',
    tableHeading: 'Responsive data table',
    tableCaption: 'Synthetic queue rows — no patient names or phone numbers',
    tableToken: 'Token',
    tableStatus: 'Status',
    tableNote: 'Note',
    tableWaiting: 'Waiting',
    tableReady: 'Ready for next step',
    alertsHeading: 'Alerts and notices',
    alertInfoTitle: 'Information',
    alertInfoBody: 'Helpful context sits next to the action it explains.',
    alertWarningTitle: 'Demo boundary',
    alertWarningBody: 'Never enter real patient or contact details here.',
    alertErrorTitle: 'Example error',
    alertErrorBody: 'The error state includes a clear message and recovery context.',
    statesHeading: 'Loading, empty, and error states',
    loading: 'Loading sample content…',
    emptyHeading: 'Nothing to show yet',
    emptyBody: 'A calm empty state explains what is missing without blame.',
    errorHeading: 'Sample content could not load',
    errorBody: 'Try again later. This specimen makes no network request.',
    closingNote:
      'Preview-only route · noindex · DEMO_MODE guard required · no external requests.',
  },
  notFound: {
    title: 'Page not found — Bhunia Medical (Demo)',
    heading: 'Page not found',
    body: 'This route is not available in the current demo preview.',
    backHome: 'Back to home',
  },
};
