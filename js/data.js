
const BACKGROUND_IMAGES = [
  "images/Backss.jpg",
  "images/Backs.jpg",
  "images/Back1.jpg",
];
const BACKGROUND_INTERVAL_MS = 6000;

const EMAIL_VERIFY_ENDPOINT = "/api/send-verification-code";

const TRADE_CATEGORY_OPTIONS = [
  "Building Construction",
  "Road Infrastructure",
  "Water & Sanitation",
  "Consultancy",
];

const BIDDING_MODE_OPTIONS = [
  "Public Open Bidding",
  "Restricted Bidding",
  "Request for Quotations",
];

const CLIENT_ORG_TYPES = ["Governmental institution", "Private developer"];

const REQUIRED_CONTRACTOR_DOCS = [
  { key: "commercialLicense", label: "Commercial Business License" },
  { key: "tinCertificate", label: "TIN Certificate" },
  { key: "vatCertificate", label: "VAT Certificate" },
  { key: "taxClearance", label: "Tax Clearance Certificate" },
  { key: "cocCertificate", label: "Certificate of Competence (CoC)" },
  { key: "pastProjectsPortfolio", label: "Past Projects Portfolio" },
];

const CLIENT_DOCS_BY_CATEGORY = {
  government: {
    label: "Government Institution / Public Body",
    icon: "🏛️",
    summary:
      "Public bodies are exempt from obtaining a standard commercial trade license but must prove their legal existence, authority, and financial capacity.",
    docs: [
      {
        key: "establishmentMandate",
        label: "Establishment Mandate / Proclamation",
        hint: "The legal document or proclamation that creates the public institution, establishing its legal right to operate and procure.",
        required: true,
      },
      {
        key: "procurementDelegationLetter",
        label: "Official Procurement Delegation Letter",
        hint: "Signed and stamped letter from the head of the institution authorizing a specific representative to post tenders and manage procurement.",
        required: true,
      },
      {
        key: "publicBodyTin",
        label: "Public Body TIN Certificate",
        hint: "10-digit Tax Identification Number issued by the Ministry of Finance (MoF) or Regional Revenue Bureau specifically for the public entity.",
        required: true,
      },
      {
        key: "budgetClearance",
        label: "Approved Budget / Procurement Plan Clearance",
        hint: "Proof from the Finance Office or BoFED that funds have been allocated and approved for the project.",
        required: true,
      },
      {
        key: "standardBiddingDoc",
        label: "Standard Bidding Document (SBD)",
        hint: "Standard bidding documents issued by PPPA (or prior written approval for a non-standard document).",
        required: true,
      },
    ],
  },
  private: {
    label: "Private Developer / Enterprise",
    icon: "🏗️",
    summary:
      "Private developers must prove their corporate legitimacy, technical qualification, and project-specific compliance.",
    docs: [
      {
        key: "renewedBusinessLicense",
        label: "Renewed Business License",
        hint: "Valid, current commercial trade license covering the relevant business stream (e.g., construction, real estate).",
        required: true,
      },
      {
        key: "taxClearanceCertificate",
        label: "Tax Clearance Certificate",
        hint: "Proof from the tax authority that the company has no outstanding tax liabilities.",
        required: true,
      },
      {
        key: "vatRegistrationCertificate",
        label: "VAT Registration Certificate",
        hint: "Valid Value Added Tax registration certificate.",
        required: true,
      },
      {
        key: "investmentPermit",
        label: "Investment Permit (If Applicable)",
        hint: "For large-scale projects, international companies, or special economic zones (issued by Ethiopian Investment Commission).",
        required: false,
      },
      {
        key: "constructionLicenseGrade",
        label: "Construction License (Grade 1–10)",
        hint: "Mandatory for construction works; graded (1–10) by the Ministry of Urban Development and Construction.",
        required: false,
      },
      {
        key: "landLeaseOwnership",
        label: "Land Lease / Ownership Documents",
        hint: "Proof of legal right to the land where the project will be developed.",
        required: true,
      },
      {
        key: "esiaClearance",
        label: "Environmental & Social Impact Assessment (ESIA)",
        hint: "Approval or clearance from the relevant environmental authority, especially for large-scale developments.",
        required: false,
      },
    ],
  },
};

