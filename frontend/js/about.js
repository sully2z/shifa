const team = [
  { name: "Youssef Ahmed Hamedo", role: "Design system, theme, server setup & README" },
  { name: "Muhammad Ahmed Sulaiman Moawad", role: "Landing page, seed data & landing API" },
  { name: "Kenzy Walid Ameen Ahmed", role: "Doctors listing, Doctor model & filters API" },
  { name: "Sama Hassan Mohamed", role: "Doctor profile, booking & Appointment model" },
  { name: "Jana Mohamed Sameh Abdelhamid", role: "Login, registration & User model" },
  { name: "Nadeen Nabil Mohamed", role: "Appointments dashboard & its API" },
  { name: "Adham Emad", role: "About, Manage page (CRUD) & testing" }
];

const avatarColors = ["#3B71FE", "#58C27D", "#EF466F", "#FFBC1F", "#9757D7", "#23262F", "#2CB5C8"];

document.getElementById("teamGrid").innerHTML = team
  .map(
    (m, i) => `
    <div class="member">
      <div class="member-avatar" style="background:${avatarColors[i]}">${i + 1}</div>
      <h4>${m.name}</h4>
      <p>${m.role}</p>
    </div>`
  )
  .join("");

document.querySelectorAll(".faq-q").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.parentElement;
    const answer = item.querySelector(".faq-a");
    const isOpen = item.classList.toggle("open");
    answer.style.maxHeight = isOpen ? answer.scrollHeight + "px" : "0";
  });
});

function animateCounter(el) {
  const target = Number(el.dataset.target);
  const duration = 1500;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    el.textContent = Math.floor(progress * target).toLocaleString() + (progress === 1 && target >= 100 ? "+" : "");
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      observer.unobserve(entry.target);
    }
  });
});

document.querySelectorAll(".counters b").forEach((el) => observer.observe(el));

const contactForm = document.getElementById("contactForm");
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const checks = [
    ["cName", (v) => (v.trim().length >= 3 ? "" : "Name must be at least 3 letters")],
    ["cEmail", (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? "" : "Enter a valid email")],
    ["cMessage", (v) => (v.trim().length >= 10 ? "" : "Message must be at least 10 characters")]
  ];

  let valid = true;
  checks.forEach(([id, rule]) => {
    const input = document.getElementById(id);
    const message = rule(input.value);
    input.classList.toggle("invalid", message !== "");
    input.nextElementSibling.textContent = message;
    if (message) valid = false;
  });

  if (valid) {
    showToast("Thanks! We'll reply within 24 hours.");
    contactForm.reset();
  }
});
