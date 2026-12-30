function formatChangesRequestedAlert(note, resendDocs = []) {
  const base = "This account cannot sign in yet (status: Changes Requested).";
  const parts = [base];
  if (note) {
    parts.push(`Editor comment: ${note}`);
  }
  if (Array.isArray(resendDocs) && resendDocs.length > 0) {
    const items = resendDocs
      .map((d) => `${d.label}${d.reason ? ` (${d.reason})` : ""}`)
      .join("; ");
    parts.push(`Requested to resend: ${items}`);
  }
  return parts.join(" — ");
}

function handleChangesRequestedLogin(email, err) {
  const cleanEmail = (email || "").trim().toLowerCase();
  const data = err?.data || {};
  const matchedApp = (state.apps || []).find(
    (a) => (a.email || "").trim().toLowerCase() === cleanEmail,
  );

  const isChangesRequested =
    data.status === "Changes Requested" ||
    matchedApp?.status === "Changes Requested" ||
    String(err?.message || "").includes("Changes Requested");

  if (!isChangesRequested) {
    state.changesRequestedInfo = null;
    return false;
  }

  const note =
    data.note ||
    data.reviewNote ||
    matchedApp?.note ||
    "Please review and update the requested registration details/files.";

  const resendDocs =
    data.resendDocs ||
    matchedApp?.resendDocs ||
    (matchedApp?.documents || [])
      .filter((d) => d.resendRequested)
      .map((d) => ({
        docKey: d.docKey,
        label: d.label,
        reason: d.resendReason || "Please re-upload this file.",
      }));

  state.changesRequestedInfo = {
    email: cleanEmail,
    note,
    resendDocs,
  };

  state.loginError = formatChangesRequestedAlert(note, resendDocs);
  return true;
}


const ACTIONS = {};
const TOP = () => window.scrollTo({ top: 0 });

function applyNotifications(d) {
  state.notifications = d.notifications || [];
}
function applyPrefs(p) {
  state.emailAlertsEnabled = !!p.emailAlerts;
  state.deadlineRemindersEnabled = !!p.deadlineReminders;
}

function setContractorProjects(list) {
  const open = list.filter((p) => p.rawStatus === "Open");
  open.sort(
    (a, b) =>
      (b.eligibility?.status === "ELIGIBLE") -
      (a.eligibility?.status === "ELIGIBLE"),
  );
  state.projects = open;
}
function setClientProjects(list) {
  state.projects = list;
  state.projectDrafts = list.filter((p) => p.rawStatus === "Draft");
}

async function loadUserData() {
  const role = state.user.role;
  if (role === "Contractor") {
    const [c, projects, bids, notes, prefs] = await Promise.all([
      api.contractorMe(), api.projects(), api.myBids(), api.notifications(), api.getPrefs(),
    ]);
    state.contractors[c.id] = c;
    setContractorProjects(projects);
    state.bids = bids;
    applyNotifications(notes);
    applyPrefs(prefs);
  } else if (role === "Client") {
    const [projects, notes, prefs] = await Promise.all([
      api.myProjects(), api.notifications(), api.getPrefs(),
    ]);
    setClientProjects(projects);
    applyNotifications(notes);
    applyPrefs(prefs);
  } else {
    const [apps, notes] = await Promise.all([api.editorApps(), api.notifications()]);
    state.apps = apps.map(normalizeApp);
    applyNotifications(notes);
    if (role === "SuperAdmin") {
      [state.adminUsers, state.auditLogs] = await Promise.all([api.adminUsers(), api.adminAudit()]);
    }
  }
}

function normalizeApp(a) {
  return {
    ...a,
    documents: (a.documents || []).map((d) => ({
      ...d,
      fileId: d.id,
      label: DOC_LABELS[d.docKey] || d.label,
    })),
  };
}

async function startSession(user) {
  state.user = user;
  state.loginEmail = "";
  state.loginPassword = "";
  state.loginError = "";
  state.changesRequestedInfo = null;
  await loadUserData();
  state.page = pageForRole(user.role);
}

function resetSession() {
  Object.assign(state, {
    user: null, projects: [], contractors: {}, bids: [], notifications: [], apps: [],
    adminUsers: [], auditLogs: [], bidModalProject: null, comparisonProjectId: "",
    awardConfirmed: false, editorResendMap: {}, selectedAppId: "", projectDrafts: [],
    editingDraftRef: "", viewContractorId: "", editingProfile: false,
    currentPasswordInput: "", newPasswordInput: "",
  });
  state.projectForm = getDefaultProjectDraft();
}

