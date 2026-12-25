let items = [];
let editingIndex = null;
let editValue = "";

const addForm = document.getElementById("addForm");
const itemInput = document.getElementById("itemInput");
const itemList = document.getElementById("itemList");
const emptyMessage = document.getElementById("emptyMessage");
const intro = document.getElementById("intro");
const itemCount = document.getElementById("itemCount");
const progressText = document.getElementById("progressText");
const progressFill = document.getElementById("progressFill");
const todayLabel = document.getElementById("todayLabel");
const toast = document.getElementById("toast");

let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3000);
}

async function request(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) showToast("ไม่สามารถเชื่อมต่อกับเซิร์ฟเวอร์ได้");
  return response;
}

function hideIntro() {
  if (intro.classList.contains("is-hidden")) return;
  intro.classList.add("is-hidden");
}

if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  hideIntro();
} else {
  setTimeout(hideIntro, 1600);
  intro.addEventListener("click", hideIntro);
}

todayLabel.textContent = new Date().toLocaleDateString("th-TH", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

async function saveEdit(index) {
  const title = editValue.trim();
  if (!title) return;
  await request(`/api/items/${items[index].id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  editingIndex = null;
  await loadItems();
}

function render() {
  itemList.replaceChildren();
  emptyMessage.hidden = items.length > 0;

  const doneCount = items.filter((item) => item.done).length;
  itemCount.textContent = `${items.length} รายการ`;
  progressText.textContent = `${doneCount} / ${items.length}`;
  progressFill.style.width = items.length ? `${(doneCount / items.length) * 100}%` : "0%";

  items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = item.done ? "item is-done" : "item";

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.addEventListener("change", async () => {
      await request(`/api/items/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: checkbox.checked }),
      });
      await loadItems();
    });

    if (editingIndex === index) {
      const input = document.createElement("input");
      input.className = "edit-input";
      input.type = "text";
      input.value = editValue;
      input.setAttribute("aria-label", "แก้ไขชื่อการบ้าน");
      input.addEventListener("input", () => {
        editValue = input.value;
      });
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") saveEdit(index);
        if (event.key === "Escape") {
          editingIndex = null;
          render();
        }
      });
      label.append(checkbox, input);
      input.focus();
      input.select();
    } else {
      const text = document.createElement("span");
      text.textContent = item.title;
      label.append(checkbox, text);
    }

    const actions = document.createElement("div");
    actions.className = "item-actions";

    if (editingIndex === index) {
      const save = document.createElement("button");
      save.type = "button";
      save.className = "btn-save";
      save.textContent = "บันทึก";
      save.addEventListener("click", () => saveEdit(index));

      const cancel = document.createElement("button");
      cancel.type = "button";
      cancel.textContent = "ยกเลิก";
      cancel.addEventListener("click", () => {
        editingIndex = null;
        render();
      });
      actions.append(save, cancel);
    } else {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "แก้ไข";
      edit.addEventListener("click", () => {
        editingIndex = index;
        editValue = item.title;
        render();
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "btn-delete";
      remove.textContent = "ลบ";
      remove.addEventListener("click", async () => {
        await request(`/api/items/${item.id}`, { method: "DELETE" });
        editingIndex = null;
        await loadItems();
      });
      actions.append(edit, remove);
    }

    li.append(label, actions);
    itemList.append(li);
  });
}

addForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = itemInput.value.trim();
  if (!title) return;
  await request("/api/items", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  itemInput.value = "";
  await loadItems();
  itemList.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  itemInput.focus({ preventScroll: true });
});

async function loadItems() {
  const response = await request("/api/items");
  items = await response.json();
  render();
}

loadItems();
