const user = getUser();
const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
let currentFilter = "upcoming";
let appointments = [];
let cancelId = null;

async function loadAppointments() {
  const today = formatDate(new Date());
  const data = await api("/appointments?email=" + encodeURIComponent(user.email));

  appointments = data
    .filter((a) => a.doctor)
    .map((a) => {
      const state = a.status === "cancelled" ? "cancelled" : a.date < today ? "past" : "upcoming";
      return { ...a, state };
    });
  renderList();
}

function renderStats() {
  const count = (state) => appointments.filter((a) => a.state === state).length;
  const spent = appointments
    .filter((a) => a.state !== "cancelled")
    .reduce((sum, a) => sum + a.doctor.price, 0);

  document.getElementById("countUpcoming").textContent = count("upcoming");
  document.getElementById("countPast").textContent = count("past");
  document.getElementById("countCancelled").textContent = count("cancelled");
  document.getElementById("totalSpent").textContent = spent + " EGP";
}

function renderList() {
  renderStats();

  const list = appointments.filter((a) => a.state === currentFilter);
  document.getElementById("emptyBox").classList.toggle("show", list.length === 0);

  const tagClass = { upcoming: "tag-green", past: "tag-gray", cancelled: "tag-red" };

  document.getElementById("apptList").innerHTML = list
    .map((a) => {
      const date = new Date(a.date + "T00:00");
      const action =
        a.state === "upcoming"
          ? `<button class="btn btn-outline btn-sm cancel-btn" data-id="${a._id}">Cancel</button>`
          : `<a href="doctor.html?id=${a.doctor._id}" class="btn btn-outline btn-sm">Book again</a>`;

      return `
        <article class="appt-card">
          <div class="date-badge">
            <b>${date.getDate()}</b>
            <span>${months[date.getMonth()]}</span>
          </div>
          <div>
            <div class="appt-doc">
              <img src="${a.doctor.img}" alt="${a.doctor.name}" width="56" height="56">
              <div>
                <h3>${a.doctor.name}</h3>
                <p>${a.doctor.specialty} · ${a.time} · ${a.doctor.hospital}</p>
              </div>
            </div>
            ${a.note ? `<p class="appt-note">Note: ${escapeHtml(a.note)}</p>` : ""}
          </div>
          <div class="appt-actions">
            <span class="tag ${tagClass[a.state]}">${a.state}</span>
            <span class="appt-code">Code: ${a.code}</span>
            ${action}
          </div>
        </article>`;
    })
    .join("");
}

if (!user) {
  document.getElementById("guestBox").classList.add("show");
  document.getElementById("dashboard").style.display = "none";
} else {
  document.getElementById("greeting").textContent = `Hello ${user.name.split(" ")[0]}, here are your visits.`;
  loadAppointments().catch((err) => showToast("Could not load appointments: " + err.message));
}

document.getElementById("apptTabs").addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll("#apptTabs .chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  currentFilter = e.target.dataset.filter;
  renderList();
});

const modal = document.getElementById("cancelModal");

document.getElementById("apptList").addEventListener("click", (e) => {
  if (!e.target.classList.contains("cancel-btn")) return;
  cancelId = e.target.dataset.id;
  const appt = appointments.find((a) => a._id === cancelId);
  document.getElementById("cancelText").textContent =
    `${appt.doctor.name} on ${appt.date} at ${appt.time}`;
  modal.classList.add("show");
});

document.getElementById("keepBtn").addEventListener("click", () => modal.classList.remove("show"));

document.getElementById("confirmCancel").addEventListener("click", async () => {
  try {
    await api(`/appointments/${cancelId}/cancel`, { method: "PUT" });
    showToast("Appointment cancelled");
    await loadAppointments();
  } catch (err) {
    showToast(err.message);
  }
  modal.classList.remove("show");
});
