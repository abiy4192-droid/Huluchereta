
const dateField = (label, model, hint = "") => html`
  <div>
    <label class="label">${label}</label>
    <input class="input mono" type="date" data-model="${model}" value="${getPath(model)}">
    ${hint && html`<div class="doc-hint">${hint}</div>`}
  </div>`;

const textField = (label, model, placeholder = "") => html`
  <div>
    <label class="label">${label}</label>
    <input class="input mono" placeholder="${placeholder}" data-model="${model}" value="${getPath(model)}">
  </div>`;

function expiryBlock(app) {
  if (!app || app.role !== "Contractor" || app.status === "Active") return "";
  return html`
    <div class="card glass" data-key="expiry-block">
      <div class="detail-line"><strong>Certificate details (needed to approve)</strong></div>
      <div class="hint flush">Read these from the uploaded documents. Bidders with an expired certificate are automatically not eligible.</div>
      <div class="grid-240 gap-10" style="margin-top: 8px;">
        ${dateField("Business License expiry *", "expiry.businessLicenseExpiry")}
        ${dateField("CoC expiry *", "expiry.cocExpiry")}
        ${textField("Tax Clearance No.", "expiry.taxClearanceNo", "TX-HSN-00000")}
        ${dateField("Tax Clearance expiry", "expiry.taxClearanceExpiry")}
        ${textField("VAT No.", "expiry.vatNo", "VAT-000000")}
        ${dateField("VAT expiry", "expiry.vatExpiry", "Leave empty if permanent")}
      </div>
    </div>`;
}

function superAdminPanel() {
  if (state.user?.role !== "SuperAdmin") return "";
  const e = state.newEditor;
  return html`
    <div class="card glass app-detail" data-key="superadmin">
      <h2>Users</h2>
      <div class="stack gap-10">
        ${state.adminUsers.map((u) => html`
          <div class="between wrap" data-key="user-${u.id}">
            <div>
              <div class="app-name">${u.name} (${u.role})</div>
              <div class="mono app-meta">${u.email}</div>
            </div>
            <div class="row">
              ${StatusPill(u.status)}
              ${u.status === "Active" && u.id !== state.user.id &&
                html`<button type="button" class="btn btn-red" data-action="adminSetStatus" data-arg="${u.id}:Suspended">Suspend</button>`}
              ${u.status === "Suspended" &&
                html`<button type="button" class="btn btn-green" data-action="adminSetStatus" data-arg="${u.id}:Active">Re-activate</button>`}
            </div>
          </div>`)}
      </div>

      <h2 style="margin-top: 18px;">Create Editor account</h2>
      <form class="grid-240 gap-10" data-submit="createEditor" data-key="editor-form">
        <input class="input" required placeholder="Full name" data-model="newEditor.fullName" value="${e.fullName}">
        <input class="input" required type="email" placeholder="Email" data-model="newEditor.email" value="${e.email}">
        <input class="input" required type="password" placeholder="Password (6+, A-Z, a-z, 0-9, symbol)" data-model="newEditor.password" value="${e.password}">
        <button type="submit" class="btn btn-primary">Create Editor</button>
      </form>

      <h2 style="margin-top: 18px;">Audit log (latest ${state.auditLogs.length})</h2>
      <div class="stack gap-10">
        ${state.auditLogs.slice(0, 25).map((l) => html`
          <div class="mono app-meta" data-key="log-${l.id}">
            ${l.at.replace("T", " ").slice(0, 16)} • ${l.actor || "system"} • ${l.action} • ${l.entity}${l.entityId ? " #" + l.entityId : ""}
          </div>`)}
      </div>
    </div>`;
}
