// --- TaskNest Note App Logic ---

let notes = JSON.parse(localStorage.getItem("tasknest_notes")) || [];
let selectedNoteId = null;
const autosaveInterval = 5 * 60 * 1000; // 5 mins

// DOM Elements
const noteEditor = document.getElementById("note-editor");
const noSelection = document.getElementById("no-selection");
const titleInput = document.getElementById("note-title");
const contentInput = document.getElementById("note-content");
const categorySelect = document.getElementById("category-select");
const favBtn = document.getElementById("fav-btn");
const deleteBtn = document.getElementById("delete-btn");
const tasksList = document.getElementById("tasks-list");
const addTaskBtn = document.getElementById("add-task-btn");
const autosaveCheckbox = document.getElementById("autosave-checkbox");
const manualSaveBtn = document.getElementById("manual-save-btn");
const addNoteBtn = document.getElementById("add-note-btn");
const filterButtons = document.querySelectorAll(".btn-filter");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");

// 📌 Render Notes Sidebar
function renderSidebarNotes() {
  filterButtons.forEach(btn => btn.classList.remove("active"));
  const activeBtn = [...filterButtons].find(btn => btn.dataset.filter === currentFilter);
  if (activeBtn) activeBtn.classList.add("active");

  // Update counts
  const counts = {
    all: notes.filter(n => !n.isDeleted).length,
    fav: notes.filter(n => n.isFavorite && !n.isDeleted).length,
    deleted: notes.filter(n => n.isDeleted).length,
    Travel: notes.filter(n => n.category === "Travel" && !n.isDeleted).length,
    Personal: notes.filter(n => n.category === "Personal" && !n.isDeleted).length,
    Life: notes.filter(n => n.category === "Life" && !n.isDeleted).length,
    Work: notes.filter(n => n.category === "Work" && !n.isDeleted).length,
    Other: notes.filter(n => n.category === "Other" && !n.isDeleted).length,
  };
  for (const key in counts) {
    const el = document.getElementById(`count-${key}`);
    if (el) el.textContent = counts[key];
  }

  // TODO: Display in sidebar list (you can expand this to show clickable note titles)
}

let currentFilter = "all";

// ➕ Add Note
addNoteBtn.addEventListener("click", () => {
  const newNote = {
    id: Date.now(),
    title: "",
    content: "",
    category: "Other",
    isFavorite: false,
    isDeleted: false,
    tasks: [],
    createdAt: new Date().toISOString()
  };
  notes.unshift(newNote);
  selectedNoteId = newNote.id;
  renderNoteEditor(newNote);
  renderSidebarNotes();
  saveNotes();
});

// 📝 Render Note Editor
function renderNoteEditor(note) {
  if (!note) return;

  noSelection.style.display = "none";
  noteEditor.style.display = "flex";

  titleInput.value = note.title;
  contentInput.value = note.content;
  categorySelect.value = note.category;
  favBtn.classList.toggle("fav", note.isFavorite);

  tasksList.innerHTML = "";
  note.tasks.forEach((task, index) => {
    const div = document.createElement("div");
    div.className = "task-item";
    div.innerHTML = `
      <input type="checkbox" ${task.done ? "checked" : ""} data-index="${index}" />
      <input type="text" value="${task.text}" data-index="${index}" />
      <button class="delete-task-btn" data-index="${index}">×</button>
    `;
    tasksList.appendChild(div);
  });
}

// ✅ Save Notes to localStorage
function saveNotes() {
  const current = notes.find(n => n.id === selectedNoteId);
  if (current) {
    current.title = titleInput.value;
    current.content = contentInput.value;
    current.category = categorySelect.value;
    current.tasks = [...tasksList.querySelectorAll(".task-item")].map(item => ({
      text: item.querySelector("input[type='text']").value,
      done: item.querySelector("input[type='checkbox']").checked
    }));
  }
  localStorage.setItem("tasknest_notes", JSON.stringify(notes));
  renderSidebarNotes();
}

