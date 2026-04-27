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
    // ─── Mode clair/sombre ─────────────────────────────────────────
    this.lightMode  = localStorage.getItem('td_light') === '1';
    this.modeSwitch = document.getElementById('modeSwitch');
    this.modeLabel  = document.getElementById('modeLabel');

    // ─── Données ───────────────────────────────────────────────────
    this.users = JSON.parse(localStorage.getItem("users") || "[]");
    this.tasks = JSON.parse(localStorage.getItem("tasks") || "[]");

    // ─── Éléments DOM ──────────────────────────────────────────────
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
    //  pour le mode sombre /claire 
    this.applyMode();
    this.modeSwitch.addEventListener('click', () => this.toggleMode());

    this.addUserBtn.addEventListener("click", () => this.addUser());
    this.addTaskBtn.addEventListener("click", () => this.addTask());
    this.userList.addEventListener("click",   e => this.handleUser(e));
    this.taskList.addEventListener("click",   e => this.handleTask(e));

    this.userNameInput.addEventListener("keydown",  e => e.key === "Enter" && this.addUser());
    this.taskTitleInput.addEventListener("keydown", e => e.key === "Enter" && this.addTask());

    // ─── Menu ouverture / fermeture ────────────────────────────────
    const menuBtn  = document.getElementById('menuBtn');
    const dropdown = document.getElementById('dropdown');
    const hbg      = document.getElementById('hbg');

    menuBtn.addEventListener('click', e => {
      e.stopPropagation();
      dropdown.classList.toggle('open');
      hbg.classList.toggle('open');
    });
    document.addEventListener('click', e => {
      if (!document.getElementById('menuWrap').contains(e.target)) {
        dropdown.classList.remove('open');
        hbg.classList.remove('open');
      }
    });

    this.render();
  }

  // ─── MODE CLAIR / SOMBRE ───────────────────────────────────────────

  // ✅ FIX : méthodes correctement placées DANS la classe
  toggleMode() {
    this.lightMode = !this.lightMode;
    localStorage.setItem('td_light', this.lightMode ? '1' : '0');
    this.applyMode();
  }

  applyMode() {
    document.body.classList.toggle('light', this.lightMode);
    this.modeSwitch.classList.toggle('on', this.lightMode);
    this.modeLabel.textContent = this.lightMode ? 'Mode clair' : 'Mode sombre';
  }

  // ─── USERS ─────────────────────────────────────────────────────────

  addUser() {
    const name = this.userNameInput.value.trim();
    if (!name) {
      this.userErr.textContent = "Le nom ne peut pas être vide.";
      return;
    }
    this.userErr.textContent = "";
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
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter")  this.saveEditUser(id);
      if (e.key === "Escape") this.render();
    });

    const saveBtn         = document.createElement("button");
    saveBtn.textContent   = "Enregistrer";
    saveBtn.className     = "save";
    saveBtn.dataset.id    = id;

    const cancelBtn       = document.createElement("button");
    cancelBtn.textContent = "Annuler";
    cancelBtn.className   = "cancel";
    cancelBtn.dataset.id  = id;

    li.append(inp, saveBtn, cancelBtn);
    inp.focus();
  }

  saveEditUser(id) {
    const li      = this.userList.querySelector(`[data-li="${id}"]`);
    const inp     = li && li.querySelector("input");
    const newName = inp && inp.value.trim();
    if (!newName) return;
    this.users = this.users.map(u => u.id === id ? { ...u, name: newName } : u);
    this.save();
    this.render();
  }

  archiveUser(id) {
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
    if (!title)  { this.taskErr.textContent = "Le titre ne peut pas être vide."; return; }
    if (!userId) { this.taskErr.textContent = "Aucun utilisateur disponible.";   return; }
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

    activeUsers.forEach(user => {
      const li = document.createElement("li");
      li.dataset.li = user.id;
      li.className  = "flex items-center justify-between rounded-xl px-3 py-2.5 border border-white/6 bg-white/[0.02] hover:bg-white/[0.04] transition-all group";
      li.innerHTML  = `
        <span class="text-sm font-medium flex items-center gap-2">
          <span class="w-7 h-7 rounded-lg bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center">
            ${user.name.slice(0, 2).toUpperCase()}
          </span>
          ${user.name}
        </span>
        <div class="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button data-id="${user.id}" class="edit w-7 h-7 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-white/40 hover:text-indigo-300 transition-all">✏️</button>
          <button data-id="${user.id}" class="archive w-7 h-7 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/40 hover:text-red-300 transition-all">×</button>
        </div>`;
      this.userList.appendChild(li);

      const opt       = document.createElement("option");
      opt.value       = user.id;
      opt.textContent = user.name;
      this.userSelect.appendChild(opt);
    });

    archivedUsers.forEach(user => {
      const li         = document.createElement("li");
      li.dataset.li    = user.id;
      li.className     = "flex items-center justify-between rounded-xl px-3 py-2.5 border border-white/6 bg-white/[0.02] opacity-50";
      li.innerHTML     = `
        <span class="text-sm">${user.name} <em>(archivé)</em></span>
        <button data-id="${user.id}" class="unarchive w-auto px-2 h-7 rounded-lg bg-white/5 hover:bg-indigo-500/20 text-white/40 hover:text-indigo-300 transition-all text-xs">restaurer</button>`;
      this.userList.appendChild(li);
    });

    const visibleTasks = this.tasks.filter(t => {
      const u = this.users.find(u => u.id === t.userId);
      return u && !u.archived;
    });

    visibleTasks.forEach(task => {
      const user = this.users.find(u => u.id === task.userId);
      const li   = document.createElement("li");
      li.className = "flex items-center gap-3 rounded-xl px-3 py-3 border border-white/6 bg-white/[0.02] hover:bg-white/[0.04] transition-all group";
      li.innerHTML = `
        <button data-id="${task.id}" class="toggle shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
          ${task.completed ? "bg-purple-500 border-purple-500" : "border-white/20 hover:border-purple-400"}">
          ${task.completed ? "✓" : ""}
        </button>
        <div class="flex-1 min-w-0">
          <p class="text-sm font-medium truncate ${task.completed ? "line-through opacity-40" : ""}">
            ${task.title}
          </p>
          <p class="text-xs text-white/25 font-mono">${user ? user.name : "?"}</p>
        </div>
        <button data-id="${task.id}" class="delete opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg bg-white/5 hover:bg-red-500/20 text-white/30 hover:text-red-300 transition-all text-xs">×</button>`;
      this.taskList.appendChild(li);
    });
  }
}

// ─── START ──────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => new App());

                                      //     *****          *****
                                      //   *********      *********
                                      //  ***********    ***********
                                      // *************  *************
                                      // ****************************
                                      // ****************************
                                      //  **************************
                                      //   ************************
                                      //    **********************
                                      //     ********************
                                      //       ****************
                                      //         ************
                                      //            ******
                                      //              **
                                      //                