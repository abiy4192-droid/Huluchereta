
const emptyEmailCheck = () => ({
  verificationCode: "",
  sentVerificationCode: "",
  sentToEmail: "",
  emailSendStatus: "idle",
  emailSendMessage: "",
  declared: false,
  verificationToken: "",
  verifiedEmail: "",
});

const emptyContractorReg = () => ({
  fullName: "",
  phone: "+251 ",
  email: "",
  password: "",
  confirmPassword: "",
  legalName: "",
  tin: "",
  businessLicenseNo: "",
  address: "",
  licenseGrade: "Grade 5",
  cocNumber: "",
  issuingAuthority: "",
  tradeCategories: [],
  documents: {},
  ...emptyEmailCheck(),
});

const emptyClientReg = () => ({
  fullName: "",
  phone: "+251 ",
  email: "",
  password: "",
  confirmPassword: "",
  legalName: "",
  orgType: "Governmental institution",
  tin: "",
  registrationNo: "",
  address: "",
  repName: "",
  repTitle: "",
  repPhone: "+251 ",
  entityCategory: "government",
  documents: {},
  ...emptyEmailCheck(),
});

const emptyForgot = () => ({
  step: 1,
  email: "",
  codeInput: "",
  newPassword: "",
  confirmNewPassword: "",
  error: "",
  sendStatus: "idle",
  sendMessage: "",
});

const emptyExpiry = () => ({
  businessLicenseExpiry: "",
  cocExpiry: "",
  taxClearanceNo: "",
  taxClearanceExpiry: "",
  vatNo: "",
  vatExpiry: "",
});

const state = {
  page: "landing",
  user: null,
  toast: "",
  bgIndex: 0,
  sidebarCollapsed: false,
  booting: true,

  projects: [],
  contractors: {},
  bids: [],
  bidsSealed: false,
  notifications: [],
  apps: [],
  adminUsers: [],
  auditLogs: [],

  loginEmail: "",
  loginPassword: "",
  loginError: "",
  loginBusy: false,
  changesRequestedInfo: null,
  resubmitFiles: {},
  forgot: emptyForgot(),

  regRole: "Contractor",
  regStep: 1,
  regError: "",
  regRef: "",
  regBusy: false,
  contractorReg: emptyContractorReg(),
  clientReg: emptyClientReg(),
  regFiles: { contractorReg: {}, clientReg: {} },

  bidModalProject: null,
  bidAmountInput: "",
  bidDurationInput: "",
  bidError: "",
  bidBusy: false,

  filterCategories: [],
  filterMaxBudget: 4000000000,
  filterDeadline: "",
  notifFilter: "All",
  editingProfile: false,
  profileAddressDraft: "",
  profilePhoneDraft: "",
  viewContractorId: "",
  currentPasswordInput: "",
  newPasswordInput: "",
  emailAlertsEnabled: true,
  deadlineRemindersEnabled: true,

  projectForm: getDefaultProjectDraft(),
  projectFormError: "",
  editingDraftRef: "",
  projectDrafts: [],
  comparisonProjectId: "",
  awardConfirmed: false,

  selectedAppId: "",
  editorNote: "",
  editorResendMap: {},
  expiry: emptyExpiry(),
  changesRequestedInfoApp: null,
  newEditor: { fullName: "", email: "", password: "" },
};


const blankContractor = () => ({
  id: "",
  companyName: state.user?.name || "",
  licenseGrade: "",
  address: "",
  phone: "",
  email: state.user?.email || "",
  pastProjects: [],
});

const currentContractor = () =>
  state.contractors[state.user?.contractorId] || blankContractor();

const activeContractor = () =>
  state.contractors[state.viewContractorId] ||
  Object.values(state.contractors)[0] ||
  blankContractor();

const contractorBids = () => state.bids.filter((b) => b.status !== "Withdrawn");

const unreadCount = () => state.notifications.filter((n) => n.unread).length;

const filteredProjects = () =>
  state.projects.filter((p) => {
    if (p.rawStatus && p.rawStatus !== "Open") return false;
    if (
      state.filterCategories.length > 0 &&
      !state.filterCategories.includes(p.category)
    )
      return false;
    if (p.budgetETB != null && p.budgetETB > Number(state.filterMaxBudget))
      return false;
    if (state.filterDeadline && p.deadline && p.deadline > state.filterDeadline)
      return false;
    return true;
  });

const comparableProjects = () => {
  const rank = { Closed: 0, Open: 1, Awarded: 2 };
  return state.projects
    .filter((p) => p.rawStatus && p.rawStatus !== "Draft")
    .sort((x, y) => (rank[x.rawStatus] ?? 3) - (rank[y.rawStatus] ?? 3));
};

const activeProject = () =>
  state.projects.find((p) => p.id === state.comparisonProjectId) ||
  comparableProjects()[0] || {
    id: "",
    title: "No published tenders yet",
    budgetETB: 0,
    status: "",
  };

const selectedApp = () =>
  state.apps.find((a) => a.id === state.selectedAppId) || state.apps[0] || null;

const DOC_LABELS = (() => {
  const map = {};
  REQUIRED_CONTRACTOR_DOCS.forEach((d) => (map[d.key] = d.label));
  Object.values(CLIENT_DOCS_BY_CATEGORY).forEach((g) =>
    g.docs.forEach((d) => (map[d.key] = d.label)),
  );
  return map;
})();

function checkUpload(file) {
  if (!file) return "";
  if (file.size > 5 * 1024 * 1024) return `${file.name} is larger than 5 MB.`;
  const okType = /\.(pdf|jpe?g|png)$/i.test(file.name);
  return okType ? "" : "Only PDF, JPG or PNG files are accepted.";
}
