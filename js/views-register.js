
function regField(label, name, { type = "text", placeholder = "", cls = "", attrs = "" } = {}) {
  const form = state.regRole === "Contractor" ? "contractorReg" : "clientReg";
  return html`
    <div>
      <label class="label">${label}</label>
      <input class="input ${cls}" type="${type}" placeholder="${placeholder}"
             data-model="${form}.${name}" data-clear="regError" value="${state[form][name]}" ${new SafeHTML(attrs)}>
    </div>`;
}

const regSelect = (label, name, form, options) => html`
  <div>
    <label class="label">${label}</label>
    <select class="input" data-model="${form}.${name}" data-clear="regError">
      ${options.map((o) => html`<option value="${o}" ${state[form][name] === o && "selected"}>${o}</option>`)}
    </select>
  </div>`;

const heading = (text) => html`<h2 class="step-title">${text}</h2>`;

const accountStep = (passwordHint) => html`
  ${heading("Step 1: Account Creation")}
  <div class="grid-240">
    ${regField("Full Name", "fullName", { placeholder: "e.g., Eng. Abebe Tadesse" })}
    ${regField("Phone", "phone", { placeholder: "+251 911234567", attrs: "data-phone" })}
  </div>
  ${regField("Email", "email", { type: "email", placeholder: "name@hossana.et" })}
  <div class="grid-240">
    ${regField("Password", "password", { type: "password", placeholder: passwordHint })}
    ${regField("Confirm Password", "confirmPassword", { type: "password", placeholder: "Re-enter your password" })}
  </div>`;

function verifyStep(form, intro, placeholder) {
  const data = state[form];
  return html`
    ${heading("Step 5: Email Verification")}
    <p class="sub flush">${intro} <strong>${data.email.trim() || "your email"}</strong>.</p>
    ${data.emailSendMessage && html`
      <div class="notice ${data.emailSendStatus === "sent" ? "ok" : ""}">${data.emailSendMessage}</div>`}
    <div class="row">
      <input class="input mono code-input" maxlength="6" placeholder="${placeholder}" data-digits
             data-model="${form}.verificationCode" data-clear="regError" value="${data.verificationCode}">
      <button type="button" class="btn btn-secondary" data-action="resendCode"
              ${data.emailSendStatus === "sending" && "disabled"}>
        ${data.emailSendStatus === "sending" ? "Sending..." : data.sentVerificationCode ? "Resend Code" : "Send Code"}
      </button>
    </div>`;
}

const summaryRow = (label, value, cls = "") => html`
  <div class="summary-row"><span>${label}</span><strong class="${cls}">${value}</strong></div>`;

const declaration = (form) => html`
  <label class="declare">
    <input type="checkbox" data-model="${form}.declared" data-clear="regError" ${state[form].declared && "checked"}>
    <span>I declare that all information and uploaded documents are accurate and submitted for Huluchereta editorial review.</span>
  </label>`;

function docRow(form, doc, fileName) {
  const tag = fileName
    ? html`<span class="mono tag tag-ok">✓ ${fileName}</span>`
    : doc.required === false
    ? html`<span class="tag tag-optional">If Applicable</span>`
    : html`<span class="tag tag-required">Required</span>`;

  return html`
    <div class="doc ${fileName ? "is-done" : ""}" data-key="doc-${form}-${doc.key}">
      <div class="doc-info">
        <div class="row tight">${icon("FileText", 17, "muted-icon")}<span class="doc-name">${doc.label}</span>${tag}</div>
        ${doc.hint && html`<div class="doc-hint">${doc.hint}</div>`}
      </div>
      <label class="btn btn-secondary">
        ${icon("Upload", 14)}<span>${fileName ? "Replace File" : "Upload File"}</span>
        <input type="file" hidden data-upload="${form}" data-doc="${doc.key}">
      </label>
    </div>`;
}

function contractorStep() {
  const data = state.contractorReg;
  switch (state.regStep) {
    case 1:
      return accountStep("6+ chars, A-Z, a-z, 0-9, special char");
    case 2:
      return html`
        ${heading("Step 2: Company Identity")}
        ${regField("Legal Name", "legalName", { placeholder: "e.g., Civilian Construction PLC / Bobicho Engineering PLC" })}
        <div class="grid-240">
          ${regField("TIN", "tin", { cls: "mono", placeholder: "0041894821" })}
          ${regField("Business License No.", "businessLicenseNo", { cls: "mono", placeholder: "CE-HSN-BLD-0194" })}
        </div>
        ${regField("Address (Hossana City)", "address", { placeholder: "Heto Sub-City, Kebele 03, Hossana City" })}`;
    case 3:
      return html`
        ${heading("Step 3: Construction Qualification and Bid Preferences")}
        <div class="grid-240">
          ${regSelect("License Grade", "licenseGrade", "contractorReg",
            ["Grade 5", "Grade 4", "Grade 3", "Grade 2", "Grade 1", "Category I Consultancy"])}
          ${regField("CoC Number", "cocNumber", { cls: "mono", placeholder: "CoC-2024-1187" })}
        </div>
        ${regField("Issuing Authority", "issuingAuthority", { placeholder: "e.g., Hossana City Construction Authority" })}
        <div>
          <label class="label">Trade Categories</label>
          <div class="grid-240 gap-10">
            ${TRADE_CATEGORY_OPTIONS.map((cat) => {
              const checked = data.tradeCategories.includes(cat);
              return html`
                <label class="choice ${checked ? "is-checked" : ""}">
                  <input type="checkbox" data-toggle="contractorReg.tradeCategories" data-clear="regError"
                         value="${cat}" ${checked && "checked"}>
                  <span>${cat}</span>
                </label>`;
            })}
          </div>
        </div>`;
    case 4:
      return html`
        ${heading("Step 4: Uploading supporting Documents")}
        <div class="stack gap-10">
          ${REQUIRED_CONTRACTOR_DOCS.map((doc) => docRow("contractorReg", doc, data.documents[doc.key]))}
        </div>`;
    case 5:
      return verifyStep("contractorReg", "Enter the 6-digit verification code sent to", "000000");
    default:
      return html`
        ${heading("Step 6: Review and Submit")}
        <div class="summary">
          ${summaryRow("Entity:", data.legalName)}
          ${summaryRow("TIN / License:", `${data.tin} • ${data.businessLicenseNo}`, "mono")}
          ${summaryRow("Location:", data.address)}
        </div>
        ${declaration("contractorReg")}`;
  }
}

