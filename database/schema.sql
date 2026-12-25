CREATE TABLE IF NOT EXISTS items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0
);

INSERT OR IGNORE INTO items (id, title, done) VALUES
  (1, 'อ่านบทเรียนภาษาไทยบทที่ 4 และตอบคำถาม', 0),
  (2, 'ทำแบบฝึกหัดคณิตศาสตร์เรื่องเศษส่วน', 0),
  (3, 'วาดแผนผังวงจรไฟฟ้าสำหรับรายงานวิทยาศาสตร์', 0);
