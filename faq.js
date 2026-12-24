// ===== SPRÅK =====
// Samma språkval som på startsidan, så att gästen slipper välja om.
const langToggle = document.getElementById("langToggle");
const translatable = document.querySelectorAll("[data-en]");
translatable.forEach((el) => { el.dataset.sv = el.textContent; });

let currentLang = "sv";

function setLanguage(lang) {
  currentLang = lang;
  document.documentElement.lang = lang;
  translatable.forEach((el) => { el.textContent = el.dataset[lang]; });
  langToggle.textContent = lang === "sv" ? "In English" : "På svenska";
  langToggle.lang = lang === "sv" ? "en" : "sv";
}

let savedLang = null;
try { savedLang = localStorage.getItem("lang"); } catch (e) { /* lagring avstängd */ }
const startLang = new URLSearchParams(location.search).get("lang") || savedLang;
if (startLang === "en") setLanguage("en");

langToggle.addEventListener("click", () => {
  const next = currentLang === "sv" ? "en" : "sv";
  setLanguage(next);
  try { localStorage.setItem("lang", next); } catch (e) { /* lagring avstängd */ }
});

// ===== MENY PÅ MOBIL =====
const menu = document.getElementById("menu");
const menuToggle = document.getElementById("menuToggle");

menuToggle.addEventListener("click", () => {
  const open = menu.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});

// ===== FÄLLBARA RUTOR =====
// När en ruta ovanför stängs flyttas sidan. Detta håller kvar den klickade frågan på samma plats.
document.querySelectorAll(".accordion summary").forEach((summary) => {
  summary.addEventListener("click", () => {
    const before = summary.getBoundingClientRect().top;
    requestAnimationFrame(() => {
      window.scrollBy({ top: summary.getBoundingClientRect().top - before, behavior: "instant" });
    });
  });
});