// 🧠 Load existing selected note when title/content changes
titleInput.addEventListener("input", saveNotes);
contentInput.addEventListener("input", saveNotes);
categorySelect.addEventListener("change", saveNotes);

// ⭐ Favorite toggle
favBtn.addEventListener("click", () => {
  const current = notes.find(n => n.id === selectedNoteId);
  if (current) {
    current.isFavorite = !current.isFavorite;
    favBtn.classList.toggle("fav", current.isFavorite);
    saveNotes();
  }
});

// 🗑️ Delete note
deleteBtn.addEventListener("click", () => {
  const current = notes.find(n => n.id === selectedNoteId);
  if (current) {
    current.isDeleted = true;
    selectedNoteId = null;
    noteEditor.style.display = "none";
    noSelection.style.display = "block";
    saveNotes();
  }
});

// ➕ Add Task
addTaskBtn.addEventListener("click", () => {
  const current = notes.find(n => n.id === selectedNoteId);
  if (!current) return;

  current.tasks.push({ text: "", done: false });
  renderNoteEditor(current);
  saveNotes();
});

// 🧹 Task events (delete/edit)
tasksList.addEventListener("click", (e) => {
  const index = e.target.dataset.index;
  const current = notes.find(n => n.id === selectedNoteId);
  if (!current) return;

  if (e.target.classList.contains("delete-task-btn")) {
    current.tasks.splice(index, 1);
  }
  saveNotes();
  renderNoteEditor(current);
});
tasksList.addEventListener("input", saveNotes);
tasksList.addEventListener("change", saveNotes);

// 💾 Manual Save
manualSaveBtn.addEventListener("click", () => {
  saveNotes();
  manualSaveBtn.textContent = "✅ Saved!";
  setTimeout(() => manualSaveBtn.textContent = "Save Now", 1500);
});

// 🔁 Auto-save
if (autosaveCheckbox.checked) {
  setInterval(() => {
    if (autosaveCheckbox.checked) saveNotes();
  }, autosaveInterval);
}

// 🔍 Search, Sort, Filter (basic for now)
searchInput.addEventListener("input", () => {
  // You can implement note filtering here
});
sortSelect.addEventListener("change", () => {
  const val = sortSelect.value;
  notes.sort((a, b) => {
    if (val === "title") return a.title.localeCompare(b.title);
    if (val === "category") return a.category.localeCompare(b.category);
    if (val === "createdAtAsc") return new Date(a.createdAt) - new Date(b.createdAt);
    return new Date(b.createdAt) - new Date(a.createdAt); // Default: Newest first
  });
  renderSidebarNotes();
});

// Load last selected note on refresh
window.addEventListener("load", () => {
  if (notes.length > 0) {
    selectedNoteId = notes[0].id;
    renderNoteEditor(notes[0]);
  }
  renderSidebarNotes();
});


// EXPORT Notes as JSON file
document.getElementById("export-btn").addEventListener("click", () => {
  const dataStr = JSON.stringify(notes, null, 2);
  const blob = new Blob([dataStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "tasknest_notes_export.json";
  a.click();
  URL.revokeObjectURL(url);
});

// IMPORT Notes from JSON file
document.getElementById("import-btn").addEventListener("click", () => {
  document.getElementById("import-input").click();
});

document.getElementById("import-input").addEventListener("change", (event) => {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const importedNotes = JSON.parse(e.target.result);
      if (Array.isArray(importedNotes)) {
        // Merge imported notes with existing notes
        importedNotes.forEach(note => {
          // Avoid duplicate ids, you can adjust as needed
          if (!notes.find(n => n.id === note.id)) {
            notes.push(note);
          }
        });
        localStorage.setItem("tasknest_notes", JSON.stringify(notes));
        alert("Notes imported successfully!");
        renderSidebarNotes();
      } else {
        alert("Invalid notes format!");
      }
    } catch {
      alert("Error reading file! Make sure it’s valid JSON.");
    }
  };
  reader.readAsText(file);

  // Reset input value so same file can be uploaded again
  event.target.value = "";
});
