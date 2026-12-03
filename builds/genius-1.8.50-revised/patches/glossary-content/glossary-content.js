(() => {
  "use strict";
  let terms = null;
  let grade = "all";
  let group = "all";
  let query = "";

  const esc = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);

  const isGlossary = (page) => {
    const active = page?.querySelector('.textbook-tabs button[aria-selected="true"]');
    return active?.textContent?.includes("Словарь");
  };

  function filtered() {
    const needle = query.trim().toLocaleLowerCase("ru");
    return terms.filter((entry) =>
      (grade === "all" || entry.classes.includes(grade)) &&
      (group === "all" || entry.group === group) &&
      (!needle || `${entry.term} ${entry.definition} ${entry.group} ${entry.source}`
        .toLocaleLowerCase("ru").includes(needle)))
      .sort((a, b) => a.term.localeCompare(b.term, "ru"));
  }

  function render(root) {
    const list = filtered();
    root.querySelector(".glossary-count").textContent = `${list.length} из ${terms.length} терминов`;
    root.querySelector(".glossary-grid").innerHTML = list.map((entry) => `
      <article class="glossary-card">
        <header><span>${esc(entry.group)}</span><b>${esc(entry.classes)} кл.</b></header>
        <h3>${esc(entry.term)}</h3>
        <p>${esc(entry.definition)}</p>
        <footer><span>Впервые: ${esc(entry.firstGrade)} класс</span><small>${esc(entry.source)}</small></footer>
      </article>`).join("") || '<p class="textbook-empty glossary-empty">По выбранным условиям терминов не найдено.</p>';
    root.querySelectorAll("[data-grade]").forEach((button) =>
      button.classList.toggle("active", button.dataset.grade === grade));
  }

  function mount(page) {
    page.querySelectorAll(".textbook-coming").forEach((node) => { node.style.display = "none"; });
    const input = page.querySelector(".textbook-search-row input");
    if (input) {
      input.placeholder = "Поиск по термину, определению или теме…";
      if (!input.dataset.glossaryBound) {
        input.dataset.glossaryBound = "1";
        input.addEventListener("input", () => {
          query = input.value;
          const root = page.querySelector(".genius-glossary");
          if (root) render(root);
        });
      }
      query = input.value;
    }
    let root = page.querySelector(".genius-glossary");
    if (!root) {
      root = document.createElement("section");
      root.className = "genius-glossary";
      const groups = [...new Set(terms.map((entry) => entry.group))].sort((a, b) => a.localeCompare(b, "ru"));
      root.innerHTML = `
        <div class="textbook-section-heading glossary-heading">
          <div><span class="textbook-eyebrow">ФИЗИКА · 7–9 КЛАССЫ</span><h2>Словарь физических терминов</h2>
          <p>Краткие определения по линии учебников Перышкина с фильтрами по классу и теме.</p></div>
          <strong class="glossary-count"></strong>
        </div>
        <div class="glossary-controls">
          <div class="glossary-grades">${[["all","Все классы"],["7","7 класс"],["8","8 класс"],["9","9 класс"]].map(([id,label]) => `<button type="button" data-grade="${id}">${label}</button>`).join("")}</div>
          <label><span>Тематическая группа</span><select><option value="all">Все темы</option>${groups.map((item) => `<option value="${esc(item)}">${esc(item)}</option>`).join("")}</select></label>
        </div><div class="glossary-grid"></div>`;
      root.addEventListener("click", (event) => {
        const button = event.target.closest("[data-grade]");
        if (!button) return;
        grade = button.dataset.grade;
        render(root);
      });
      root.querySelector("select").addEventListener("change", (event) => {
        group = event.target.value;
        render(root);
      });
      page.append(root);
      render(root);
    }
  }

  function sync() {
    document.querySelectorAll(".textbook-page").forEach((page) => {
      if (isGlossary(page) && terms) mount(page);
      else {
        page.querySelector(".genius-glossary")?.remove();
        page.querySelectorAll(".textbook-coming").forEach((node) => { node.style.display = ""; });
      }
    });
  }

  fetch("/glossary-content/glossary-224.json")
    .then((response) => response.json())
    .then((data) => { terms = data.terms; sync(); });
  new MutationObserver(sync).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-selected"] });
})();
