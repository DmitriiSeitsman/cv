(() => {
  const options = [...document.querySelectorAll(".amh-options button")];
  const slides = [...document.querySelectorAll(".amh-slides figure")];
  const modal = document.querySelector(".amh-view");
  const photo = modal.querySelector("img");
  const caption = modal.querySelector("#amh-caption");
  const [prev, next] = modal.querySelectorAll(".amh-controls button");
  let current = 0;
  function choose(i) {
    slides.forEach((s, j) => {
      s.hidden = i !== j;
      options[j].setAttribute("aria-pressed", j === i);
    });
  }
  function show(i) {
    current = (i + slides.length) % slides.length;
    const img = slides[current].querySelector("img");
    photo.src = img.src;
    photo.alt = img.alt;
    caption.textContent =
      options[current].textContent +
      " · " +
      (current + 1) +
      " / " +
      slides.length;
    if (!modal.open) modal.showModal();
  }
  options.forEach((button, i) => {
    button.addEventListener("click", () => choose(i));
    slides[i].querySelector("button").addEventListener("click", () => show(i));
  });
  document
    .querySelector(".amh-cover")
    .addEventListener("click", () =>
      show(slides.findIndex((s) => s.dataset.screen === "alliance")),
    );
  document.addEventListener("langchange", ({ detail: { lang } }) => {
    document.querySelectorAll("[data-ru-src]").forEach((img) => {
      img.src = img.getAttribute("data-" + lang + "-src");
    });
    slides.forEach(
      (slide, i) => (slide.querySelector("img").alt = options[i].textContent),
    );
  });
  prev.onclick = () => show(current - 1);
  next.onclick = () => show(current + 1);
  modal.querySelector(".amh-close").onclick = () => modal.close();
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();
  });
  modal.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") prev.click();
    if (e.key === "ArrowRight") next.click();
  });
  let start;
  photo.addEventListener(
    "touchstart",
    (e) => {
      start = e.touches.length === 1 ? e.touches[0].clientX : null;
    },
    { passive: true },
  );
  photo.addEventListener("touchend", (e) => {
    if (start == null) return;
    const dx = e.changedTouches[0].clientX - start;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    start = null;
  });
})();
