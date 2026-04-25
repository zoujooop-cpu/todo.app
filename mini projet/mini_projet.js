// ─── CLASSES ────────────────────────────────────────────────────────

class User {
  constructor(name) {
    this.id       = crypto.randomUUID();
    this.name     = name;
    this.archived = false;
  }
}

class Task {
  constructor(title, userId) {
    this.id        = crypto.randomUUID();
    this.title     = title;
    this.userId    = userId;
    this.completed = false;
  }
}

// ─── APP ────────────────────────────────────────────────────────────

class App {
  constructor() {
    this.users = JSON.parse(localStorage.getItem("users") || "[]");
    this.tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

    this.userNameInput  = document.getElementById("userName");
    this.addUserBtn     = document.getElementById("addUserBtn");
    this.userList       = document.getElementById("userList");
    this.taskTitleInput = document.getElementById("taskTitle");
    this.userSelect     = document.getElementById("userSelect");
    this.addTaskBtn     = document.getElementById("addTaskBtn");
    this.taskList       = document.getElementById("taskList");
    this.userErr        = document.getElementById("userErr");
    this.taskErr        = document.getElementById("taskErr");

    this.init();
  }

  // ─── INIT ──────────────────────────────────────────────────────────

  init() {
    this.addUserBtn.addEventListener("click", () => this.addUser());
    this.addTaskBtn.addEventListener("click", () => this.addTask());
    this.userList.addEventListener("click",   e => this.handleUser(e));
    this.taskList.addEventListener("click",   e => this.handleTask(e));
    // ✅ Support de la touche Entrée
    this.userNameInput.addEventListener("keydown",  e => e.key === "Enter" && this.addUser());
    this.taskTitleInput.addEventListener("keydown", e => e.key === "Enter" && this.addTask());
    this.render();
  }

  // ─── USERS ─────────────────────────────────────────────────────────

  addUser() {
    const name = this.userNameInput.value.trim();
    if (!name) {
      this.userErr.textContent = "Le nom ne peut pas être vide.";
      return;
    }
    this.userErr.textContent = "";
    // ✅ Spread au lieu de push pour rester immutable
    this.users = [...this.users, new User(name)];
    this.save();
    this.render();
    this.userNameInput.value = "";
  }

