// ===== SPRÅK =====
// Svenskan läses från HTML:en, engelskan från data-en på samma element.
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
  formStatus.textContent = "";
  replyCopy.hidden = true;
}

// ===== MENY PÅ MOBIL =====
const menu = document.getElementById("menu");
const menuToggle = document.getElementById("menuToggle");

function toggleMenu(open) {
  menu.classList.toggle("open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
}

menuToggle.addEventListener("click", () => toggleMenu(!menu.classList.contains("open")));
menu.addEventListener("click", (event) => {
  if (event.target.closest("a")) toggleMenu(false);
});

// ===== FÄLLBARA RUTOR =====
// När en ruta ovanför stängs flyttas sidan. Detta håller kvar den klickade rubriken på samma plats.
document.querySelectorAll(".accordion summary").forEach((summary) => {
  summary.addEventListener("click", () => {
    const before = summary.getBoundingClientRect().top;
    requestAnimationFrame(() => {
      const moved = summary.getBoundingClientRect().top - before;
      window.scrollBy({ top: moved, behavior: "instant" });
    });
  });
});

// ===== OSA =====
const osaForm = document.getElementById("osaForm");
const allergiField = document.getElementById("allergiField");
const formStatus = document.getElementById("formStatus");

// Allergifrågan behövs inte för den som tackar nej
osaForm.addEventListener("change", () => {
  const declined = osaForm.elements.kommer.value === "nej";
  allergiField.hidden = declined;
  document.getElementById("allergier").disabled = declined;
});

// Klistra in webbadressen från Google-skriptet mellan citattecknen. Den slutar på /exec
const SEND_URL = "https://script.google.com/macros/s/AKfycbze_ifsjDlt3rD-4ag8QLxFYy4_JjZTObY8mYeCqMfAZ48X3lotYt0j6km7Gwu12gN6/exec";

const EMAIL = "brudparet2028@gmail.com";
const replyCopy = document.getElementById("replyCopy");
const replyText = document.getElementById("replyText");
const sendButton = osaForm.querySelector("button[type=submit]");

const texts = {
  sv: {
    name: "Namn", coming: "Kommer", yes: "Ja", no: "Nej", allergies: "Allergier eller specialkost", other: "Övrigt",
    sending: "Skickar ditt svar…",
    thanks: "tack",
    sentYes: "Ditt svar är skickat. Vi längtar efter att fira med dig den 13 maj!",
    sentNo: "Ditt svar är skickat. Vad synd att du inte kan komma, vi kommer att sakna dig!",
    failed: `Ditt svar gick inte att skicka. Försök igen, eller kopiera svaret nedan och mejla det till ${EMAIL}.`,
    copied: `Svaret är kopierat. Klistra in det i ett mejl till ${EMAIL}.`
  },
  en: {
    name: "Name", coming: "Attending", yes: "Yes", no: "No", allergies: "Allergies or dietary requirements", other: "Other",
    sending: "Sending your reply…",
    thanks: "thank you",
    sentYes: "Your reply has been sent. We can't wait to celebrate with you on 13 May!",
    sentNo: "Your reply has been sent. We're sorry you can't make it, and we'll miss you!",
    failed: `Your reply could not be sent. Try again, or copy your reply below and email it to ${EMAIL}.`,
    copied: `Your reply has been copied. Paste it into an email to ${EMAIL}.`
  }
};

osaForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new URLSearchParams(new FormData(osaForm));
  const coming = data.get("kommer") === "ja";

  sendButton.disabled = true;
  replyCopy.hidden = true;
  formStatus.textContent = texts[currentLang].sending;

  try {
    if (!SEND_URL) throw new Error("SEND_URL saknas i script.js");
    const response = await fetch(SEND_URL, { method: "POST", body: data });
    const result = await response.json();
    if (!result.ok) throw new Error("Svaret togs inte emot");

    osaForm.reset();
    allergiField.hidden = false;
    document.getElementById("allergier").disabled = false;
    formStatus.textContent = "";
    showThanks(coming);
  } catch (error) {
    console.error(error);
    const t = texts[currentLang];
    const lines = [`${t.name}: ${data.get("namn")}`, `${t.coming}: ${coming ? t.yes : t.no}`];
    if (data.get("allergier")) lines.push(`${t.allergies}: ${data.get("allergier")}`);
    if (data.get("ovrigt")) lines.push(`${t.other}: ${data.get("ovrigt")}`);
    replyText.value = lines.join("\n");
    replyCopy.hidden = false;
    formStatus.textContent = t.failed;
  } finally {
    sendButton.disabled = false;
  }
});

document.getElementById("copyButton").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(replyText.value);
    formStatus.textContent = texts[currentLang].copied;
  } catch (e) {
    replyText.select(); // Gästen kan då kopiera själv
  }
});

