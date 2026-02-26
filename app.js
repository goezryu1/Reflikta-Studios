(function () {
  const $ = (q, root = document) => root.querySelector(q);
  const $$ = (q, root = document) => Array.from(root.querySelectorAll(q));

  const bar = $(".scroll-progress");
  const onScroll = () => {
    const h = document.documentElement;
    const max = (h.scrollHeight - h.clientHeight) || 1;
    const pct = (h.scrollTop / max) * 100;
    if (bar) bar.style.width = pct.toFixed(2) + "%";
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const nav = $("header nav");
  const btn = $(".menu-btn");
  if (btn && nav) {
    btn.addEventListener("click", () => {
      nav.classList.toggle("open");
      const expanded = nav.classList.contains("open");
      btn.setAttribute("aria-expanded", expanded ? "true" : "false");
    });

    $$("a", nav).forEach(a => {
      a.addEventListener("click", () => nav.classList.remove("open"));
    });

    document.addEventListener("click", (e) => {
      if (!nav.classList.contains("open")) return;
      const isInside = nav.contains(e.target) || btn.contains(e.target);
      if (!isInside) nav.classList.remove("open");
    });
  }

  const path = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  $$("header nav a").forEach(a => {
    const href = (a.getAttribute("href") || "").toLowerCase();
    if (href === path) a.classList.add("active");
  });

  const revealEls = $$("[data-reveal]");
  if ("IntersectionObserver" in window && revealEls.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(ent => {
        if (ent.isIntersecting) {
          ent.target.classList.add("revealed");
          io.unobserve(ent.target);
        }
      });
    }, { threshold: 0.14 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add("revealed"));
  }

  const modal = $("#gameModal");
  const modalTitle = $("#gameModalTitle");
  const modalDesc = $("#gameModalDesc");
  const modalKV = $("#gameModalKV");
  const closeModal = () => modal && modal.classList.remove("show");

  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target.matches(".modal-backdrop") || e.target.closest(".modal-close")) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });

    $$(".js-game").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest("[data-game]");
        if (!card) return;

        const data = {
          title: card.getAttribute("data-title") || "Untitled",
          desc: card.getAttribute("data-desc") || "No description yet.",
          status: card.getAttribute("data-status") || "In development",
          genre: card.getAttribute("data-genre") || "—",
          platform: card.getAttribute("data-platform") || "—",
          release: card.getAttribute("data-release") || "TBA",
        };

        if (modalTitle) modalTitle.textContent = data.title;
        if (modalDesc) modalDesc.textContent = data.desc;

        if (modalKV) {
          modalKV.innerHTML = `
            <div><span>Status</span><b>${escapeHTML(data.status)}</b></div>
            <div><span>Genre</span><b>${escapeHTML(data.genre)}</b></div>
            <div><span>Platform</span><b>${escapeHTML(data.platform)}</b></div>
            <div><span>Release</span><b>${escapeHTML(data.release)}</b></div>
          `;
        }

        modal.classList.add("show");
      });
    });
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[m])
    );
  }

  const form = $("#contactForm");
  const notice = $("#formNotice");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();

      const name = ($("#name")?.value || "").trim();
      const email = ($("#email")?.value || "").trim();
      const subject = ($("#subject")?.value || "").trim();
      const message = ($("#message")?.value || "").trim();

      const errors = [];
      if (name.length < 2) errors.push("Please enter your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push("Please enter a valid email.");
      if (subject.length < 3) errors.push("Please enter a subject.");
      if (message.length < 10) errors.push("Message must be at least 10 characters.");

      if (errors.length) {
        showNotice(errors.join(" "), true);
        return;
      }

      const to = form.getAttribute("data-to") || "refliktastudios@example.com";
      const body =
        `Name: ${name}\nEmail: ${email}\n\n${message}\n\n— sent from Reflikta Studios website`;

      const mailto = `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent("[Website] " + subject)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailto;

      showNotice("Opening your email app… If it didn’t open, check your browser settings.", false);
      form.reset();
    });
  }

  function showNotice(msg, isError) {
    if (!notice) return;
    notice.textContent = msg;
    notice.classList.add("show");
    notice.classList.toggle("err", !!isError);
  }
})();
