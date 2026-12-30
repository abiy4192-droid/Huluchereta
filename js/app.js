

const keyOf = (n) => (n.nodeType === 1 ? n.getAttribute("data-key") : null);
const sameKind = (a, b) =>
  a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName);

function syncAttributes(oldEl, newEl) {
  for (const { name } of Array.from(oldEl.attributes)) {
    if (!newEl.hasAttribute(name)) oldEl.removeAttribute(name);
  }
  for (const { name, value } of Array.from(newEl.attributes)) {
    if (oldEl.getAttribute(name) !== value) oldEl.setAttribute(name, value);
  }
}

function morphNode(oldNode, newNode) {
  if (oldNode.nodeType !== 1) {
    if (oldNode.textContent !== newNode.textContent) {
      oldNode.textContent = newNode.textContent;
    }
    return;
  }
  syncAttributes(oldNode, newNode);
  const tag = oldNode.tagName;
  const typing = oldNode === document.activeElement;

  if (tag === "INPUT") {
    const type = (oldNode.getAttribute("type") || "text").toLowerCase();
    if (type === "checkbox" || type === "radio") {
      oldNode.checked = newNode.hasAttribute("checked");
    } else if (type !== "file" && !typing) {
      const v = newNode.getAttribute("value") ?? "";
      if (oldNode.value !== v) oldNode.value = v;
    }
    return;
  }
  if (tag === "TEXTAREA") {
    if (!typing && oldNode.value !== newNode.value) oldNode.value = newNode.value;
    return;
  }
  if (tag === "OPTION") {
    oldNode.selected = newNode.hasAttribute("selected");
    return;
  }
  morphChildren(oldNode, newNode);
}

function morphChildren(parent, fresh) {
  const oldKids = Array.from(parent.childNodes);
  const byKey = new Map();
  oldKids.forEach((n) => {
    const k = keyOf(n);
    if (k) byKey.set(k, n);
  });
  const loose = oldKids.filter((n) => !keyOf(n));
  let looseAt = 0;
  const used = new Set();
  const result = [];

  Array.from(fresh.childNodes).forEach((nn) => {
    const k = keyOf(nn);
    let match = null;
    if (k) {
      const cand = byKey.get(k);
      if (cand && !used.has(cand) && sameKind(cand, nn)) match = cand;
    } else {
      while (looseAt < loose.length && used.has(loose[looseAt])) looseAt++;
      const cand = loose[looseAt];
      if (cand && sameKind(cand, nn)) {
        match = cand;
        looseAt++;
      }
    }
    if (match) {
      used.add(match);
      morphNode(match, nn);
      result.push(match);
    } else {
      result.push(nn);
    }
  });

  let ref = parent.firstChild;
  result.forEach((node) => {
    if (node === ref) ref = ref.nextSibling;
    else parent.insertBefore(node, ref);
  });
  while (ref) {
    const next = ref.nextSibling;
    parent.removeChild(ref);
    ref = next;
  }
}

let renderQueued = false;
function render() {
  if (renderQueued) return;
  renderQueued = true;
  Promise.resolve().then(() => {
    renderQueued = false;
    const root = document.getElementById("app");
    const holder = document.createElement("div");
    holder.innerHTML = appView().toString();
    morphChildren(root, holder);
  });
}


let toastTimer = null;
function showToast(message, ms = 4000) {
  state.toast = message;
  render();
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    state.toast = "";
    render();
  }, ms);
}

function setPath(path, value) {
  const keys = path.split(".");
  let target = state;
  for (let i = 0; i < keys.length - 1; i++) target = target[keys[i]];
  target[keys[keys.length - 1]] = value;
}
function getPath(path) {
  return path.split(".").reduce((o, k) => (o == null ? o : o[k]), state);
}


async function runAction(name, arg, event) {
  const fn = ACTIONS[name];
  if (!fn) return;
  try {
    await fn(arg, event);
  } catch (err) {
    handleApiError(err);
  }
  render();
}

const isTextInput = (el) =>
  el.tagName === "TEXTAREA" ||
  (el.tagName === "INPUT" &&
    !["checkbox", "radio", "file", "range", "button", "submit"].includes(el.type));

function onClick(e) {
  const el = e.target.closest("[data-action]");
  if (!el || ["INPUT", "SELECT", "TEXTAREA"].includes(el.tagName)) return;
  runAction(el.dataset.action, el.dataset.arg, e);
}

function formatPhone(value) {
  const v = value.trim();
  let d;
  if (v.startsWith("+") && v.length <= 4) d = "";
  else if (v.startsWith("+251")) d = v.slice(4).replace(/\D/g, "");
  else {
    d = v.replace(/\D/g, "");
    if (d.startsWith("251")) d = d.slice(3);
    else if (d.startsWith("0")) d = d.slice(1);
  }
  return "+251 " + d.slice(0, 9);
}

function onInput(e) {
  const t = e.target;
  if (t.matches("[data-phone]")) t.value = formatPhone(t.value);
  if (t.matches("[data-digits]")) t.value = t.value.replace(/\D/g, "");
  if (t.dataset.model && (isTextInput(t) || t.type === "range")) {
    setPath(t.dataset.model, t.value);
    if (t.dataset.clear) setPath(t.dataset.clear, "");
    render();
  } else if (t.dataset.action && isTextInput(t)) {
    runAction(t.dataset.action, t.dataset.arg, e);
  }
}

function onChange(e) {
  const t = e.target;
  if (t.dataset.upload) return handleUpload(t);
  if (t.dataset.toggle) {
    const list = getPath(t.dataset.toggle);
    const at = list.indexOf(t.value);
    if (t.checked && at < 0) list.push(t.value);
    if (!t.checked && at >= 0) list.splice(at, 1);
    if (t.dataset.clear) setPath(t.dataset.clear, "");
    return render();
  }
  if (t.dataset.model && !isTextInput(t) && t.type !== "range") {
    setPath(t.dataset.model, t.type === "checkbox" ? t.checked : t.value);
    if (t.dataset.clear) setPath(t.dataset.clear, "");
    return render();
  }
  if (t.dataset.action && !isTextInput(t)) {
    runAction(t.dataset.action, t.dataset.arg, e);
  }
}

function onSubmit(e) {
  const form = e.target.closest("form[data-submit]");
  if (!form) return;
  e.preventDefault();
  runAction(form.dataset.submit, undefined, e);
}

function handleUpload(input) {
  const upload = input.dataset.upload;
  const doc = input.dataset.doc;
  const file = input.files && input.files[0];
  if (file) {
    const problem = checkUpload(file);
    if (problem) {
      state.regError = problem;
    } else {
      state.regError = "";
      state[upload].documents[doc] = file.name;
      state.regFiles[upload][doc] = file;
    }
  }
  input.value = "";
  render();
}


function startSlideshow() {
  setInterval(() => {
    if (document.hidden || state.user) return;
    state.bgIndex = (state.bgIndex + 1) % BACKGROUND_IMAGES.length;
    render();
  }, BACKGROUND_INTERVAL_MS);
}

async function start() {
  const root = document.getElementById("app");
  root.addEventListener("click", onClick);
  root.addEventListener("input", onInput);
  root.addEventListener("change", onChange);
  root.addEventListener("submit", onSubmit);
  startSlideshow();

  if (api.hasSession()) {
    try {
      await startSession(await api.me());
    } catch (err) {
      if (err.network) state.loginError = err.message;
      await api.logout();
    }
  }
  state.booting = false;
  render();
}

window.addEventListener("DOMContentLoaded", start);
