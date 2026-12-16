const citySelect = document.getElementById("city");
const specialtySelect = document.getElementById("specialty");
const dateInput = document.getElementById("date");
const specGrid = document.getElementById("specGrid");
const track = document.getElementById("docTrack");

dateInput.min = formatDate(new Date());

document.getElementById("searchForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const params = new URLSearchParams();
  const data = new FormData(e.target);
  for (const [key, value] of data) {
    if (value.trim()) params.set(key, value.trim());
  }
  window.location.href = "doctors.html?" + params.toString();
});

async function loadMeta() {
  try {
    const meta = await api("/doctors/meta");
    meta.cities.forEach((c) => citySelect.add(new Option(c, c)));
    meta.specialties.forEach((s) => specialtySelect.add(new Option(s.name, s.name)));

    specGrid.innerHTML = meta.specialties
      .slice(0, 6)
      .map(
        (s) => `
        <a href="doctors.html?specialty=${encodeURIComponent(s.name)}" class="spec-card">
          <img src="${specialtyImage(s.name)}" alt="${s.name}" width="160" height="160">
          <h4>${s.name}</h4>
          <span>${s.count} ${s.count === 1 ? "doctor" : "doctors"}</span>
        </a>`
      )
      .join("");
  } catch (err) {
    specGrid.innerHTML = `<p class="load-error">Could not load specialties: ${err.message}</p>`;
  }
}

let slide = 0;
let doctorCount = 0;
const cardWidth = 252 + 24;
const visible = 4;

async function loadTopDoctors() {
  try {
    const doctors = await api("/doctors?sort=rating&limit=8");
    doctorCount = doctors.length;
    track.innerHTML = doctors
      .map(
        (d) => `
        <a href="doctor.html?id=${d._id}" class="doc-card">
          <img src="${d.img}" alt="${d.name}" width="252" height="240">
          <div class="doc-card-body">
            <span class="tag tag-blue">${d.specialty}</span>
            <h4>${d.name}</h4>
            <p>${d.hospital}, ${d.city}</p>
            <div class="doc-card-foot">
              <span>★ ${d.rating} (${d.reviews})</span>
              <span class="price">${d.price} EGP</span>
            </div>
          </div>
        </a>`
      )
      .join("");
  } catch (err) {
    track.innerHTML = `<p class="load-error">Could not load doctors: ${err.message}</p>`;
  }
}

function moveSlider(step) {
  const max = Math.max(doctorCount - visible, 0);
  slide = Math.min(Math.max(slide + step, 0), max);
  track.style.transform = `translateX(-${slide * cardWidth}px)`;
}

document.getElementById("prevDoc").addEventListener("click", () => moveSlider(-1));
document.getElementById("nextDoc").addEventListener("click", () => moveSlider(1));

const newsForm = document.getElementById("newsForm");
newsForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const email = document.getElementById("newsEmail");
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value);
  newsForm.classList.toggle("invalid", !valid);
  if (valid) {
    showToast("Subscribed! Check your inbox.");
    email.value = "";
  }
});

loadMeta();
loadTopDoctors();
