(() => {
  const BASE = location.pathname.replace(/[^/]*$/, "") + "api";

  let tokens = null;
  try {
    tokens = JSON.parse(localStorage.getItem("hlc_tokens") || "null");
  } catch {
    tokens = null;
  }

  function saveTokens(t) {
    tokens = t;
    try {
      if (t) localStorage.setItem("hlc_tokens", JSON.stringify(t));
      else localStorage.removeItem("hlc_tokens");
    } catch {
    }
  }

  async function raw(path, { method = "GET", json, form, auth = true } = {}) {
    const headers = {};
    if (auth && tokens?.accessToken)
      headers.Authorization = `Bearer ${tokens.accessToken}`;
    let body;
    if (form) body = form;
    else if (json !== undefined) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(json);
    }
    try {
      return await fetch(BASE + path, { method, headers, body });
    } catch {
      const e = new Error(
        "Cannot reach the server. Check that WampServer is running (green icon) and that you opened the site through http://localhost/ (not by double-clicking the file).",
      );
      e.network = true;
      throw e;
    }
  }

  async function request(path, opts = {}) {
    let res = await raw(path, opts);
    if (res.status === 401 && opts.auth !== false && tokens?.refreshToken) {
      const r = await raw("/auth/refresh", {
        method: "POST",
        json: { refreshToken: tokens.refreshToken },
        auth: false,
      });
      if (r.ok) {
        const d = await r.json();
        saveTokens({
          accessToken: d.accessToken,
          refreshToken: d.refreshToken,
        });
        res = await raw(path, opts);
      } else {
        saveTokens(null);
      }
    }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || `Request failed (${res.status})`);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  function registrationForm(fields, files, extra = {}) {
    const fd = new FormData();
    fd.append("data", JSON.stringify({ ...fields, ...extra }));
    Object.entries(files || {}).forEach(
      ([key, file]) => file && fd.append(`documents[${key}]`, file),
    );
    return fd;
  }

  window.api = {
    async login(email, password) {
      const d = await request("/auth/login", {
        method: "POST",
        json: { email, password },
        auth: false,
      });
      saveTokens({ accessToken: d.accessToken, refreshToken: d.refreshToken });
      return d.user;
    },
    async logout() {
      try {
        await request("/auth/logout", {
          method: "POST",
          json: { refreshToken: tokens?.refreshToken },
        });
      } catch {}
      saveTokens(null);
    },
    me: () => request("/auth/me").then((d) => d.user),
    hasSession: () => !!tokens?.refreshToken,
    changePassword: (currentPassword, newPassword) =>
      request("/auth/password", {
        method: "PUT",
        json: { currentPassword, newPassword },
      }),

    sendCode: (email, purpose = "registration", fullName = "") =>
      request("/send-verification-code", {
        method: "POST",
        json: { email, purpose, fullName },
        auth: false,
      }),
    verifyCode: (email, code) =>
      request("/verify-code", {
        method: "POST",
        json: { email, code },
        auth: false,
      }),
    resetPassword: (email, code, newPassword) =>
      request("/auth/password-reset", {
        method: "POST",
        json: { email, code, newPassword },
        auth: false,
      }),

    register: (role, fields, files, verificationToken) =>
      request(`/register/${role}`, {
        method: "POST",
        form: registrationForm(fields, files, { verificationToken }),
        auth: false,
      }),
    resubmit: (email, password, files) => {
      const fd = new FormData();
      fd.append("data", JSON.stringify({ email, password }));
      Object.entries(files).forEach(([k, f]) =>
        fd.append(`documents[${k}]`, f),
      );
      return request("/applications/resubmit", {
        method: "POST",
        form: fd,
        auth: false,
      });
    },

    projects: (params = {}) =>
      request("/tenders?" + new URLSearchParams(params)).then(
        (d) => d.projects,
      ),
    myProjects: () => request("/tenders?mine=1").then((d) => d.projects),
    saveDraft: (form) =>
      request("/tenders", { method: "POST", json: form }).then(
        (d) => d.project,
      ),
    updateDraft: (ref, form) =>
      request(`/tenders/${ref}`, { method: "PUT", json: form }).then(
        (d) => d.project,
      ),
    publish: (form) =>
      request("/tenders", {
        method: "POST",
        json: { ...form, publish: true },
      }).then((d) => d.project),
    publishDraft: (ref, form = {}) =>
      request(`/tenders/${ref}/publish`, { method: "POST", json: form }).then(
        (d) => d.project,
      ),

    submitBid: (projectRef, amountETB, duration) =>
      request(`/tenders/${projectRef}/bids`, {
        method: "POST",
        json: { amountETB, duration },
      }).then((d) => d.bid),
    myBids: () => request("/bids/mine").then((d) => d.bids),
    tenderBids: (projectRef) => request(`/tenders/${projectRef}/bids`),
    award: (projectRef, bidId, note) =>
      request(`/tenders/${projectRef}/award`, {
        method: "POST",
        json: { bidId, note },
      }),

    contractorMe: () => request("/contractor/me").then((d) => d.contractor),
    updateContractor: (address, phone) =>
      request("/contractor/me", {
        method: "PUT",
        json: { address, phone },
      }).then((d) => d.contractor),
    contractor: (ref) =>
      request(`/contractors/${ref}`).then((d) => d.contractor),
    clientMe: () => request("/client/me").then((d) => d.client),

    notifications: () => request("/notifications"),
    markRead: (id) => request(`/notifications/${id}/read`, { method: "POST" }),
    markAllRead: () => request("/notifications/read-all", { method: "POST" }),
    getPrefs: () => request("/settings/notifications"),
    savePrefs: (emailAlerts, deadlineReminders) =>
      request("/settings/notifications", {
        method: "PUT",
        json: { emailAlerts, deadlineReminders },
      }),

    editorApps: (status) =>
      request(
        "/editor/applications" +
          (status ? `?status=${encodeURIComponent(status)}` : ""),
      ).then((d) => d.applications),
    editorApp: (ref) =>
      request(`/editor/applications/${ref}`).then((d) => d.application),
    decide: (ref, decision, note, expiry, resendDocs = []) =>
      request(`/editor/applications/${ref}/decision`, {
        method: "POST",
        json: { decision, note, expiry, resendDocs },
      }),

    async openDocument(id, win) {
      const res = await raw(`/documents/${id}`);
      if (!res.ok) {
        if (win) win.close();
        throw new Error("Could not open the document.");
      }
      const url = URL.createObjectURL(await res.blob());
      if (win) win.location = url;
      else window.open(url, "_blank");
    },

    shortlist: (bidRef) =>
      request(`/bids/${bidRef}/shortlist`, { method: "POST", json: {} }),
    withdrawBid: (bidRef) =>
      request(`/bids/${bidRef}/withdraw`, { method: "POST", json: {} }),

    adminUsers: () => request("/admin/users").then((d) => d.users),
    adminSetStatus: (id, status) =>
      request(`/admin/users/${id}/status`, { method: "POST", json: { status } }),
    adminCreateEditor: (fullName, email, password, phone = "") =>
      request("/admin/users", {
        method: "POST",
        json: { fullName, email, password, phone },
      }),
    adminAudit: () => request("/admin/audit-logs").then((d) => d.logs),
  };
})();
