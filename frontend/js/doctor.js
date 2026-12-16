const doctorId = new URLSearchParams(window.location.search).get("id");
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

let doctor = null;
let selectedDate = null;
let selectedTime = null;

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function fillProfile() {
  document.title = `${doctor.name} | Shifa`;
  setText("crumbName", doctor.name);
  document.getElementById("docImg").src = doctor.img;
  document.getElementById("docImg").alt = doctor.name;
  setText("docSpecialty", doctor.specialty);
  setText("docName", doctor.name);
  setText("docTitle", doctor.title);
  setText("docRating", "★ " + doctor.rating);
  setText("docReviews", doctor.reviews);
  setText("docExp", doctor.experience);
  setText("docAbout", doctor.about);
  setText("docHospital", doctor.hospital);
  setText("docCity", doctor.city);
  setText("docPrice", doctor.price + " EGP");
  setText("bookPrice", doctor.price + " EGP");
  setText("docAddress", `${doctor.hospital}, ${doctor.city}, Egypt`);
}

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab, .tab-panel").forEach((el) => el.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById(tab.dataset.tab).classList.add("active");
  });
});

function renderDays() {
  const daysBox = document.getElementById("days");
  for (let i = 0; i < 8; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    const btn = document.createElement("button");
    btn.className = "day";
    btn.innerHTML = `${dayNames[date.getDay()]}<b>${date.getDate()}</b>`;
    btn.disabled = !doctor.days.includes(date.getDay());
    btn.addEventListener("click", () => {
      document.querySelectorAll(".day").forEach((d) => d.classList.remove("active"));
      btn.classList.add("active");
      selectedDate = formatDate(date);
      selectedTime = null;
      renderSlots();
      updateSummary();
    });
    daysBox.appendChild(btn);
  }
}

async function renderSlots() {
  const box = document.getElementById("slots");
  if (!selectedDate) {
    box.innerHTML = `<p class="slots-hint">Pick a day first.</p>`;
    return;
  }

  box.innerHTML = `<p class="slots-hint">Loading times...</p>`;
  const taken = await api(`/appointments/taken?doctor=${doctor._id}&date=${selectedDate}`);
  box.innerHTML = "";

  doctor.slots.forEach((time) => {
    const btn = document.createElement("button");
    btn.className = "slot";
    btn.textContent = time;
    btn.disabled = taken.includes(time);
    btn.addEventListener("click", () => {
      document.querySelectorAll(".slot").forEach((s) => s.classList.remove("active"));
      btn.classList.add("active");
      selectedTime = time;
      updateSummary();
    });
    box.appendChild(btn);
  });
}

function updateSummary() {
  setText("sumDate", selectedDate ? new Date(selectedDate + "T00:00").toDateString() : "—");
  setText("sumTime", selectedTime || "—");
  document.getElementById("bookBtn").disabled = !(selectedDate && selectedTime);
}

document.getElementById("bookBtn").addEventListener("click", async () => {
  const user = getUser();
  if (!user) {
    window.location.href = `login.html?next=${encodeURIComponent("doctor.html?id=" + doctor._id)}`;
    return;
  }

  const bookBtn = document.getElementById("bookBtn");
  bookBtn.disabled = true;

  try {
    const appointment = await api("/appointments", {
      method: "POST",
      body: {
        doctor: doctor._id,
        patientName: user.name,
        patientEmail: user.email,
        date: selectedDate,
        time: selectedTime,
        note: document.getElementById("note").value.trim()
      }
    });
    setText("bookCode", appointment.code);
    document.getElementById("successModal").classList.add("show");
  } catch (err) {
    showToast(err.message);
    selectedTime = null;
    renderSlots();
    updateSummary();
  }
});

async function loadDoctor() {
  try {
    doctor = await api("/doctors/" + doctorId);
    fillProfile();
    renderDays();
    renderSlots();
  } catch (err) {
    document.querySelector(".profile-layout").innerHTML = `
      <div class="not-found">
        <h2>Doctor not found</h2>
        <p>${err.message}</p>
        <a href="doctors.html" class="btn btn-primary">Back to doctors</a>
      </div>`;
  }
}

loadDoctor();
