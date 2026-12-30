
const statCard = (label, value, change, urgent = false) =>
  html` <div class="surface stat ${urgent ? "urgent" : ""}">
    <div class="stat-label">${label}</div>
    <div class="stat-row">
      <span class="stat-value">${value}</span
      ><span class="stat-change">${change}</span>
    </div>
  </div>`;

function contractorDashboardView() {
  const c = currentContractor();
  return html` <div class="page">
    <div class="surface banner">
      <div>
        <div class="row">
          <h1 class="title-22">${c.companyName}</h1>
          ${VerifiedBadge()}
        </div>
        <div class="banner-meta">${c.licenseGrade} · ${c.address}</div>
      </div>
      <button
        type="button"
        class="btn btn-navy btn-large"
        data-action="go"
        data-arg="contractor-projects"
      >
        Browse Hossana Projects
      </button>
    </div>

    <div class="grid-210">
      ${statCard("Active Bids", contractorBids().length, "↑ +1")}
      ${statCard("Projects Won", c.projectsWon ?? 2, "↑ +1")}
      ${statCard("Win Rate", `${c.winRate ?? 34}%`, "↑ +4%")}
      ${statCard(
        "Deadlines This Week",
        c.deadlinesThisWeek ?? 1,
        "↑ Urgent",
        true,
      )}
    </div>

    <div>
      <h2 class="section-title">Recommended Hossana Projects</h2>
      <div class="grid-290">
        ${state.projects.slice(0, 3).map(
          (p) =>
            html` <div class="surface project-card">
              <div>
                <div class="between">
                  <span class="mono budget-chip"
                    >ETB ${money(p.budgetETB)}</span
                  >
                  ${StatusPill(p.status)}
                </div>
                <h3>${p.title}</h3>
                <div class="client-name">${p.clientName}</div>
              </div>
              <div class="project-foot">
                <span
                  class="mono days ${p.status === "Closing Soon"
                    ? "urgent-text"
                    : ""}"
                  >${p.daysLeftLabel}</span
                >
                <button
                  type="button"
                  class="btn btn-navy"
                  data-action="openBid"
                  data-arg="${p.id}"
                >
                  View & Bid
                </button>
              </div>
            </div>`,
        )}
      </div>
    </div>
  </div>`;
}

const projectsView = () =>
  html` <div class="page">
    <div class="surface pad-head">
      <div class="scope">SHOWING PROJECTS IN HOSSANA CITY ONLY</div>
      <h1 class="title-24">Hossana City Projects</h1>
    </div>

    <div class="projects-layout">
      <div class="surface filters">
        <div class="between filters-head">
          <span class="filters-title"
            >${icon("Filter", 16)}<span>Filters</span></span
          >
          <button type="button" class="link-btn" data-action="resetFilters">
            Reset
          </button>
        </div>

        <div class="filter-block">
          <div class="filter-label">Category</div>
          <div class="stack gap-10">
            ${TRADE_CATEGORY_OPTIONS.map(
              (cat) =>
                html` <label class="check">
                  <input
                    type="checkbox"
                    data-toggle="filterCategories"
                    value="${cat}"
                    ${state.filterCategories.includes(cat) && "checked"}
                  />
                  <span>${cat}</span>
                </label>`,
            )}
          </div>
        </div>

        <div class="filter-block">
          <div class="between">
            <span class="filter-label">Budget (ETB)</span>
            <span class="mono range-value"
              >≤ ${(state.filterMaxBudget / 1e9).toFixed(1)}B</span
            >
          </div>
          <input
            type="range"
            min="10000000"
            max="4000000000"
            step="10000000"
            data-model="filterMaxBudget"
            value="${state.filterMaxBudget}"
          />
        </div>

        <div>
          <div class="filter-label">Deadline</div>
          <input
            type="date"
            class="input"
            data-model="filterDeadline"
            value="${state.filterDeadline}"
          />
        </div>
      </div>

      <div class="grid-310">
        ${filteredProjects().map(
          (p) =>
            html` <div
              class="surface project-card list-card clickable"
              data-key="${p.id}"
              data-action="openBid"
              data-arg="${p.id}"
            >
              <div>
                <div class="between">
                  <span class="mono project-id">${p.id}</span>
                  ${StatusPill(p.status)}
                </div>
                <h2>${p.title}</h2>
                <div class="between">
                  <span class="client-name">${p.clientName}</span>
                  <span class="shield-chip">${icon("ShieldCheck", 14)}</span>
                </div>
              </div>
              <div class="project-foot end-align">
                <div>
                  <div class="foot-label">Budget</div>
                  <div class="mono foot-budget">ETB ${money(p.budgetETB)}</div>
                </div>
                <div class="right">
                  <div class="foot-label">Deadline</div>
                  <div
                    class="mono foot-date ${p.status === "Closing Soon"
                      ? "urgent-text"
                      : ""}"
                  >
                    ${p.deadline}
                  </div>
                </div>
              </div>
            </div>`,
        )}
      </div>
    </div>
  </div>`;

