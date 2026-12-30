
const projectInput = (label, name, attrs = "", cls = "") =>
  html` <div>
    <label class="label label-large" for="project-${name}">${label}</label>
    <input
      id="project-${name}"
      class="input input-large ${cls}"
      data-model="projectForm.${name}"
      data-clear="projectFormError"
      value="${state.projectForm[name]}"
      ${new SafeHTML(attrs)}
    />
  </div>`;

const projectText = (label, name, rows, hint) =>
  html` <div>
    <label class="label label-large" for="project-${name}">${label}</label>
    <div class="hint">${hint}</div>
    <textarea
      id="project-${name}"
      rows="${rows}"
      class="input input-large"
      data-model="projectForm.${name}"
      data-clear="projectFormError"
    >
${state.projectForm[name]}</textarea
    >
  </div>`;

const options = (list, current) =>
  list.map(
    (o) =>
      html`<option value="${o}" ${o === current && "selected"}>${o}</option>`,
  );

function publishView() {
  const form = state.projectForm;
  const requirements = [
    ["grade5Plus", "Grade 5+ license requirement"],
    ["pastPerformance", "Past performance threshold"],
    ["sectorExperience", "Sector-specific experience in Hossana City"],
  ];

  return html` <div class="page publish">
    <div class="surface publish-card">
      <h1 class="title-24 settings-title">
        Create / Publish Project (Hossana City)
      </h1>
      ${Alert(state.projectFormError)}
      <form
        class="stack gap-18"
        data-submit="publishProject"
        data-key="publish-form"
        novalidate
      >
        ${projectInput(
          "Project Title",
          "title",
          'placeholder="e.g., Hossana Sub-City Drainage & Access Road"',
        )}
        <div class="grid-220">
          <div>
            <label class="label label-large" for="project-category"
              >Category</label
            >
            <select
              id="project-category"
              class="input input-large"
              data-model="projectForm.category"
            >
              ${options(TRADE_CATEGORY_OPTIONS, form.category)}
            </select>
          </div>
          ${projectInput(
            "Budget (ETB)",
            "budgetETB",
            'type="number" min="1"',
            "mono",
          )}
          ${projectInput("Deadline", "deadline", 'type="date"', "mono")}
        </div>
        ${projectInput(
          "Location (Hossana City / Sub-City / Kebele)",
          "location",
        )}
        ${projectInput("Expected Duration (months)", "durationMonths", 'type="number" min="0.5" step="0.5" placeholder="e.g., 6"', "mono")}
        ${projectText("Description / Scope of Work", "description", 5,
          "Describe the work to be done: what will be built or repaired, size, number of floors/length, and the expected result.")}
        ${projectText("Materials Needed", "materials", 4,
          "List the materials and rough quantities, e.g. Cement 500 bags, Rebar 12mm 8 tons, Hollow concrete blocks 6,000, Gravel 120 m3.")}
        ${projectText("Technical Specifications / Standards", "specifications", 4,
          "e.g. Concrete grade C-25, finishing type, drawings supplied, Ethiopian Building Code (EBCS) requirements.")}
        ${projectText("Other Requirements", "otherRequirements", 3,
          "e.g. site access, safety rules, labour needs, equipment, working hours, payment terms, warranty.")}
        <div class="requirements">
          <div class="requirements-title">Qualification Requirements</div>
          ${requirements.map(
            ([key, label]) =>
              html` <label class="check medium">
                <input
                  type="checkbox"
                  data-model="projectForm.requirements.${key}"
                  ${form.requirements[key] && "checked"}
                />
                <span>${label}</span>
              </label>`,
          )}
        </div>
        <div class="between wrap publish-foot">
          <select
            aria-label="Bidding Mode"
            class="input input-large bidding-mode"
            data-model="projectForm.biddingMode"
          >
            ${options(BIDDING_MODE_OPTIONS, form.biddingMode)}
          </select>
          <div class="row gap-12">
            <button
              type="button"
              class="btn btn-secondary btn-large"
              data-action="saveDraft"
            >
              Save Draft
            </button>
            <button type="submit" class="btn btn-publish btn-large">
              Publish
            </button>
          </div>
        </div>
      </form>
    </div>

    ${state.projectDrafts.length > 0 &&
    html` <div class="surface drafts">
      <h2 class="block-title">
        Saved Project Drafts (${state.projectDrafts.length})
      </h2>
      <div class="stack gap-10">
        ${state.projectDrafts.map(
          (d, i) =>
            html` <div class="draft">
              <div>
                <div class="draft-title">${d.title}</div>
                <div class="mono draft-meta">
                  ${d.category} • ETB ${money(d.budgetETB)} • Due ${d.deadline}
                  • ${d.location}
                </div>
              </div>
              <button
                type="button"
                class="btn btn-secondary"
                data-action="loadDraft"
                data-arg="${i}"
              >
                Load into Form
              </button>
            </div>`,
        )}
      </div>
    </div>`}
  </div>`;
}

