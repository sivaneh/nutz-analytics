!function(){"use strict";

var scriptEl = document.currentScript;
var endpoint = scriptEl.getAttribute("data-api") || 
  new URL(scriptEl.src).origin + "/api/event";
var domain = scriptEl.getAttribute("data-domain");
var allowLocal = scriptEl.hasAttribute("data-local");

var sessionKey = "plsbl_sid_" + domain;
var lastActivityKey = "plsbl_la_" + domain;
var SESSION_TIMEOUT = 30 * 60 * 1000;

function getSessionId() {
  try {
    var stored = sessionStorage.getItem(sessionKey);
    var lastActivity = parseInt(sessionStorage.getItem(lastActivityKey) || "0");
    var now = Date.now();
    if (stored && (now - lastActivity) < SESSION_TIMEOUT) {
      sessionStorage.setItem(lastActivityKey, String(now));
      return stored;
    }
    var sid = Math.random().toString(36).substring(2) + Date.now().toString(36);
    sessionStorage.setItem(sessionKey, sid);
    sessionStorage.setItem(lastActivityKey, String(now));
    return sid;
  } catch(e) {
    return Math.random().toString(36).substring(2) + Date.now().toString(36);
  }
}

function send(eventName, options) {
  if (!domain) { console.warn("[Analytics] No data-domain"); return; }

  if (!allowLocal) {
    if (/^localhost$|^127(\.[0-9]+){0,2}\.[0-9]+$|^\[::1?\]$/.test(location.hostname) || 
        location.protocol === "file:") {
      console.warn("[Analytics] Ignoring: localhost (add data-local to allow)");
      return;
    }
  }

  if (window._phantom || window.__nightmare || window.navigator.webdriver || window.Cypress) {
    if (!window.__plausible) return;
  }

  try { if (localStorage.plausible_ignore === "true") return; } catch(e) {}

  var payload = {
    n: eventName,
    u: (options && options.url) || location.href,
    d: domain,
    r: document.referrer || null,
    sid: getSessionId(),
    w: window.innerWidth
  };

  if (options && options.props) payload.p = options.props;

  if (window.fetch) {
    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      keepalive: true,
      body: JSON.stringify(payload)
    }).then(function(r) {
      console.debug("[Analytics]", eventName, "->", r.status);
      options && options.callback && options.callback({ status: r.status });
    }).catch(function(e) {
      console.debug("[Analytics] failed:", e);
      options && options.callback && options.callback({ error: e });
    });
  } else {
    var r = new XMLHttpRequest();
    r.open("POST", endpoint, true);
    r.setRequestHeader("Content-Type", "text/plain");
    r.send(JSON.stringify(payload));
  }
}

var engagementStart = Date.now();
var maxScrollDepth = 0;
var docHeight = 0;

function getDocHeight() {
  var b = document.body || {}, e = document.documentElement || {};
  return Math.max(b.scrollHeight||0, b.offsetHeight||0, b.clientHeight||0, e.scrollHeight||0, e.offsetHeight||0, e.clientHeight||0);
}

docHeight = getDocHeight();
window.addEventListener("load", function() { docHeight = getDocHeight(); });
document.addEventListener("scroll", function() {
  docHeight = getDocHeight();
  var e = document.documentElement || {};
  var vh = window.innerHeight || e.clientHeight || 0;
  var st = window.scrollY || e.scrollTop || (document.body||{}).scrollTop || 0;
  var d = docHeight <= vh ? 100 : Math.min(Math.round(((st + vh) / docHeight) * 100), 100);
  if (d > maxScrollDepth) maxScrollDepth = d;
});

document.addEventListener("visibilitychange", function() {
  if (document.visibilityState === "hidden") {
    var time = Date.now() - engagementStart;
    if (time >= 1000) send("engagement", { props: { sd: maxScrollDepth, e: time } });
  }
});

var lastPage;
function trackPageview() {
  if (lastPage === location.pathname) return;
  lastPage = location.pathname;
  send("pageview");
}

trackPageview();

var origPushState = history.pushState;
if (origPushState) {
  history.pushState = function() {
    origPushState.apply(this, arguments);
    trackPageview();
  };
  window.addEventListener("popstate", trackPageview);
}

window.plausible = send;
var q = (window.plausible && window.plausible.q) || [];
for (var i = 0; i < q.length; i++) send.apply(this, q[i]);

}();