const myBidsView = () =>
  html` <div class="page gap-18">
    <h1 class="title-24 flush">My Bids</h1>
    <div class="surface table-wrap">
      <table>
        <thead>
          <tr>
            <th>BID ID</th>
            <th>PROJECT</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
          </tr>
        </thead>
        <tbody>
          ${contractorBids().map((bid) => {
            const project = state.projects.find((p) => p.id === bid.projectId);
            return html` <tr data-key="${bid.id}">
              <td class="mono bid-id">${bid.id}</td>
              <td class="bid-project">
                ${project ? project.title : bid.projectTitle || bid.projectId}
              </td>
              <td class="mono bid-amount">ETB ${money(bid.amountETB)}</td>
              <td>${StatusPill(bid.status)}</td>
            </tr>`;
          })}
        </tbody>
      </table>
    </div>
  </div>`;

function profileView() {
  const c =
    state.user?.role === "Contractor"
      ? currentContractor()
      : activeContractor();
  const certs = [
    [
      `Certificate of Competence (${c.licenseGrade})`,
      `${c.cocNumber || "CoC-2024-1187"} · Exp: ${c.cocExpiry || "2027-06-30"}`,
    ],
    [
      "Commercial Business License",
      `${c.businessLicenseNo || "CE-HSN-BLD-0194"} · Exp: ${c.businessLicenseExpiry || "2027-03-27"}`,
    ],
    [
      "ERCA Tax Clearance Certificate",
      `${c.taxClearanceNo || "TX-HSN-88412"} · Exp: ${c.taxClearanceExpiry || "2026-12-31"}`,
    ],
    [
      "VAT Registration Certificate",
      `${c.vatNo || "VAT-992104"} · Exp: ${c.vatExpiry || "Permanent"}`,
    ],
  ];
  const editing = state.editingProfile;
  const profileField = (label, value, model, cls = "") =>
    html` <div>
      <div class="field-caption">${label}</div>
      ${editing
        ? html`<input
            class="input ${cls}"
            data-model="${model}"
            value="${state[model]}"
            ${model === "profilePhoneDraft" ? new SafeHTML("data-phone") : ""}
          />`
        : html`<div class="field-value ${cls}">${value}</div>`}
    </div>`;

  return html` <div class="page">
    <div class="surface pad-profile">
      <div class="between wrap">
        <div class="row gap-12">
          <h1 class="title-22">${c.companyName}</h1>
          ${VerifiedBadge()}
        </div>
        ${state.user?.role === "Contractor" &&
        html` <button
          type="button"
          class="btn btn-secondary btn-round"
          data-action="toggleProfileEdit"
          data-arg="${c.id}"
        >
          ${editing ? "Save" : "Edit"}
        </button>`}
      </div>
      <div class="grid-260 profile-fields">
        ${profileField("Address", c.address, "profileAddressDraft")}
        ${profileField("Phone", c.phone, "profilePhoneDraft", "mono")}
      </div>
    </div>

    <div class="surface pad-profile">
      <h2 class="block-title">Certificates</h2>
      <div class="grid-270">
        ${certs.map(
          ([title, meta]) =>
            html` <div class="tile">
              <div class="tile-title">${title}</div>
              <div class="mono tile-meta">${meta}</div>
            </div>`,
        )}
      </div>
    </div>

    <div class="surface pad-profile">
      <h2 class="block-title">Past Projects</h2>
      ${c.pastProjects && c.pastProjects.length > 0
        ? html`<div class="grid-270">
            ${c.pastProjects.map(
              (p) =>
                html` <div class="tile">
                  <div class="tile-title">${p.title}</div>
                  <div class="tile-client">${p.client} · ${p.year}</div>
                  <div class="mono tile-value">ETB ${money(p.valueETB)}</div>
                </div>`,
            )}
          </div>`
        : html`<div class="empty">
            Completed Hossana City projects verified by
            Huluchereta will appear here.
          </div>`}
    </div>
  </div>`;
}

