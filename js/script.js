// script.js
// To-Do List Mini Project - Coding Camp

// Elemen DOM utama
const todoForm = document.getElementById("todo-form");
const taskInput = document.getElementById("task-input");
const dateInput = document.getElementById("date-input");
const formError = document.getElementById("form-error");

const filterSelect = document.getElementById("filter-select");
const clearAllBtn = document.getElementById("clear-all-btn");

const tableBody = document.getElementById("todo-table-body");
const emptyMessage = document.getElementById("empty-message");

const totalCountEl = document.getElementById("total-count");
const completedCountEl = document.getElementById("completed-count");
const pendingCountEl = document.getElementById("pending-count");

// State to-do
let todos = [];
const STORAGE_KEY = "cc_todos";

// Muat data dari localStorage (bonus, tidak wajib di brief)
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        todos = parsed;
      }
    }
  } catch (error) {
    console.error("Gagal membaca localStorage:", error);
    todos = [];
  }

  renderTodos();
}

// Simpan data ke localStorage
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    console.error("Gagal menyimpan ke localStorage:", error);
  }
}

// Validasi form input
function validateForm(task, date) {
  if (!task && !date) {
    formError.textContent = "Judul to-do dan tanggal wajib diisi.";
    return false;
  }

  if (!task) {
    formError.textContent = "Judul to-do tidak boleh kosong.";
    return false;
  }

  if (!date) {
    formError.textContent = "Tanggal to-do tidak boleh kosong.";
    return false;
  }

  formError.textContent = "";
  return true;
}

// Tambah to-do baru
function addTodo(task, date) {
  const newTodo = {
    id: Date.now(),
    title: task,
    date: date,
    completed: false,
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();
}

// Hapus satu to-do berdasarkan id
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

// Toggle status selesai/belum selesai
function toggleTodo(id) {
  const todo = todos.find((item) => item.id === id);
  if (!todo) return;

  todo.completed = !todo.completed;
  saveTodos();
  renderTodos();
}

// Update statistik (total, selesai, belum selesai)
function updateStats() {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const pending = total - completed;

  totalCountEl.textContent = total;
  completedCountEl.textContent = completed;
  pendingCountEl.textContent = pending;
}

// Render daftar to-do ke tabel
function renderTodos() {
  const filterValue = filterSelect.value; // all | pending | completed

  const filteredTodos = todos.filter((todo) => {
    if (filterValue === "completed") {
      return todo.completed;
    }
    if (filterValue === "pending") {
      return !todo.completed;
    }
    return true; // "all"
  });

  tableBody.innerHTML = "";

  if (filteredTodos.length === 0) {
    emptyMessage.style.display = "block";
  } else {
    emptyMessage.style.display = "none";
  }

  filteredTodos.forEach((todo) => {
    const tr = document.createElement("tr");

    if (todo.completed) {
      tr.classList.add("completed");
    }

    // Kolom judul to-do
    const titleTd = document.createElement("td");
    titleTd.textContent = todo.title;

    // Kolom tanggal
    const dateTd = document.createElement("td");
    dateTd.textContent = todo.date || "-";

    // Kolom status
    const statusTd = document.createElement("td");
    statusTd.classList.add("status-cell");
    const statusSpan = document.createElement("span");
    statusSpan.classList.add(
      "status-pill",
      todo.completed ? "completed" : "pending"
    );
    statusSpan.textContent = todo.completed ? "Selesai" : "Belum selesai";
    statusTd.appendChild(statusSpan);

    // Kolom aksi (tombol selesai & hapus)
    const actionsTd = document.createElement("td");
    actionsTd.classList.add("action-buttons");

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "btn secondary btn-toggle";
    toggleBtn.textContent = todo.completed ? "Tandai Belum" : "Tandai Selesai";
    toggleBtn.dataset.id = String(todo.id);

    const deleteBtn = document.createElement("button");
    deleteBtn.className = "btn danger btn-delete";
    deleteBtn.textContent = "Hapus";
    deleteBtn.dataset.id = String(todo.id);

    actionsTd.appendChild(toggleBtn);
    actionsTd.appendChild(deleteBtn);

    tr.appendChild(titleTd);
    tr.appendChild(dateTd);
    tr.appendChild(statusTd);
    tr.appendChild(actionsTd);

    tableBody.appendChild(tr);
  });

  updateStats();
}

// Event: submit form
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const task = taskInput.value.trim();
  const date = dateInput.value;

  const isValid = validateForm(task, date);
  if (!isValid) {
    return;
  }

  addTodo(task, date);

  // Reset form
  todoForm.reset();
});

// Event: filter berubah
filterSelect.addEventListener("change", function () {
  renderTodos();
});

// Event: Hapus semua
clearAllBtn.addEventListener("click", function () {
  if (todos.length === 0) return;

  const yakin = window.confirm("Yakin ingin menghapus semua to-do?");
  if (!yakin) return;

  todos = [];
  saveTodos();
  renderTodos();
});

// Event delegasi untuk tombol di dalam tabel
tableBody.addEventListener("click", function (event) {
  const target = event.target;

  if (target.matches(".btn-delete")) {
    const id = Number(target.dataset.id);
    deleteTodo(id);
  }

  if (target.matches(".btn-toggle")) {
    const id = Number(target.dataset.id);
    toggleTodo(id);
  }
});

// Inisialisasi awal
loadTodos();
