// In-place text editing — the browser half. Plain script, no framework.
//
// For every visitor: fetch the saved wording and apply anything newer than
// what was built into the page.
// For a signed-in editor: outline each editable text, let it be typed into,
// and show a small bar to save or discard.
(function () {
  "use strict";
  var FLAG = "ev-edit"; // set in localStorage after signing in on /edit
  var API = "/api/edit/";
  var saved = {}; // id → wording currently saved on the server
  var dirty = {}; // id → wording typed but not yet saved
  var editing = false; // outlines on, text can be typed into
  var MODE = "ev-edit-mode"; // remembers the toggle: "off" = preview
  var bar, status, saveButton, discardButton, toggle;

  function flagged() {
    try { return localStorage.getItem(FLAG) === "1"; } catch (e) { return false; }
  }
  function clean(text) {
    return String(text).replace(/\s+/g, " ").trim();
  }
  function post(action, body) {
    return fetch(API + action, {
      method: "POST",
      credentials: "same-origin",
      headers: { "content-type": "application/json", "x-ev-edit": "1" },
      body: JSON.stringify(body || {}),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, data: data }; });
    });
  }
  function nodes(id) {
    var all = document.querySelectorAll("[data-edit]");
    if (!id) return all;
    return Array.prototype.filter.call(all, function (el) { return el.getAttribute("data-edit") === id; });
  }

  // Bring every editable text on the page in line with what should show:
  // unsaved typing first, then the saved wording. Runs again whenever the page
  // changes (moving between pages swaps the content without a reload).
  function sync() {
    Array.prototype.forEach.call(nodes(), function (el) {
      var id = el.getAttribute("data-edit");
      if (!el.hasAttribute("data-edit-original")) el.setAttribute("data-edit-original", clean(el.textContent));
      var want = Object.prototype.hasOwnProperty.call(dirty, id) ? dirty[id]
        : Object.prototype.hasOwnProperty.call(saved, id) ? saved[id] : null;
      if (want !== null && el !== document.activeElement && clean(el.textContent) !== want) el.textContent = want;
      if (editing && !el.isContentEditable) {
        el.setAttribute("contenteditable", "plaintext-only");
        if (!el.isContentEditable) el.setAttribute("contenteditable", "true"); // older browsers
        el.setAttribute("spellcheck", "true");
      } else if (!editing && el.hasAttribute("contenteditable")) {
        el.removeAttribute("contenteditable");
        el.removeAttribute("spellcheck");
      }
    });
  }

  function loadSaved() {
    // The editor skips any cached copy so a reload always shows their last save.
    var url = API + "content" + (flagged() ? "?t=" + Date.now() : "");
    return fetch(url, { credentials: "same-origin" })
      .then(function (r) { return r.ok ? r.json() : { text: {} }; })
      .then(function (data) { saved = (data && data.text) || {}; sync(); })
      .catch(function () {});
  }

  // ---- editor ----
  function count() { return Object.keys(dirty).length; }
  function refreshBar(message) {
    if (!bar) return;
    var n = count();
    status.textContent = message || (n ? n + (n === 1 ? " unsaved change" : " unsaved changes") : "Click any outlined text to edit it");
    saveButton.disabled = discardButton.disabled = !n;
  }

  function onInput(event) {
    var el = event.target.closest && event.target.closest("[data-edit]");
    if (!el) return;
    var id = el.getAttribute("data-edit");
    var text = clean(el.textContent);
    var baseline = Object.prototype.hasOwnProperty.call(saved, id) ? saved[id] : el.getAttribute("data-edit-original");
    if (text === baseline) delete dirty[id]; else dirty[id] = text;
    // The same text can appear twice (a phone and a desktop copy): keep them in step.
    nodes(id).forEach(function (other) { if (other !== el) other.textContent = text; });
    refreshBar();
  }

  function save() {
    var changes = {};
    var originals = {}; // wording before any edit, for the log
    var empty = false;
    Object.keys(dirty).forEach(function (id) {
      if (!dirty[id]) empty = true;
      changes[id] = dirty[id];
      var el = nodes(id)[0];
      if (el) originals[id] = el.getAttribute("data-edit-original");
    });
    if (empty) { refreshBar("Text can't be left empty — type something or press Discard"); return; }
    saveButton.disabled = true;
    refreshBar("Saving…");
    post("save", { changes: changes, originals: originals, page: location.pathname }).then(function (result) {
      if (!result.ok) {
        saveButton.disabled = false;
        refreshBar(result.data.error || "Couldn't save. Check your connection and try again.");
        return;
      }
      Object.keys(changes).forEach(function (id) { saved[id] = changes[id]; });
      dirty = {};
      refreshBar("Saved");
      setTimeout(function () { refreshBar(); }, 2500);
    }).catch(function () {
      saveButton.disabled = false;
      refreshBar("Couldn't save. Check your connection and try again.");
    });
  }

  function discard() {
    var ids = Object.keys(dirty);
    dirty = {};
    ids.forEach(function (id) {
      nodes(id).forEach(function (el) {
        el.textContent = Object.prototype.hasOwnProperty.call(saved, id) ? saved[id] : el.getAttribute("data-edit-original");
      });
    });
    refreshBar();
  }

  function signOut() {
    if (count() && !window.confirm("You have unsaved changes. Sign out and lose them?")) return;
    dirty = {};
    post("logout").then(done, done);
    function done() {
      try { localStorage.removeItem(FLAG); } catch (e) { /* ignore */ }
      location.reload();
    }
  }

  function button(label, primary, onClick) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = label;
    b.className = "ev-edit-btn" + (primary ? " ev-edit-btn--primary" : "");
    b.addEventListener("click", onClick);
    return b;
  }

  // The pencil button in the top-right margin (dark while editing is on): editing on (outlines, typing, the save
  // bar) or off, to see the page exactly as visitors do. Unsaved typing is
  // kept, and still shown, while previewing.
  function setEditing(on) {
    editing = on;
    try { localStorage.setItem(MODE, on ? "on" : "off"); } catch (e) { /* ignore */ }
    document.documentElement.classList.toggle("ev-editing", on);
    if (!on && document.activeElement && document.activeElement.blur) document.activeElement.blur();
    bar.style.display = on ? "" : "none";
    toggle.setAttribute("aria-pressed", on ? "true" : "false");
    toggle.title = on ? "Editing is on — click to preview the page" : "Previewing — click to edit text";
    toggle.setAttribute("aria-label", toggle.title);
    sync();
    refreshBar();
  }
  var ICON_PENCIL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>';

  function startEditing() {

    var style = document.createElement("style");
    style.textContent =
      ".ev-editing [data-edit]{outline:1.5px dashed rgba(180,83,9,.55);outline-offset:3px;border-radius:3px;cursor:text;-webkit-text-fill-color:currentColor}" +
      ".ev-editing [data-edit]:hover{outline-color:rgba(180,83,9,.95);background:rgba(254,243,199,.35)}" +
      ".ev-editing [data-edit]:focus{outline:2px solid #b45309;background:rgba(254,243,199,.6)}" +
      // Gradient headings paint their letters with a clipped background, which
      // hides the caret; while editing they use a plain colour instead.
      ".ev-editing .bg-clip-text [data-edit],.ev-editing [data-edit].bg-clip-text{-webkit-text-fill-color:#7c2d12;color:#7c2d12}" +
      ".ev-edit-bar{position:fixed;z-index:99999;left:50%;bottom:18px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;max-width:calc(100vw - 24px);padding:9px 10px 9px 18px;border-radius:14px;background:#292524;color:#fafaf9;font:500 14px/1.3 system-ui,-apple-system,'Segoe UI',sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.28)}" +
      ".ev-edit-bar__status{margin-right:6px;min-width:0}" +
      ".ev-edit-btn{font:inherit;padding:7px 14px;border-radius:9px;border:1px solid rgba(255,255,255,.28);background:transparent;color:inherit;cursor:pointer;white-space:nowrap}" +
      ".ev-edit-btn:hover:not(:disabled){background:rgba(255,255,255,.12)}" +
      ".ev-edit-btn:focus-visible{outline:2px solid #fbbf24;outline-offset:2px}" +
      ".ev-edit-btn:disabled{opacity:.4;cursor:default}" +
      ".ev-edit-btn--primary{background:#f5f5f4;color:#1c1917;border-color:#f5f5f4}" +
      ".ev-edit-btn--primary:hover:not(:disabled){background:#fff}" +
      // Sits in the white page margin, top right.
      ".ev-edit-toggle{position:fixed;z-index:99999;right:5px;top:14px;width:30px;height:30px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:7px;border:1px solid #a8a29e;background:#fff;color:#44403c;cursor:pointer;box-shadow:0 1px 4px rgba(0,0,0,.15)}" +
      ".ev-edit-toggle[aria-pressed=true]{background:#292524;border-color:#292524;color:#fafaf9}" +
      ".ev-edit-toggle:hover{border-color:#b45309}" +
      ".ev-edit-toggle:focus-visible{outline:2px solid #b45309;outline-offset:2px}" +
      "@media (min-width:1536px){.ev-edit-toggle{right:10px}}" +
      "@media (max-width:560px){.ev-edit-bar{flex-wrap:wrap;justify-content:center;left:12px;right:12px;transform:none;bottom:12px}.ev-edit-bar__status{flex-basis:100%;text-align:center;margin:0 0 2px}}";
    document.head.appendChild(style);

    bar = document.createElement("div");
    bar.className = "ev-edit-bar";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Text editing");
    status = document.createElement("span");
    status.className = "ev-edit-bar__status";
    status.setAttribute("aria-live", "polite");
    saveButton = button("Save changes", true, save);
    discardButton = button("Discard", false, discard);
    bar.appendChild(status);
    bar.appendChild(saveButton);
    bar.appendChild(discardButton);
    bar.appendChild(button("Sign out", false, signOut));
    document.body.appendChild(bar);

    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "ev-edit-toggle";
    toggle.innerHTML = ICON_PENCIL;
    toggle.addEventListener("click", function () { setEditing(!editing); });
    document.body.appendChild(toggle);

    document.addEventListener("input", onInput);
    // Enter finishes the edit rather than adding a line break.
    document.addEventListener("keydown", function (event) {
      var el = event.target.closest && event.target.closest("[data-edit]");
      if (!el) return;
      if (event.key === "Enter") { event.preventDefault(); el.blur(); }
      if (event.key === "Escape") el.blur();
    });
    // Paste as plain text (for browsers without plaintext-only editing).
    document.addEventListener("paste", function (event) {
      var el = event.target.closest && event.target.closest("[data-edit]");
      if (!el || el.getAttribute("contenteditable") !== "true") return;
      event.preventDefault();
      document.execCommand("insertText", false, clean((event.clipboardData || window.clipboardData).getData("text")));
    });
    // Editable text inside a link: clicking places the cursor instead of
    // following the link. Buttons (menu openers) still work, so the items
    // inside a dropdown can be reached and edited.
    document.addEventListener("click", function (event) {
      var el = editing && event.target.closest && event.target.closest("[data-edit]");
      if (el && el.closest("a[href]")) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    window.addEventListener("beforeunload", function (event) {
      if (count()) { event.preventDefault(); event.returnValue = ""; }
    });
    var remembered = null;
    try { remembered = localStorage.getItem(MODE); } catch (e) { /* ignore */ }
    setEditing(remembered !== "off");
  }

  // ---- sign-in page (/edit) ----
  function wireSignIn() {
    var form = document.getElementById("ev-edit-signin");
    if (!form || form.getAttribute("data-wired")) return;
    form.setAttribute("data-wired", "1");
    var message = document.getElementById("ev-edit-signin-message");
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var submit = form.querySelector("button[type=submit]");
      submit.disabled = true;
      message.textContent = "Signing in…";
      post("login", { password: form.elements.password.value }).then(function (result) {
        if (!result.ok) {
          submit.disabled = false;
          message.textContent = result.data.error || "Couldn't sign in. Try again.";
          return;
        }
        try { localStorage.setItem(FLAG, "1"); } catch (e) { /* ignore */ }
        location.href = "/";
      }).catch(function () {
        submit.disabled = false;
        message.textContent = "Couldn't reach the site. Check your connection and try again.";
      });
    });
  }

  // ---- edit log page (/log) ----
  function cell(row, text, className) {
    var td = document.createElement("td");
    td.textContent = text;
    if (className) td.className = className;
    row.appendChild(td);
    return td;
  }
  function showLog() {
    var box = document.getElementById("ev-edit-log");
    if (!box || box.getAttribute("data-wired")) return;
    box.setAttribute("data-wired", "1");
    var message = document.getElementById("ev-edit-log-message");
    fetch(API + "log?t=" + Date.now(), { credentials: "same-origin" }).then(function (r) {
      return r.json().then(function (data) { return { status: r.status, data: data }; });
    }).then(function (result) {
      if (result.status === 401) { message.innerHTML = 'Sign in to see the edit log. <a href="/edit" style="text-decoration:underline">Go to sign in</a>'; return; }
      var entries = (result.data && result.data.entries) || [];
      if (!entries.length) { message.textContent = "No edits have been saved yet."; return; }
      message.textContent = entries.length === 1 ? "1 edit, newest first." : entries.length + " edits, newest first.";
      var body = box.querySelector("tbody");
      entries.forEach(function (entry) {
        var row = document.createElement("tr");
        var when = new Date(entry.at);
        cell(row, isNaN(when) ? entry.at : when.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" }), "ev-log-when");
        var where = cell(row, "", "ev-log-where");
        var id = document.createElement("div");
        id.textContent = entry.textId;
        where.appendChild(id);
        if (entry.page) {
          var link = document.createElement("a");
          link.href = entry.page;
          link.textContent = "on " + entry.page;
          where.appendChild(link);
        }
        cell(row, entry.before === null ? "(not recorded)" : entry.before, entry.before === null ? "ev-log-muted" : "");
        cell(row, entry.after === null ? "(put back to the original wording)" : entry.after, entry.after === null ? "ev-log-muted" : "");
        body.appendChild(row);
      });
      box.querySelector("table").hidden = false;
    }).catch(function () { message.textContent = "Couldn't load the log. Check your connection and reload."; });
  }

  function start() {
    wireSignIn();
    showLog();
    sync();
    loadSaved();
    if (flagged()) {
      fetch(API + "session", { credentials: "same-origin" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
          if (data.editor) startEditing();
          else { try { localStorage.removeItem(FLAG); } catch (e) { /* ignore */ } }
        })
        .catch(function () {});
    }
    // Pages are swapped in without a reload, so watch for new content.
    var queued = false;
    new MutationObserver(function () {
      if (queued) return;
      queued = true;
      requestAnimationFrame(function () { queued = false; wireSignIn(); showLog(); sync(); });
    }).observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