function clientStep() {
  const data = state.clientReg;
  const group = CLIENT_DOCS_BY_CATEGORY[data.entityCategory] || CLIENT_DOCS_BY_CATEGORY.private;

  switch (state.regStep) {
    case 1:
      return accountStep("••••••••••••");
    case 2:
      return html`
        ${heading("Step 2: Organization Identity")}
        ${regField("Legal Name", "legalName", { placeholder: "e.g., Hossana Builders / Hossana Real Estate Development PLC" })}
        ${regSelect("Organization Type", "orgType", "clientReg", CLIENT_ORG_TYPES)}
        <div class="grid-240">
          ${regField("TIN", "tin", { cls: "mono", placeholder: "0041894821", attrs: 'maxlength="10" data-digits' })}
          ${regField("Registration No.", "registrationNo", { cls: "mono", placeholder: "CE-HSN-BLD-0318" })}
        </div>
        ${regField("Address (Hossana City)", "address", { placeholder: "Sech Duna Sub-City, Hossana City" })}`;
    case 3:
      return html`
        ${heading("Step 3: Authorized Representative")}
        <p class="hint flush">Must match the official named in your Signed & Stamped Delegation / Power of Attorney letter in Step 4.</p>
        ${regField("Authorized Representative Full Name", "repName", { placeholder: "Eng. Tamirat Bekele" })}
        <div class="grid-240">
          ${regField("Official Title / Position", "repTitle", { placeholder: "Procurement & Property Admin Directorate Director" })}
          ${regField("Representative Direct Phone", "repPhone", { cls: "mono", placeholder: "+251 911234567", attrs: "data-phone" })}
        </div>`;
    case 4:
      return html`
        <div class="between wrap">
          <h2 class="step-title">Step 4: Upload Supporting Documents</h2>
          <span class="select-hint">Select Entity Category</span>
        </div>
        <div class="grid-260">
          ${Object.entries(CLIENT_DOCS_BY_CATEGORY).map(([key, info]) => {
            const selected = data.entityCategory === key;
            return html`
              <button type="button" class="category ${selected ? "is-selected" : ""}" data-action="selectCategory" data-arg="${key}">
                <span class="between"><span class="category-emoji">${info.icon}</span>
                  <span class="category-flag">${selected ? "Selected" : "Select"}</span></span>
                <span class="category-title">${info.label}</span>
                <span class="category-text">${info.summary}</span>
              </button>`;
          })}
        </div>
        <div class="guidance"><strong>${group.icon} ${group.label}:</strong> ${group.summary}</div>
        <div class="stack gap-10">
          ${group.docs.map((doc) => docRow("clientReg", doc, data.documents[doc.key]))}
        </div>`;
    case 5:
      return verifyStep("clientReg", "Enter the verification code sent to", "482910");
    default:
      return html`
        ${heading("Step 6: Review & Submit")}
        <div class="summary">
          ${summaryRow("Entity:", data.legalName)}
          ${summaryRow("Client Category:", `${group.icon} ${group.label}`)}
          ${summaryRow("TIN / License:", `${data.tin} • ${data.registrationNo}`, "mono")}
          ${summaryRow("Location:", data.address)}
        </div>
        ${declaration("clientReg")}`;
  }
}

function registerView() {
  const { regRef, regRole, regStep, regError } = state;
  const maxSteps = 6;

  if (regRef) {
    return html`
      <div class="card glass done-card">
        ${icon("CheckCircle2", 36, "success-icon")}
        <h1>Application Submitted for Editorial Review</h1>
        <div class="mono ref">Ref ID: ${regRef}</div>
        <button type="button" class="btn btn-amber" data-action="openLogin">Log In with Registered Account</button>
      </div>`;
  }

  return html`
    <div class="register">
      <div class="card glass register-card">
        <div class="between register-head">
          <div class="row">
            ${["Contractor", "Client"].map((role) => html`
              <button type="button" class="btn ${regRole === role ? "btn-primary" : "btn-secondary"}"
                      data-action="setRole" data-arg="${role}">${role}</button>`)}
          </div>
          <span class="mono step-count">Step ${regStep} of ${maxSteps}</span>
        </div>
        ${Alert(regError)}
        <div class="stack gap-14" data-key="step-${regRole}-${regStep}">
          ${regRole === "Contractor" ? contractorStep() : clientStep()}
        </div>
        <hr>
        <div class="between">
          <button type="button" class="btn btn-secondary" data-action="prevStep" ${regStep === 1 && "disabled"}>Back</button>
          ${regStep < maxSteps
            ? html`<button type="button" class="btn btn-primary" data-action="nextStep"><span>Save & Continue</span><span>→</span></button>`
            : html`<button type="button" class="btn btn-amber dark-text" data-action="submitApplication">${icon("ShieldCheck", 16)}<span>Submit</span></button>`}
        </div>
      </div>
    </div>`;
}