const clientDashboardView = () =>
  html` <div class="card glass panel wide-panel">
    <div class="between wrap">
      <h1 class="h-card">Client Dashboard — Hossana City</h1>
      ${VerifiedBadge()}
    </div>
    <p class="sub">
      Signed in as <span class="mono">${state.user?.email}</span> • Review
      verified contractor bids and manage Hossana tenders.
    </p>
    <div class="stack gap-10 tender-list">
      ${state.projects.map(
        (p) =>
          html` <div class="card glass tender" data-key="${p.id}">
            <div>
              <div class="tender-title">${p.title}</div>
              <div class="mono tender-meta">
                ${p.id} • ETB ${money(p.budgetETB)} • Due ${p.deadline}
              </div>
            </div>
            ${StatusPill(p.status)}
          </div>`,
      )}
    </div>
    <div class="row">
      <button
        type="button"
        class="btn btn-amber"
        data-action="go"
        data-arg="publish-project"
      >
        + Publish Project
      </button>
      <button
        type="button"
        class="btn btn-primary"
        data-action="go"
        data-arg="bid-comparison"
      >
        Open Bid Comparison
      </button>
    </div>
  </div>`;

function adminView() {
  const { user } = state;
  if (!(user && (user.role === "Editor" || user.role === "SuperAdmin"))) {
    return html` <div class="card glass editors-only">
      <h1 class="h-card">Editors only</h1>
      <p class="sub">
        Please log in with an editor account to open the review console.
      </p>
      <button type="button" class="btn btn-primary" data-action="openLogin">
        Log In
      </button>
    </div>`;
  }

  const app = selectedApp();
  const docs = app?.documents || [];
  const resendMap =
    app && typeof getAppResendMap === "function" ? getAppResendMap(app.id) : {};

  return html` <div class="page medium gap-16">
    <div class="card glass head-card">
      <h1 class="h-card">Editorial Review Console — Hossana City</h1>
      <p class="sub flush">
        Select an application, inspect uploaded registration files, choose any
        specific files to resend with instructions, and click
        <strong>Approve & Activate</strong> or <strong>Request Changes</strong>.
      </p>
    </div>
    <div class="admin-layout">
      <div class="stack gap-10 start">
        ${state.apps.map(
          (a) =>
            html` <div
              class="card glass application ${app && app.id === a.id
                ? "is-selected"
                : ""}"
              data-key="${a.id}"
              data-action="selectApp"
              data-arg="${a.id}"
            >
              <div class="between">
                <span class="mono app-id">${a.id}</span>${StatusPill(a.status)}
              </div>
              <div class="app-name">${a.applicantName} (${a.role})</div>
              <div class="app-meta">${a.email} • ${a.address}</div>
            </div>`,
        )}
      </div>
      ${app &&
      html` <div class="card glass app-detail">
        <div class="between">
          <h2>${app.applicantName}</h2>
          ${StatusPill(app.status)}
        </div>
        <div class="mono detail-meta">
          Role: ${app.role} • Email: ${app.email} • TIN: ${app.tin} • CoC:
          ${app.cocNo}
        </div>
        <div class="detail-line"><strong>Address:</strong> ${app.address}</div>
        <div class="detail-line">
          <strong>Current Note:</strong> ${app.note}
        </div>

        <div class="detail-line">
          <strong>Uploaded Registration Files:</strong>
        </div>
        <div class="stack gap-10">
          ${docs.length === 0
            ? html`<div class="hint">
                No uploaded files found for this registration application.
              </div>`
            : docs.map((d) => {
                const item = resendMap[d.docKey] || {
                  checked: Boolean(d.resendRequested),
                  reason: d.resendReason || "",
                };
                return html` <div class="card glass" data-key="${d.docKey}">
                  <div class="between wrap">
                    <div>
                      <div class="detail-line">
                        <strong>${d.label}</strong>
                        <span class="mono"
                          >(${d.step || "Registration Step"})</span
                        >
                      </div>
                      <div class="mono app-meta">
                        ${d.fileName}${d.uploadedAt
                          ? ` • Uploaded ${d.uploadedAt}`
                          : ""}
                      </div>
                    </div>
                    ${d.fileId &&
                    html` <button
                      type="button"
                      class="btn btn-secondary"
                      data-action="openDoc"
                      data-arg="${d.fileId}"
                    >
                      View File
                    </button>`}
                  </div>

                  <label class="check" style="margin-top: 8px;">
                    <input
                      type="checkbox"
                      data-action="toggleResendDoc"
                      data-arg="${d.docKey}"
                      ${item.checked && "checked"}
                    />
                    <span>Require applicant to resend this file</span>
                  </label>

                  ${item.checked &&
                  html` <div style="margin-top: 8px;">
                    <label class="label"
                      >Specify what to resend for ${d.label}</label
                    >
                    <input
                      class="input"
                      placeholder="e.g., Upload a clear scan showing the official stamp"
                      value="${item.reason}"
                      data-action="resendReasonInput"
                      data-arg="${d.docKey}"
                    />
                  </div>`}
                </div>`;
              })}
        </div>

        ${expiryBlock(app)}
        <div class="note-field">
          <label class="label">Editorial / Public Review Note</label>
          <input
            class="input"
            data-model="editorNote"
            value="${state.editorNote}"
          />
        </div>
        <div class="row decision">
          <button
            type="button"
            class="btn btn-green"
            data-action="decide"
            data-arg="Active"
          >
            Approve & Activate
          </button>
          <button
            type="button"
            class="btn btn-amber"
            data-action="decide"
            data-arg="Changes Requested"
          >
            Request Changes
          </button>
          <button
            type="button"
            class="btn btn-red"
            data-action="decide"
            data-arg="Rejected"
          >
            Reject
          </button>
        </div>
      </div>`}
    </div>
    ${superAdminPanel()}
  </div>`;
}

