(function () {
  "use strict";

  var STORE_KEY = "campus-sos-alerts-v1";
  var MINE_KEY = "campus-sos-my-alert-v1";
  var alerts = load(STORE_KEY, []);
  var myAlertId = load(MINE_KEY, null);

  var $ = function (id) { return document.getElementById(id); };
  var form = $("sos-form");
  var list = $("alerts");
  var emptyMsg = $("empty");
  var summary = $("summary");
  var badge = $("open-count");
  var myStatus = $("my-status");

  // ---------- storage (falls back to memory if blocked) ----------
  function load(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) { return fallback; }
  }
  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(alerts));
      localStorage.setItem(MINE_KEY, JSON.stringify(myAlertId));
    } catch (e) { /* storage blocked: keep working in memory */ }
  }

  // ---------- tabs ----------
  var tabs = { student: $("tab-student"), responder: $("tab-responder") };
  var panels = { student: $("panel-student"), responder: $("panel-responder") };

  function showTab(name) {
    Object.keys(tabs).forEach(function (k) {
      var on = k === name;
      tabs[k].classList.toggle("active", on);
      tabs[k].setAttribute("aria-selected", String(on));
      panels[k].hidden = !on;
    });
  }
  tabs.student.addEventListener("click", function () { showTab("student"); });
  tabs.responder.addEventListener("click", function () { showTab("responder"); });

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function timeOf(ts) {
    return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }
  function label(status) {
    return { sent: "Sent", acknowledged: "Acknowledged", resolved: "Resolved" }[status];
  }
  function findAlert(id) {
    for (var i = 0; i < alerts.length; i++) if (alerts[i].id === id) return alerts[i];
    return null;
  }

  // ---------- student: send ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(form);
    var alert_ = {
      id: "a" + Date.now() + Math.floor(Math.random() * 1000),
      name: String(data.get("name") || "").trim() || "Student",
      type: data.get("type"),
      location: data.get("location"),
      note: String(data.get("note") || "").trim(),
      status: "sent",
      createdAt: Date.now(),
      updatedAt: Date.now()
    };
    alerts.unshift(alert_);
    myAlertId = alert_.id;
    save();
    form.reset();
    render();
  });

  // ---------- responder: act ----------
  list.addEventListener("click", function (e) {
    var btn = e.target.closest("button[data-act]");
    if (!btn) return;
    var a = findAlert(btn.getAttribute("data-id"));
    if (!a) return;
    a.status = btn.getAttribute("data-act") === "ack" ? "acknowledged" : "resolved";
    a.updatedAt = Date.now();
    save();
    render();
  });

  $("clear").addEventListener("click", function () {
    if (!alerts.length) return;
    if (!window.confirm("Remove all alerts from this prototype?")) return;
    alerts = [];
    myAlertId = null;
    save();
    render();
  });

  // ---------- render ----------
  function renderStudent() {
    var a = myAlertId ? findAlert(myAlertId) : null;
    if (!a) { myStatus.hidden = true; return; }
    var msg = {
      sent: "Your alert has been sent. A responder will see it on the desk.",
      acknowledged: "A responder has seen your alert and help is on the way.",
      resolved: "A responder marked this alert as resolved. Stay safe."
    }[a.status];
    myStatus.hidden = false;
    myStatus.innerHTML =
      "<h3>Your alert <span class=\"pill " + a.status + "\">" + label(a.status) + "</span></h3>" +
      "<p><strong>" + esc(a.type) + "</strong> at " + esc(a.location) + " &middot; " + timeOf(a.createdAt) + "</p>" +
      "<p>" + msg + "</p>";
  }

  function renderResponder() {
    var open = alerts.filter(function (a) { return a.status !== "resolved"; }).length;
    summary.textContent = alerts.length + " total, " + open + " open";
    badge.textContent = open;
    badge.hidden = open === 0;
    emptyMsg.hidden = alerts.length > 0;

    list.innerHTML = alerts.map(function (a) {
      var buttons = "";
      if (a.status === "sent") {
        buttons += "<button class=\"primary\" data-act=\"ack\" data-id=\"" + a.id + "\">Acknowledge</button>";
      }
      if (a.status !== "resolved") {
        buttons += "<button class=\"done\" data-act=\"resolve\" data-id=\"" + a.id + "\">Resolve</button>";
      }
      return "<li class=\"alert " + a.status + "\">" +
        "<div class=\"alert-top\"><span class=\"alert-type\">" + esc(a.type) + "</span>" +
        "<span class=\"pill " + a.status + "\">" + label(a.status) + "</span></div>" +
        "<div class=\"alert-meta\">" + esc(a.name) + " &middot; " + esc(a.location) + " &middot; " + timeOf(a.createdAt) + "</div>" +
        (a.note ? "<p class=\"alert-note\">" + esc(a.note) + "</p>" : "") +
        (buttons ? "<div class=\"actions\">" + buttons + "</div>" : "") +
        "</li>";
    }).join("");
  }

  function render() {
    renderStudent();
    renderResponder();
  }

  // Keep two open tabs of the same browser in sync (the full build uses Firebase for real cross-device sync).
  window.addEventListener("storage", function (e) {
    if (e.key === STORE_KEY) { alerts = load(STORE_KEY, []); render(); }
  });

  render();
})();