function handleApiError(err) {
  if (err && err.status === 401 && state.user) {
    resetSession();
    state.loginError = "Your session expired. Please log in again.";
    state.page = "login";
    return;
  }
  showToast((err && err.message) || "Something went wrong.");
}

async function refreshPage(page) {
  const role = state.user?.role;
  try {
    if (role === "Contractor") {
      if (["contractor-dashboard", "contractor-projects"].includes(page)) setContractorProjects(await api.projects());
      if (page === "my-bids" || page === "contractor-dashboard") state.bids = await api.myBids();
      if (page === "contractor-dashboard" || page === "contractor-profile") {
        const c = await api.contractorMe();
        state.contractors[c.id] = c;
      }
    } else if (role === "Client") {
      if (["client-dashboard", "publish-project"].includes(page)) setClientProjects(await api.myProjects());
      if (page === "bid-comparison") {
        setClientProjects(await api.myProjects());
        await loadComparison(state.comparisonProjectId);
      }
    } else if (page === "admin-reviews") {
      state.apps = (await api.editorApps()).map(normalizeApp);
    }
    if (page === "notifications") applyNotifications(await api.notifications());
    render();
  } catch (err) {
    if (err.status === 401) handleApiError(err);
  }
}

async function loadComparison(ref) {
  const pick = ref || comparableProjects()[0]?.id || "";
  state.comparisonProjectId = pick;
  state.awardConfirmed = false;
  if (!pick) {
    state.bids = [];
    return;
  }
  const d = await api.tenderBids(pick);
  state.bids = d.bids;
  state.bidsSealed = d.sealed;
  d.bids.forEach((b) => b.contractor && (state.contractors[b.contractor.id] = b.contractor));
}


Object.assign(ACTIONS, {
  go(page) {
    state.page = page;
    state.bidModalProject = null;
    state.editingProfile = false;
    if (page === "contractor-profile" && state.user?.role === "Contractor") state.viewContractorId = "";
    TOP();
    render();
    refreshPage(page);
  },
  home() {
    ACTIONS.go(state.user ? pageForRole(state.user.role) : "landing");
  },
  toggleSidebar() {
    state.sidebarCollapsed = !state.sidebarCollapsed;
  },
  openLogin() {
    if (state.regRef) resetRegistration();
    state.page = "login";
    state.loginError = "";
    TOP();
  },
  openRegister() {
    resetRegistration();
    state.page = "register";
    TOP();
  },
  registerAs(role) {
    resetRegistration();
    state.regRole = role;
    state.page = "register";
    TOP();
  },
  forgotPassword() {
    state.forgot = emptyForgot();
    state.forgot.email = state.loginEmail;
    state.page = "forgot-password";
  },
  async logout() {
    await api.logout();
    resetSession();
    state.page = "landing";
    TOP();
  },
});


Object.assign(ACTIONS, {
  async login() {
    state.loginBusy = true;
    state.loginError = "";
    render();
    const email = state.loginEmail.trim();
    try {
      await startSession(await api.login(email, state.loginPassword));
      TOP();
    } catch (err) {
      if (!handleChangesRequestedLogin(email, err)) state.loginError = err.message;
    } finally {
      state.loginBusy = false;
    }
  },

  pickResubmitFile(docKey, event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;
    const problem = checkUpload(file);
    if (problem) return (state.loginError = problem);
    state.resubmitFiles[docKey] = file;
  },

  async submitChangesResubmit() {
    if (!state.loginEmail.trim() || !state.loginPassword) {
      state.loginError = "Enter your email and password above, then choose the files to resend.";
      return;
    }
    if (Object.keys(state.resubmitFiles).length === 0) {
      state.loginError = "Choose at least one replacement file.";
      return;
    }
    const d = await api.resubmit(state.loginEmail.trim(), state.loginPassword, state.resubmitFiles);
    state.changesRequestedInfo = null;
    state.resubmitFiles = {};
    state.loginError = "";
    state.loginPassword = "";
    showToast(d.message || "Updated documents submitted for editor review.");
  },
});


async function sendResetCode() {
  const f = state.forgot;
  f.sendStatus = "sending";
  f.error = "";
  render();
  try {
    const d = await api.sendCode(f.email.trim(), "password-reset");
    f.sendStatus = "sent";
    f.sendMessage = d.devCode
      ? `${d.message} (Development mode: your code is ${d.devCode}. It is also written to api/storage/mail.log.)`
      : d.message;
    f.step = 2;
  } catch (err) {
    f.sendStatus = "error";
    f.error = err.message;
  }
}

