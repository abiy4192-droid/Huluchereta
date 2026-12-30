
const BrandLogo = () => html`
  <div class="brand">
    <img class="brand-logo" src="favicon/favicon.svg" width="36" height="36" alt="">
    <div>
      <div class="brand-name">Huluchereta</div>
      <div class="brand-sub">HOSSANA CITY PROCUREMENT</div>
    </div>
  </div>`;

const VerifiedBadge = () => html`
  <span class="verified" aria-label="Verified by Huluchereta editorial team">
    ${icon("ShieldCheck", 14)}<span>Verified</span>
  </span>`;

const STATUS_TONES = {
  "Pending Review": "slate", "Changes Requested": "gold", Active: "green", Approved: "green",
  Awarded: "green", Won: "green", Shortlisted: "green", Rejected: "red", Lost: "red",
  Open: "plain", Draft: "slate", Suspended: "red", Withdrawn: "slate", "Closing Soon": "yellow", Closed: "slate", Submitted: "blue", "Under Review": "yellow",
};
const StatusPill = (status) =>
  html`<span class="pill tone-${STATUS_TONES[status] || "slate"}">${status}</span>`;

const Alert = (message, extra = "") =>
  message ? html`<div class="alert ${extra}" role="alert" data-key="alert">${message}</div>` : "";

const logoutButton = (extra = "") => html`
  <button type="button" class="btn btn-secondary ${extra}" data-action="logout">
    ${icon("LogOut", 15)}<span>Log Out</span>
  </button>`;

function topNav() {
  const { user, page } = state;
  const active = user?.accountStatus === "Active";
  const isContractor = active && user.role === "Contractor";
  const isClient = active && user.role === "Client";

  const tabs = isContractor
    ? [["contractor-dashboard", "Dashboard"], ["contractor-projects", "Projects"], ["my-bids", "Bids"], ["contractor-profile", "Profile"]]
    : isClient
    ? [["client-dashboard", "Dashboard"], ["publish-project", "Projects"], ["client-profile", "Profile"]]
    : [];

  let right;
  if (!user) {
    right = html`
      <div class="row">
        <button type="button" class="btn btn-secondary" data-action="go" data-arg="landing">Home</button>
        <button type="button" class="btn btn-secondary" data-action="openLogin">Log In</button>
        <button type="button" class="btn btn-amber" data-action="openRegister">Register</button>
      </div>`;
  } else if (isContractor) {
    const company = currentContractor().companyName;
    right = html`
      <div class="row gap-12">
        <button type="button" class="icon-btn" aria-label="Notifications" data-action="go" data-arg="notifications">
          ${icon("Bell", 19)}${unreadCount() > 0 && html`<span class="dot"></span>`}
        </button>
        <button type="button" class="icon-btn" aria-label="Settings" data-action="go" data-arg="settings">
          ${icon("Settings", 19)}
        </button>
        <div class="account" data-action="go" data-arg="contractor-profile">
          <div class="avatar">${getInitials(company)}</div>
          <div>
            <div class="account-name">${company}</div>
            <div class="account-role">Contractor · Active</div>
          </div>
        </div>
        ${logoutButton("btn-round")}
      </div>`;
  } else {
    right = html`
      <div class="row gap-12">
        ${VerifiedBadge()}
        <button type="button" class="btn btn-secondary" aria-label="Notifications" data-action="go" data-arg="notifications">
          ${icon("Bell", 16)}
        </button>
        <span class="who">${user.name} (${user.role})</span>
        ${logoutButton()}
      </div>`;
  }

  return html`
    <header class="topbar" data-key="topbar">
      <div class="clickable" data-action="home">${BrandLogo()}</div>
      ${tabs.length > 0 && html`
        <nav class="row" aria-label="Primary Navigation">
          ${tabs.map(([key, label]) => html`
            <button type="button" class="tab ${page === key ? "is-active" : ""}" data-action="go" data-arg="${key}">${label}</button>`)}
        </nav>`}
      ${right}
    </header>`;
}

function sidebar() {
  const { user, page, sidebarCollapsed: collapsed } = state;
  if (!user || user.accountStatus !== "Active") return "";
  if (user.role !== "Contractor" && user.role !== "Client") return "";

  const shared = [["notifications", "Notifications", "Bell", unreadCount()], ["settings", "Settings", "Settings"]];
  const links =
    user.role === "Contractor"
      ? [["contractor-dashboard", "Dashboard", "Layers"], ["contractor-projects", "Projects", "Search"],
         ["my-bids", "My Bids", "FileCheck2"], ["contractor-profile", "Company Profile", "Building2"], ...shared]
      : [["client-dashboard", "Dashboard", "Layers"], ["publish-project", "+ Publish Project", "Plus"],
         ["bid-comparison", "Compare & Award Bids", "FolderKanban"], ["client-profile", "Company Profile", "Building2"], ...shared];

  return html`
    <aside class="sidebar ${collapsed ? "is-collapsed" : ""}" data-key="sidebar">
      <div class="side-card">
        <div class="side-head">
          ${!collapsed && html`<span class="eyebrow">${user.role.toUpperCase()}</span>`}
          <button type="button" class="icon-btn small" aria-label="Toggle sidebar" data-action="toggleSidebar">
            ${icon(collapsed ? "ChevronRight" : "ChevronLeft", 16)}
          </button>
        </div>
        <div class="side-links">
          ${links.map(([key, label, iconName, badge]) => html`
            <button type="button" class="side-link ${page === key ? "is-active" : ""}" data-action="go" data-arg="${key}" title="${label}">
              <span class="side-label">${icon(iconName, 17)}${!collapsed && html`<span>${label}</span>`}</span>
              ${!collapsed && badge > 0 && html`<span class="count">${badge}</span>`}
            </button>`)}
        </div>
      </div>
    </aside>`;
}

