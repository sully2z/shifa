const rows = document.getElementById("doctorRows");
const searchInput = document.getElementById("manageSearch");
const sortSelect = document.getElementById("manageSort");
const formModal = document.getElementById("formModal");
const deleteModal = document.getElementById("deleteModal");
const form = document.getElementById("doctorForm");
const formError = document.getElementById("formError");
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

let doctors = [];
let editingId = null;
let deletingId = null;
let typingTimer;

document.getElementById("dayChecks").innerHTML = dayNames
  .map((d, i) => `<label><input type="checkbox" value="${i}"> ${d}</label>`)
  .join("");

async function loadDoctors() {
  const query = new URLSearchParams({ sort: sortSelect.value });
  if (searchInput.value.trim()) query.set("q", searchInput.value.trim());

  try {
    doctors = await api("/doctors?" + query.toString());
    document.getElementById("manageCount").textContent = `${doctors.length} doctors in the database`;
    renderRows();
  } catch (err) {
    rows.innerHTML = `<tr><td colspan="6">Could not load doctors: ${err.message}</td></tr>`;
  }
}

function renderRows() {
  rows.innerHTML = doctors
    .map(
      (d) => `
      <tr>
        <td>
          <div class="cell-doctor">
            <img src="${d.img}" alt="${d.name}" width="44" height="44">
            <div><b>${d.name}</b><small>${d.hospital}</small></div>
          </div>
        </td>
        <td><span class="tag tag-blue">${d.specialty}</span></td>
        <td>${d.city}</td>
        <td>${d.price} EGP</td>
        <td>★ ${d.rating}</td>
        <td>
          <div class="row-actions">
            <button class="icon-btn" data-edit="${d._id}">Edit</button>
            <button class="icon-btn delete" data-delete="${d._id}">Delete</button>
          </div>
        </td>
      </tr>`
    )
    .join("");
}

function openForm(doctor) {
  form.reset();
  formError.classList.remove("show");
  editingId = doctor ? doctor._id : null;
  document.getElementById("formTitle").textContent = doctor ? "Edit doctor" : "Add doctor";

  if (doctor) {
    ["name", "title", "specialty", "city", "hospital", "price", "experience", "rating", "img", "about"].forEach(
      (key) => (form.elements[key].value = doctor[key] ?? "")
    );
  }

  const days = doctor ? doctor.days : [0, 1, 2, 3, 4];
  document.querySelectorAll("#dayChecks input").forEach((box) => {
    box.checked = days.includes(Number(box.value));
  });

  formModal.classList.add("show");
}

function readForm() {
  const data = Object.fromEntries(new FormData(form));
  ["price", "experience", "rating"].forEach((key) => {
    data[key] = data[key] === "" ? undefined : Number(data[key]);
  });
  if (!data.img) delete data.img;
  data.days = [...document.querySelectorAll("#dayChecks input:checked")].map((b) => Number(b.value));
  return data;
}

function validate(data) {
  if (!data.name || !data.title || !data.specialty || !data.city || !data.hospital) {
    return "Please fill name, title, specialty, city and hospital.";
  }
  if (data.price === undefined || data.price < 0) return "Enter a valid fee.";
  if (data.rating !== undefined && (data.rating < 0 || data.rating > 5)) return "Rating must be between 0 and 5.";
  if (data.days.length === 0) return "Choose at least one working day.";
  return "";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = readForm();
  const message = validate(data);
  if (message) {
    formError.textContent = message;
    formError.classList.add("show");
    return;
  }

  try {
    if (editingId) {
      await api("/doctors/" + editingId, { method: "PUT", body: data });
      showToast("Doctor updated");
    } else {
      await api("/doctors", { method: "POST", body: data });
      showToast("Doctor added");
    }
    formModal.classList.remove("show");
    loadDoctors();
  } catch (err) {
    formError.textContent = err.message;
    formError.classList.add("show");
  }
});

rows.addEventListener("click", (e) => {
  const editId = e.target.dataset.edit;
  const deleteId = e.target.dataset.delete;

  if (editId) openForm(doctors.find((d) => d._id === editId));

  if (deleteId) {
    deletingId = deleteId;
    const doctor = doctors.find((d) => d._id === deleteId);
    document.getElementById("deleteText").textContent =
      `${doctor.name} and all of their appointments will be removed.`;
    deleteModal.classList.add("show");
  }
});

document.getElementById("confirmDelete").addEventListener("click", async () => {
  try {
    await api("/doctors/" + deletingId, { method: "DELETE" });
    showToast("Doctor deleted");
    loadDoctors();
  } catch (err) {
    showToast(err.message);
  }
  deleteModal.classList.remove("show");
});

document.getElementById("addBtn").addEventListener("click", () => openForm(null));
document.getElementById("closeForm").addEventListener("click", () => formModal.classList.remove("show"));
document.getElementById("keepDoctor").addEventListener("click", () => deleteModal.classList.remove("show"));

searchInput.addEventListener("input", () => {
  clearTimeout(typingTimer);
  typingTimer = setTimeout(loadDoctors, 300);
});
sortSelect.addEventListener("change", loadDoctors);

loadDoctors();
