// Change this if the WhatsApp number changes (country code 91, no spaces or +)
const WHATSAPP = "919825018846";

const form = document.getElementById("enquiry");

// Pre-fill returning visitor details if available
["name", "phone", "place"].forEach((field) => {
  let saved;
  try { saved = localStorage.getItem("mc_" + field); } catch (e) {}
  if (saved && form.elements[field]) {
    form.elements[field].value = saved;
  }
});

form.addEventListener("submit", function (event) {
  event.preventDefault();
  const data = new FormData(this);

  const name = (data.get("name") || "").trim();
  const phone = (data.get("phone") || "").trim();
  const service = (data.get("service") || "").trim();
  const place = (data.get("place") || "").trim();
  const msg = (data.get("msg") || "").trim();

  // Save details for convenience on return visits
  try {
    localStorage.setItem("mc_name", name);
    localStorage.setItem("mc_phone", phone);
    if (place) localStorage.setItem("mc_place", place);
  } catch (e) {}

  const lines = [
    "*New Website Enquiry — Mehul Computers*",
    `• *Name:* ${name}`,
    `• *Phone:* ${phone}`,
    `• *Service:* ${service}`,
    `• *Area / Village:* ${place || "Not specified"}`,
    `• *Message:* ${msg || "None"}`
  ];

  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(lines.join("\n"))}`;
  const status = document.getElementById("status");
  status.innerHTML = 'Opening WhatsApp — press <strong>Send</strong> to finish your enquiry. If it did not open, <a target="_blank" rel="noopener">tap here</a>.';
  status.querySelector("a").href = url;

  window.open(url, "_blank", "noopener");
});

// Jump to the form with one field already filled in
function startEnquiry(field, value) {
  form.elements[field].value = value;
  form.scrollIntoView();
  form.elements.name.focus({ preventScroll: true });
}
document.querySelectorAll("[data-service]").forEach((b) =>
  b.addEventListener("click", () => startEnquiry("service", b.dataset.service)));
document.querySelectorAll("[data-area]").forEach((b) =>
  b.addEventListener("click", () => startEnquiry("place", b.dataset.area)));

// Camera plan: switch cameras and night view
const plan = document.querySelector(".plan");
document.querySelectorAll("[data-toggle]").forEach((b) =>
  b.addEventListener("click", () => {
    const on = b.getAttribute("aria-pressed") !== "true";
    b.setAttribute("aria-pressed", on);
    const key = b.dataset.toggle;
    if (key === "night") plan.classList.toggle("night", on);
    else plan.querySelector(key === "cam1" ? ".v1" : ".v2").classList.toggle("off", !on);
  }));

// Mobile menu
const menu = document.querySelector(".menu");
const nav = document.getElementById("nav");
function setMenu(open) {
  nav.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
}
menu.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

// Highlight the menu link for the section on screen
if ("IntersectionObserver" in window) {
  const links = [...nav.querySelectorAll("a")];
  const seen = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      links.forEach((a) => a.classList.toggle("current", a.hash === "#" + e.target.id));
    });
  }, { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => seen.observe(document.querySelector(a.hash)));
}

// Today's row and "open now", using India time. Hours: Mon to Sat, 9 AM to 8 PM.
const india = new Date(Date.now() + 330 * 60000);
const day = india.getUTCDay();
const hour = india.getUTCHours();
document.querySelector(`tr[data-day="${day}"]`).classList.add("today");
const isOpen = day !== 0 && hour >= 9 && hour < 20;
const badge = document.getElementById("open-now");
badge.textContent = isOpen ? "Open now, until 8 PM" : "Closed now. Send a WhatsApp message.";
badge.classList.toggle("closed", !isOpen);
badge.hidden = false;