function detailBlocks(p) {
  const rows = [
    ["Description / Scope of Work", p.description],
    ["Materials Needed", p.materials],
    ["Technical Specifications", p.specifications],
    ["Other Requirements", p.otherRequirements],
  ].filter(([, v]) => v && String(v).trim());
  const facts = [p.location && `Location: ${p.location}`, p.duration && `Expected duration: ${p.duration}`].filter(Boolean);
  if (!rows.length && !facts.length) return "";
  return html`<div class="tender-details" data-key="details">
    ${facts.length ? html`<div class="tender-facts">${facts.join(" · ")}</div>` : ""}
    ${rows.map(([label, v]) => html`<div class="tender-detail"><div class="tender-detail-label">${label}</div><div class="tender-detail-text">${v}</div></div>`)}
  </div>`;
}

function bidModal() {
  const project = state.bidModalProject;
  if (!project) return "";
  const notEligible = project.eligibility && project.eligibility.status !== "ELIGIBLE";
  const already = state.bids.some((b) => b.projectId === project.id && b.status !== "Withdrawn");
  const blocked = notEligible || already;
  return html`
    <div class="overlay" role="dialog" aria-modal="true" data-key="modal">
      <div class="surface modal">
        <div class="between">
          <span class="mono modal-id">${project.id}</span>
          ${StatusPill(project.status)}
        </div>
        <h2 class="modal-title">${project.title}</h2>
        <div class="modal-meta">
          Client: ${project.clientName} · Est. Budget: <strong class="mono">ETB ${money(project.budgetETB)}</strong>
        </div>
        ${detailBlocks(project)}
        ${notEligible && html`<div class="alert" role="alert" data-key="elig">${project.eligibility.reason}</div>`}
        ${already && html`<div class="notice" data-key="already">You already submitted a sealed bid for this tender.</div>`}
        ${Alert(state.bidError)}
        <form class="stack" data-submit="submitBid">
          <div>
            <label class="label">Sealed Bid Offer Amount (ETB)</label>
            <input class="input mono" type="number" min="1" required data-model="bidAmountInput" value="${state.bidAmountInput}">
          </div>
          <div>
            <label class="label">Proposed Completion Duration</label>
            <input class="input" required data-model="bidDurationInput" value="${state.bidDurationInput}">
          </div>
          <div class="row end">
            <button type="button" class="btn btn-secondary" data-action="closeBid">Cancel</button>
            <button type="submit" class="btn btn-primary" ${(blocked || state.bidBusy) && "disabled"}>Submit Sealed Bid</button>
          </div>
        </form>
      </div>
    </div>`;
}

const PAGES = {
  landing: () => landingView(),
  register: () => registerView(),
  login: () => loginView(),
  "forgot-password": () => forgotView(),
  "publish-project": () => publishView(),
  "contractor-dashboard": () => contractorDashboardView(),
  "contractor-projects": () => projectsView(),
  "my-bids": () => myBidsView(),
  "contractor-profile": () => profileView(),
  notifications: () => notificationsView(),
  settings: () => settingsView(),
  "client-dashboard": () => clientDashboardView(),
  "admin-reviews": () => adminView(),
  "bid-comparison": () => comparisonView(),
  "client-profile": () => clientProfileView(),
};

function siteFooter() {
  return html`
    <footer class="site-footer" data-key="footer">
      <div class="site-footer-inner">
        <div><strong>Huluchereta</strong> &middot; Hossana City Procurement Platform</div>
        <div>Verified contractors &middot; Sealed bids &middot; Fair evaluation</div>
        <div class="site-footer-copy">&copy; ${new Date().getFullYear()} Huluchereta. All rights reserved. &middot; Version 2026.12.20</div>
      </div>
    </footer>`;
}

function appView() {
  const { user, page, toast, bgIndex } = state;
  const workspace =
    user && user.accountStatus === "Active" && (user.role === "Contractor" || user.role === "Client");

  return html`
    <div class="app ${workspace ? "is-workspace" : ""}" data-key="root">
      ${!workspace && html`
        <div class="backdrop" aria-hidden="true" data-key="backdrop">
          ${BACKGROUND_IMAGES.map((src, i) => html`
            <div class="slide ${i === bgIndex ? "is-visible" : ""}"
                 style="background-image: linear-gradient(rgba(15,23,42,.16), rgba(15,23,42,.16)), url('${src}')"></div>`)}
        </div>`}
      <div class="foreground" data-key="foreground">
        ${topNav()}
        ${toast && html`<div class="toast-wrap" data-key="toast"><div class="toast" role="status">${toast}</div></div>`}
        <div class="layout" data-key="layout">
          ${sidebar()}
          <main data-key="main-${page}">${(PAGES[page] || fallbackView)()}</main>
        </div>
        ${siteFooter()}
        ${bidModal()}
      </div>
    </div>`;
}