const SEED_PROJECTS = [
  {
    id: "PRJ-HSN-2026-101",
    title:
      "SOS Children's Villages Classroom Blocks — Bililo Wenchiso & Bir Wachemo Primary Schools",
    category: "Building Construction",
    budgetETB: 18500000,
    deadline: "2026-11-29",
    daysLeftLabel: "6d left",
    status: "Closing Soon",
    clientName: "SOS Children's Villages Ethiopia — Hossana Program",
    location: "Hossana City — Gofer Meda & Sech Duna Sub-Cities",
    biddingMode: "Public Open Bidding",
    requiredGrade: "Grade 5+",
    duration: "9 Months",
  },
  {
    id: "PRJ-HSN-2026-102",
    title:
      "Hosanna City Corridor Development (35 km — Pedestrian Walkways, Bicycle Lanes & Accessibility Paths)",
    category: "Road Infrastructure",
    budgetETB: 3800000000,
    deadline: "2026-12-18",
    daysLeftLabel: "2026-12-18",
    status: "Open",
    clientName: "Hossana City Administration — Infrastructure & Works Office",
    location: "Hossana City — 35 km Corridor Network",
    biddingMode: "Public Open Bidding",
    requiredGrade: "Grade 3+",
    duration: "14 Months",
  },
  {
    id: "PRJ-HSN-2026-103",
    title:
      "Hosanna Faecal Sludge Treatment Plant (FSTP) & Sanitation Infrastructure (WRDF / MoWE / Italian AICS)",
    category: "Water & Sanitation",
    budgetETB: 534000000,
    deadline: "2026-12-14",
    daysLeftLabel: "2026-12-14",
    status: "Open",
    clientName: "Hossana Town Water Supply & Sewerage Service Enterprise",
    location: "Hossana City — Licho Kebele",
    biddingMode: "Public Open Bidding",
    requiredGrade: "Grade 4+",
    duration: "12 Months",
  },
  {
    id: "PRJ-HSN-2026-104",
    title:
      "Hosanna Town Water Supply Public Fountain & Distribution Network Expansion",
    category: "Water & Sanitation",
    budgetETB: 42500000,
    deadline: "2026-12-24",
    daysLeftLabel: "2026-12-24",
    status: "Open",
    clientName: "Hossana Town Water Supply & Sewerage Service Enterprise",
    location: "Hossana City — Arada & Bobicho Sub-Cities",
    biddingMode: "Public Open Bidding",
    requiredGrade: "Grade 5+",
    duration: "8 Months",
  },
];

const SEED_CONTRACTORS = {
  "ctr-civilian": {
    id: "ctr-civilian",
    companyName: "Civilian Construction PLC",
    licenseGrade: "Grade 5",
    tradeCategories: ["Building Construction", "Road Infrastructure"],
    cocNumber: "CoC-2024-1187",
    cocExpiry: "2027-06-30",
    businessLicenseNo: "CE-HSN-BLD-0194",
    businessLicenseExpiry: "2027-03-27",
    taxClearanceNo: "TX-HSN-88412",
    taxClearanceExpiry: "2026-12-31",
    vatNo: "VAT-992104",
    vatExpiry: "Permanent",
    editorialApprovedAt: "Sep 15, 2026",
    publicReviewNote: "All documents verified against Ministry registry.",
    maskedTin: "***-**-4821",
    address: "Heto Sub-City, Kebele 03, Hossana City",
    phone: "+251 46 555 2190",
    email: "info@civilianconstruction.et",
    projectsWon: 2,
    winRate: 34,
    deadlinesThisWeek: 1,
    pastProjects: [
      {
        title: "Classroom Blocks, Bililo Wenchiso Primary School",
        client: "SOS Children's Villages",
        year: "2025",
        valueETB: 13850000,
      },
      {
        title: "Wachemo Primary School 4-Classroom Block & Latrine",
        client: "Hossana City Education Office",
        year: "2024",
        valueETB: 6820000,
      },
      {
        title: "Hossana Town Water Point & Reservoir Works",
        client: "Hossana Town Water Supply",
        year: "2024",
        valueETB: 4375000,
      },
    ],
  },
  "ctr-ridge": {
    id: "ctr-ridge",
    companyName: "Hossana Ridge Builders",
    licenseGrade: "Grade 5",
    tradeCategories: ["Building Construction", "Water & Sanitation"],
    cocNumber: "CoC-2025-0442",
    cocExpiry: "2027-08-15",
    businessLicenseNo: "CE-HSN-BLD-0318",
    businessLicenseExpiry: "2027-05-14",
    taxClearanceNo: "TX-HSN-90211",
    taxClearanceExpiry: "2026-12-20",
    vatNo: "VAT-884120",
    vatExpiry: "Permanent",
    editorialApprovedAt: "Oct 04, 2026",
    publicReviewNote: "Verified; tax clearance renewal due within 30 days.",
    maskedTin: "***-**-7194",
    address: "Sech Duna Sub-City, Hossana",
    phone: "+251 46 555 8832",
    email: "bids@hossanaridge.et",
    projectsWon: 1,
    winRate: 28,
    deadlinesThisWeek: 1,
    pastProjects: [],
  },
};

const SEED_BIDS = [
  {
    id: "BID-HSN-2026-0411",
    projectId: "PRJ-HSN-2026-101",
    contractorId: "ctr-civilian",
    amountETB: 17420000,
    duration: "8.5 Months",
    submittedAt: "2026-11-28 14:22 EAT",
    status: "Under Review",
  },
  {
    id: "BID-HSN-2026-0418",
    projectId: "PRJ-HSN-2026-101",
    contractorId: "ctr-ridge",
    amountETB: 18100000,
    duration: "9 Months",
    submittedAt: "2026-11-29 09:45 EAT",
    status: "Under Review",
  },
];

