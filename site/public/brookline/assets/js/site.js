/* Brookline Systems: site behavior */

/*
 * CONTACT FORM SETUP
 * Submissions are sent by Web3Forms (https://web3forms.com), so the
 * destination email address never appears in this site's code.
 * 1. Go to web3forms.com, enter the email that should receive requests,
 *    and they email you an Access Key.
 * 2. Paste that key below in place of YOUR_WEB3FORMS_ACCESS_KEY.
 * The key is safe to publish: it only lets this form send to that inbox.
 */
const FORM_CONFIG = {
  endpoint: "https://api.web3forms.com/submit",
  accessKey: "YOUR_WEB3FORMS_ACCESS_KEY",
  subjectPrefix: "Brookline Systems website",
  fromName: "Brookline Systems website"
};

(function () {
  // Year
  const yr = document.getElementById("yr");
  if (yr) yr.textContent = new Date().getFullYear();

  // Header shadow on scroll
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  links.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    links.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));

  // Reveal on scroll
  const items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(el => io.observe(el));
  } else {
    items.forEach(el => el.classList.add("in"));
  }

  // CTA buttons preselect demo or quote
  document.querySelectorAll("[data-intent]").forEach(btn => btn.addEventListener("click", () => {
    const value = btn.dataset.intent === "quote" ? "Quote" : "Live demo";
    const radio = document.querySelector(`input[name="request"][value="${value}"]`);
    if (radio) radio.checked = true;
  }));

  // Contact form
  const form = document.getElementById("lead-form");
  const status = form.querySelector(".form-status");
  const submit = form.querySelector("button[type=submit]");
  const submitLabel = submit.textContent;

  function show(kind, msg) {
    status.className = "form-status " + kind;
    status.textContent = msg;
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = form.elements["name"].value.trim();
    const email = form.elements["email"].value.trim();
    if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
      show("err", "Please add your name and a valid email so we can reply.");
      return;
    }
    if (form.elements["botcheck"].checked) return; // spam bot

    if (!FORM_CONFIG.accessKey || FORM_CONFIG.accessKey.startsWith("YOUR_")) {
      show("err", "The contact form isn't connected yet. Please check back soon.");
      console.warn("Set FORM_CONFIG.accessKey in assets/js/site.js");
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    delete data.botcheck;
    const payload = {
      access_key: FORM_CONFIG.accessKey,
      subject: `${FORM_CONFIG.subjectPrefix}: ${data.request} request from ${name}${data.organization ? " (" + data.organization + ")" : ""}`,
      from_name: FORM_CONFIG.fromName,
      replyto: email,
      ...data
    };

    submit.disabled = true;
    submit.textContent = "Sending...";
    try {
      const res = await fetch(FORM_CONFIG.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload)
      });
      const json = await res.json().catch(() => ({}));
      if (res.ok && json.success !== false) {
        form.reset();
        show("ok", "Thanks! Your request is in. We'll be in touch soon.");
      } else {
        show("err", "Something went wrong sending your request. Please try again in a moment.");
      }
    } catch (err) {
      show("err", "We couldn't reach the server. Please check your connection and try again.");
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });
})();

// Hide the floating "Questions?" button at the top of the page and while the contact form is on screen
(function () {
  const fab = document.querySelector(".ro-fab");
  const contact = document.getElementById("contact");
  if (!fab || !contact) return;
  let contactVisible = false;
  const update = () => fab.classList.toggle("hide", contactVisible || window.scrollY < 500);
  if ("IntersectionObserver" in window) {
    const fabObserver = new IntersectionObserver(([e]) => { contactVisible = e.isIntersecting; update(); }, { threshold: 0.15 });
    fabObserver.observe(contact);
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();

// Banner carousel on the Brookline page
(function () {
  const track = document.getElementById("bk-slides");
  if (!track) return;
  const slides = track.querySelectorAll(".bk-slide");
  const dots = document.querySelectorAll(".bk-dots button");
  const hero = track.closest(".bk-hero");
  let index = 0, timer = null, paused = false;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const go = (i) => {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: index * track.clientWidth });
  };
  const mark = () => {
    const i = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
    index = i;
    dots.forEach((d, n) => d.setAttribute("aria-selected", String(n === i)));
  };
  const start = () => { if (reduce) return; clearInterval(timer); timer = setInterval(() => { if (!paused && !document.hidden) go(index + 1); }, 7000); };

  track.addEventListener("scroll", () => window.requestAnimationFrame(mark), { passive: true });
  dots.forEach(d => d.addEventListener("click", () => { go(Number(d.dataset.i)); start(); }));
  hero.querySelectorAll(".bk-arrow").forEach(b => b.addEventListener("click", () => { go(index + Number(b.dataset.dir)); start(); }));
  hero.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { go(index + 1); start(); }
    if (e.key === "ArrowLeft") { go(index - 1); start(); }
  });
  hero.addEventListener("pointerenter", () => { paused = true; });
  hero.addEventListener("pointerleave", () => { paused = false; });
  hero.addEventListener("focusin", () => { paused = true; });
  hero.addEventListener("focusout", () => { paused = false; });
  window.addEventListener("resize", () => go(index));
  start();
})();