function comparisonView() {
  const project = activeProject();
  const fallback = Object.values(state.contractors)[0];
  return html` <div class="page medium gap-16">
    <div class="card glass head-card">
      <h1 class="h-card">Bid Comparison — ${project.title}</h1>
      <div class="sub flush">
        Budget: <strong class="mono">ETB ${money(project.budgetETB)}</strong> •
        Only editorially verified contractors appear here.
      </div>
    </div>
    <div class="surface" style="padding: 12px 16px;">
      <label class="label" for="cmp-project">Tender</label>
      <select id="cmp-project" class="input" data-action="pickComparison">
        ${comparableProjects().map((p) => html`<option value="${p.id}" ${p.id === project.id && "selected"}>${p.id} - ${p.title} (${p.status})</option>`)}
      </select>
      ${state.bidsSealed && html`<div class="notice" style="margin-top: 8px;">Bids are sealed until the deadline (${project.deadline}). Amounts and ranking appear after it passes.</div>`}
      ${!state.bidsSealed && state.bids.length === 0 && html`<div class="hint">No bids on this tender yet.</div>`}
    </div>
    <div class="grid-300">
      ${state.bids.map((b) => {
        const c = state.contractors[b.contractorId] || fallback;
        if (!c) return "";
        return html` <div class="card glass bid-card" data-key="${b.id}">
          <div class="between">
            <div class="bid-company">${c.companyName}</div>
            ${VerifiedBadge()}
          </div>
          <div class="mono bid-price">${b.amountETB == null ? "Sealed until deadline" : "ETB " + money(b.amountETB)}</div>
          <div class="bid-meta">${b.status} • ${b.duration || ""}</div>
          <div class="bid-meta">
            ${c.licenseGrade} • ${c.cocNumber} • Approved
            ${c.editorialApprovedAt}
          </div>
          <div class="row bid-actions">
            <button
              type="button"
              class="btn btn-secondary"
              data-action="viewProfile"
              data-arg="${c.id}"
            >
              View Profile
            </button>
            ${state.user?.role === "Client"
              ? html`${!state.bidsSealed && b.status === "Under Review" && html`<button
                  type="button"
                  class="btn btn-secondary"
                  data-action="shortlist"
                  data-arg="${b.id}"
                >
                  Shortlist
                </button>`}<button
                  type="button"
                  class="btn btn-amber"
                  data-action="award"
                  data-arg="${c.id}"
                  ${(state.bidsSealed || project.rawStatus !== "Closed") && "disabled"}
                >
                  Award
                </button>`
              : html`<span class="mono readonly"
                  >Contractor View (Read-Only)</span
                >`}
          </div>
        </div>`;
      })}
    </div>
    ${state.awardConfirmed &&
    html`<div class="card glass awarded" data-key="awarded">
      Award confirmed and notifications sent to all bidders.
    </div>`}
  </div>`;
}

const clientProfileView = () =>
  html` <div class="card glass panel">
    <div class="between wrap">
      <h1 class="h-card">${state.user?.name || "Client Organization"}</h1>
      ${VerifiedBadge()}
    </div>
    <div class="profile-list">
      <div><strong>Account Role:</strong> Client (Tender Issuer)</div>
      <div>
        <strong>Email:</strong> <span class="mono">${state.user?.email}</span>
      </div>
      <div><strong>Active Tenders:</strong> ${state.projects.length}</div>
    </div>
  </div>`;

const fallbackView = () =>
  html` <div class="card glass panel">
    <h1 class="h-card">Huluchereta — Hossana City</h1>
    <p class="sub">
      Signed in as <span class="mono">${state.user?.email}</span> (${state.user
        ?.role})
    </p>
    <button
      type="button"
      class="btn btn-primary"
      data-action="go"
      data-arg="${pageForRole(state.user?.role)}"
    >
      Go to My Dashboard
    </button>
  </div>`;