Object.assign(ACTIONS, {
  async requestReset() {
    const f = state.forgot;
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) return (f.error = "Enter a valid email address.");
    await sendResetCode();
  },
  async resendReset() {
    await sendResetCode();
  },
  changeResetEmail() {
    state.forgot.step = 1;
    state.forgot.error = "";
  },
  async completeReset() {
    const f = state.forgot;
    if (!/^\d{6}$/.test(f.codeInput)) return (f.error = "Enter the 6-digit verification code.");
    const bad = validateStrongPassword(f.newPassword);
    if (bad) return (f.error = bad);
    if (f.newPassword !== f.confirmNewPassword) return (f.error = "Passwords do not match.");
    try {
      await api.resetPassword(f.email.trim(), f.codeInput, f.newPassword);
      f.step = 3;
      f.error = "";
    } catch (err) {
      f.error = err.message;
    }
  },
});


function resetRegistration() {
  state.regStep = 1;
  state.regError = "";
  state.regRef = "";
  state.regBusy = false;
  state.contractorReg = emptyContractorReg();
  state.clientReg = emptyClientReg();
  state.regFiles = { contractorReg: {}, clientReg: {} };
}

const regForm = () => (state.regRole === "Contractor" ? "contractorReg" : "clientReg");
const clientDocList = () =>
  (CLIENT_DOCS_BY_CATEGORY[state.clientReg.entityCategory] || CLIENT_DOCS_BY_CATEGORY.private).docs;

function validateRegStep() {
  const form = regForm();
  const d = state[form];
  const step = state.regStep;
  const need = (v, msg) => (String(v || "").trim() ? "" : msg);
  if (step === 1) {
    if (!isValidAlphanumericName(d.fullName)) return "Enter a valid full name (it must contain letters).";
    if (!isValidEthiopianPhone(d.phone)) return "Phone must start with +251 followed by exactly 9 digits.";
    if (!/^\S+@\S+\.\S+$/.test(d.email.trim())) return "Enter a valid email address.";
    const bad = validateStrongPassword(d.password);
    if (bad) return bad;
    if (d.password !== d.confirmPassword) return "Passwords do not match.";
    return "";
  }
  if (form === "contractorReg") {
    if (step === 2)
      return (
        need(d.legalName, "Enter the legal name.") ||
        (/^\d{10}$/.test(d.tin.replace(/\s/g, "")) ? "" : "TIN must be exactly 10 digits.") ||
        need(d.businessLicenseNo, "Enter the Business License number.") ||
        need(d.address, "Enter your address.")
      );
    if (step === 3)
      return (
        need(d.cocNumber, "Enter your CoC number.") ||
        need(d.issuingAuthority, "Enter the issuing authority.") ||
        (d.tradeCategories.length ? "" : "Select at least one trade category.")
      );
    if (step === 4) {
      const miss = REQUIRED_CONTRACTOR_DOCS.find((x) => !state.regFiles.contractorReg[x.key]);
      return miss ? `Please upload: ${miss.label}.` : "";
    }
  } else {
    if (step === 2)
      return (
        need(d.legalName, "Enter the legal name.") ||
        (/^\d{10}$/.test(d.tin) ? "" : "TIN must be exactly 10 digits.") ||
        need(d.registrationNo, "Enter the registration number.") ||
        need(d.address, "Enter your address.")
      );
    if (step === 3)
      return (
        (isValidAlphanumericName(d.repName) ? "" : "Enter the representative's full name.") ||
        need(d.repTitle, "Enter the representative's title.") ||
        (isValidEthiopianPhone(d.repPhone) ? "" : "Representative phone must start with +251 followed by exactly 9 digits.")
      );
    if (step === 4) {
      const miss = clientDocList().find((x) => x.required !== false && !state.regFiles.clientReg[x.key]);
      return miss ? `Please upload: ${miss.label}.` : "";
    }
  }
  return "";
}

async function sendRegistrationCode(form) {
  const d = state[form];
  const email = d.email.trim();
  d.emailSendStatus = "sending";
  d.emailSendMessage = "";
  render();
  try {
    const r = await api.sendCode(email, "registration", d.fullName.trim());
    d.sentVerificationCode = "sent";
    d.sentToEmail = email;
    d.emailSendStatus = "sent";
    d.emailSendMessage = r.devCode
      ? `${r.message} (Development mode: your code is ${r.devCode}. It is also written to api/storage/mail.log.)`
      : r.message;
    return true;
  } catch (err) {
    d.emailSendStatus = "error";
    d.emailSendMessage = err.message;
    state.regError = err.message;
    return false;
  }
}

