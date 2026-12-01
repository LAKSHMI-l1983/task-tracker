// Task Tracker - Frontend
// When opened directly as a file (local testing), talk to the backend on localhost:5000.
// When deployed, calls go to /api on the same host (a web server forwards them to the backend).
const API_BASE =
  window.location.protocol === "file:" ? "http://localhost:5000/api" : "/api";

const list = document.getElementById("task-list");
const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const statusEl = document.getElementById("status");
const summary = document.getElementById("summary");

async function api(path, options = {}) {
  const res = await fetch(API_BASE + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error((await res.json()).error || res.statusText);
  return res.json();
}

async function checkHealth() {
  try {
    await api("/health");
    statusEl.textContent = "Backend connected";
    statusEl.className = "status ok";
  } catch {
    statusEl.textContent = "Backend offline";
    statusEl.className = "status err";
  }
}

function render(tasks) {
  list.innerHTML = "";
  tasks.forEach((task) => {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.onchange = () => toggleTask(task);

    const text = document.createElement("span");
    text.textContent = task.title;

    const del = document.createElement("button");
    del.className = "delete";
    del.textContent = "Delete";
    del.onclick = () => deleteTask(task.id);

    li.append(checkbox, text, del);
    list.appendChild(li);
  });
  const done = tasks.filter((t) => t.done).length;
  summary.textContent = `${done} of ${tasks.length} tasks completed`;
}

async function loadTasks() {
  try {
    render(await api("/tasks"));
  } catch (err) {
    summary.textContent = "Could not load tasks: " + err.message;
  }
}

async function toggleTask(task) {
  await api(`/tasks/${task.id}`, { method: "PUT", body: JSON.stringify({ done: !task.done }) });
  loadTasks();
}

async function deleteTask(id) {
  await api(`/tasks/${id}`, { method: "DELETE" });
  loadTasks();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  await api("/tasks", { method: "POST", body: JSON.stringify({ title }) });
  input.value = "";
  loadTasks();
});

checkHealth();
loadTasks();
