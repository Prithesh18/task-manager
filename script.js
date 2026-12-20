const KEY = "task-manager-v1";
let tasks = [], filter = "all", editingId = null;
try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch (e) {} };

const list = document.getElementById("list");
const input = document.getElementById("newTask");

function render() {
  const shown = tasks.filter(t => filter === "all" || (filter === "done") === t.done);
  list.innerHTML = "";
  if (!shown.length) {
    list.innerHTML = '<li class="empty">' + (tasks.length ? "Nothing here." : "No tasks yet. Add one above.") + "</li>";
  }
  for (const t of shown) {
    const li = document.createElement("li");
    if (t.done) li.className = "done";
    const cb = document.createElement("input");
    cb.type = "checkbox"; cb.checked = t.done;
    cb.setAttribute("aria-label", "Mark complete");
    cb.onchange = () => { t.done = cb.checked; save(); render(); };
    li.appendChild(cb);

    if (editingId === t.id) {
      const ed = document.createElement("input");
      ed.className = "edit"; ed.value = t.text;
      const commit = () => {
        const v = ed.value.trim();
        if (v) t.text = v;
        editingId = null; save(); render();
      };
      ed.onkeydown = e => {
        if (e.key === "Enter") commit();
        if (e.key === "Escape") { editingId = null; render(); }
      };
      li.appendChild(ed);
      li.appendChild(btn("Save", "act", commit));
      setTimeout(() => ed.focus(), 0);
    } else {
      const s = document.createElement("span");
      s.className = "title"; s.textContent = t.text;
      li.appendChild(s);
      li.appendChild(btn("Edit", "act", () => { editingId = t.id; render(); }));
      li.appendChild(btn("Delete", "act del", () => { tasks = tasks.filter(x => x.id !== t.id); save(); render(); }));
    }
    list.appendChild(li);
  }
  const left = tasks.filter(t => !t.done).length;
  document.getElementById("count").textContent = left + (left === 1 ? " task" : " tasks") + " left";
  document.getElementById("clear").style.visibility = tasks.some(t => t.done) ? "visible" : "hidden";
  document.querySelectorAll("#filters button").forEach(b => b.classList.toggle("on", b.dataset.f === filter));
}
function btn(label, cls, fn) {
  const b = document.createElement("button");
  b.className = cls; b.textContent = label; b.type = "button"; b.onclick = fn;
  return b;
}

document.getElementById("addForm").addEventListener("submit", e => {
  e.preventDefault();
  const v = input.value.trim();
  if (!v) return;
  tasks.unshift({ id: Date.now() + Math.random(), text: v, done: false });
  input.value = ""; save(); render();
});
document.getElementById("filters").addEventListener("click", e => {
  if (e.target.dataset.f) { filter = e.target.dataset.f; render(); }
});
document.getElementById("clear").onclick = () => { tasks = tasks.filter(t => !t.done); save(); render(); };
render();
