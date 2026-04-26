const form = document.getElementById("record-form");
const nameInput = document.getElementById("name");
const fatherInput = document.getElementById("father");
const amountInput = document.getElementById("amount");
const submitBtn = document.getElementById("submit-btn");
const cancelEditBtn = document.getElementById("cancel-edit");
const messageEl = document.getElementById("form-message");
const tbody = document.getElementById("records-body");
const refreshBtn = document.getElementById("refresh-btn");

let editingId = null;

function setMessage(text, type) {
  messageEl.textContent = text || "";
  messageEl.className = "message" + (type ? ` ${type}` : "");
}

function setEditing(id) {
  editingId = id;
  submitBtn.textContent = id ? "Save changes" : "Add record";
  cancelEditBtn.hidden = !id;
  if (!id) {
    form.reset();
  }
}

cancelEditBtn.addEventListener("click", () => {
  setEditing(null);
  setMessage("");
  document.querySelectorAll("tr.selected").forEach((tr) => tr.classList.remove("selected"));
});

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  });
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { error: text };
    }
  }
  if (!res.ok) {
    const err = new Error(data?.error || res.statusText || "Request failed");
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

function renderRows(records) {
  tbody.innerHTML = "";
  if (!records.length) {
    const tr = document.createElement("tr");
    tr.className = "empty-row";
    tr.innerHTML = '<td colspan="4">No records yet. Add one using the form.</td>';
    tbody.appendChild(tr);
    return;
  }
  for (const r of records) {
    const tr = document.createElement("tr");
    tr.dataset.id = r.id;
    if (r.id === editingId) tr.classList.add("selected");
    tr.innerHTML = `
      <td>${escapeHtml(r.name)}</td>
      <td>${escapeHtml(r.father)}</td>
      <td>${escapeHtml(r.amount)}</td>
      <td class="cell-actions">
        <button type="button" class="btn btn-edit" data-action="edit">Edit</button>
        <button type="button" class="btn btn-delete" data-action="delete">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  }
}

function escapeHtml(s) {
  const div = document.createElement("div");
  div.textContent = s;
  return div.innerHTML;
}

async function loadRecords() {
  try {
    const { records } = await api("/api/records");
    renderRows(records);
  } catch (e) {
    tbody.innerHTML = "";
    const tr = document.createElement("tr");
    tr.className = "empty-row";
    tr.innerHTML = `<td colspan="4">Could not load records: ${escapeHtml(e.message)}</td>`;
    tbody.appendChild(tr);
  }
}

tbody.addEventListener("click", async (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const tr = btn.closest("tr");
  const id = tr?.dataset.id;
  if (!id) return;

  if (btn.dataset.action === "edit") {
    const name = tr.cells[0].textContent;
    const father = tr.cells[1].textContent;
    const amount = tr.cells[2].textContent;
    nameInput.value = name;
    fatherInput.value = father;
    amountInput.value = amount;
    setEditing(id);
    setMessage("Editing selected record.", "ok");
    document.querySelectorAll("tr.selected").forEach((r) => r.classList.remove("selected"));
    tr.classList.add("selected");
    nameInput.focus();
  }

  if (btn.dataset.action === "delete") {
    if (!confirm("Delete this record?")) return;
    try {
      await api(`/api/records/${encodeURIComponent(id)}`, { method: "DELETE" });
      if (editingId === id) setEditing(null);
      setMessage("Record deleted.", "ok");
      await loadRecords();
    } catch (err) {
      setMessage(err.message, "error");
    }
  }
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  setMessage("");
  const payload = {
    name: nameInput.value,
    father: fatherInput.value,
    amount: amountInput.value,
  };
  try {
    if (editingId) {
      await api(`/api/records/${encodeURIComponent(editingId)}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      setMessage("Record updated.", "ok");
    } else {
      await api("/api/records", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setMessage("Record added.", "ok");
    }
    setEditing(null);
    document.querySelectorAll("tr.selected").forEach((r) => r.classList.remove("selected"));
    await loadRecords();
  } catch (err) {
    setMessage(err.message, "error");
  }
});

refreshBtn.addEventListener("click", () => {
  setMessage("");
  loadRecords();
});

loadRecords();
