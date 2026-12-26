const STORAGE_KEY = "notes";

const form = document.getElementById("note-form");
const textBox = document.getElementById("note-text");
const list = document.getElementById("note-list");
const emptyMessage = document.getElementById("empty-message");
const offlineBanner = document.getElementById("offline-banner");

// Read saved notes. If they are missing or broken, start empty.
function loadNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveNotes() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

let notes = loadNotes();

// Draw the list. textContent keeps user text safe (no HTML is run).
function render() {
  list.replaceChildren();
  for (const note of notes) {
    const item = document.createElement("li");
    item.className = "note";

    const text = document.createElement("p");
    text.className = "note-text";
    text.textContent = note.text;

    const date = document.createElement("time");
    date.className = "note-date";
    date.dateTime = new Date(note.created).toISOString();
    date.textContent = new Date(note.created).toLocaleString();

    item.append(text, date);
    list.append(item);
  }
  emptyMessage.hidden = notes.length > 0;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textBox.value.trim();
  if (!text) return;

  // Newest note goes first.
  notes.unshift({ id: Date.now().toString(36), text, created: Date.now() });
  saveNotes();
  render();
  textBox.value = "";
  textBox.focus();
});

// Show the offline message when there is no network.
function updateOnlineStatus() {
  offlineBanner.hidden = navigator.onLine;
}
window.addEventListener("online", updateOnlineStatus);
window.addEventListener("offline", updateOnlineStatus);

// The relative path keeps the service worker inside /notes/.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch((error) => {
      console.error("Service worker failed to register:", error);
    });
  });
}

updateOnlineStatus();
render();
