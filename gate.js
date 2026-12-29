
/* MA Code entry gate: on the first visit the visitor picks "account" or "guest".
   Loaded on every page; skipped on login/set-password and for signed-in users. */
(function () {
  try {
    var BASE = "/Website-design-site-under-two-managements-A-M";
    var SEEN = "ma_gate_seen", GUEST = "ma_guest_mode";
    var path = location.pathname.replace(/\/+$/, "/");
    if (/\/login\/$/.test(path) || /\/set-password\/$/.test(path)) return;

    function ls(k) { try { return localStorage.getItem(k) === "1" || sessionStorage.getItem(k) === "1"; } catch (e) { return false; } }
    if (ls(SEEN) || ls(GUEST)) return;
    // signed-in visitor: a Supabase session token is already stored
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var key = localStorage.key(i) || "";
        if (key.indexOf("sb-") === 0 && key.indexOf("auth-token") > -1) return;
      }
    } catch (e) {}

    function open() {
      if (document.getElementById("ma-entry-gate")) return;
      try { sessionStorage.setItem(SEEN, "1"); } catch (e) {}

      var ov = document.createElement("div");
      ov.id = "ma-entry-gate";
      ov.setAttribute("role", "dialog");
      ov.setAttribute("aria-modal", "true");
      ov.setAttribute("aria-label", "أهلاً بيك في MA Code");
      ov.style.cssText = "position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;" +
        "padding:16px;background:rgba(7,6,11,.86);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);";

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
          '<a class="btn btn-primary" href="' + BASE + '/login?mode=login&next=' + encodeURIComponent(BASE + "/") + '" style="justify-content:center">تسجيل الدخول / إنشاء حساب</a>' +
          '<button type="button" class="btn btn-ghost" id="ma-gate-guest" style="justify-content:center">دخول كضيف</button>' +
        '</div>' +
        '<p class="small" style="color:var(--muted);margin:12px 0 0;font-size:.78rem">الضيف يقدر يتفرج على الموقع والديمو، لكن الطلب والملف الشخصي محتاجين حساب.</p>';

      ov.appendChild(card);
      document.body.appendChild(ov);
      try { document.documentElement.style.overflow = "hidden"; } catch (e) {}

      var guest = document.getElementById("ma-gate-guest");
      if (guest) guest.addEventListener("click", function () {
        try {
          localStorage.setItem(GUEST, "1"); localStorage.setItem(SEEN, "1");
          sessionStorage.setItem(GUEST, "1"); sessionStorage.setItem(SEEN, "1");
        } catch (e) {}
        document.documentElement.style.overflow = "";
        if (ov.parentNode) ov.parentNode.removeChild(ov);
      });
    }

    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", function () { setTimeout(open, 400); });
    } else {
      setTimeout(open, 400);
    }
  } catch (e) {}
})();
