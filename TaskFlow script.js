/* ============================================================
   TaskFlow · script.js
   Estado, persistencia (LocalStorage), render, filtros,
   estadísticas, edición en línea y drag & drop
   ============================================================ */
(() => {
  "use strict";

  // ===== Claves y estado =====
  const STORAGE_KEY = "taskflow.tasks.v1";
  const FILTER_KEY = "taskflow.filter.v1";

  /**
   * Estructura del objeto tarea:
   * { id, text, priority, done, createdAt }
   */
  let tasks = loadTasks();
  let currentFilter = loadFilter();

  // ===== Referencias al DOM =====
  const els = {
    form: document.getElementById("task-form"),
    input: document.getElementById("task-input"),
    priority: document.getElementById("priority-select"),
    submitBtn: document.getElementById("submit-btn"),
    list: document.getElementById("task-list"),
    empty: document.getElementById("empty-state"),
    filterCount: document.getElementById("filter-count"),
    statTotal: document.getElementById("stat-total"),
    statPending: document.getElementById("stat-pending"),
    statDone: document.getElementById("stat-done"),
    statPercent: document.getElementById("stat-percent"),
    progressBar: document.getElementById("progress-bar"),
    progressText: document.getElementById("progress-text"),
    clearCompleted: document.getElementById("clear-completed"),
  };

  // ===== Persistencia (LocalStorage) =====
  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Almacenamiento no disponible (modo privado, cuota llena…): la app sigue funcionando en memoria.
    }
  }

  function loadFilter() {
    try {
      const f = localStorage.getItem(FILTER_KEY);
      return ["all", "pending", "completed"].includes(f) ? f : "all";
    } catch {
      return "all";
    }
  }

  function saveFilter() {
    try {
      localStorage.setItem(FILTER_KEY, currentFilter);
    } catch { /* sin persistencia disponible */ }
  }

  // ===== Utilidades =====
  const uid = () =>
    (crypto.randomUUID && crypto.randomUUID()) ||
    "t-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

  const PRIORITY_LABELS = { high: "Alta", medium: "Media", low: "Baja" };

  // Escapado de texto del usuario antes de inyectarlo en el HTML (prevención de XSS)
  const esc = (s) =>
    s.replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));

  const fmtDate = (ts) =>
    new Date(ts).toLocaleDateString(undefined, { day: "numeric", month: "short" });

  // ===== Renderizado dinámico =====
  function visibleTasks() {
    if (currentFilter === "pending") return tasks.filter((t) => !t.done);
    if (currentFilter === "completed") return tasks.filter((t) => t.done);
    return tasks;
  }

  function render() {
    const list = visibleTasks();

    // Lista
    els.list.innerHTML = "";
    for (const task of list) {
      els.list.appendChild(buildTaskElement(task));
    }
    els.empty.hidden = list.length !== 0;

    // Contador del filtro
    const total = tasks.length;
    const done = tasks.filter((t) => t.done).length;
    const pending = total - done;
    els.filterCount.textContent =
      `${total} tarea${total !== 1 ? "s" : ""} · ${pending} pendiente${pending !== 1 ? "s" : ""}`;

    // Estadísticas en tiempo real
    els.statTotal.textContent = total;
    els.statPending.textContent = pending;
    els.statDone.textContent = done;
    const pct = total > 0 ? Math.round((done / total) * 100) : 0;
    els.statPercent.textContent = pct + "%";
    els.progressBar.value = pct;
    els.progressText.textContent = `${done} / ${total}`;
  }

  function buildTaskElement(task) {
    const li = document.createElement("li");
    li.className = "task" + (task.done ? " done" : "");
    li.dataset.id = task.id;
    li.draggable = true;

    li.innerHTML = `
      <button class="icon-btn drag-handle" draggable="true"
              aria-label="Arrastrar para reordenar: ${esc(task.text)}"
              title="Arrastrar para reordenar">⠿</button>
      <input type="checkbox" class="task-check" data-action="toggle"
             aria-label="Marcar como completada: ${esc(task.text)}"
             ${task.done ? "checked" : ""}>
      <div class="task-body">
        <div class="task-title">${esc(task.text)}</div>
        <div class="task-meta">
          <span class="badge ${task.priority}">Prioridad ${PRIORITY_LABELS[task.priority]}</span>
          <span>Creada: ${fmtDate(task.createdAt)}</span>
        </div>
      </div>
      <div class="task-actions">
        <button class="icon-btn edit" data-action="edit"
                aria-label="Editar tarea: ${esc(task.text)}" title="Editar">✏️</button>
        <button class="icon-btn delete" data-action="delete"
                aria-label="Eliminar tarea: ${esc(task.text)}" title="Eliminar">🗑️</button>
      </div>`;

    li.querySelector('[data-action="toggle"]').addEventListener("change", () => toggleTask(task.id));
    li.querySelector('[data-action="delete"]').addEventListener("click", () => deleteTask(li, task.id));
    li.querySelector('[data-action="edit"]').addEventListener("click", () => startInlineEdit(li, task));
    attachDragEvents(li);
    return li;
  }

  // ===== Operaciones CRUD =====
  function addTask(text, priority) {
    tasks.unshift({
      id: uid(),
      text: text.trim(),
      priority,
      done: false,
      createdAt: Date.now(),
    });
    saveTasks();
    render();
  }

  function toggleTask(id) {
    const t = tasks.find((t) => t.id === id);
    if (t) t.done = !t.done;
    saveTasks();
    render();
  }

  function deleteTask(li, id) {
    // Animación de salida y eliminación real al terminar
    li.classList.add("removing");
    setTimeout(() => {
      tasks = tasks.filter((t) => t.id !== id);
      saveTasks();
      render();
    }, 200);
  }

  function startInlineEdit(li, task) {
    const body = li.querySelector(".task-body");
    const input = document.createElement("input");
    input.type = "text";
    input.value = task.text;
    input.maxLength = 120;
    input.setAttribute("aria-label", "Editar texto de la tarea");
    input.style.width = "100%";
    body.replaceChildren(input);
    input.focus();
    input.select();

    const commit = () => {
      const newText = input.value.trim();
      if (newText) task.text = newText;
      saveTasks();
      render();
    };
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); commit(); }
      if (e.key === "Escape") { e.preventDefault(); render(); }
    });
    input.addEventListener("blur", commit);
  }

  function clearCompleted() {
    tasks = tasks.filter((t) => !t.done);
    saveTasks();
    render();
  }

  // ===== Drag & drop (reordenar) =====
  let dragId = null;

  function attachDragEvents(li) {
    li.addEventListener("dragstart", (e) => {
      dragId = li.dataset.id;
      li.classList.add("dragging");
      e.dataTransfer.effectAllowed = "move";
      try { e.dataTransfer.setData("text/plain", dragId); } catch { /* IE antiguo */ }
    });
    li.addEventListener("dragend", () => {
      li.classList.remove("dragging");
      document.querySelectorAll(".task.drag-over").forEach((el) => el.classList.remove("drag-over"));
    });
    li.addEventListener("dragover", (e) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      li.classList.add("drag-over");
    });
    li.addEventListener("dragleave", () => li.classList.remove("drag-over"));
    li.addEventListener("drop", (e) => {
      e.preventDefault();
      li.classList.remove("drag-over");
      const targetId = li.dataset.id;
      if (!dragId || dragId === targetId) return;
      const from = tasks.findIndex((t) => t.id === dragId);
      const to = tasks.findIndex((t) => t.id === targetId);
      if (from === -1 || to === -1) return;
      const [moved] = tasks.splice(from, 1);
      tasks.splice(to, 0, moved);
      dragId = null;
      saveTasks();
      render();
    });
  }

  // ===== Filtros =====
  document.querySelectorAll(".filter-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      currentFilter = btn.dataset.filter;
      saveFilter();
      document.querySelectorAll(".filter-btn[data-filter]").forEach((b) =>
        b.setAttribute("aria-pressed", String(b === btn))
      );
      render();
    });
  });

  // Restaura el filtro guardado en los botones
  document.querySelectorAll(".filter-btn[data-filter]").forEach((b) =>
    b.setAttribute("aria-pressed", String(b.dataset.filter === currentFilter))
  );

  // ===== Eventos globales =====
  els.form.addEventListener("submit", (e) => {
    e.preventDefault();
    const text = els.input.value.trim();
    if (!text) {
      els.input.focus();
      return;
    }
    addTask(text, els.priority.value);
    els.form.reset();
    els.priority.value = "medium";
    els.input.focus();
  });

  els.clearCompleted.addEventListener("click", clearCompleted);

  // Atajo de teclado: "/" enfoca el formulario desde cualquier parte
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement.tagName;
    if (
      e.key === "/" &&
      document.activeElement !== els.input &&
      !/INPUT|SELECT|TEXTAREA/.test(tag)
    ) {
      e.preventDefault();
      els.input.focus();
    }
  });

  // Primera renderización
  render();
})();
