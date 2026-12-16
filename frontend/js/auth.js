const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^01[0125][0-9]{8}$/;

function setError(input, message) {
  const field = input.closest(".field");
  field.querySelector(".error-msg").textContent = message;
  input.classList.toggle("invalid", message !== "");
  return message === "";
}

document.querySelectorAll(".show-pass").forEach((btn) => {
  btn.addEventListener("click", () => {
    const input = btn.previousElementSibling;
    const hidden = input.type === "password";
    input.type = hidden ? "text" : "password";
    btn.textContent = hidden ? "Hide" : "Show";
  });
});

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email");
    const password = document.getElementById("password");
    const alertBox = document.getElementById("formAlert");

    const okEmail = setError(email, emailPattern.test(email.value) ? "" : "Enter a valid email");
    const okPass = setError(password, password.value ? "" : "Password is required");
    if (!okEmail || !okPass) return;

    try {
      const user = await api("/users/login", {
        method: "POST",
        body: { email: email.value, password: password.value }
      });
      localStorage.setItem("shifa_user", JSON.stringify(user));
    } catch (err) {
      alertBox.textContent = err.message;
      alertBox.classList.add("show");
      return;
    }

    const next = new URLSearchParams(window.location.search).get("next");
    window.location.href = next && !next.includes("//") ? next : "appointments.html";
  });
}

function passwordScore(value) {
  let score = 0;
  if (value.length >= 8) score++;
  if (/[A-Z]/.test(value)) score++;
  if (/[0-9]/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;
  return score;
}

if (registerForm) {
  const fields = ["name", "email", "phone", "birth", "gender", "password", "confirm"];
  const input = {};
  fields.forEach((id) => (input[id] = document.getElementById(id)));

  input.password.addEventListener("input", () => {
    const score = passwordScore(input.password.value);
    const colors = ["#EF466F", "#EF466F", "#FFBC1F", "#58C27D", "#58C27D"];
    const bar = document.getElementById("strengthBar");
    bar.style.width = score * 25 + "%";
    bar.style.background = colors[score];
  });

  const rules = {
    name: (v) => (v.trim().split(" ").length >= 2 ? "" : "Enter your first and last name"),
    email: (v) => (emailPattern.test(v) ? "" : "Enter a valid email"),
    phone: (v) => (phonePattern.test(v) ? "" : "Use an Egyptian number like 01012345678"),
    birth: (v) => {
      if (!v) return "Date of birth is required";
      return new Date(v) < new Date() ? "" : "Date must be in the past";
    },
    gender: (v) => (v ? "" : "Select your gender"),
    password: (v) => (v.length >= 8 && /[0-9]/.test(v) ? "" : "At least 8 characters and one number"),
    confirm: (v) => (v === input.password.value && v ? "" : "Passwords do not match")
  };

  fields.forEach((id) => {
    input[id].addEventListener("blur", () => setError(input[id], rules[id](input[id].value)));
  });

  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    fields.forEach((id) => {
      if (!setError(input[id], rules[id](input[id].value))) valid = false;
    });

    const terms = document.getElementById("terms");
    document.getElementById("termsError").textContent = terms.checked ? "" : "You must accept the terms";
    if (!valid || !terms.checked) return;

    try {
      const user = await api("/users/register", {
        method: "POST",
        body: {
          name: input.name.value.trim(),
          email: input.email.value,
          phone: input.phone.value,
          birth: input.birth.value,
          gender: input.gender.value,
          password: input.password.value
        }
      });
      localStorage.setItem("shifa_user", JSON.stringify(user));
    } catch (err) {
      setError(input.email, err.message);
      return;
    }

    showToast("Account created! Redirecting...");
    setTimeout(() => (window.location.href = "doctors.html"), 1200);
  });
}
