let notes = JSON.parse(localStorage.getItem('telegramNotes')) || [];
let activeId = null;

const notesList = document.getElementById('notesList');
const welcome = document.getElementById('welcome');
const editor = document.getElementById('editor');
const titleInput = document.getElementById('titleInput');
const bodyInput = document.getElementById('bodyInput');
const lastSaved = document.querySelector('#lastSaved span');
const searchBox = document.getElementById('searchBox');
const themeToggle = document.getElementById('themeToggle');

document.getElementById('newNoteBtn').onclick = newNote;
document.getElementById('saveBtn').onclick = saveNote;
document.getElementById('deleteBtn').onclick = deleteNote;
document.getElementById('exportBtn').onclick = exportNotes;
document.getElementById('importBtn').onclick = () => importFile.click();
document.getElementById('importFile').onchange = importNotes;
searchBox.oninput = renderNotes;
themeToggle.onclick = toggleTheme;

renderNotes();
loadTheme();

function newNote() {
  const note = { id: Date.now(), title: 'ملاحظة جديدة', body: '', updated: new Date().toISOString() };
  notes.unshift(note);
  saveToStorage();
  renderNotes();
  selectNote(note.id);
}
function selectNote(id) {
  activeId = id;
  const note = notes.find(n => n.id === id);
  if (!note) return;
  titleInput.value = note.title;
  bodyInput.value = note.body;
  welcome.classList.add('hidden');
  editor.classList.remove('hidden');
  renderNotes();
}
function saveNote() {
  const note = notes.find(n => n.id === activeId);
  if (!note) return;
  note.title = titleInput.value || 'بدون عنوان';
  note.body = bodyInput.value;
  note.updated = new Date().toISOString();
  saveToStorage();
  renderNotes();
  lastSaved.textContent = new Date().toLocaleTimeString('ar-EG');
}
function deleteNote() {
  if (!activeId) return;
  if (!confirm('حذف هذه الملاحظة؟')) return;
  notes = notes.filter(n => n.id !== activeId);
  saveToStorage();
  renderNotes();
  editor.classList.add('hidden');
  welcome.classList.remove('hidden');
}
function renderNotes() {
  const q = searchBox.value.toLowerCase();
  const filtered = notes.filter(n => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q));
  notesList.innerHTML = '';
  filtered.forEach(n => {
    const li = document.createElement('li');
    li.className = 'note-item' + (n.id === activeId ? ' active' : '');
    li.onclick = () => selectNote(n.id);
    li.innerHTML = `<div class="note-title">${escapeHtml(n.title)}</div><div class="note-snippet">${escapeHtml(n.body.slice(0, 50))}</div>`;
    notesList.appendChild(li);
  });
}
function exportNotes() {
  const blob = new Blob([JSON.stringify(notes, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `notes-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
}
function importNotes(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const imported = JSON.parse(reader.result);
      if (Array.isArray(imported)) {
        notes = [...imported, ...notes];
        saveToStorage();
        renderNotes();
      }
    } catch {
      alert('ملف غير صالح');
    }
  };
  reader.readAsText(file);
}
function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
}
function loadTheme() {
  const saved = localStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', saved);
}
function saveToStorage() {
  localStorage.setItem('telegramNotes', JSON.stringify(notes));
}
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}