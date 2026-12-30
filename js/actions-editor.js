
function getAppResendMap(appId) {
  return state.editorResendMap[appId] || {};
}
function resendEntry(app, docKey) {
  const map = (state.editorResendMap[app.id] = state.editorResendMap[app.id] || {});
  if (!map[docKey]) {
    const d = app.documents.find((x) => x.docKey === docKey) || {};
    map[docKey] = { checked: !!d.resendRequested, reason: d.resendReason || "" };
  }
  return map[docKey];
}

Object.assign(ACTIONS, {
  selectApp(id) {
    state.selectedAppId = id;
    const a = state.apps.find((x) => x.id === id);
    state.editorNote = "";
    state.expiry = emptyExpiry();
    if (a && a.status === "Pending Review") state.editorNote = "";
  },

  toggleResendDoc(docKey, event) {
    const app = selectedApp();
    resendEntry(app, docKey).checked = event.target.checked;
  },

  resendReasonInput(docKey, event) {
    const app = selectedApp();
    resendEntry(app, docKey).reason = event.target.value;
  },

  openDoc(fileId) {
    const win = window.open("", "_blank");
    return api.openDocument(fileId, win);
  },

  async decide(decision) {
    const app = selectedApp();
    if (!app) return;
    const resendDocs = [];
    if (decision === "Changes Requested") {
      app.documents.forEach((d) => {
        const e = resendEntry(app, d.docKey);
        if (e.checked) resendDocs.push({ docKey: d.docKey, reason: e.reason.trim() });
      });
    }
    const note = state.editorNote.trim();
    if (decision !== "Active" && !note && resendDocs.length === 0) {
      return showToast("Write a review note (or tick a file to resend) first.");
    }
    const expiry = { ...state.expiry };
    await api.decide(app.id, decision, note, expiry, resendDocs);
    state.apps = (await api.editorApps()).map(normalizeApp);
    state.editorNote = "";
    state.expiry = emptyExpiry();
    delete state.editorResendMap[app.id];
    showToast(
      decision === "Active"
        ? `${app.applicantName} approved and activated.`
        : decision === "Rejected"
          ? `${app.applicantName} rejected.`
          : `Changes requested from ${app.applicantName}.`,
    );
  },

  async adminSetStatus(arg) {
    const [id, status] = arg.split(":");
    await api.adminSetStatus(id, status);
    state.adminUsers = await api.adminUsers();
    state.auditLogs = await api.adminAudit();
    showToast(`User ${status === "Suspended" ? "suspended" : "re-activated"}.`);
  },
  async createEditor() {
    const e = state.newEditor;
    const bad = validateStrongPassword(e.password);
    if (bad) return showToast(bad);
    await api.adminCreateEditor(e.fullName.trim(), e.email.trim(), e.password);
    state.newEditor = { fullName: "", email: "", password: "" };
    state.adminUsers = await api.adminUsers();
    state.auditLogs = await api.adminAudit();
    showToast("Editor account created.");
  },
});
