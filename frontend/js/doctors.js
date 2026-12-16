const params = new URLSearchParams(window.location.search);

const searchInput = document.getElementById("search");
const specialtyFilter = document.getElementById("specialtyFilter");
const cityFilter = document.getElementById("cityFilter");
const priceFilter = document.getElementById("priceFilter");
const priceValue = document.getElementById("priceValue");
const sortBy = document.getElementById("sortBy");
const list = document.getElementById("doctorList");
const specChips = document.getElementById("specChips");
const emptyState = document.getElementById("emptyState");

let minRating = 0;
let typingTimer;

async function loadFilters() {
  const meta = await api("/doctors/meta");
  meta.specialties.forEach((s) => specialtyFilter.add(new Option(s.name, s.name)));
  meta.cities.forEach((c) => cityFilter.add(new Option(c, c)));

  specChips.innerHTML =
    `<button class="chip" data-spec="">All</button>` +
    meta.specialties.map((s) => `<button class="chip" data-spec="${s.name}">${s.name}</button>`).join("");

  specialtyFilter.value = params.get("specialty") || "";
  cityFilter.value = params.get("city") || "";
  searchInput.value = params.get("q") || "";
}

function buildQuery() {
  const query = new URLSearchParams({ sort: sortBy.value, maxPrice: priceFilter.value });
  if (searchInput.value.trim()) query.set("q", searchInput.value.trim());
  if (specialtyFilter.value) query.set("specialty", specialtyFilter.value);
  if (cityFilter.value) query.set("city", cityFilter.value);
  if (minRating) query.set("minRating", minRating);
  return query.toString();
}

async function renderDoctors() {
  priceValue.textContent = priceFilter.value;
  specChips.querySelectorAll(".chip").forEach((chip) => {
    chip.classList.toggle("active", chip.dataset.spec === specialtyFilter.value);
  });

  try {
    const result = await api("/doctors?" + buildQuery());

    document.getElementById("resultCount").textContent = `${result.length} doctors available`;
    emptyState.classList.toggle("show", result.length === 0);

    list.innerHTML = result
      .map(
        (d) => `
        <article class="doctor-row">
          <img src="${d.img}" alt="${d.name}" width="160" height="160">
          <div class="doctor-info">
            <span class="tag tag-blue">${d.specialty}</span>
            <h3>${d.name}</h3>
            <p class="title">${d.title}</p>
            <div class="doctor-meta">
              <span><b>★ ${d.rating}</b> (${d.reviews} reviews)</span>
              <span><b>${d.experience}</b> years exp.</span>
              <span>${d.hospital}, ${d.city}</span>
            </div>
          </div>
          <div class="doctor-side">
            <div>
              <div class="fee">${d.price} EGP</div>
              <small>per visit</small>
            </div>
            <a href="doctor.html?id=${d._id}" class="btn btn-primary btn-sm">Book now</a>
          </div>
        </article>`
      )
      .join("");
  } catch (err) {
    list.innerHTML = "";
    document.getElementById("resultCount").textContent = "Could not load doctors: " + err.message;
  }
}

searchInput.addEventListener("input", () => {
  clearTimeout(typingTimer);
  typingTimer = setTimeout(renderDoctors, 300);
});

priceFilter.addEventListener("input", () => (priceValue.textContent = priceFilter.value));
priceFilter.addEventListener("change", renderDoctors);
[specialtyFilter, cityFilter, sortBy].forEach((el) => el.addEventListener("change", renderDoctors));

specChips.addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  specialtyFilter.value = e.target.dataset.spec;
  renderDoctors();
});

document.getElementById("ratingOptions").addEventListener("click", (e) => {
  if (!e.target.classList.contains("chip")) return;
  document.querySelectorAll("#ratingOptions .chip").forEach((c) => c.classList.remove("active"));
  e.target.classList.add("active");
  minRating = Number(e.target.dataset.rating);
  renderDoctors();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  searchInput.value = "";
  specialtyFilter.value = "";
  cityFilter.value = "";
  priceFilter.value = 1000;
  sortBy.value = "rating";
  minRating = 0;
  document.querySelectorAll("#ratingOptions .chip").forEach((c, i) => c.classList.toggle("active", i === 0));
  renderDoctors();
});

loadFilters()
  .then(renderDoctors)
  .catch((err) => {
    document.getElementById("resultCount").textContent = "Could not reach the server: " + err.message;
  });
