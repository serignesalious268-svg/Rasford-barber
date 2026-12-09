/* ==========================================================================
   RASFORD BARBER — main.js
   Dark/Light mode, menu mobile, compteurs animés, révélation au scroll
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- Thème sombre / clair ---------- */
  const root = document.documentElement;
  const THEME_KEY = "rasford-theme";
  const toggleBtn = document.querySelector("[data-theme-toggle]");

  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", theme === "light");
  }

  const savedTheme =
    localStorage.getItem(THEME_KEY) ||
    (window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark");
  applyTheme(savedTheme);

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  /* ---------- Menu mobile ---------- */
  const burger = document.querySelector("[data-nav-burger]");
  const navLinks = document.querySelector("[data-nav-links]");
  if (burger && navLinks) {
    burger.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      burger.setAttribute("aria-expanded", isOpen);
    });
    navLinks.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => navLinks.classList.remove("open"))
    );
  }

  /* ---------- Compteurs animés ---------- */
  const counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    const animateCounter = (el) => {
      const target = parseFloat(el.getAttribute("data-count"));
      const decimals = el.getAttribute("data-decimals") ? parseInt(el.getAttribute("data-decimals"), 10) : 0;
      const suffix = el.getAttribute("data-suffix") || "";
      const duration = 1400;
      const start = performance.now();

      function tick(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
        const value = target * eased;
        el.textContent = value.toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    };

    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ---------- Révélation au scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Année dans le footer ---------- */
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
/* ==========================================================================
   RASFORD BARBER — reservation.js
   Source unique des prestations + logique de réservation avec ticket
   ========================================================================== */

(function () {
  "use strict";

  /* -----------------------------------------------------------------
     CONFIG — modifie librement les prestations, durées et tarifs ici.
     Tout le tableau des tarifs ET le menu du formulaire sont générés
     automatiquement à partir de cette liste : une seule source à jour.
  ----------------------------------------------------------------- */
  const CURRENCY = "FCFA"; // ex: "FCFA", "€", "MAD"...
  const SERVICES = [
    { id: "coupe-classique", name: "Coupe classique",       price: 2000, duration: "30 min" },
    { id: "coupe-degrade",   name: "Coupe dégradée / fade", price: 2500, duration: "40 min" },
    { id: "taille-barbe",    name: "Taille de barbe",       price: 1500, duration: "20 min" },
    { id: "coupe-barbe",     name: "Coupe + Barbe",         price: 3500, duration: "55 min" },
    { id: "soin-visage",     name: "Soin du visage",        price: 2000, duration: "25 min" },
    { id: "coloration",      name: "Coloration",            price: 3000, duration: "45 min" },
  ];

  /* ---------- Rendu du tableau des tarifs ---------- */
  const priceTableBody = document.querySelector("[data-price-table]");
  if (priceTableBody) {
    priceTableBody.innerHTML = SERVICES.map(
      (s) => `
      <tr>
        <td>${s.name}</td>
        <td>${s.duration}</td>
        <td class="amount">${s.price} ${CURRENCY}</td>
      </tr>`
    ).join("");
  }

  /* ---------- Rendu du menu déroulant du formulaire ---------- */
  const serviceSelect = document.querySelector("[data-service-select]");
  if (serviceSelect) {
    serviceSelect.innerHTML =
      `<option value="" disabled selected>Choisissez une prestation</option>` +
      SERVICES.map(
        (s) => `<option value="${s.id}">${s.name} — ${s.price} ${CURRENCY} (${s.duration})</option>`
      ).join("");
  }

  /* ---------- Date minimum = aujourd'hui ---------- */
  const dateInput = document.querySelector("[data-date-input]");
  if (dateInput) {
    dateInput.min = new Date().toISOString().split("T")[0];
  }

  /* ---------- Génération du numéro de ticket ---------- */
  function generateTicketId() {
    const now = new Date();
    const stamp = now.toISOString().slice(2, 10).replace(/-/g, "");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `RB-${stamp}-${rand}`;
  }

  /* ---------- Soumission du formulaire ---------- */
  const form = document.querySelector("[data-booking-form]");
  const ticketPanel = document.querySelector("[data-ticket-panel]");
  const ticketPlaceholder = document.querySelector("[data-ticket-placeholder]");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = form.querySelector("#full-name").value.trim();
      const phone = form.querySelector("#phone").value.trim();
      const serviceId = serviceSelect.value;
      const date = dateInput.value;
      const time = form.querySelector("#time").value;
      const notes = form.querySelector("#notes").value.trim();

      if (!name || !phone || !serviceId || !date || !time) {
        return;
      }

      const service = SERVICES.find((s) => s.id === serviceId);
      const ticketId = generateTicketId();

      const reservation = {
        ticketId,
        name,
        phone,
        service: service.name,
        price: service.price,
        duration: service.duration,
        date,
        time,
        notes,
        createdAt: new Date().toISOString(),
        status: "En attente de confirmation",
      };

      // Sauvegarde locale (visible par le salon depuis cet appareil / navigateur)
      const stored = JSON.parse(localStorage.getItem("rasford_reservations") || "[]");
      stored.push(reservation);
      localStorage.setItem("rasford_reservations", JSON.stringify(stored));

      renderTicket(reservation);
      form.reset();
    });
  }

  function formatDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function renderTicket(r) {
    if (!ticketPanel) return;
    if (ticketPlaceholder) ticketPlaceholder.classList.add("hidden");

    ticketPanel.innerHTML = `
      <div class="ticket" data-ticket>
        <div class="ticket-head">
          <div>
            <div class="eyebrow">Ticket de réservation</div>
            <div class="ticket-id">${r.ticketId}</div>
          </div>
          <span class="ticket-status">${r.status}</span>
        </div>
        <div class="ticket-row"><span>Client</span><span>${escapeHtml(r.name)}</span></div>
        <div class="ticket-row"><span>Téléphone</span><span>${escapeHtml(r.phone)}</span></div>
        <div class="ticket-row"><span>Prestation</span><span>${r.service}</span></div>
        <div class="ticket-row"><span>Durée estimée</span><span>${r.duration}</span></div>
        <div class="ticket-row"><span>Date</span><span>${formatDate(r.date)}</span></div>
        <div class="ticket-row"><span>Heure</span><span>${r.time}</span></div>
        ${r.notes ? `<div class="ticket-row"><span>Note</span><span>${escapeHtml(r.notes)}</span></div>` : ""}
        <div class="ticket-row" style="border-top:1px dashed var(--border);margin-top:10px;padding-top:14px;">
          <span>Total</span><span style="font-family:var(--font-display);font-size:1.2rem;color:var(--gold);">${r.price} ${CURRENCY}</span>
        </div>
        <p class="form-note">Présentez ce ticket (écran ou impression) à votre arrivée au salon. Vous recevrez également une confirmation par téléphone.</p>
        <div style="display:flex;gap:12px;margin-top:18px;flex-wrap:wrap;">
          <button class="btn btn-primary" type="button" data-print-ticket>Imprimer le ticket</button>
          <button class="btn btn-ghost" type="button" data-new-ticket>Nouvelle réservation</button>
        </div>
      </div>
    `;

    ticketPanel.querySelector("[data-print-ticket]").addEventListener("click", () => window.print());
    ticketPanel.querySelector("[data-new-ticket]").addEventListener("click", () => {
      ticketPanel.innerHTML = "";
      if (ticketPlaceholder) ticketPlaceholder.classList.remove("hidden");
    });
  }

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
  }
})();
/* ==========================================================================
   RASFORD BARBER — contact.js
   Envoie le formulaire de contact au salon via Formspree (formspree.io).

   ⚠️ ÉTAPE OBLIGATOIRE POUR QUE LE FORMULAIRE FONCTIONNE :
   1. Va sur https://formspree.io et crée un compte gratuit avec l'email
      du salon (contact@rasfordbarber.com).
   2. Crée un nouveau formulaire ("+ New Form"), Formspree te donne une
      URL du type : https://formspree.io/f/xxxxabcd
   3. Colle cette URL ci-dessous à la place de "FORMSPREE_ENDPOINT".
   Sans cette étape, le formulaire affichera un message d'erreur et
   proposera d'envoyer par email classique à la place.
   ========================================================================== */

