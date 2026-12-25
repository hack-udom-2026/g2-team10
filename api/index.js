import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let tableReady;

async function getDb() {
  if (!tableReady) {
    tableReady = env.DB.prepare(`
      CREATE TABLE IF NOT EXISTS items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        done INTEGER NOT NULL DEFAULT 0
      )
    `).run();
  }
  await tableReady;
  return env.DB;
}

app.get("/api/items", async (req, res) => {
  const db = await getDb();
  const { results } = await db.prepare("SELECT id, title, done FROM items ORDER BY id").all();
  res.json(results);
});

app.post("/api/items", async (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  const db = await getDb();
  const item = await db.prepare(
    "INSERT INTO items (title, done) VALUES (?, 0) RETURNING *"
  ).bind(title).first();
  res.status(201).json(item);
});

app.put("/api/items/:id", async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const current = await db.prepare("SELECT * FROM items WHERE id = ?").bind(id).first();
  if (!current) return res.status(404).json({ error: "ไม่พบรายการ" });
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : current.title;
  if (!title) return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  const done = typeof req.body?.done === "boolean" ? Number(req.body.done) : current.done;
  const item = await db.prepare(
    "UPDATE items SET title = ?, done = ? WHERE id = ? RETURNING *"
  ).bind(title, done, id).first();
  res.json(item);
});

app.delete("/api/items/:id", async (req, res) => {
  const db = await getDb();
  const id = Number(req.params.id);
  const result = await db.prepare("DELETE FROM items WHERE id = ?").bind(id).run();
  if (result.meta.changes === 0) return res.status(404).json({ error: "ไม่พบรายการ" });
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
