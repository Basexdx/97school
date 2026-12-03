(() => {
  "use strict";

  const ROOT = "/experience-refresh";
  const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
  const TOPICS = [
    "Механическое движение",
    "Силы в природе",
    "Работа и энергия",
    "Тепловые явления",
    "Электрический ток",
    "Оптические явления",
  ];

  const pad = (value) => String(value).padStart(2, "0");
  const dayKey = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  const mondayIndex = (date) => (date.getDay() + 6) % 7;
  const lessonFor = (date) => {
    const weekday = date.getDay();
    if (weekday !== 3 && weekday !== 5) return null;
    const week = Math.floor((date.getDate() - 1) / 7) + 1;
    const serial = Math.floor(date.getTime() / 86400000);
    let type = "Урок физики";
    let className = "event-lesson";
    if (weekday === 5 && week === 4) {
      type = "Контрольная работа";
      className = "event-control";
    } else if (weekday === 3 && week === 3) {
      type = "Самостоятельная работа";
      className = "event-independent";
    } else if (weekday === 5 && week === 2) {
      type = "Тест";
      className = "event-test";
    }
    const topic = TOPICS[Math.abs(serial) % TOPICS.length];
    const homework = className === "event-control"
      ? `Повторить раздел «${topic}», подготовиться по конспекту.`
      : className === "event-independent"
        ? `Повторить формулы по теме «${topic}», решить 3 задачи.`
        : className === "event-test"
          ? `Повторить определения и основные законы темы «${topic}».`
          : `Прочитать параграф по теме «${topic}», выполнить упражнения.`;
    return { type, className, topic, homework };
  };

  const formatShort = (date) => new Intl.DateTimeFormat("ru-RU", { weekday: "short", day: "numeric", month: "short" }).format(date);
  const nextLessons = (from, count = 4) => {
    const result = [];
    const cursor = new Date(from.getFullYear(), from.getMonth(), from.getDate());
    for (let step = 0; step < 60 && result.length < count; step += 1) {
      const lesson = lessonFor(cursor);
      if (lesson) result.push({ date: new Date(cursor), ...lesson });
      cursor.setDate(cursor.getDate() + 1);
    }
    return result;
  };

  const plannerMarkup = () => `
    <section class="profile-study-planner" aria-label="Учебный календарь и домашние задания">
      <div class="study-calendar">
        <div class="study-planner-header">
          <h2>Календарь занятий</h2>
          <div class="study-calendar-nav">
            <button type="button" data-calendar-prev aria-label="Предыдущий месяц">‹</button>
            <strong data-calendar-month></strong>
            <button type="button" data-calendar-next aria-label="Следующий месяц">›</button>
          </div>
        </div>
        <div class="study-calendar-grid" data-calendar-grid></div>
        <div class="study-calendar-legend">
          <span style="--legend-color:#42bdf1">Урок</span>
          <span style="--legend-color:#9c7cff">Тест</span>
          <span style="--legend-color:#ff9a4f">Самостоятельная</span>
          <span style="--legend-color:#f2c84b">Контрольная</span>
        </div>
      </div>
      <aside class="study-homework">
        <h2>Ближайшие уроки и ДЗ</h2>
        <p>Физика — по средам и пятницам</p>
        <div class="study-homework-list" data-homework-list></div>
      </aside>
    </section>`;

  const renderCalendar = (planner, visibleDate) => {
    const grid = planner.querySelector("[data-calendar-grid]");
    const heading = planner.querySelector("[data-calendar-month]");
    heading.textContent = new Intl.DateTimeFormat("ru-RU", { month: "long", year: "numeric" }).format(visibleDate);
    grid.replaceChildren();
    WEEKDAYS.forEach((name) => {
      const label = document.createElement("div");
      label.className = "study-weekday";
      label.textContent = name;
      grid.append(label);
    });
    const first = new Date(visibleDate.getFullYear(), visibleDate.getMonth(), 1);
    const start = new Date(first);
    start.setDate(first.getDate() - mondayIndex(first));
    const today = new Date();
    for (let index = 0; index < 42; index += 1) {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const lesson = lessonFor(date);
      const cell = document.createElement(lesson ? "button" : "div");
      if (lesson) cell.type = "button";
      cell.className = `study-day${date.getMonth() !== visibleDate.getMonth() ? " is-muted" : ""}${dayKey(date) === dayKey(today) ? " is-today" : ""}${lesson ? ` has-lesson ${lesson.className}` : ""}`;
      cell.innerHTML = `<span>${date.getDate()}</span>${lesson ? `<span class="study-day-tooltip"><strong>${lesson.type}</strong>${lesson.topic}<br><small>${lesson.homework}</small></span>` : ""}`;
      if (lesson) cell.setAttribute("aria-label", `${formatShort(date)}. ${lesson.type}. ${lesson.topic}. ${lesson.homework}`);
      grid.append(cell);
    }
  };

  const renderHomework = (planner) => {
    const list = planner.querySelector("[data-homework-list]");
    list.innerHTML = nextLessons(new Date()).map(({ date, type, className, topic, homework }) => `
      <article class="study-homework-item ${className}">
        <div class="study-homework-date"><strong>${date.getDate()}</strong>${new Intl.DateTimeFormat("ru-RU", { month: "short" }).format(date)}</div>
        <div class="study-homework-copy"><strong>${type} · ${topic}</strong><p>${homework}</p></div>
      </article>`).join("");
  };

  const addPlanner = () => {
    const card = document.querySelector(".profile-level-card");
    if (!card || document.querySelector(".profile-study-planner")) return;
    card.insertAdjacentHTML("afterend", plannerMarkup());
    const planner = document.querySelector(".profile-study-planner");
    const visible = new Date();
    visible.setDate(1);
    renderCalendar(planner, visible);
    renderHomework(planner);
    planner.querySelector("[data-calendar-prev]").addEventListener("click", () => {
      visible.setMonth(visible.getMonth() - 1);
      renderCalendar(planner, visible);
    });
    planner.querySelector("[data-calendar-next]").addEventListener("click", () => {
      visible.setMonth(visible.getMonth() + 1);
      renderCalendar(planner, visible);
    });
  };

  const birthplaceArt = (text) => {
    const value = (text || "").toLowerCase();
    if (/росси|ссср|импери/.test(value)) return `${ROOT}/places/russia.svg`;
    if (/сша|новая зеланд|серби/.test(value)) return `${ROOT}/places/america.svg`;
    if (/итал|сиракуз/.test(value)) return `${ROOT}/places/italy.svg`;
    return `${ROOT}/places/europe.svg`;
  };

  const decorateScientists = () => {
    document.querySelectorAll(".scientist-card").forEach((card) => {
      if (card.dataset.birthplaceReady) return;
      const place = card.querySelector(".scientist-card-copy em")?.textContent || "";
      card.style.setProperty("--birthplace-art", `url("${birthplaceArt(place)}")`);
      card.dataset.birthplaceReady = "true";
    });
    document.querySelectorAll(".scientist-profile").forEach((profile) => {
      if (profile.dataset.birthplaceReady) return;
      const place = profile.querySelector(".scientist-lifetime, em")?.textContent || profile.textContent;
      profile.style.setProperty("--birthplace-art", `url("${birthplaceArt(place)}")`);
      profile.dataset.birthplaceReady = "true";
    });
  };

  const enhance = () => {
    addPlanner();
    decorateScientists();
  };
  const observer = new MutationObserver(enhance);
  const start = () => {
    observer.observe(document.body, { childList: true, subtree: true });
    enhance();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
  else start();
})();
