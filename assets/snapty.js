(() => {
  const slides = [
    {
      ru: [
        "Сегодня",
        "Съёмка в 14:00. В расписании уже выделено полчаса на дорогу. Сразу видно, что выезжать нужно в 13:30.",
      ],
      en: [
        "Today",
        "The event starts at 3 pm. With an hour of travel time blocked off in the schedule, the photographer knows to leave at 2 pm.",
      ],
    },
    {
      ru: [
        "Календарь",
        "Клиент предлагает 8 мая. В календаре уже отмечены съёмка и напоминание. Можно проверить время, прежде чем ответить.",
      ],
      en: [
        "Calendar",
        "A client asks about May 4. Two events are already on the calendar, so the photographer can check the times before replying.",
      ],
    },
    {
      ru: [
        "Съёмки",
        "Впереди четыре съёмки. Чтобы найти нужную, достаточно ввести имя клиента в строку поиска.",
      ],
      en: [
        "Shoots",
        "Two shoots are coming up. Search by client name to find the right booking or browse the archive.",
      ],
    },
    {
      ru: [
        "Карточка съёмки",
        "Стоимость съёмки — 8 000 ₽. Клиент уже внёс 3 000 ₽. Рядом с адресом и деталями заказа виден остаток в 5 000 ₽.",
      ],
      en: [
        "Client profile",
        "Daniel has a shoot coming up. The photographer can call him or book another session directly from his profile.",
      ],
    },
    {
      ru: [
        "Личное",
        "Список техники, заметки и напоминания собраны в одном разделе. Удобно свериться перед выездом.",
      ],
      en: [
        "Personal",
        "Check the packing list, review notes and set reminders before heading out.",
      ],
    },
    {
      ru: [
        "Статистика",
        "За май клиенты внесли 5 000 ₽ авансом. Из общей суммы заказов в 41 000 ₽ осталось получить 36 000 ₽.",
      ],
      en: [
        "Statistics",
        "May bookings total $2,350. Clients have paid $700 in deposits, leaving $1,650 outstanding.",
      ],
    },
  ];
  const find = (selector) => document.querySelector(selector);
  const phone = find(".phone");
  const image = find("#screen");
  const dialog = find("dialog");
  const zoom = dialog.querySelector("img");
  const dots = find(".dots");
  let current = 0;
  let enlarged = 0;
  const lang = () => (document.documentElement.lang === "en" ? "en" : "ru");
  const wrap = (index) => (index + slides.length) % slides.length;
  function showImage(target, index) {
    const source =
      "/images/snapty_" +
      String(index + 1).padStart(2, "0") +
      "_" +
      lang() +
      ".webp";
    target.src = source;
    target.alt = "Snapty — " + slides[index][lang()][0];
  }
  function showSlide(index) {
    current = wrap(index);
    const [title, description] = slides[current][lang()];
    showImage(image, current);
    find("#caption").textContent = title;
    find("#scenario").textContent = description;
    find("#count").textContent =
      String(current + 1).padStart(2, "0") +
      " / " +
      String(slides.length).padStart(2, "0");
    Array.from(dots.children).forEach((button, j) => {
      button.setAttribute("aria-label", slides[j][lang()][0]);
      button.setAttribute("aria-pressed", j === current);
    });
  }
  function openSlide(index) {
    enlarged = wrap(index);
    showImage(zoom, enlarged);
    find("#modal-caption").textContent = slides[enlarged][lang()][0];
    if (!dialog.open) dialog.showModal();
  }
  function localize() {
    document.title =
      lang() === "en"
        ? "Snapty — Dmitrii Seitsman"
        : "Snapty — Дмитрий Сейцман";
    showSlide(current);
  }
  slides.forEach((_, index) => {
    const button = document.createElement("button");
    button.addEventListener("click", () => showSlide(index));
    dots.append(button);
  });
  document.querySelectorAll("[data-slide]").forEach((button) => {
    button.addEventListener("click", () =>
      openSlide(Number(button.dataset.slide)),
    );
    button.hidden = false;
  });
  for (const [direction, delta] of [
    ["prev", -1],
    ["next", 1],
  ]) {
    const button = find("#" + direction);
    button.addEventListener("click", () => showSlide(current + delta));
    button.hidden = false;
    find("#modal-" + direction).addEventListener("click", () =>
      openSlide(enlarged + delta),
    );
  }
  phone.addEventListener("click", () => openSlide(current));
  find(".close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
      return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    const delta = event.key === "ArrowLeft" ? -1 : 1;
    if (dialog.open) openSlide(enlarged + delta);
    else if (find(".show").contains(event.target)) showSlide(current + delta);
    else return;
    event.preventDefault();
  });
  function enableSwipe(area, move) {
    let start;
    area.addEventListener(
      "touchstart",
      (event) => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true },
    );
    area.addEventListener("touchend", (event) => {
      if (!start) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX;
      const dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
        if (event.cancelable) event.preventDefault();
        move(-Math.sign(dx));
      }
    });
  }
  enableSwipe(find(".stage"), (delta) => showSlide(current + delta));
  enableSwipe(zoom, (delta) => openSlide(enlarged + delta));
  phone.disabled = false;
  dots.hidden = false;
  find("#count").hidden = false;
  dialog.setAttribute("aria-modal", "true");
  document.addEventListener("langchange", localize);
  localize();
})();
