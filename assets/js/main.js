// Alpha en Sanse — movimiento, carruseles, sesión interactiva, cuenta atrás y formulario

(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  // ---------- Cabecera: sombra al hacer scroll ----------
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 8); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // ---------- Aparición al hacer scroll ----------
  var reveals = document.querySelectorAll(".reveal");
  if (hasIO && !reduce) {
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); revealer.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { revealer.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  // ---------- Números que cuentan hacia arriba ----------
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var to = +el.getAttribute("data-count");
    var from = +(el.getAttribute("data-from") || 0);
    if (reduce || !hasIO) return;
    el.textContent = from;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var start = null, dur = 1500;
      var step = function (t) {
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(from + (to - from) * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
    io.observe(el);
  });

  // ---------- Carruseles automáticos ----------
  document.querySelectorAll("[data-carousel]").forEach(function (root) {
    var viewport = root.querySelector(".carousel__viewport");
    var track = root.querySelector(".carousel__track");
    var slides = [].slice.call(root.querySelectorAll(".carousel__slide"));
    var dotsWrap = root.querySelector(".carousel__dots");
    var toggle = root.querySelector("[data-toggle]");
    var fade = root.classList.contains("carousel--fade");
    var labels = dotsWrap.classList.contains("carousel__dots--labels");
    var interval = +(root.getAttribute("data-interval") || 5000);
    var index = 0;
    var playing = !reduce;
    var hover = false, focus = false, visible = true;

    root.style.setProperty("--interval", interval + "ms");

    slides.forEach(function (s, k) {
      s.setAttribute("role", "group");
      s.setAttribute("aria-roledescription", "diapositiva");
      s.setAttribute("aria-label", (k + 1) + " de " + slides.length);
    });

    var dots = slides.map(function (s, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "carousel__dot";
      var name = s.getAttribute("data-label") || "Diapositiva " + (k + 1);
      if (labels) b.textContent = name;
      else b.setAttribute("aria-label", name);
      b.addEventListener("click", function () { go(k, true); });
      // La barra de progreso marca el tiempo: al llenarse, pasa a la siguiente
      b.addEventListener("animationend", function () { if (playing && k === index) go(index + 1); });
      dotsWrap.appendChild(b);
      return b;
    });

    function state() {
      root.classList.toggle("is-stopped", !playing);
      root.classList.toggle("is-paused", hover || focus || !visible);
      if (toggle) toggle.setAttribute("aria-label", playing ? "Pausar el pase automático" : "Reanudar el pase automático");
    }

    function render() {
      slides.forEach(function (s, k) {
        var on = k === index;
        s.classList.toggle("is-active", on);
        s.setAttribute("aria-hidden", on ? "false" : "true");
        s.inert = !on;
      });
      if (!fade) track.style.transform = "translateX(" + (-100 * index) + "%)";
      dots.forEach(function (d, k) {
        d.classList.remove("is-current");
        if (k === index) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
      void dots[index].offsetWidth; // reinicia la barra de progreso
      dots[index].classList.add("is-current");
    }

    function go(k, byUser) {
      index = (k + slides.length) % slides.length;
      if (byUser) viewport.setAttribute("aria-live", "polite");
      render();
    }

    var prev = root.querySelector("[data-prev]");
    var next = root.querySelector("[data-next]");
    if (prev) prev.addEventListener("click", function () { go(index - 1, true); });
    if (next) next.addEventListener("click", function () { go(index + 1, true); });
    if (toggle) toggle.addEventListener("click", function () {
      playing = !playing;
      if (playing) viewport.setAttribute("aria-live", "off");
      state();
      render();
    });

    root.addEventListener("mouseenter", function () { hover = true; state(); });
    root.addEventListener("mouseleave", function () { hover = false; state(); });
    root.addEventListener("focusin", function () { focus = true; state(); });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) { focus = false; state(); } });
    root.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(index - 1, true); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(index + 1, true); }
    });

    // Deslizar con el dedo
    var startX = null;
    viewport.addEventListener("pointerdown", function (e) { startX = e.clientX; });
    viewport.addEventListener("pointerup", function (e) {
      if (startX === null) return;
      var dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), true);
    });

    // Solo avanza cuando se ve en pantalla
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        state();
      }, { threshold: 0.35 }).observe(root);
    }

    state();
    render();
  });

  // ---------- Sesión interactiva: Comida, Charla, Debate ----------
  document.querySelectorAll("[data-session]").forEach(function (root) {
    var tabs = [].slice.call(root.querySelectorAll("[role=tab]"));
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    var fill = root.querySelector(".session__fill");

    function select(k, moveFocus) {
      tabs.forEach(function (t, j) {
        var on = j === k;
        t.setAttribute("aria-selected", on ? "true" : "false");
        t.tabIndex = on ? 0 : -1;
        t.classList.toggle("is-done", j < k);
        panels[j].hidden = !on;
      });
      if (fill) fill.style.transform = "scaleX(" + (k / (tabs.length - 1)) + ")";
      if (moveFocus) tabs[k].focus();
    }

    tabs.forEach(function (t, k) {
      t.addEventListener("click", function () { select(k); });
      t.addEventListener("keydown", function (e) {
        var n = { ArrowRight: k + 1, ArrowLeft: k - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (n === undefined) return;
        e.preventDefault();
        select((n + tabs.length) % tabs.length, true);
      });
    });

    root.querySelectorAll("[data-goto]").forEach(function (b) {
      b.addEventListener("click", function () { select(+b.getAttribute("data-goto"), true); });
    });

    // Deslizar sobre la foto para pasar de un momento a otro
    panels.forEach(function (p, k) {
      var x = null;
      p.addEventListener("pointerdown", function (e) { x = e.clientX; });
      p.addEventListener("pointerup", function (e) {
        if (x === null) return;
        var dx = e.clientX - x;
        x = null;
        if (Math.abs(dx) > 40) select(Math.max(0, Math.min(tabs.length - 1, k + (dx < 0 ? 1 : -1))));
      });
    });

    select(0);
  });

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
    var set = function (el, value) {
      if (el.textContent === value) return;
      el.textContent = value;
      if (reduce) return;
      el.classList.remove("tick");
      void el.offsetWidth;
      el.classList.add("tick");
    };
    var timer;
    var tick = function () {
      var diff = Math.max(0, target - Date.now());
      var sec = Math.floor(diff / 1000);
      set(parts.d, String(Math.floor(sec / 86400)));
      set(parts.h, String(Math.floor((sec % 86400) / 3600)).padStart(2, "0"));
      set(parts.m, String(Math.floor((sec % 3600) / 60)).padStart(2, "0"));
      set(parts.s, String(sec % 60).padStart(2, "0"));
      if (diff === 0) {
        box.hidden = true;
        if (done) done.hidden = false;
        clearInterval(timer);
      }
    };
    timer = setInterval(tick, 1000);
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
    if (endpoint.indexOf("https://script.google.com/") !== 0) {
      ko.hidden = false;
      ko.querySelector("p").textContent =
        "El formulario todavía no está conectado a un correo. Escríbenos directamente mientras lo activamos.";
      return;
    }

    button.disabled = true;
    button.textContent = "Enviando…";

    // Se envía como formulario normal; el script de Google guarda la fila y avisa por correo
    fetch(endpoint, {
      method: "POST",
      body: new URLSearchParams(new FormData(form))
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok) throw new Error(data.error || "error");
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
