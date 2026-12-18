(() => {
  const root = document.documentElement;
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => document.querySelectorAll(selector);
  const system = matchMedia("(prefers-color-scheme: dark)");
  let manualTheme = false;
  try {
    manualTheme = ["dark", "light"].includes(localStorage.getItem("theme"));
  } catch {}
  function remember(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  }
  function applyTheme(mode) {
    root.dataset.theme = mode;
    $('meta[name="theme-color"]')?.setAttribute(
      "content",
      getComputedStyle(root).getPropertyValue("--bg").trim(),
    );
    all("[data-mode]").forEach((button) =>
      button.setAttribute("aria-pressed", button.dataset.mode === mode),
    );
  }
  system.addEventListener("change", (event) => {
    if (!manualTheme) applyTheme(event.matches ? "dark" : "light");
  });
  function translate(container) {
    const lang = root.lang;
    container.querySelectorAll("[data-en]").forEach((element) => {
      element.dataset.ru ??= element.textContent.trim();
      element.textContent = element.dataset[lang];
    });
    container.querySelectorAll("[data-label]").forEach((button) => {
      button.dataset.ru ??= button.title;
      button.title = lang === "en" ? button.dataset.label : button.dataset.ru;
      button.setAttribute("aria-label", button.title);
    });
    container
      .querySelectorAll(".lang button")
      .forEach((button) =>
        button.setAttribute("aria-pressed", button.lang === lang),
      );
  }
  function applyLanguage(lang) {
    root.lang = lang;
    const en = lang === "en";
    const name = en ? "Dmitrii Seitsman" : "Дмитрий Сейцман";
    translate(document);
    if ($(".home-page")) {
      document.title =
        name + (en ? " — iOS & Web Developer" : " — iOS и веб-разработчик");
      $(".portrait img").alt = name;
      all(".hardware img").forEach((img) => {
        img.src = img
          .getAttribute("src")
          .replace(/_(ru|en)\.webp$/, "_" + lang + ".webp");
      });
      all("#diploma-link, .diploma").forEach(
        (link) => (link.href = "diplomas/diploma_" + lang + ".pdf"),
      );
      const preview = $("#diploma-preview");
      preview.alt = en
        ? "Yandex Practicum certificate"
        : "Диплом Яндекс Практикума";
      preview.height = en ? 572 : 681;
      preview.src = "diplomas/diploma_" + lang + "_preview.jpg";
    }
    $("#footer").textContent = "© " + new Date().getFullYear() + " " + name;
    $(".portfolio-tabs")?.setAttribute(
      "aria-label",
      en ? "Platform" : "Платформа",
    );
    $(".services-tabs")?.setAttribute(
      "aria-label",
      en ? "Service type" : "Направление",
    );
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang } }));
  }
  // Keep the header on the same release as this script, including its build ID.
  const scriptURL = new URL(document.currentScript.src);
  const headerURL = new URL("header.html", scriptURL);
  headerURL.search = scriptURL.search;

  async function header() {
    const host = document.createElement("div");
    host.className = "header-slot";
    document.body.prepend(host);
    try {
      const response = await fetch(headerURL, { cache: "no-cache" });
      if (!response.ok) throw Error(response.status);
      host.innerHTML = await response.text();
      if (!$("#navigation")) throw Error("Missing navigation");
    } catch (error) {
      console.warn("Header unavailable", error);
      host.innerHTML =
        '<header class="site-header"><a href="/">DS.</a><a href="/portfolio.html" data-en="Portfolio">Портфолио</a><a href="/services.html" data-en="Services">Услуги</a><a href="/contacts.html" data-en="Contact">Контакты</a></header>';
      translate(host);
      return;
    }
    const page = $(".case-main")
      ? "portfolio.html"
      : location.pathname.split("/").pop() || "index.html";
    all("#navigation a").forEach((link) => {
      if (link.getAttribute("href") === page)
        link.setAttribute("aria-current", $(".case-main") ? "true" : "page");
    });
    translate(host);
    applyTheme(root.dataset.theme);
    all("[data-mode]").forEach((button) =>
      button.addEventListener("click", () => {
        manualTheme = true;
        remember("theme", button.dataset.mode);
        applyTheme(button.dataset.mode);
      }),
    );
    all(".lang button").forEach((button) =>
      button.addEventListener("click", () => {
        remember("lang", button.lang);
        applyLanguage(button.lang);
      }),
    );
    const toggle = $("#menu"),
      nav = $("#navigation");
    function menu(open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open);
      if (open) nav.querySelector("a").focus();
    }
    toggle.addEventListener("click", () =>
      menu(!nav.classList.contains("open")),
    );
    document.addEventListener("click", (event) => {
      if (!toggle.contains(event.target)) menu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && nav.classList.contains("open")) {
        menu(false);
        toggle.focus();
      }
    });
    host.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !host.contains(event.relatedTarget))
        menu(false);
    });
    matchMedia("(max-width:760px)").addEventListener("change", () =>
      menu(false),
    );
  }
  function motion() {
    if (!("IntersectionObserver" in window)) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (target.classList.contains("waves")) {
          target.classList.toggle("moving", isIntersecting);
        } else if (isIntersecting) {
          observer.unobserve(target);
          if (!reduce.matches && !target.matches(":focus-within")) {
            const finish = () => target.classList.remove("arrive");
            target.addEventListener("animationend", finish, { once: true });
            target.addEventListener("animationcancel", finish, { once: true });
            target.classList.add("arrive");
          }
        }
      }
    });
    if ($(".waves")) observer.observe($(".waves"));
    all(
      ".project, .about, .education, .project-card, .case-section, .case-gallery-shot, .case-project-nav, .contact-card, .services-table-wrap, .note",
    ).forEach((element) => {
      if (
        element.getBoundingClientRect().top >= innerHeight ||
        !element.getClientRects().length
      )
        observer.observe(element);
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    header();
    applyLanguage(root.lang);
    motion();
    all(".services-tabs,.portfolio-tabs").forEach((group) => {
      function sync() {
        group
          .querySelectorAll("button")
          .forEach((b) =>
            b.setAttribute("aria-pressed", b.classList.contains("is-active")),
          );
      }
      sync();
      group.addEventListener("click", sync);
    });
  });
})();