const SEED_NOTIFICATIONS = [
  {
    id: "NOTIF-1",
    category: "Deadline Reminder",
    title: "Closing in 6 Days: SOS Children's Villages Classroom Blocks",
    body: "Bid submission deadline for SOS Children's Villages classroom blocks at Bililo Wenchiso & Bir Wachemo primary schools in Hossana City is Nov 29, 2026.",
    timeAgo: "2 hours ago",
    unread: true,
  },
  {
    id: "NOTIF-2",
    category: "Changes Requested",
    title: "Editorial Verification Active — Verified Badge Issued",
    body: "Huluchereta editorial team has verified your eligibility documents and activated your Verified Badge.",
    timeAgo: "1 day ago",
    unread: true,
  },
  {
    id: "NOTIF-3",
    category: "Status Changes",
    title: "Bid BID-HSN-2026-0411 Under Evaluation",
    body: "Bid decryption key released after deadline for sealed evaluation in Hossana City.",
    timeAgo: "2 days ago",
    unread: false,
  },
  {
    id: "NOTIF-4",
    category: "Award Result",
    title: "Tender Evaluation & Award Notice Update",
    body: "Check My Bids or Client Dashboard for current tender evaluation and award status.",
    timeAgo: "3 days ago",
    unread: false,
  },
];

const SEED_APPS = [
  {
    id: "APP-HOS-2026-412",
    role: "Contractor",
    applicantName: "Bobicho Engineering PLC",
    email: "bids@bobicho.et",
    tin: "0048192044",
    licenseNo: "CER/GC5/09114",
    cocNo: "CoC-CER-2026-0718",
    address: "Bobicho Kebele, Hossana City",
    submittedDate: "2026-11-30",
    status: "Pending Review",
    note: "Cross-checking against Ministry of Urban & Infrastructure records.",
    resendDocs: [],
    documents: [
      {
        docKey: "commercialLicense",
        step: "Step 2 • Business Credentials",
        label: "Commercial Business License",
        fileId: "doc_412_1",
        fileName: "bobicho_commercial_license.pdf",
        uploadedAt: "2026-11-30 09:10",
        resendRequested: false,
        resendReason: "",
      },
      {
        docKey: "tinCertificate",
        step: "Step 2 • Tax & Compliance",
        label: "TIN Certificate",
        fileId: "doc_412_2",
        fileName: "bobicho_tin_cert.pdf",
        uploadedAt: "2026-11-30 09:12",
        resendRequested: false,
        resendReason: "",
      },
      {
        docKey: "cocCertificate",
        step: "Step 3 • Technical Qualification",
        label: "Certificate of Competence (CoC)",
        fileId: "doc_412_3",
        fileName: "bobicho_coc_2026.pdf",
        uploadedAt: "2026-11-30 09:15",
        resendRequested: false,
        resendReason: "",
      },
    ],
  },
  {
    id: "APP-HOS-2026-415",
    role: "Client",
    applicantName: "Hossana Town Water Supply",
    email: "procurement@hossanawater.et",
    tin: "0019284710",
    licenseNo: "GOV-HOS-WSE-02",
    cocNo: "N/A",
    address: "Arada Sub-City, Hossana City",
    submittedDate: "2026-12-01",
    status: "Changes Requested",
    note: "Authorization letter missing official stamp.",
    resendDocs: [
      {
        docKey: "procurementDelegationLetter",
        fileId: "doc_415_2",
        label: "Official Procurement Delegation Letter",
        reason:
          "Re-upload signed and stamped delegation letter from the head of institution.",
      },
    ],
    documents: [
      {
        docKey: "establishmentMandate",
        step: "Step 2 • Institutional Authority",
        label: "Establishment Mandate / Proclamation",
        fileId: "doc_415_1",
        fileName: "hossana_water_mandate.pdf",
        uploadedAt: "2026-12-01 11:02",
        resendRequested: false,
        resendReason: "",
      },
      {
        docKey: "procurementDelegationLetter",
        step: "Step 2 • Institutional Authority",
        label: "Official Procurement Delegation Letter",
        fileId: "doc_415_2",
        fileName: "delegation_letter_unstamped.pdf",
        uploadedAt: "2026-12-01 11:05",
        resendRequested: true,
        resendReason:
          "Re-upload signed and stamped delegation letter from the head of institution.",
      },
      {
        docKey: "publicBodyTin",
        step: "Step 3 • Financial & Tax Clearance",
        label: "Public Body TIN Certificate",
        fileId: "doc_415_3",
        fileName: "public_tin_certificate.pdf",
        uploadedAt: "2026-12-01 11:07",
        resendRequested: false,
        resendReason: "",
      },
    ],
  },
];

const SEED_USERS = [
  {
    name: "Civilian Construction PLC",
    email: "info@civilianconstruction.et",
    password: "Password@123",
    role: "Contractor",
    accountStatus: "Active",
    contractorId: "ctr-civilian",
  },
  {
    name: "Mekonnen Tadesse",
    email: "contractor@hossana.et",
    password: "Password@123",
    role: "Contractor",
    accountStatus: "Active",
    contractorId: "ctr-civilian",
  },
  {
    name: "Dawit Bekele",
    email: "client@hossana.et",
    password: "Password@123",
    role: "Client",
    accountStatus: "Active",
  },
];