(function () {
  "use strict";

  const FORMSPREE_ENDPOINT = "FORMSPREE_ENDPOINT"; // <-- remplace par ton URL Formspree
  const FALLBACK_EMAIL = "contact@rasfordbarber.com";

  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const msgBox = document.querySelector("[data-form-msg]");
  const submitBtn = document.querySelector("[data-submit-btn]");

  function showMessage(text, type) {
    msgBox.textContent = text;
    msgBox.className = "form-msg " + type;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.querySelector("#c-name").value.trim();
    const email = form.querySelector("#c-email").value.trim();
    const phone = form.querySelector("#c-phone").value.trim();
    const message = form.querySelector("#c-message").value.trim();

    if (!name || !email || !message) {
      showMessage("Merci de remplir tous les champs obligatoires.", "err");
      return;
    }

    if (FORMSPREE_ENDPOINT === "FORMSPREE_ENDPOINT") {
      // Formspree non configuré : on propose l'email classique en secours.
      const subject = encodeURIComponent("Message depuis le site — " + name);
      const body = encodeURIComponent(
        `Nom : ${name}\nEmail : ${email}\nTéléphone : ${phone || "-"}\n\n${message}`
      );
      showMessage(
        "Formulaire pas encore connecté (voir js/contact.js). Ouverture de votre messagerie en secours...",
        "err"
      );
      window.location.href = `mailto:${FALLBACK_EMAIL}?subject=${subject}&body=${body}`;
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Envoi en cours...";

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new FormData(form),
      });

      if (response.ok) {
        showMessage("Message envoyé ! Le salon vous répondra rapidement.", "ok");
        form.reset();
      } else {
        showMessage("Une erreur est survenue. Réessayez ou appelez le salon directement.", "err");
      }
    } catch (err) {
      showMessage("Connexion impossible. Vérifiez votre réseau et réessayez.", "err");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Envoyer le message";
    }
  });
})();ès