Object.assign(ACTIONS, {
  setRole(role) {
    state.regRole = role;
    state.regStep = 1;
    state.regError = "";
  },
  selectCategory(key) {
    const d = state.clientReg;
    if (d.entityCategory !== key) {
      d.entityCategory = key;
      d.orgType = key === "government" ? "Governmental institution" : "Private developer";
      d.documents = {};
      state.regFiles.clientReg = {};
    }
  },
  prevStep() {
    state.regError = "";
    if (state.regStep > 1) state.regStep -= 1;
  },
  async nextStep() {
    state.regError = "";
    const form = regForm();
    const d = state[form];
    if (state.regStep < 5) {
      const problem = validateRegStep();
      if (problem) return (state.regError = problem);
      if (state.regStep === 4) {
        const email = d.email.trim().toLowerCase();
        if (!(d.verificationToken && d.verifiedEmail === email)) {
          if (!(await sendRegistrationCode(form))) return;
        }
      }
      state.regStep += 1;
      return TOP();
    }
    if (state.regStep === 5) {
      const email = d.email.trim().toLowerCase();
      if (!(d.verificationToken && d.verifiedEmail === email)) {
        if (!/^\d{6}$/.test(d.verificationCode)) return (state.regError = "Enter the 6-digit verification code sent to your email.");
        try {
          const r = await api.verifyCode(email, d.verificationCode);
          d.verificationToken = r.verificationToken;
          d.verifiedEmail = email;
        } catch (err) {
          return (state.regError = err.message);
        }
      }
      state.regStep = 6;
      TOP();
    }
  },
  async resendCode() {
    state.regError = "";
    await sendRegistrationCode(regForm());
  },
  async submitApplication() {
    const form = regForm();
    const d = state[form];
    if (!d.declared) return (state.regError = "Please tick the declaration before submitting.");
    const common = ["fullName", "phone", "email", "password", "confirmPassword", "legalName", "tin", "address"];
    const extra =
      form === "contractorReg"
        ? ["businessLicenseNo", "licenseGrade", "cocNumber", "issuingAuthority", "tradeCategories"]
        : ["orgType", "registrationNo", "repName", "repTitle", "repPhone", "entityCategory"];
    const fields = {};
    [...common, ...extra].forEach((k) => (fields[k] = d[k]));
    fields.email = d.email.trim();
    const allowed =
      form === "contractorReg" ? REQUIRED_CONTRACTOR_DOCS.map((x) => x.key) : clientDocList().map((x) => x.key);
    const files = {};
    allowed.forEach((k) => state.regFiles[form][k] && (files[k] = state.regFiles[form][k]));

    state.regBusy = true;
    render();
    try {
      const r = await api.register(state.regRole.toLowerCase(), fields, files, d.verificationToken);
      state.regRef = r.reference;
    } catch (err) {
      state.regError = err.message;
    } finally {
      state.regBusy = false;
    }
    TOP();
  },
});


Object.assign(ACTIONS, {
  openBid(id) {
    const p = state.projects.find((x) => x.id === id);
    if (!p) return;
    state.bidModalProject = p;
    state.bidAmountInput = "";
    state.bidDurationInput = p.duration || "";
    state.bidError = "";
  },
  closeBid() {
    state.bidModalProject = null;
  },
  async submitBid() {
    const p = state.bidModalProject;
    const amount = Number(String(state.bidAmountInput).replace(/,/g, ""));
    if (!amount || amount <= 0) return (state.bidError = "Enter a valid bid amount in ETB.");
    if (!state.bidDurationInput.trim()) return (state.bidError = "Enter the proposed completion duration, e.g. 9 Months.");
    state.bidBusy = true;
    try {
      const bid = await api.submitBid(p.id, amount, state.bidDurationInput.trim());
      state.bids = [bid, ...state.bids.filter((b) => b.id !== bid.id)];
      state.bidModalProject = null;
      showToast(`Sealed bid ${bid.id} submitted.`);
      applyNotifications(await api.notifications());
    } catch (err) {
      state.bidError = err.message;
    } finally {
      state.bidBusy = false;
    }
  },
  resetFilters() {
    state.filterCategories = [];
    state.filterMaxBudget = 4000000000;
    state.filterDeadline = "";
  },
});


