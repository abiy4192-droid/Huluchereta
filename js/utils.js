
const generateSixDigitCode = () =>
  String(Math.floor(100000 + Math.random() * 900000));

const isValidAlphanumericName = (value) => {
  const trimmed = (value || "").trim();
  if (!trimmed) return false;
  return /\p{L}/u.test(trimmed);
};

const isValidEthiopianPhone = (value) => {
  const trimmed = (value || "").trim();
  const digitsOnlyAfterPrefix = trimmed
    .replace(/^\+251[\s-]?/, "")
    .replace(/[\s-]/g, "");
  return (
    /^\+251[\s-]?[1-9][\d\s-]*$/.test(trimmed) &&
    /^\d{9}$/.test(digitsOnlyAfterPrefix)
  );
};

const validateStrongPassword = (password) => {
  const val = password || "";
  if (val.length < 6) {
    return "Password must be at least 6 characters long.";
  }
  if (!/[A-Z]/.test(val)) {
    return "Password must include at least one uppercase letter (A-Z).";
  }
  if (!/[a-z]/.test(val)) {
    return "Password must include at least one lowercase letter (a-z).";
  }
  if (!/[0-9]/.test(val)) {
    return "Password must include at least one number (0-9).";
  }
  if (!/[^A-Za-z0-9]/.test(val)) {
    return "Password must include at least one special character (e.g., !@#$%^&*).";
  }
  return "";
};

const getInitials = (name) => {
  const cleaned = (name || "CI").trim();
  if (!cleaned) return "CI";
  const parts = cleaned.split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[0][1]).toUpperCase();
};

const getDefaultProjectDraft = () => ({
  title: "",
  category: "Building Construction",
  budgetETB: "15000000",
  deadline: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
  location: "Hossana City",
  durationMonths: "",
  description: "",
  materials: "",
  specifications: "",
  otherRequirements: "",
  requirements: {
    grade5Plus: true,
    pastPerformance: true,
    sectorExperience: true,
  },
  biddingMode: "Public Open Bidding",
});

const pageForRole = (role) =>
  role === "Client"
    ? "client-dashboard"
    : role === "Editor" || role === "SuperAdmin"
      ? "admin-reviews"
      : "contractor-dashboard";

const money = (n) => Number(n).toLocaleString("en-US");

class SafeHTML {
  constructor(text) {
    this.text = text;
  }
  toString() {
    return this.text;
  }
}

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function toMarkup(value) {
  if (Array.isArray(value)) return value.map(toMarkup).join("");
  if (value instanceof SafeHTML) return value.text;
  if (
    value === null ||
    value === undefined ||
    value === false ||
    value === true
  )
    return "";
  return String(value).replace(/[&<>"']/g, (ch) => ESCAPES[ch]);
}

function html(strings, ...values) {
  return new SafeHTML(
    strings.reduce(
      (out, part, i) =>
        out + part + (i < values.length ? toMarkup(values[i]) : ""),
      "",
    ),
  );
}
