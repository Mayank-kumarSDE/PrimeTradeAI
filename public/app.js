const state = {
  token: localStorage.getItem("token"),
  user: JSON.parse(localStorage.getItem("user") || "null")
};

const els = {
  loginTab: document.querySelector("#loginTab"),
  registerTab: document.querySelector("#registerTab"),
  loginForm: document.querySelector("#loginForm"),
  registerForm: document.querySelector("#registerForm"),
  taskForm: document.querySelector("#taskForm"),
  taskList: document.querySelector("#taskList"),
  messageBox: document.querySelector("#messageBox"),
  sessionBadge: document.querySelector("#sessionBadge"),
  userBox: document.querySelector("#userBox"),
  userName: document.querySelector("#userName"),
  userEmail: document.querySelector("#userEmail"),
  logoutBtn: document.querySelector("#logoutBtn"),
  refreshBtn: document.querySelector("#refreshBtn"),
  statusFilter: document.querySelector("#statusFilter"),
  priorityFilter: document.querySelector("#priorityFilter")
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formToObject(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function showMessage(message, type = "success") {
  els.messageBox.textContent = message;
  els.messageBox.classList.toggle("error", type === "error");
  els.messageBox.classList.remove("is-hidden");
}

function hideMessage() {
  els.messageBox.classList.add("is-hidden");
}

async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  headers.set("Content-Type", "application/json");

  if (state.token) {
    headers.set("Authorization", `Bearer ${state.token}`);
  }

  const response = await fetch(path, {
    ...options,
    headers
  });

  if (response.status === 204) {
    return null;
  }

  const payload = await response.json();

  if (!response.ok) {
    throw new Error(payload.message || "Request failed");
  }

  return payload;
}

function setSession(data) {
  state.token = data.token;
  state.user = data.user;
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data.user));
  renderSession();
}

function clearSession() {
  state.token = null;
  state.user = null;
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  renderSession();
  renderTasks([]);
  showMessage("Logged out.");
}

function renderSession() {
  const isLoggedIn = Boolean(state.token && state.user);

  els.sessionBadge.textContent = isLoggedIn ? state.user.role : "Signed out";
  els.sessionBadge.classList.toggle("badge-ok", isLoggedIn);
  els.sessionBadge.classList.toggle("badge-muted", !isLoggedIn);
  els.userBox.classList.toggle("is-hidden", !isLoggedIn);

  if (isLoggedIn) {
    els.userName.textContent = state.user.name;
    els.userEmail.textContent = state.user.email;
  }
}

function setAuthMode(mode) {
  const isLogin = mode === "login";
  els.loginTab.classList.toggle("is-active", isLogin);
  els.registerTab.classList.toggle("is-active", !isLogin);
  els.loginForm.classList.toggle("is-hidden", !isLogin);
  els.registerForm.classList.toggle("is-hidden", isLogin);
}

function taskTemplate(task) {
  const owner = task.owner?.email ? `Owner: ${task.owner.email}` : "";

  return `
    <article class="task-card" data-id="${escapeHtml(task._id)}">
      <div class="task-title">
        <strong>${escapeHtml(task.title)}</strong>
        <span>${escapeHtml(task.description || "No description")}</span>
        <span>${escapeHtml(owner)}</span>
      </div>
      <label>
        Status
        <select data-field="status">
          <option value="todo" ${task.status === "todo" ? "selected" : ""}>Todo</option>
          <option value="in_progress" ${task.status === "in_progress" ? "selected" : ""}>In progress</option>
          <option value="done" ${task.status === "done" ? "selected" : ""}>Done</option>
        </select>
      </label>
      <label>
        Priority
        <select data-field="priority">
          <option value="low" ${task.priority === "low" ? "selected" : ""}>Low</option>
          <option value="medium" ${task.priority === "medium" ? "selected" : ""}>Medium</option>
          <option value="high" ${task.priority === "high" ? "selected" : ""}>High</option>
        </select>
      </label>
      <div class="task-actions">
        <button class="ghost-btn" data-action="save" type="button">Save</button>
        <button class="danger-btn" data-action="delete" type="button">Delete</button>
      </div>
    </article>
  `;
}

function renderTasks(tasks) {
  if (!state.token) {
    els.taskList.innerHTML = '<div class="empty-state">Login to access the protected task dashboard.</div>';
    return;
  }

  if (!tasks.length) {
    els.taskList.innerHTML = '<div class="empty-state">No tasks found. Create one from the form above.</div>';
    return;
  }

  els.taskList.innerHTML = tasks.map(taskTemplate).join("");
}

async function loadTasks() {
  if (!state.token) {
    renderTasks([]);
    return;
  }

  const params = new URLSearchParams();
  if (els.statusFilter.value) {
    params.set("status", els.statusFilter.value);
  }
  if (els.priorityFilter.value) {
    params.set("priority", els.priorityFilter.value);
  }

  const query = params.toString() ? `?${params.toString()}` : "";
  const payload = await apiRequest(`/api/v1/tasks${query}`);
  renderTasks(payload.data.items);
}

async function handleLogin(event) {
  event.preventDefault();
  hideMessage();

  try {
    const payload = await apiRequest("/api/v1/auth/login", {
      method: "POST",
      body: JSON.stringify(formToObject(event.currentTarget))
    });
    setSession(payload.data);
    await loadTasks();
    showMessage("Login successful.");
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function handleRegister(event) {
  event.preventDefault();
  hideMessage();

  try {
    const payload = await apiRequest("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(formToObject(event.currentTarget))
    });
    setSession(payload.data);
    await loadTasks();
    showMessage("Account created and logged in.");
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function handleCreateTask(event) {
  event.preventDefault();
  hideMessage();

  try {
    await apiRequest("/api/v1/tasks", {
      method: "POST",
      body: JSON.stringify(formToObject(event.currentTarget))
    });
    event.currentTarget.reset();
    await loadTasks();
    showMessage("Task created.");
  } catch (error) {
    showMessage(error.message, "error");
  }
}

async function handleTaskAction(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const card = button.closest(".task-card");
  const taskId = card.dataset.id;

  try {
    if (button.dataset.action === "delete") {
      if (!confirm("Delete this task? Admin role is required.")) {
        return;
      }
      await apiRequest(`/api/v1/tasks/${taskId}`, { method: "DELETE" });
      showMessage("Task deleted.");
    }

    if (button.dataset.action === "save") {
      const status = card.querySelector('[data-field="status"]').value;
      const priority = card.querySelector('[data-field="priority"]').value;
      await apiRequest(`/api/v1/tasks/${taskId}`, {
        method: "PATCH",
        body: JSON.stringify({ status, priority })
      });
      showMessage("Task updated.");
    }

    await loadTasks();
  } catch (error) {
    showMessage(error.message, "error");
  }
}

els.loginTab.addEventListener("click", () => setAuthMode("login"));
els.registerTab.addEventListener("click", () => setAuthMode("register"));
els.loginForm.addEventListener("submit", handleLogin);
els.registerForm.addEventListener("submit", handleRegister);
els.taskForm.addEventListener("submit", handleCreateTask);
els.taskList.addEventListener("click", handleTaskAction);
els.logoutBtn.addEventListener("click", clearSession);
els.refreshBtn.addEventListener("click", loadTasks);
els.statusFilter.addEventListener("change", loadTasks);
els.priorityFilter.addEventListener("change", loadTasks);

renderSession();
loadTasks().catch((error) => showMessage(error.message, "error"));
