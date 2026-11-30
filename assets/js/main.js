// Alpha en Sanse — cuenta atrás y formulario de inscripción

(function () {
  // ---------- Cuenta atrás ----------
  var box = document.querySelector("[data-countdown]");
  if (box) {
    var target = new Date(box.getAttribute("data-countdown")).getTime();
    var parts = {
      d: box.querySelector("[data-d]"),
      h: box.querySelector("[data-h]"),
      m: box.querySelector("[data-m]"),
      s: box.querySelector("[data-s]")
    };
    var done = document.querySelector("[data-countdown-done]");

    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var sec = Math.floor(diff / 1000);
      parts.d.textContent = Math.floor(sec / 86400);
      parts.h.textContent = String(Math.floor((sec % 86400) / 3600)).padStart(2, "0");
      parts.m.textContent = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
      parts.s.textContent = String(sec % 60).padStart(2, "0");
      if (diff === 0) {
        box.hidden = true;
        if (done) done.hidden = false;
        clearInterval(timer);
      }
    };
    var timer = setInterval(tick, 1000);
    tick();
  }

  // ---------- Formulario ----------
  var form = document.querySelector("[data-signup]");
  if (!form) return;

  var ok = document.querySelector("[data-status-ok]");
  var ko = document.querySelector("[data-status-error]");
  var button = form.querySelector("button[type=submit]");

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    ok.hidden = true;
    ko.hidden = true;

    var endpoint = form.getAttribute("data-endpoint") || "";
    if (endpoint.indexOf("TU_CORREO") !== -1) {
      ko.hidden = false;
      ko.querySelector("p").textContent =
        "El formulario todavía no está conectado a un correo. Escríbenos directamente mientras lo activamos.";
      return;
    }

    button.disabled = true;
    button.textContent = "Enviando…";

    fetch(endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(form)
    })
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        form.reset();
        form.hidden = true;
        ok.hidden = false;
        ok.scrollIntoView({ behavior: "smooth", block: "center" });
      })
      .catch(function () {
        ko.hidden = false;
      })
      .finally(function () {
        button.disabled = false;
        button.textContent = "Enviar mensaje";
      });
  });
})();
