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
  renderWishes();
  renderExperience();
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

// ===== KORT SOM VÄNDS (toastmasters) =====
document.querySelectorAll(".flip").forEach((card) => {
  card.addEventListener("click", () => {
    const flipped = card.classList.toggle("flipped");
    card.setAttribute("aria-pressed", String(flipped));
  });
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
    showThanks(coming ? texts[currentLang].sentYes : texts[currentLang].sentNo, coming);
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

// Används efter OSA och när någon har bokat eller ångrat en önskning
function showThanks(text, withPetals, title = texts[currentLang].thanks) {
  document.getElementById("thanksTitle").textContent = title;
  document.getElementById("thanksText").textContent = text;
  thanks.showModal();
  if (withPetals) startPetals(canvas);
}

function stopPetals(canvas) {
  cancelAnimationFrame(petalFrame);
  canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
}

function startPetals(canvas) {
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
thanks.addEventListener("close", () => stopPetals(canvas));

// ===== ÖNSKELISTA =====
// Vad som är bokat hämtas från ert Google-ark när sidan öppnas.
const wishTexts = {
  sv: {
    more: "Visa mer", less: "Visa färre",
    buy: "Jag köper detta", undo: "Ångra", left: (n) => `${n} kvar`, booked: "Redan bokad", mine: "Bokad av dig",
    title: (w) => `Köper du ${w.toLowerCase()}?`,
    text: "Då visas det som bokat för andra gäster. Johanna och Oscar ser inte vem som har bokat.",
    confirm: "Ja, boka", saving: "Sparar…",
    done: "Din bokning är sparad. Nu är det bara att köpa presenten och ta med den den 13 maj! Ändrar du dig klickar du på Ångra i önskelistan.",
    undoneTitle: "avbokat",
    undone: "Din bokning är borttagen, så nu kan någon annan välja presenten. Titta gärna om det finns något annat du vill ge.",
    taken: "Någon annan hann före. Välj gärna något annat.",
    failed: "Det gick inte att spara. Försök igen om en stund.",
    offline: "Bokningen går inte att nå just nu."
  },
  en: {
    more: "Show more", less: "Show fewer",
    buy: "I'll buy this", undo: "Undo", left: (n) => `${n} left`, booked: "Already taken", mine: "Booked by you",
    title: (w) => `Are you buying ${w.toLowerCase()}?`,
    text: "It will then show as taken for other guests. Johanna and Oscar can't see who booked it.",
    confirm: "Yes, book it", saving: "Saving…",
    done: "Your booking is saved. All that's left is to buy the gift and bring it on 13 May! If you change your mind, click Undo in the wish list.",
    undoneTitle: "cancelled",
    undone: "Your booking has been removed, so someone else can now choose this gift. Feel free to see if there is something else you would like to give.",
    taken: "Someone else got there first. Please choose something else.",
    failed: "It could not be saved. Please try again in a moment.",
    offline: "Booking is unavailable right now."
  }
};
const wishItems = document.querySelectorAll("[data-wish]");
const wishList = document.querySelector(".wishes");
const wishOrder = [...wishList.children]; // er rangordning från index.html
const wishDialog = document.getElementById("wishDialog");
const wishConfirm = document.getElementById("wishConfirm");
let wishStock = null;      // null = hämtas, false = gick inte att hämta
let wishBusy = "";         // önskningen som sparas just nu
let wishMessage = {};      // felmeddelande per önskning
let chosenWish = null;

// Koden för en egen bokning sparas i gästens webbläsare, så att den går att ångra
function getMyWishes() {
  try { return JSON.parse(localStorage.getItem("wishes")) || {}; } catch (e) { return {}; }
}
function setMyWish(id, code) {
  const mine = getMyWishes();
  if (code) mine[id] = code; else delete mine[id];
  try { localStorage.setItem("wishes", JSON.stringify(mine)); } catch (e) { /* lagring avstängd */ }
}

function renderWishes() {
  const t = wishTexts[currentLang];
  const mine = getMyWishes();
  wishItems.forEach((item) => {
    const id = item.dataset.wish;
    const status = item.querySelector(".wish-status");
    const button = item.querySelector(".wish-button");
    const stock = wishStock && wishStock[id];
    const left = stock ? stock.antal - stock.bokade : 0;
    const isMine = Boolean(stock && mine[id]);

    item.classList.toggle("booked", Boolean(stock) && left <= 0);
    button.hidden = !stock || (left <= 0 && !isMine);
    button.disabled = Boolean(wishBusy);
    button.textContent = isMine ? t.undo : t.buy;

    if (wishBusy === id) status.textContent = t.saving;
    else if (wishMessage[id]) status.textContent = t[wishMessage[id]];
    else if (wishStock === null) status.textContent = "";
    else if (!stock) status.textContent = t.offline;
    else if (isMine) status.textContent = t.mine;
    else if (left <= 0) status.textContent = t.booked;
    else status.textContent = stock.antal > 1 ? t.left(left) : "";
  });
  sortWishes();
}

// Flyttar det som andra har bokat sist. Blir det ledigt igen hamnar det på sin gamla plats.
// Gästens egen bokning står kvar, så att den är lätt att hitta och ångra.
function sortWishes() {
  const mine = getMyWishes();
  const isLast = (item) => item.classList.contains("booked") && !mine[item.dataset.wish];
  const sorted = [...wishOrder.filter((item) => !isLast(item)), ...wishOrder.filter(isLast)];
  if (sorted.some((item, i) => item !== wishList.children[i])) wishList.append(...sorted);
  showWishes();
}

// Så många önskningar visas innan gästen klickar på "Visa mer"
const WISHES_SHOWN = 4;
let showAllWishes = false;
const moreButton = document.createElement("button");
moreButton.type = "button";
moreButton.className = "wish-button wish-more";
wishList.after(moreButton);

function showWishes() {
  const t = wishTexts[currentLang];
  [...wishList.children].forEach((item, i) => { item.hidden = !showAllWishes && i >= WISHES_SHOWN; });
  moreButton.hidden = wishOrder.length <= WISHES_SHOWN;
  moreButton.textContent = showAllWishes ? t.less : t.more;
  moreButton.setAttribute("aria-expanded", String(showAllWishes));
}

moreButton.addEventListener("click", () => {
  const before = moreButton.getBoundingClientRect().top;
  showAllWishes = !showAllWishes;
  showWishes();
  if (showAllWishes) {
    // Flyttar tangentbordsfokus till det första nya kortet
    const firstNew = wishList.children[WISHES_SHOWN];
    firstNew.tabIndex = -1;
    firstNew.focus({ preventScroll: true });
  } else {
    // Håller kvar knappen på samma plats på skärmen när korten fälls ihop
    window.scrollBy({ top: moreButton.getBoundingClientRect().top - before, behavior: "instant" });
  }
});

async function loadWishes() {
  try {
    const response = await fetch(SEND_URL);
    const result = await response.json();
    wishStock = result.ok ? result.onskningar : false;
  } catch (error) {
    console.error(error);
    wishStock = false;
  }
  renderWishes();
}

async function saveWish(id, type) {
  const code = type === "boka"
    ? Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => n.toString(16).padStart(2, "0")).join("")
    : getMyWishes()[id];
  wishBusy = id;
  wishMessage = {};
  renderWishes();
  try {
    const response = await fetch(SEND_URL, { method: "POST", body: new URLSearchParams({ typ: type, id, kod: code }) });
    const result = await response.json();
    if (result.onskningar) wishStock = result.onskningar;
    if (result.ok) setMyWish(id, type === "boka" ? code : "");
    else wishMessage[id] = result.full ? "taken" : "failed";
  } catch (error) {
    console.error(error);
    wishMessage[id] = "failed";
  }
  wishBusy = "";
  renderWishes();
  if (wishMessage[id]) return; // Gick det fel står det på etiketten i stället
  const t = wishTexts[currentLang];
  if (type === "boka") showThanks(t.done, true);
  else showThanks(t.undone, false, t.undoneTitle);
}

wishItems.forEach((item) => {
  const id = item.dataset.wish;
  item.querySelector(".wish-button").addEventListener("click", () => {
    if (getMyWishes()[id]) { saveWish(id, "angra"); return; }
    const t = wishTexts[currentLang];
    chosenWish = id;
    document.getElementById("wishTitle").textContent = t.title(item.querySelector("h3").textContent);
    document.getElementById("wishText").textContent = t.text;
    wishConfirm.textContent = t.confirm;
    wishDialog.showModal();
  });
});
wishConfirm.addEventListener("click", () => {
  wishDialog.close();
  saveWish(chosenWish, "boka");
});
document.getElementById("wishCancel").addEventListener("click", () => wishDialog.close());
wishDialog.addEventListener("click", (event) => {
  if (event.target === wishDialog) wishDialog.close();
});
renderWishes();
loadWishes();

// ===== UPPLEVELSER OCH BRÖLLOPSRESAN =====
const expTexts = {
  sv: {
    title: { upplevelse: "Ge oss en upplevelse", resa: "Bidra till bröllopsresan" },
    names: { spa: "Spa", hotell: "Hotellnatt", middag: "Middag för två", resa: "Bröllopsresan" },
    place: {
      "": "Har du en särskild plats i tanke? (valfritt)",
      spa: "Har du ett särskilt spa i tanke? (valfritt)",
      hotell: "Har du ett särskilt hotell i tanke? (valfritt)",
      middag: "Var tycker du att vi ska äta? (valfritt)",
      resa: "Vill du skicka med en hälsning? (valfritt)"
    },
    gift: "Bröllopspresent",
    pay: "Vi har fått ditt meddelande. Swisha det belopp du vill ge till numret här nedanför.",
    noNumber: "Vi har fått ditt meddelande. Mejla oss på brudparet2028@gmail.com så får du vårt Swishnummer.",
    copy: "Kopiera numret", copied: "Kopierat!", saving: "Skickar…",
    failed: "Det gick inte att skicka. Försök igen, eller mejla oss på brudparet2028@gmail.com."
  },
  en: {
    title: { upplevelse: "Give us an experience", resa: "Contribute to our honeymoon" },
    names: { spa: "Spa", hotell: "Hotel night", middag: "Dinner for two", resa: "Honeymoon" },
    place: {
      "": "Do you have a particular place in mind? (optional)",
      spa: "Do you have a particular spa in mind? (optional)",
      hotell: "Do you have a particular hotel in mind? (optional)",
      middag: "Where do you think we should eat? (optional)",
      resa: "Would you like to include a greeting? (optional)"
    },
    gift: "Wedding gift",
    pay: "We have received your message. Swish any amount you like to the number below.",
    noNumber: "We have received your message. Email us at brudparet2028@gmail.com for our Swish number.",
    copy: "Copy number", copied: "Copied!", saving: "Sending…",
    failed: "It could not be sent. Please try again, or email us at brudparet2028@gmail.com."
  }
};
const expDialog = document.getElementById("expDialog");
const expForm = document.getElementById("expForm");
const expPetals = document.getElementById("expPetals");
const expPay = document.getElementById("expPay");
const expStatus = document.getElementById("expStatus");
const swishCopy = document.getElementById("swishCopy");

const expChoices = document.getElementById("expChoices");
let expKind = "upplevelse"; // eller "resa"

function getChoice() {
  return expKind === "resa" ? "resa" : expForm.elements.val.value;
}

function renderExperience() {
  const t = expTexts[currentLang];
  document.getElementById("expTitle").textContent = t.title[expKind];
  document.getElementById("expPlatsLabel").textContent = t.place[getChoice()];
  swishCopy.textContent = t.copy;
}

function openExperience(kind) {
  expKind = kind;
  expChoices.hidden = kind === "resa";
  expChoices.disabled = kind === "resa";
  document.getElementById("expTipsField").hidden = kind !== "resa";
  document.getElementById("expTips").disabled = kind !== "resa";
  expForm.reset();
  expForm.hidden = false;
  document.getElementById("expTitle").hidden = false;
  expPay.hidden = true;
  expStatus.textContent = "";
  renderExperience();
  expDialog.showModal();
}

function showSwish(number, choice) {
  const t = expTexts[currentLang];
  const message = `${t.gift}: ${t.names[choice]}`;
  document.getElementById("expPayText").textContent = number ? t.pay : t.noNumber;
  document.getElementById("expSwish").hidden = !number;
  document.getElementById("swishNumber").textContent = number;
  document.getElementById("swishMessage").textContent = message;
  // Öppnar Swish med nummer och meddelande ifyllt. Gästen skriver själv beloppet.
  document.getElementById("swishLink").href =
    `https://app.swish.nu/1/p/sw/?sw=${number.replace(/\D/g, "")}&msg=${encodeURIComponent(message)}&cur=SEK&edit=amt,msg&src=qr`;
  expForm.hidden = true;
  expPay.hidden = false;
  document.getElementById("expTitle").hidden = true;
  expPay.focus();
  startPetals(expPetals);
}

expForm.addEventListener("change", renderExperience);
expForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new URLSearchParams(new FormData(expForm));
  const choice = getChoice();
  data.set("typ", "upplevelse");
  data.set("val", choice);
  const button = document.getElementById("expSend");
  button.disabled = true;
  expStatus.textContent = expTexts[currentLang].saving;
  try {
    const response = await fetch(SEND_URL, { method: "POST", body: data });
    const result = await response.json();
    if (!result.ok) throw new Error("Valet togs inte emot");
    showSwish(result.swish || "", choice);
  } catch (error) {
    console.error(error);
    expStatus.textContent = expTexts[currentLang].failed;
  }
  button.disabled = false;
});

swishCopy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(document.getElementById("swishNumber").textContent);
    swishCopy.textContent = expTexts[currentLang].copied;
  } catch (e) {
    getSelection().selectAllChildren(document.getElementById("swishNumber")); // Gästen kan då kopiera själv
  }
});

// Hela etiketten går att klicka på, inte bara knappen
document.querySelector("#experience .tag").addEventListener("click", () => openExperience("upplevelse"));
document.querySelector("#honeymoon .tag").addEventListener("click", () => openExperience("resa"));
expDialog.querySelectorAll("[data-close]").forEach((button) => {
  button.addEventListener("click", () => expDialog.close());
});
expDialog.addEventListener("close", () => stopPetals(expPetals));
renderExperience();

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