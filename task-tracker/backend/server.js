// Task Tracker - Backend API
// Plain Node.js (no external packages needed). Data is kept in memory.

const http = require("http");

const PORT = process.env.PORT || 5000;

// ---- In-memory sample data (no database required) ----
let tasks = [
  { id: 1, title: "Set up GitHub repository", done: true },
  { id: 2, title: "Write Dockerfiles", done: false },
  { id: 3, title: "Configure GitHub Actions CI/CD", done: false },
  { id: 4, title: "Deploy to AWS EC2", done: false },
];
let nextId = 5;

// ---- Helpers ----
function send(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(data === undefined ? "" : JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

// ---- Routes ----
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const method = req.method;

  console.log(`${new Date().toISOString()} ${method} ${path}`);

  if (method === "OPTIONS") return send(res, 204);

  try {
    // Health check
    if (method === "GET" && (path === "/api/health" || path === "/")) {
      return send(res, 200, { status: "ok", service: "task-tracker-backend", time: new Date().toISOString() });
    }

    // List tasks
    if (method === "GET" && path === "/api/tasks") {
      return send(res, 200, tasks);
    }

    // Create task
    if (method === "POST" && path === "/api/tasks") {
      const { title } = await readBody(req);
      if (!title || !String(title).trim()) {
        return send(res, 400, { error: "Title is required" });
      }
      const task = { id: nextId++, title: String(title).trim(), done: false };
      tasks.push(task);
      return send(res, 201, task);
    }

    // Update / delete a single task: /api/tasks/:id
    const match = path.match(/^\/api\/tasks\/(\d+)$/);
    if (match) {
      const id = Number(match[1]);
      const task = tasks.find((t) => t.id === id);
      if (!task) return send(res, 404, { error: "Task not found" });

      if (method === "PUT") {
        const body = await readBody(req);
        if (body.title !== undefined) task.title = String(body.title).trim();
        if (body.done !== undefined) task.done = Boolean(body.done);
        return send(res, 200, task);
      }

      if (method === "DELETE") {
        tasks = tasks.filter((t) => t.id !== id);
        return send(res, 200, { message: "Task deleted", id });
      }
    }

    send(res, 404, { error: "Route not found" });
  } catch (err) {
    send(res, 400, { error: err.message });
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Backend running on http://0.0.0.0:${PORT}`);
});
