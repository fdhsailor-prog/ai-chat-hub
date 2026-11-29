const root = document.documentElement;
const themeButton = document.getElementById("themeButton");
const themeIcon = document.getElementById("themeIcon");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeIcon.textContent = theme === "dark" ? "☀" : "☾";
  try { localStorage.setItem("ai-chat-hub-theme", theme); } catch (_) {}
}

let savedTheme = "light";
try { savedTheme = localStorage.getItem("ai-chat-hub-theme") || "light"; } catch (_) {}
applyTheme(savedTheme);

themeButton.addEventListener("click", () => {
  applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
});

document.getElementById("newChatButton").addEventListener("click", () => {
  showToast("La création des conversations sera activée à l'étape 2.");
});

document.getElementById("composer").addEventListener("submit", (event) => {
  event.preventDefault();
  showToast("La connexion au modèle IA n'est pas encore activée.");
});

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      showToast("Le mode hors ligne sera disponible après publication HTTPS.");
    });
  });
}