Object.assign(ACTIONS, {
  async toggleProfileEdit() {
    const c = currentContractor();
    if (!state.editingProfile) {
      state.profileAddressDraft = c.address || "";
      state.profilePhoneDraft = c.phone || "";
      state.editingProfile = true;
      return;
    }
    const updated = await api.updateContractor(state.profileAddressDraft, state.profilePhoneDraft);
    state.contractors[updated.id] = updated;
    state.editingProfile = false;
    showToast("Profile updated.");
  },
  async viewProfile(id) {
    state.viewContractorId = id;
    state.page = "contractor-profile";
    TOP();
    try {
      const c = await api.contractor(id);
      state.contractors[c.id] = c;
    } catch (err) {
      handleApiError(err);
    }
  },
  filterNotifications(tab) {
    state.notifFilter = tab;
  },
  async markRead(id) {
    const n = state.notifications.find((x) => String(x.id) === String(id));
    if (!n || !n.unread) return;
    n.unread = false;
    render();
    await api.markRead(id);
  },
  async markAllRead() {
    state.notifications.forEach((n) => (n.unread = false));
    render();
    await api.markAllRead();
  },
  async saveSettings() {
    if (state.newPasswordInput) {
      const bad = validateStrongPassword(state.newPasswordInput);
      if (bad) return showToast(bad);
      if (!state.currentPasswordInput) return showToast("Enter your current password to change it.");
      await api.changePassword(state.currentPasswordInput, state.newPasswordInput);
      state.currentPasswordInput = "";
      state.newPasswordInput = "";
    }
    await api.savePrefs(state.emailAlertsEnabled, state.deadlineRemindersEnabled);
    showToast("Settings saved.");
  },
});


const projectPayload = () => {
  const f = state.projectForm;
  return {
    title: f.title.trim(),
    category: f.category,
    budgetETB: f.budgetETB,
    deadline: f.deadline,
    location: f.location.trim(),
    description: f.description.trim(),
    materials: f.materials.trim(),
    specifications: f.specifications.trim(),
    otherRequirements: f.otherRequirements.trim(),
    durationMonths: f.durationMonths,
    requirements: f.requirements,
    biddingMode: f.biddingMode,
  };
};

Object.assign(ACTIONS, {
  async publishProject() {
    state.projectFormError = "";
    const ref = state.editingDraftRef;
    try {
      const p = ref ? await api.publishDraft(ref, projectPayload()) : await api.publish(projectPayload());
      state.projectForm = getDefaultProjectDraft();
      state.editingDraftRef = "";
      setClientProjects(await api.myProjects());
      showToast(`Project ${p.id} published.`);
      state.page = "client-dashboard";
      TOP();
    } catch (err) {
      state.projectFormError = err.message;
    }
  },
  async saveDraft() {
    state.projectFormError = "";
    if (!state.projectForm.title.trim()) return (state.projectFormError = "Enter a title to save a draft.");
    try {
      const ref = state.editingDraftRef;
      const p = ref ? await api.updateDraft(ref, projectPayload()) : await api.saveDraft(projectPayload());
      state.editingDraftRef = p.id;
      setClientProjects(await api.myProjects());
      showToast(`Draft ${p.id} saved.`);
    } catch (err) {
      state.projectFormError = err.message;
    }
  },
  loadDraft(index) {
    const d = state.projectDrafts[Number(index)];
    if (!d) return;
    state.projectForm = {
      ...getDefaultProjectDraft(),
      title: d.title || "",
      category: d.category || "Building Construction",
      budgetETB: d.budgetETB != null ? String(d.budgetETB) : "",
      deadline: d.deadline || "",
      location: d.location || "",
      description: d.description || "",
      materials: d.materials || "",
      specifications: d.specifications || "",
      otherRequirements: d.otherRequirements || "",
      durationMonths: d.duration ? String(parseFloat(d.duration) || "") : "",
      requirements: d.requirements || getDefaultProjectDraft().requirements,
      biddingMode: d.biddingMode || "Public Open Bidding",
    };
    state.editingDraftRef = d.id;
    state.projectFormError = "";
    TOP();
  },
  async pickComparison(_arg, event) {
    await loadComparison(event.target.value);
  },
  async shortlist(bidRef) {
    await api.shortlist(bidRef);
    await loadComparison(state.comparisonProjectId);
    showToast("Bid shortlisted.");
  },
  async award(contractorId) {
    const bid = state.bids.find((b) => b.contractorId === contractorId);
    const project = activeProject();
    if (!bid) return;
    const who = state.contractors[contractorId]?.companyName || contractorId;
    if (!window.confirm(t(`Award "${project.title}" to ${who}? This cannot be undone.`))) return;
    await api.award(project.id, bid.id, "");
    state.awardConfirmed = true;
    setClientProjects(await api.myProjects());
    const keep = state.comparisonProjectId;
    await loadComparison(keep);
    state.awardConfirmed = true;
  },
});
