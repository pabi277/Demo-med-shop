export type Locale = 'en' | 'bn';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface TextCard {
  title: string;
  body: string;
}

export interface ClinicLabels {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
}

export interface ContactLabels {
  address: string;
  phone: string;
  email: string;
  hours: string;
}

export interface ContactErrors {
  summary: string;
  summaryBody: string;
  name: string;
  mobile: string;
  email: string;
  message: string;
  consent: string;
  generic: string;
}

export interface Dictionary {
  brand: string;
  demoBadge: string;
  tagline: string;
  skipLink: string;
  languageNavigation: string;
  header: {
    primaryNavigation: string;
    mobileNavigation: string;
    menu: string;
    openMenu: string;
  };
  nav: {
    home: string;
    about: string;
    services: string;
    pharmacy: string;
    faq: string;
    contact: string;
    designKit: string;
  };
  demo: {
    banner: string;
  };
  footer: {
    navLabel: string;
    noteDemo: string;
    noteStandard: string;
    whatsappButton: string;
    whatsappDialogTitle: string;
    whatsappDialogBody: string;
    whatsappClose: string;
  };
  common: {
    sampleData: string;
    findDoctor: string;
    contactUs: string;
    clearFilters: string;
    seeAllQuestions: string;
    loadFailedHeading: string;
    loadFailedBody: string;
    notRecorded: string;
    demoDataNotice: string;
    backToHome: string;
    doctorTitle: string;
    weekdays: string[];
  };
  card: {
    fee: string;
    days: string;
    chamber: string;
    experienceValue: string;
    sampleService: string;
    demoTag: string;
    monogramAlt: string;
    roomLabel: string;
  };
  home: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    body: string;
    ctaFind: string;
    ctaServices: string;
    statsLabel: string;
    statDoctors: string;
    statSpecialties: string;
    statServices: string;
    statLanguages: string;
    statLanguagesValue: string;
    honestNote: string;
    finderEyebrow: string;
    finderHeading: string;
    finderIntro: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchButton: string;
    chipsLabel: string;
    chipAll: string;
    featuredHeading: string;
    resultsHeading: string;
    resultsSummary: string;
    resultsSummaryOne: string;
    featuredSummary: string;
    noResultsHeading: string;
    noResultsBody: string;
    doctorsNote: string;
    highlightsHeading: string;
    highlights: TextCard[];
    stepsHeading: string;
    stepsNote: string;
    steps: TextCard[];
    faqHeading: string;
    faqIntro: string;
  };
  queue: {
    heading: string;
    intro: string;
    dateLabel: string;
    nowServing: string;
    notStarted: string;
    nextUp: string;
    noNext: string;
    stillWaiting: string;
    patientsUnit: string;
    tokenLabel: string;
    initialsLabel: string;
    emptyHeading: string;
    emptyBody: string;
    privacyNote: string;
  };
  about: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    intro: string;
    clinicHeading: string;
    clinicNote: string;
    labels: ClinicLabels;
    pillarsHeading: string;
    pillars: TextCard[];
    statusHeading: string;
    liveHeading: string;
    liveItems: string[];
    plannedHeading: string;
    plannedItems: string[];
    ctaTitle: string;
    ctaBody: string;
  };
  services: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    intro: string;
    primaryHeading: string;
    secondaryHeading: string;
    secondaryIntro: string;
    pharmacyLink: string;
    sampleNote: string;
    ctaHeading: string;
    ctaBody: string;
    ctaFind: string;
    ctaContact: string;
  };
  pharmacy: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    intro: string;
    plannedHeading: string;
    plannedItems: string[];
    notHereHeading: string;
    notHereBody: string;
    todayHeading: string;
    todayBody: string;
    ctaServices: string;
    ctaDoctors: string;
    ctaContact: string;
  };
  faq: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    intro: string;
    items: FaqItem[];
    note: string;
    ctaTitle: string;
    ctaBody: string;
  };
  contact: {
    titleDemo: string;
    titleStandard: string;
    description: string;
    eyebrow: string;
    heading: string;
    intro: string;
    infoHeading: string;
    infoNote: string;
    labels: ContactLabels;
    formHeading: string;
    formIntro: string;
    nameLabel: string;
    namePlaceholder: string;
    mobileLabel: string;
    mobileHint: string;
    emailLabel: string;
    emailHint: string;
    messageLabel: string;
    messageHint: string;
    messagePlaceholder: string;
    consentLabel: string;
    consentHint: string;
    honeypotLabel: string;
    submit: string;
    errors: ContactErrors;
    successTitle: string;
    successBody: string;
    storedNote: string;
    privacyNote: string;
    mapHeading: string;
    mapIntro: string;
    mapPlaceholderTitle: string;
    mapPlaceholderBody: string;
    mapLoadButton: string;
    mapLoadHint: string;
    mapLoadedNote: string;
    mapPending: string;
  };
  tokens: {
    title: string;
    description: string;
    eyebrow: string;
    heading: string;
    introduction: string;
    paletteHeading: string;
    paletteIntro: string;
    paletteNavy: string;
    paletteGreen: string;
    paletteWhite: string;
    paletteSurface: string;
    paletteInk: string;
    paletteBorder: string;
    paletteWarning: string;
    paletteError: string;
    componentsHeading: string;
    buttonsHeading: string;
    primaryButton: string;
    secondaryButton: string;
    quietButton: string;
    badgesHeading: string;
    badgeSuccess: string;
    badgeInfo: string;
    badgeWarning: string;
    badgeError: string;
    formHeading: string;
    inputLabel: string;
    inputValue: string;
    inputHelp: string;
    inputError: string;
    tableHeading: string;
    tableCaption: string;
    tableToken: string;
    tableStatus: string;
    tableNote: string;
    tableWaiting: string;
    tableReady: string;
    alertsHeading: string;
    alertInfoTitle: string;
    alertInfoBody: string;
    alertWarningTitle: string;
    alertWarningBody: string;
    alertErrorTitle: string;
    alertErrorBody: string;
    statesHeading: string;
    loading: string;
    emptyHeading: string;
    emptyBody: string;
    errorHeading: string;
    errorBody: string;
    closingNote: string;
  };
  notFound: {
    title: string;
    heading: string;
    body: string;
    backHome: string;
  };
}
