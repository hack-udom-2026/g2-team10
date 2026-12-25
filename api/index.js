import express from "express";
import { createServer } from "node:http";
import { httpServerHandler } from "cloudflare:node";
import { env } from "cloudflare:workers";

const app = express();
app.use(express.json());

let items = [
  { id: 1, title: "ฝึกพิมพ์ดีดภาษาไทย 10 นาที", done: false },
  { id: 2, title: "ทำแบบฝึกหัดวิทยาศาสตร์เรื่องแรง", done: false },
  { id: 3, title: "บันทึกสิบบัตรคำศัพท์ภาษาอังกฤษ", done: false },
];
let nextId = 4;

app.get("/api/items", (req, res) => {
  res.json(items);
});

app.post("/api/items", (req, res) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  if (!title) return res.status(400).json({ error: "ชื่อการบ้านว่าง" });
  const item = { id: nextId++, title, done: false };
  items.push(item);
  res.status(201).json(item);
});

app.put("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const item = items.find((entry) => entry.id === id);
  if (!item) return res.status(404).json({ error: "ไม่พบรายการ" });
  if (typeof req.body?.title === "string") {
    const title = req.body.title.trim();
    if (title) item.title = title;
  }
  if (typeof req.body?.done === "boolean") item.done = req.body.done;
  res.json(item);
});

app.delete("/api/items/:id", (req, res) => {
  const id = Number(req.params.id);
  const index = items.findIndex((entry) => entry.id === id);
  if (index === -1) return res.status(404).json({ error: "ไม่พบรายการ" });
  items.splice(index, 1);
  res.status(204).end();
});

createServer(app).listen(8080);
export default httpServerHandler({ port: 8080 });