  handleUser(e) {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.classList.contains("edit"))      this.startEditUser(id);
    if (btn.classList.contains("save"))      this.saveEditUser(id);
    if (btn.classList.contains("cancel"))    this.render();
    if (btn.classList.contains("archive"))   this.archiveUser(id);
    if (btn.classList.contains("unarchive")) this.unarchiveUser(id);
  }

  startEditUser(id) {
    const li = this.userList.querySelector(`[data-li="${id}"]`);
    if (!li) return;
    const user = this.users.find(u => u.id === id);

    li.innerHTML = "";
    const inp = document.createElement("input");
    inp.value = user.name;
    // ✅ Édition inline — plus de prompt() bloquant
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter")  this.saveEditUser(id);
      if (e.key === "Escape") this.render();
    });

    const saveBtn   = document.createElement("button");
    saveBtn.textContent = "Enregistrer";
    saveBtn.className   = "save";
    saveBtn.dataset.id  = id;

    const cancelBtn = document.createElement("button");
    cancelBtn.textContent = "Annuler";
    cancelBtn.className   = "cancel";
    cancelBtn.dataset.id  = id;

    li.append(inp, saveBtn, cancelBtn);
    inp.focus();
  }

  saveEditUser(id) {
    const li  = this.userList.querySelector(`[data-li="${id}"]`);
    const inp = li && li.querySelector("input");
    const newName = inp && inp.value.trim();
    if (!newName) return;
    // ✅ FIX: spread — pas de mutation directe dans .map()
    this.users = this.users.map(u => u.id === id ? { ...u, name: newName } : u);
    this.save();
    this.render();
  }

  archiveUser(id) {
    // ✅ FIX: spread — pas de mutation directe dans .map()
    this.users = this.users.map(u => u.id === id ? { ...u, archived: true } : u);
    this.save();
    this.render();
  }

  unarchiveUser(id) {
    this.users = this.users.map(u => u.id === id ? { ...u, archived: false } : u);
    this.save();
    this.render();
  }

  // ─── TASKS ─────────────────────────────────────────────────────────

  addTask() {
    const title  = this.taskTitleInput.value.trim();
    const userId = this.userSelect.value;
    // ✅ FIX: guard sur userId vide (liste d'utilisateurs vide)
    if (!title)  { this.taskErr.textContent = "Le titre ne peut pas être vide."; return; }
    if (!userId) { this.taskErr.textContent = "Aucun utilisateur disponible."; return; }
    this.taskErr.textContent = "";
    this.tasks = [...this.tasks, new Task(title, userId)];
    this.save();
    this.render();
    this.taskTitleInput.value = "";
  }

  handleTask(e) {
    const btn = e.target.closest("button[data-id]");
    if (!btn) return;
    const id = btn.dataset.id;
    if (btn.classList.contains("delete")) this.deleteTask(id);
    if (btn.classList.contains("toggle")) this.toggleTask(id);
  }

  deleteTask(id) {
    this.tasks = this.tasks.filter(t => t.id !== id);
    this.save();
    this.render();
  }

  toggleTask(id) {
    // ✅ FIX: spread — pas de mutation directe dans .map()
    this.tasks = this.tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t);
    this.save();
    this.render();
  }

  // ─── STORAGE ───────────────────────────────────────────────────────

  save() {
    localStorage.setItem("users", JSON.stringify(this.users));
    localStorage.setItem("tasks", JSON.stringify(this.tasks));
  }

  // ─── RENDER ────────────────────────────────────────────────────────

  render() {
    this.userList.innerHTML   = "";
    this.userSelect.innerHTML = "";
    this.taskList.innerHTML   = "";

    const activeUsers   = this.users.filter(u => !u.archived);
    const archivedUsers = this.users.filter(u =>  u.archived);

    // Utilisateurs actifs
    activeUsers.forEach(user => {
      const li = document.createElement("li");
      li.dataset.li = user.id;

      const name = document.createElement("span");
      name.textContent = user.name;

      const editBtn = document.createElement("button");
      editBtn.textContent = "éditer";
      editBtn.className   = "edit";
      editBtn.dataset.id  = user.id;

      const archBtn = document.createElement("button");
      archBtn.textContent = "archiver";
      archBtn.className   = "archive";
      archBtn.dataset.id  = user.id;

      li.append(name, " ", editBtn, " ", archBtn);
      this.userList.appendChild(li);

      const opt       = document.createElement("option");
      opt.value       = user.id;
      opt.textContent = user.name;
      this.userSelect.appendChild(opt);
    });

    // ✅ Utilisateurs archivés — affichés séparément avec option de restauration
    archivedUsers.forEach(user => {
      const li = document.createElement("li");
      li.dataset.li  = user.id;
      li.style.opacity = "0.5";

      const name = document.createElement("span");
      name.textContent = `${user.name} (archivé)`;

      const unarchBtn = document.createElement("button");
      unarchBtn.textContent = "restaurer";
      unarchBtn.className   = "unarchive";
      unarchBtn.dataset.id  = user.id;

      li.append(name, " ", unarchBtn);
      this.userList.appendChild(li);
    });

    // ✅ FIX: tâches orphelines masquées — on ne montre que celles des users actifs
    const visibleTasks = this.tasks.filter(t => {
      const u = this.users.find(u => u.id === t.userId);
      return u && !u.archived;
    });

    visibleTasks.forEach(task => {
      const user = this.users.find(u => u.id === task.userId);
      const li   = document.createElement("li");
      if (task.completed) li.classList.add("completed");

      const toggleBtn       = document.createElement("button");
      toggleBtn.textContent = task.completed ? "↩" : "✔️";
      toggleBtn.className   = "toggle";
      toggleBtn.dataset.id  = task.id;

      const deleteBtn       = document.createElement("button");
      deleteBtn.textContent = "❌";
      deleteBtn.className   = "delete";
      deleteBtn.dataset.id  = task.id;

      li.append(`${task.title} (${user ? user.name : "?"}) `, toggleBtn, " ", deleteBtn);
      this.taskList.appendChild(li);
    });
  }
}

// ─── START ──────────────────────────────────────────────────────────
// ✅ FIX: DOMContentLoaded pour s'assurer que le DOM est prêt avant d'instancier
document.addEventListener("DOMContentLoaded", () => new App());