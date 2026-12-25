const items = [];
let editingIndex = null;
let editValue = "";

const addForm = document.getElementById("addForm");
const itemInput = document.getElementById("itemInput");
const itemList = document.getElementById("itemList");
const emptyMessage = document.getElementById("emptyMessage");

function saveEdit(index) {
  const title = editValue.trim();
  if (!title) return;
  items[index].title = title;
  editingIndex = null;
  render();
}

function render() {
  itemList.replaceChildren();
  emptyMessage.hidden = items.length > 0;

  items.forEach((item, index) => {
    const li = document.createElement("li");
    li.className = item.done ? "item is-done" : "item";

    const label = document.createElement("label");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = item.done;
    checkbox.addEventListener("change", () => {
      item.done = checkbox.checked;
      render();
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
      remove.addEventListener("click", () => {
        items.splice(index, 1);
        editingIndex = null;
        render();
      });
      actions.append(edit, remove);
    }

    li.append(label, actions);
    itemList.append(li);
  });
}

addForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = itemInput.value.trim();
  if (!title) return;
  items.push({ title, done: false });
  itemInput.value = "";
  render();
  itemList.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  itemInput.focus({ preventScroll: true });
});

render();
