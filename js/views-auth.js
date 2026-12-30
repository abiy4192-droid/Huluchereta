
const roleCard = (role, iconName, tone, text) =>
  html` <button
    type="button"
    class="card glass role-card ${tone}"
    data-action="registerAs"
    data-arg="${role}"
  >
    <span class="role-main">
      <span class="role-icon">${icon(iconName, 22)}</span>
      <span class="min-0">
        <span class="role-title">Register as ${role}</span>
        <span class="role-text">${text}</span>
      </span>
    </span>
    ${icon("ChevronRight", 20, "role-arrow")}
  </button>`;

const landingView = () =>
  html` <div class="landing">
    <section class="card glass hero">
      <div class="mono hero-kicker">
        Huluchereta • Hossana City Procurement Portal
      </div>
      <h1>
        Transparent Tenders. <span>Trusted Bids.</span> Real Opportunities.
      </h1>
      <p>
        Connecting editorially verified contractors and public or institutional
        clients across Hossana City in one central procurement
        hub.
      </p>
    </section>
    <div class="role-grid">
      ${roleCard(
        "Client",
        "Building2",
        "navy",
        "Publish verified tenders for municipal & institutional works",
      )}
      ${roleCard(
        "Contractor",
        "HardHat",
        "gold",
        "Submit CoC & license credentials to bid across Hossana",
      )}
    </div>
  </div>`;

const loginView = () => {
  const reqInfo = state.changesRequestedInfo;
  const enteredEmail = (state.loginEmail || "").trim().toLowerCase();
  const showChangesPanel =
    reqInfo &&
    (!reqInfo.email || !enteredEmail || reqInfo.email === enteredEmail);

  return html` <div class="card glass auth-card">
    <h1 class="h-card">Sign In</h1>
    <p class="hint">
      Sign in with your approved Contractor or Client email and password.
    </p>
    ${Alert(state.loginError, "compact")}
    ${showChangesPanel &&
    html` <div class="notice" data-key="changes-requested-box">
      <div><strong>Editor Comment:</strong> ${reqInfo.note}</div>
      ${(reqInfo.resendDocs || []).length > 0 &&
      html` <div class="stack gap-10" style="margin-top: 8px;">
        ${reqInfo.resendDocs.map(
          (doc) =>
            html` <div>
              <div>
                <strong>${doc.label}:</strong> ${doc.reason ||
                "Please upload an updated file."}
              </div>
              <input
                type="file"
                style="margin-top: 4px;"
                data-action="pickResubmitFile"
                data-arg="${doc.docKey}"
              />
              ${state.resubmitFiles?.[doc.docKey] &&
              html` <div class="mono app-meta">
                Ready to upload: ${state.resubmitFiles[doc.docKey].name}
              </div>`}
            </div>`,
        )}
      </div>`}
      <div style="margin-top: 10px;">
        <button
          type="button"
          class="btn btn-secondary"
          data-action="submitChangesResubmit"
        >
          Update & Resubmit Files
        </button>
      </div>
    </div>`}

    <form class="stack" data-submit="login" data-key="login-form">
      <input
        class="input"
        type="email"
        placeholder="Registered Email"
        required
        data-model="loginEmail"
        data-clear="loginError"
        value="${state.loginEmail}"
      />
      <input
        class="input"
        type="password"
        placeholder="Password"
        required
        data-model="loginPassword"
        data-clear="loginError"
        value="${state.loginPassword}"
      />
      <div class="row end">
        <button
          type="button"
          class="link-btn underline"
          data-action="forgotPassword"
        >
          Forgot Password?
        </button>
      </div>
      <button
        type="submit"
        class="btn btn-primary"
        ${state.loginBusy && "disabled"}
      >
        ${state.loginBusy ? "Signing in..." : "Log In"}
      </button>
    </form>
  </div>`;
};

const forgotInput = (label, name, attrs) =>
  html` <div>
    <label class="label">${label}</label>
    <input
      class="input"
      required
      data-model="forgot.${name}"
      data-clear="forgot.error"
      value="${state.forgot[name]}"
      ${new SafeHTML(attrs)}
    />
  </div>`;

function forgotView() {
  const f = state.forgot;
  const sending = f.sendStatus === "sending";
  let body;

  if (f.step === 1) {
    body = html` <form
      class="stack"
      data-submit="requestReset"
      data-key="forgot-1"
    >
      ${forgotInput(
        "Registered Account Email",
        "email",
        'type="email" placeholder="name@hossana.et"',
      )}
      <div class="between wrap">
        <button type="button" class="btn btn-secondary" data-action="openLogin">
          Back to Log In
        </button>
        <button type="submit" class="btn btn-primary" ${sending && "disabled"}>
          ${sending ? "Sending Code..." : "Send Verification Code"}
        </button>
      </div>
    </form>`;
  } else if (f.step === 2) {
    body = html` <form
      class="stack"
      data-submit="completeReset"
      data-key="forgot-2"
    >
      ${f.sendMessage &&
      html`<div class="notice ${f.sendStatus === "sent" ? "ok" : ""}">
        ${f.sendMessage}
      </div>`}
      <div>
        <label class="label">6-Digit Verification Code</label>
        <div class="row">
          <input
            class="input mono code-input"
            maxlength="6"
            placeholder="000000"
            required
            data-model="forgot.codeInput"
            data-clear="forgot.error"
            data-digits
            value="${f.codeInput}"
          />
          <button
            type="button"
            class="btn btn-secondary"
            data-action="resendReset"
            ${sending && "disabled"}
          >
            Resend Code
          </button>
        </div>
      </div>
      ${forgotInput(
        "New Password",
        "newPassword",
        'type="password" placeholder="6+ chars, A-Z, a-z, 0-9, special char"',
      )}
      ${forgotInput(
        "Confirm New Password",
        "confirmNewPassword",
        'type="password" placeholder="Re-enter your new password"',
      )}
      <div class="between wrap">
        <button
          type="button"
          class="btn btn-secondary"
          data-action="changeResetEmail"
        >
          Change Email
        </button>
        <button type="submit" class="btn btn-primary">Save New Password</button>
      </div>
    </form>`;
  } else {
    body = html` <div class="center" data-key="forgot-3">
      ${icon("CheckCircle2", 36, "success-icon")}
      <div class="done-title">Password Reset Complete</div>
      <p class="sub">
        Your new password for <strong class="mono">${f.email}</strong> is now
        active.
      </p>
      <button type="button" class="btn btn-primary" data-action="openLogin">
        Return to Log In
      </button>
    </div>`;
  }

  return html` <div class="card glass auth-card wide">
    <h1 class="h-card">Reset Password (Client & Contractor)</h1>
    <p class="hint">
      Enter the email address registered on your Contractor or Client account to
      receive a 6-digit verification code and set a new password.
    </p>
    ${Alert(f.error, "compact")} ${body}
  </div>`;
}
