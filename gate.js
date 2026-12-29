
/* MA Code entry gate: the visitor must pick "account" or "guest" before using the
   site. Runs on every page; nothing behind the gate is interactive until the
   choice is stored. */
(function () {
  try {
    var BASE = "/Website-design-site-under-two-managements-A-M";
    var SEEN = "ma_gate_seen", GUEST = "ma_guest_mode", TO_LOGIN = "ma_gate_to_login";
    var path = location.pathname;

    function get(k, store) { try { return (store || localStorage).getItem(k); } catch (e) { return null; } }
    function has(k) { return get(k) === "1" || get(k, sessionStorage) === "1"; }

    var signedIn = false;
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i) || "";
        if (key.indexOf("sb-") === 0 && key.indexOf("auth-token") > -1) { signedIn = true; break; }
      }
    } catch (e) {}
    var decided = signedIn || has(GUEST) || has(SEEN);

    var isLogin = /\/login\/?$/.test(path);
    var isSetPw = /\/set-password\/?$/.test(path);

    // the login page is only reachable through the gate button
    if (isLogin && !decided && get(TO_LOGIN, sessionStorage) !== "1") {
      location.replace(BASE + "/");
      return;
    }
    // way back from the login page: enter as guest, or return to the gate
    if (isLogin) {
      function addBackBar() {
        if (document.getElementById("ma-login-back")) return;
        var bar = document.createElement("div");
        bar.id = "ma-login-back";
        bar.style.cssText = "position:fixed;left:0;right:0;top:calc(var(--header-h,64px) + 10px);z-index:9998;display:flex;" +
          "gap:10px;justify-content:center;padding:0 14px;pointer-events:none;";
        bar.innerHTML =
          '<button type="button" class="btn btn-ghost btn-sm" id="ma-login-guest" style="pointer-events:auto;background:rgba(20,17,31,.92);border-color:rgba(232,193,90,.5)">دخول كضيف</button>' +
          '<a class="btn btn-ghost btn-sm" id="ma-login-back-btn" href="' + BASE + '/" style="pointer-events:auto;background:rgba(20,17,31,.92)">رجوع للحاجز</a>';
        document.body.appendChild(bar);
        var g = document.getElementById("ma-login-guest");
        if (g) g.addEventListener("click", function () {
          try {
            localStorage.setItem(GUEST, "1"); localStorage.setItem(SEEN, "1");
            sessionStorage.setItem(GUEST, "1"); sessionStorage.setItem(SEEN, "1");
          } catch (e) {}
          location.href = BASE + "/";
        });
      }
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { setTimeout(addBackBar, 300); });
      } else { setTimeout(addBackBar, 300); }
      return;
    }
    if (decided || isSetPw) return;

    function open() {
      if (document.getElementById("ma-entry-gate")) return;

      var ov = document.createElement("div");
      ov.id = "ma-entry-gate";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "أهلاً بيك في MA Code");
      ov.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;" +
        "padding:16px;background:rgba(7,6,11,.9);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);" +
        "overflow:auto;overscroll-behavior:contain;";

      var card = document.createElement("div");
      card.className = "modal";
      card.style.cssText = "max-width:420px;width:100%;text-align:center;";
      card.innerHTML =
        '<div style="display:flex;justify-content:center;margin-bottom:14px">' +
          '<img src="' + BASE + '/icons/logo-192.png" alt="MA Code" width="72" height="72" ' +
          'style="width:72px;height:72px;border-radius:50%;border:2px solid rgba(212,175,55,.92);box-shadow:0 6px 20px -8px rgba(212,175,55,.7)">' +
        '</div>' +
        '<h3 style="margin:0 0 8px;font-size:1.15rem">أهلاً بيك في MA Code</h3>' +
        '<p style="color:var(--text-2);line-height:1.8;margin:0 0 6px">عندك حساب؟ سجّل دخولك عشان تطلب وتتابع طلباتك وتوصلك إشعاراتها — أو كمّل كضيف وشوف الموقع الأول.</p>' +
        '<div class="modal-actions" style="flex-direction:column">' +
          '<a class="btn btn-primary" id="ma-gate-account" href="' + BASE + '/login?mode=login&next=' + encodeURIComponent(BASE + "/") + '" style="justify-content:center">تسجيل الدخول / إنشاء حساب</a>' +
          '<button type="button" class="btn btn-ghost" id="ma-gate-guest" style="justify-content:center">دخول كضيف</button>' +
        '</div>' +
        '<p class="small" style="color:var(--muted);margin:12px 0 0;font-size:.78rem">الضيف يقدر يتفرج على الموقع والديمو، لكن الطلب والملف الشخصي محتاجين حساب.</p>';

      ov.appendChild(card);
      document.body.appendChild(ov);

      // freeze everything behind the gate
      var locked = [];
      var kids = document.body.children;
      for (var j = 0; j < kids.length; j++) {
        var el = kids[j];
        if (el === ov) continue;
        if (!el.hasAttribute("inert")) { el.setAttribute("inert", ""); locked.push(el); }
      }
      try { document.documentElement.style.overflow = "hidden"; } catch (e) {}
      var prevFocus = document.activeElement;
      try { document.getElementById("ma-gate-account").focus({ preventScroll: true }); } catch (e) {}

      function unlock() {
        for (var k = 0; k < locked.length; k++) locked[k].removeAttribute("inert");
        document.documentElement.style.overflow = "";
        if (ov.parentNode) ov.parentNode.removeChild(ov);
        if (prevFocus && prevFocus.focus) { try { prevFocus.focus({ preventScroll: true }); } catch (e) {} }
      }

      var acc = document.getElementById("ma-gate-account");
      if (acc) acc.addEventListener("click", function () {
        try { sessionStorage.setItem(TO_LOGIN, "1"); } catch (e) {}
      });

      var guest = document.getElementById("ma-gate-guest");
      if (guest) guest.addEventListener("click", function () {
        try {
          localStorage.setItem(GUEST, "1"); localStorage.setItem(SEEN, "1");
          sessionStorage.setItem(GUEST, "1"); sessionStorage.setItem(SEEN, "1");
        } catch (e) {}
        unlock();
      });

      // a stored decision appearing from elsewhere (e.g. login in another tab) closes it
      window.addEventListener("storage", function (ev) {
        if (ev.key === GUEST || ev.key === SEEN) { if (has(GUEST) || has(SEEN)) unlock(); }
      });
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { setTimeout(open, 300); });
    } else {
      setTimeout(open, 300);
    }
  } catch (e) {}
})();