function notificationsView() {
  const tabs = [
    "All",
    "Deadline Reminder",
    "Status Changes",
    "Award Result",
    "Changes Requested",
  ];
  const filter = state.notifFilter;
  const visible =
    filter === "All"
      ? state.notifications
      : state.notifications.filter((n) => n.category === filter);

  return html` <div class="page narrow gap-18">
    <div class="between wrap">
      <h1 class="title-24 flush">Notifications Center</h1>
      <button type="button" class="link-btn strong" data-action="markAllRead">
        Mark all as read
      </button>
    </div>
    <div class="row">
      ${tabs.map(
        (tab) =>
          html` <button
            type="button"
            class="filter-tab ${filter === tab ? "is-active" : ""}"
            data-action="filterNotifications"
            data-arg="${tab}"
          >
            ${tab}
          </button>`,
      )}
    </div>
    <div class="stack">
      ${visible.map(
        (n) =>
          html` <div
            class="notification ${n.unread ? "is-unread" : ""}"
            data-key="${n.id}"
            data-action="markRead"
            data-arg="${n.id}"
          >
            <div class="between">
              <span class="note-category">${n.category}</span
              ><span class="note-time">${n.timeAgo}</span>
            </div>
            <div class="note-title">${n.title}</div>
            <div class="note-body">${n.body}</div>
          </div>`,
      )}
    </div>
  </div>`;
}

const settingsView = () =>
  html` <div class="surface settings">
    <h1 class="title-24 settings-title">Account Settings</h1>
    <div class="settings-block">
      <div class="eyebrow">ACCOUNT INFO</div>
      <div class="info-line">
        Name:
        <strong>${state.user?.name || currentContractor().companyName}</strong>
      </div>
      <div class="info-line">
        Email:
        <span class="mono"
          >${state.user?.email || currentContractor().email}</span
        >
      </div>
    </div>
    <div class="settings-block">
      <div class="eyebrow">PASSWORD CHANGE</div>
      <input
        type="password"
        class="input input-large"
        placeholder="Current password (only when changing it)"
        data-model="currentPasswordInput"
        value="${state.currentPasswordInput}"
        style="margin-bottom: 8px;"
      />
      <input
        type="password"
        class="input input-large"
        placeholder="New password"
        data-model="newPasswordInput"
        value="${state.newPasswordInput}"
      />
    </div>
    <div class="settings-block">
      <div class="eyebrow">NOTIFICATION PREFERENCES</div>
      <div class="stack">
        <label class="check large">
          <input
            type="checkbox"
            data-model="emailAlertsEnabled"
            ${state.emailAlertsEnabled && "checked"}
          />
          <span>Email alerts for tender & bid updates</span>
        </label>
        <label class="check large">
          <input
            type="checkbox"
            data-model="deadlineRemindersEnabled"
            ${state.deadlineRemindersEnabled && "checked"}
          />
          <span>Deadline reminders for Hossana City tenders</span>
        </label>
      </div>
    </div>
    <div class="row end settings-save">
      <button
        type="button"
        class="btn btn-navy btn-large"
        data-action="saveSettings"
      >
        Save Settings
      </button>
    </div>
  </div>`;
