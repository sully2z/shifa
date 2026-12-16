const API_URL = location.protocol === "file:" ? "http://localhost:5000/api" : "/api";
const root = document.documentElement;
const savedTheme = localStorage.getItem("shifa_theme");

if (savedTheme) {
  root.setAttribute("data-theme", savedTheme);
}

function toggleTheme() {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  localStorage.setItem("shifa_theme", next);
}

function getUser() {
  return JSON.parse(localStorage.getItem("shifa_user"));
}

async function api(path, options = {}) {
  const response = await fetch(API_URL + path, {
    headers: { "Content-Type": "application/json" },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Request failed");
  return data;
}

function formatDate(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function specialtyImage(name) {
  return `assets/img/spec-${name.toLowerCase()}.svg`;
}

function showToast(message) {
  let toast = document.querySelector(".toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2500);
}

document.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG" && !e.target.dataset.fallback) {
      e.target.dataset.fallback = "true";
      e.target.src = "assets/img/avatar.svg";
    }
  },
  true
);

document.addEventListener("DOMContentLoaded", () => {
  document.querySelector(".theme-toggle").addEventListener("click", toggleTheme);

  const menuBtn = document.querySelector(".menu-btn");
  const nav = document.querySelector(".nav");
  menuBtn.addEventListener("click", () => nav.classList.toggle("open"));

  const user = getUser();
  if (user) {
    document.body.classList.add("logged-in");
    document.querySelector(".user-chip .avatar").textContent = user.name[0].toUpperCase();
    document.querySelector(".user-chip .name").textContent = user.name.split(" ")[0];
  }

  const logoutBtn = document.querySelector(".logout-btn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      localStorage.removeItem("shifa_user");
      window.location.href = "index.html";
    });
  }

  document.querySelectorAll(".year").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
});