// ===== POPUP OCH ROSBLAD =====
const thanks = document.getElementById("thanks");
const canvas = document.getElementById("confetti");
let petalFrame = 0;

function showThanks(coming) {
  const t = texts[currentLang];
  document.getElementById("thanksTitle").textContent = t.thanks;
  document.getElementById("thanksText").textContent = coming ? t.sentYes : t.sentNo;
  thanks.showModal();
  if (coming) startPetals();
}

function startPetals() {
  // Ingen animation för den som har valt minskad rörelse på sin enhet
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const ctx = canvas.getContext("2d");
  const scale = window.devicePixelRatio || 1;
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);

  const colors = ["#a9b596", "#7f8c5c", "#c9a24e", "#f3e1c0", "#ffffff"];
  const petals = Array.from({ length: Math.min(120, Math.round(width / 6)) }, () => ({
    x: Math.random() * width,
    y: -20 - Math.random() * height * 0.7,
    size: 11 + Math.random() * 10,
    fall: 85 + Math.random() * 80,
    sway: 25 + Math.random() * 40,
    turn: Math.random() * Math.PI * 2,
    spin: 0.8 + Math.random() * 1.6,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));

  const start = performance.now();
  function draw(now) {
    const time = Math.max(0, now - start) / 1000;
    let visible = false;
    ctx.clearRect(0, 0, width, height);
    petals.forEach((p) => {
      const y = p.y + p.fall * time;
      if (y > height + 20) return;
      visible = true;
      const angle = p.turn + p.spin * time;
      ctx.save();
      ctx.translate(p.x + Math.sin(angle * 0.6) * p.sway, y);
      ctx.rotate(angle * 0.5);
      ctx.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(angle))); // Får bladen att vända sig i luften
      drawPetal(ctx, p.size, p.color);
      ctx.restore();
    });
    if (visible) petalFrame = requestAnimationFrame(draw);
  }
  petalFrame = requestAnimationFrame(draw);
}

// Ritar ett rosblad: smalt vid fästet, brett och mjukt vågigt upptill, med en vikt kant
function drawPetal(ctx, size, color) {
  ctx.beginPath();
  ctx.moveTo(-size * 0.12, size * 0.9);
  ctx.bezierCurveTo(-size * 0.75, size * 0.65, -size * 1.2, -size * 0.1, -size * 0.85, -size * 0.6);
  ctx.bezierCurveTo(-size * 0.6, -size * 0.95, -size * 0.15, -size * 0.8, size * 0.1, -size * 0.88);
  ctx.bezierCurveTo(size * 0.5, -size * 1.02, size * 1.0, -size * 0.75, size * 1.0, -size * 0.25);
  ctx.bezierCurveTo(size * 1.0, size * 0.3, size * 0.5, size * 0.8, size * 0.12, size * 0.92);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  // Mörkare vid fästet, ljusare mot kanten
  const shade = ctx.createRadialGradient(0, size * 0.9, 0, 0, size * 0.9, size * 1.8);
  shade.addColorStop(0, "rgba(80, 60, 30, 0.38)");
  shade.addColorStop(0.55, "rgba(80, 60, 30, 0.08)");
  shade.addColorStop(1, "rgba(255, 255, 255, 0.3)");
  ctx.fillStyle = shade;
  ctx.fill();

  // Den vikta kanten
  ctx.beginPath();
  ctx.moveTo(-size * 0.85, -size * 0.6);
  ctx.bezierCurveTo(-size * 0.6, -size * 0.95, -size * 0.15, -size * 0.8, size * 0.1, -size * 0.88);
  ctx.bezierCurveTo(size * 0.5, -size * 1.02, size * 1.0, -size * 0.75, size * 1.0, -size * 0.25);
  ctx.bezierCurveTo(size * 0.7, -size * 0.7, -size * 0.2, -size * 0.45, -size * 0.85, -size * 0.6);
  ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
  ctx.fill();
}

document.getElementById("thanksClose").addEventListener("click", () => thanks.close());
// Klick utanför rutan stänger också
thanks.addEventListener("click", (event) => {
  if (event.target === thanks) thanks.close();
});
thanks.addEventListener("close", () => {
  cancelAnimationFrame(petalFrame);
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
});

// ===== STARTSPRÅK =====
// Länken index.html?lang=en öppnar sidan direkt på engelska.
// Annars används det språk besökaren valde senast.
let savedLang = null;
try { savedLang = localStorage.getItem("lang"); } catch (e) { /* lagring avstängd */ }
const startLang = new URLSearchParams(location.search).get("lang") || savedLang;
if (startLang === "en") setLanguage("en");

langToggle.addEventListener("click", () => {
  const next = currentLang === "sv" ? "en" : "sv";
  setLanguage(next);
  try { localStorage.setItem("lang", next); } catch (e) { /* lagring avstängd */ }
});