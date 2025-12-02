const timeEl = document.getElementById("time");
const dateEl = document.getElementById("date");
const formEl = document.getElementById("link-form");
const inputEl = document.getElementById("link-input");
const shortcutsEl = document.getElementById("shortcuts");
const addShortcutBtn = document.getElementById("add-shortcut");
const themeBtn = document.getElementById("theme-btn");
const modal = document.getElementById("modal");
const settingsBtn = document.getElementById("settings-btn");
const closeModalBtn = document.getElementById("close-modal");
const themeSelect = document.getElementById("theme-select");
const showSecondsCheckbox = document.getElementById("show-seconds");
const resetDefaultsBtn = document.getElementById("reset-defaults");
const clockStyleSelect = document.getElementById("clock-style");
const defaultLocationInput = document.getElementById("default-location");
const tempUnitSelect = document.getElementById("temp-unit");
const widgetColumnsSelect = document.getElementById("widget-columns");

const openTimerBtn = document.getElementById("open-timer");
const timerPanel = document.getElementById("timer-panel");
const timerMinInput = document.getElementById("timer-min");
const startTimerBtn = document.getElementById("start-timer");
const stopTimerBtn = document.getElementById("stop-timer");
const closeTimerBtn = document.getElementById("close-timer");
const timerDisplay = document.getElementById("timer-display");

const widgetsBtn = document.getElementById("widgets-btn");
const widgetsModal = document.getElementById("widgets-modal");
const closeWidgetsBtn = document.getElementById("close-widgets");
const addWeatherWidgetBtn = document.getElementById("add-weather-widget");
const addNotesWidgetBtn = document.getElementById("add-notes-widget");
const clearWidgetsBtn = document.getElementById("clear-widgets");
const widgetsArea = document.getElementById("widgets-area");

const toolsBtn = document.getElementById("tools-btn");
const toolsModal = document.getElementById("tools-modal");
const closeToolsBtn = document.getElementById("close-tools");
const openChatBtn = document.getElementById("open-chat");

const chatPanel = document.getElementById("chat-panel");
const chatLog = document.getElementById("chat-log");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");
const chatClose = document.getElementById("chat-close");
const chatClear = document.getElementById("chat-clear");

const exportShortcutsBtn = document.getElementById("export-shortcuts");
const openQrBtn = document.getElementById("open-qr");
const qrPanel = document.getElementById("qr-panel");
const qrUrlInput = document.getElementById("qr-url");
const genQrBtn = document.getElementById("gen-qr");
const qrResult = document.getElementById("qr-result");
const closeQrBtn = document.getElementById("close-qr");

const openImageBtn = document.getElementById("open-imagegen");
const imagePanel = document.getElementById("image-panel");
const imgPrompt = document.getElementById("img-prompt");
const imgAspect = document.getElementById("img-aspect");
const genImageBtn = document.getElementById("gen-image");
const imageResult = document.getElementById("image-result");
const closeImageBtn = document.getElementById("close-image");

let settings = {
  theme: "auto",
  showSeconds: true,
  clockStyle: "wide",
  defaultLocation: "",
  tempUnit: "F",
  widgetColumns: 3,
  shortcuts: [
    { title: "Examples", url: "https://example.com" },
    { title: "Wikipedia", url: "https://wikipedia.org" },
    { title: "GitHub", url: "https://github.com" },
  ],
  widgets: [
    // widgets persist as {type, id, config}
  ],
};

// load settings
try {
  const raw = localStorage.getItem("nav_settings");
  if (raw) settings = JSON.parse(raw);
} catch (e) {
  console.error("Failed to load settings", e);
}

// ensure arrays exist to avoid runtime errors when old/partial settings are stored
settings.shortcuts = Array.isArray(settings.shortcuts) ? settings.shortcuts : [];
settings.widgets = Array.isArray(settings.widgets) ? settings.widgets : [];

// load chat history
let conversationHistory = [];
try {
  const rawChat = localStorage.getItem("nav_chat");
  if (rawChat) {
    conversationHistory = JSON.parse(rawChat);
    conversationHistory.forEach((m) => appendChat(m.role, m.content));
  }
} catch (e) {
  console.error("Failed to load chat", e);
}

// persist conversation changes
function persistChat() {
  try {
    localStorage.setItem("nav_chat", JSON.stringify(conversationHistory));
  } catch (e) {}
}

function saveSettings() {
  localStorage.setItem("nav_settings", JSON.stringify(settings));
}

let timeInterval;
function updateTime() {
  const now = new Date();
  const options = {
    hour: "2-digit",
    minute: "2-digit",
  };
  if (settings.showSeconds) options.second = "2-digit";
  const timeString = now.toLocaleTimeString(undefined, options);
  timeEl.textContent = settings.clockStyle === "compact" ? timeString.replace(/^0/, "") : timeString;
  dateEl.textContent = now.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

function startClock() {
  clearInterval(timeInterval);
  updateTime();
  timeInterval = setInterval(updateTime, settings.showSeconds ? 1000 : 60000);
}
startClock();

// Theme handling
function applyTheme() {
  document.documentElement.removeAttribute("data-theme");
  const t = settings.theme;
  if (t === "dark") document.documentElement.setAttribute("data-theme", "dark");
  else if (t === "light") document.documentElement.setAttribute("data-theme", "light");
  else if (t === "solar") document.documentElement.setAttribute("data-theme", "solar");
  else if (t === "midnight") document.documentElement.setAttribute("data-theme", "midnight");
  else if (t === "green") document.documentElement.setAttribute("data-theme", "green");
  else if (t === "ocean") document.documentElement.setAttribute("data-theme", "ocean");
  else if (t === "rose") document.documentElement.setAttribute("data-theme", "rose");
  else if (t === "amber") document.documentElement.setAttribute("data-theme", "amber");
  else {
    const hour = new Date().getHours();
    document.documentElement.setAttribute("data-theme", hour >= 7 && hour < 19 ? "light" : "dark");
  }
}
applyTheme();

// Shortcuts UI
function createShortcutTile(item, index) {
  const li = document.createElement("li");
  li.className = "tile";
  li.draggable = true;
  li.dataset.index = index;

  const title = document.createElement("div");
  title.className = "tile-title";
  title.textContent = item.title || item.url;

  const actions = document.createElement("div");
  actions.className = "tile-actions";

  const openBtn = document.createElement("button");
  openBtn.className = "tile-open";
  openBtn.title = "Open";
  openBtn.textContent = "↗";
  openBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    navigateTo(item.url);
  });

  const editBtn = document.createElement("button");
  editBtn.className = "tile-edit";
  editBtn.title = "Edit";
  editBtn.textContent = "✎";
  editBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    editShortcut(index);
  });

  const delBtn = document.createElement("button");
  delBtn.className = "tile-delete";
  delBtn.title = "Delete";
  delBtn.textContent = "✕";
  delBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    settings.shortcuts.splice(index, 1);
    saveSettings();
    renderShortcuts();
  });

  actions.append(openBtn, editBtn, delBtn);
  li.appendChild(title);
  li.appendChild(actions);

  // click opens
  li.addEventListener("click", () => navigateTo(item.url));

  // drag & drop reorder
  li.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("text/plain", index);
    li.classList.add("dragging");
  });
  li.addEventListener("dragend", () => {
    li.classList.remove("dragging");
  });

  li.addEventListener("dragover", (e) => {
    e.preventDefault();
    const dragging = shortcutsEl.querySelector(".dragging");
    if (!dragging || dragging === li) return;
    const from = Number(dragging.dataset.index);
    const to = Number(li.dataset.index);
    if (from === to) return;
    // reorder array
    const item = settings.shortcuts.splice(from, 1)[0];
    settings.shortcuts.splice(to, 0, item);
    saveSettings();
    renderShortcuts();
  });

  // long-press edit for touch
  let pressTimer;
  li.addEventListener("touchstart", () => {
    pressTimer = setTimeout(() => editShortcut(index), 600);
  });
  li.addEventListener("touchend", () => clearTimeout(pressTimer));

  return li;
}

function renderShortcuts() {
  shortcutsEl.innerHTML = "";
  settings.shortcuts.forEach((s, i) => {
    shortcutsEl.appendChild(createShortcutTile(s, i));
  });
}

function normalizeUrl(url) {
  if (!/^https?:\/\//i.test(url)) return "https://" + url;
  return url;
}

function navigateTo(url) {
  if (!url) return;
  const dest = normalizeUrl(url);
  if (window.top && window.top !== window) {
    window.top.location.href = dest;
  } else {
    window.location.href = dest;
  }
}

// editing / adding
function editShortcut(index) {
  const s = settings.shortcuts[index] || { title: "", url: "" };
  const title = prompt("Title:", s.title);
  if (title === null) return;
  const url = prompt("URL:", s.url);
  if (url === null) return;
  settings.shortcuts[index] = { title: title.trim() || url.trim(), url: normalizeUrl(url.trim()) };
  saveSettings();
  renderShortcuts();
}

addShortcutBtn.addEventListener("click", () => {
  const title = prompt("Shortcut title:");
  if (title === null) return;
  const url = prompt("URL (e.g. example.com):");
  if (!url) return;
  settings.shortcuts.push({ title: title.trim() || url.trim(), url: normalizeUrl(url.trim()) });
  saveSettings();
  renderShortcuts();
});

// keyboard shortcuts: numbers 1-9 open corresponding shortcut
document.addEventListener("keydown", (e) => {
  if (e.target && (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA")) return;
  if (e.key >= "1" && e.key <= "9") {
    const idx = Number(e.key) - 1;
    if (settings.shortcuts[idx]) navigateTo(settings.shortcuts[idx].url);
  }
  // quick focus on input with '/'
  if (e.key === "/") {
    e.preventDefault();
    inputEl.focus();
    inputEl.select();
  }
});

// form submit / navigation
formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  let url = inputEl.value.trim();
  if (!url) return;
  if (!/^https?:\/\//i.test(url)) {
    url = "https://" + url;
  }
  navigateTo(url);
});

// Settings modal
function openModal() {
  themeSelect.value = settings.theme || "auto";
  showSecondsCheckbox.checked = !!settings.showSeconds;
  clockStyleSelect.value = settings.clockStyle || "wide";
  defaultLocationInput.value = settings.defaultLocation || "";
  tempUnitSelect.value = settings.tempUnit || "F";
  widgetColumnsSelect.value = settings.widgetColumns ? String(settings.widgetColumns) : "3";
  modal.style.display = "block";
  modal.setAttribute("aria-hidden", "false");
}
function closeModal() {
  modal.style.display = "none";
  modal.setAttribute("aria-hidden", "true");
}
settingsBtn.addEventListener("click", openModal);
closeModalBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

themeSelect.addEventListener("change", () => {
  settings.theme = themeSelect.value;
  saveSettings();
  applyTheme();
});
showSecondsCheckbox.addEventListener("change", () => {
  settings.showSeconds = showSecondsCheckbox.checked;
  saveSettings();
  startClock();
});
clockStyleSelect.addEventListener("change", () => {
  settings.clockStyle = clockStyleSelect.value;
  saveSettings();
  updateTime();
});
defaultLocationInput.addEventListener("change", () => {
  settings.defaultLocation = defaultLocationInput.value.trim();
  saveSettings();
});

resetDefaultsBtn.addEventListener("click", () => {
  if (!confirm("Reset to defaults?")) return;
  localStorage.removeItem("nav_settings");
  localStorage.removeItem("nav_chat");
  location.reload();
});

// Widgets modal handlers
function openWidgets() {
  widgetsModal.style.display = "block";
  widgetsModal.setAttribute("aria-hidden", "false");
}
function closeWidgets() {
  widgetsModal.style.display = "none";
  widgetsModal.setAttribute("aria-hidden", "true");
}
widgetsBtn.addEventListener("click", openWidgets);
closeWidgetsBtn.addEventListener("click", closeWidgets);
widgetsModal.addEventListener("click", (e) => {
  if (e.target === widgetsModal) closeWidgets();
});

function uid(prefix = "") {
  return prefix + Math.random().toString(36).slice(2, 9);
}

// Widget rendering & logic
function renderWidgets() {
  widgetsArea.innerHTML = "";
  settings.widgets.forEach((w, idx) => {
    const el = document.createElement("div");
    el.className = "widget";
    el.dataset.id = w.id;
    const header = document.createElement("div");
    header.className = "widget-header";
    const title = document.createElement("div");
    title.className = "widget-title";
    title.textContent = w.type === "weather" ? `Weather (${w.config?.label || "Location"})` : w.type === "note" ? "Quick Note" : w.type;
    const controls = document.createElement("div");
    controls.innerHTML = `<button class="small-btn widget-edit">✎</button> <button class="small-btn destructive widget-remove">✕</button>`;
    header.appendChild(title);
    header.appendChild(controls);
    el.appendChild(header);

    const body = document.createElement("div");
    body.className = "widget-body";
    if (w.type === "weather") {
      const loc = w.config?.location || settings.defaultLocation || "";
      body.innerHTML = `<div class="weather-info"><div class="weather-temp">--</div><div class="weather-desc">Loading...</div></div><div style="margin-top:8px"><small class="muted">Location: </small><input class="small-input loc-input" placeholder="city or lat,lon" value="${loc}"/></div>`;
      // fetch weather
      attachWeather(el, w);
    } else if (w.type === "note") {
      const noteText = w.config?.text || "";
      body.innerHTML = `<textarea class="note-area" placeholder="Type a quick note...">${noteText}</textarea>`;
      // autosave
      body.querySelector(".note-area").addEventListener("input", (e) => {
        w.config = w.config || {};
        w.config.text = e.target.value;
        saveSettings();
      });
    } else {
      body.textContent = "Unknown widget";
    }

    el.appendChild(body);
    widgetsArea.appendChild(el);

    // controls
    controls.querySelector(".widget-remove").addEventListener("click", () => {
      settings.widgets.splice(idx, 1);
      saveSettings();
      renderWidgets();
    });
    controls.querySelector(".widget-edit").addEventListener("click", () => {
      if (w.type === "weather") {
        const input = el.querySelector(".loc-input");
        const val = prompt("Location (city or lat,lon):", input.value || "");
        if (val === null) return;
        w.config = w.config || {};
        w.config.location = val.trim();
        saveSettings();
        renderWidgets();
      } else if (w.type === "note") {
        const txt = prompt("Note text:", w.config?.text || "");
        if (txt === null) return;
        w.config = w.config || {};
        w.config.text = txt;
        saveSettings();
        renderWidgets();
      }
    });

    // location input change triggers fetch
    const locInput = el.querySelector(".loc-input");
    if (locInput) {
      locInput.addEventListener("change", (e) => {
        w.config = w.config || {};
        w.config.location = e.target.value.trim();
        saveSettings();
        attachWeather(el, w);
      });
    }
  });
}

function attachWeather(el, w) {
  const root = el;
  // defensive queries
  const tempEl = root.querySelector(".weather-temp");
  const descEl = root.querySelector(".weather-desc");
  const locInput = root.querySelector(".loc-input");

  // if required elements are not present, abort to avoid errors
  if (!tempEl || !descEl) {
    console.warn("attachWeather: missing elements for widget", w.id);
    return;
  }

  const loc = (w.config && w.config.location) || settings.defaultLocation || locInput?.value || "";
  if (!loc) {
    descEl.textContent = "No location set";
    tempEl.textContent = "--";
    return;
  }
  descEl.textContent = "Loading...";
  tempEl.textContent = "--";
  // Try to parse lat,lon or use a simple geocoding via open-meteo's geocoding API
  (async () => {
    try {
      let lat, lon, name;
      if (/^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(loc)) {
        [lat, lon] = loc.split(",").map((s) => Number(s.trim()));
        name = loc;
      } else {
        const q = encodeURIComponent(loc);
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=1`);
        const data = await res.json();
        if (data && data.results && data.results[0]) {
          lat = data.results[0].latitude;
          lon = data.results[0].longitude;
          name = `${data.results[0].name}${data.results[0].admin1 ? ", "+data.results[0].admin1 : ""}`;
        }
      }
      if (lat == null || lon == null) {
        descEl.textContent = "Location not found";
        return;
      }
      const wres = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&temperature_unit=celsius`);
      const wjson = await wres.json();
      if (wjson && wjson.current_weather) {
        const cw = wjson.current_weather;
        // display in user's preferred unit
        let displayTemp = Math.round(cw.temperature);
        let unitLabel = "°C";
        if (settings.tempUnit === "F") {
          displayTemp = Math.round(cw.temperature * 9 / 5 + 32);
          unitLabel = "°F";
        }
        tempEl.textContent = `${displayTemp}${unitLabel}`;
        // keep the wind text as-is (units from API may vary)
        descEl.textContent = `Wind ${Math.round(cw.windspeed)} km/h · ${name || loc}`;
      } else {
        descEl.textContent = "Weather data unavailable";
      }
    } catch (err) {
      // ensure elements still exist before updating
      if (descEl) descEl.textContent = "Error fetching weather";
      if (tempEl) tempEl.textContent = "--";
      console.error("Weather error", err);
    }
  })();
}

// widget actions
addWeatherWidgetBtn.addEventListener("click", () => {
  widgetsModal.style.display = "none";
  const id = uid("w_");
  settings.widgets.push({ type: "weather", id, config: { location: settings.defaultLocation || "" } });
  saveSettings();
  renderWidgets();
});
addNotesWidgetBtn.addEventListener("click", () => {
  widgetsModal.style.display = "none";
  const id = uid("w_");
  settings.widgets.push({ type: "note", id, config: { text: "" } });
  saveSettings();
  renderWidgets();
});
clearWidgetsBtn.addEventListener("click", () => {
  if (!confirm("Clear all widgets?")) return;
  settings.widgets = [];
  saveSettings();
  renderWidgets();
});
closeWidgetsBtn.addEventListener("click", closeWidgets);

// Tools modal handlers (existing)
function openTools() {
  toolsModal.style.display = "block";
  toolsModal.setAttribute("aria-hidden", "false");
}
function closeTools() {
  toolsModal.style.display = "none";
  toolsModal.setAttribute("aria-hidden", "true");
}
toolsBtn.addEventListener("click", openTools);
closeToolsBtn.addEventListener("click", closeTools);
toolsModal.addEventListener("click", (e) => {
  if (e.target === toolsModal) closeTools();
});

// Chat UI logic
function appendChat(role, text) {
  const el = document.createElement("div");
  el.className = "chat-line " + (role === "user" ? "chat-user" : "chat-assistant");
  el.textContent = text;
  chatLog.appendChild(el);
  chatLog.scrollTop = chatLog.scrollHeight;
}

// save shortcuts to localStorage on changes (already happening via saveSettings).
// ensure reset clears chat too
resetDefaultsBtn.addEventListener("click", () => {
  if (!confirm("Reset to defaults?")) return;
  localStorage.removeItem("nav_settings");
  localStorage.removeItem("nav_chat");
  location.reload();
});

// Tools wiring (existing)
openQrBtn.addEventListener("click", () => {
  openTools();
  qrPanel.style.display = "flex";
  qrPanel.setAttribute("aria-hidden", "false");
});
closeQrBtn.addEventListener("click", () => {
  qrPanel.style.display = "none";
  qrPanel.setAttribute("aria-hidden", "true");
});
qrPanel.addEventListener("click", (e) => { if (e.target === qrPanel) { closeQrBtn.click(); } });

// generate QR using Google Chart API (server image)
genQrBtn.addEventListener("click", () => {
  const url = (qrUrlInput.value || "").trim();
  if (!url) return alert("Enter a URL");
  const data = encodeURIComponent(url);
  const src = `https://chart.googleapis.com/chart?cht=qr&chs=300x300&chl=${data}`;
  qrResult.innerHTML = `<img alt="QR code" src="${src}" style="max-width:100%;border-radius:8px"/><div style="margin-top:8px"><a href="${src}" download="qr.png" class="small-btn">Download</a></div>`;
});

// import shortcuts (JSON)
document.getElementById("open-shortcut-import").addEventListener("click", () => {
  closeTools();
  const txt = prompt("Paste JSON array of {title,url} shortcuts:");
  if (!txt) return;
  try {
    const arr = JSON.parse(txt);
    if (!Array.isArray(arr)) throw new Error("Not an array");
    // normalize and append
    arr.forEach((it) => {
      if (it && it.url) settings.shortcuts.push({ title: it.title || it.url, url: normalizeUrl(it.url) });
    });
    saveSettings();
    renderShortcuts();
    alert("Imported " + arr.length + " shortcuts");
  } catch (err) {
    alert("Invalid JSON: " + err.message);
  }
});

// export shortcuts
exportShortcutsBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(settings.shortcuts, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "shortcuts.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

// AI Image generator panel (existing)
openImageBtn.addEventListener("click", () => {
  closeTools();
  imagePanel.style.display = "flex";
  imagePanel.setAttribute("aria-hidden", "false");
});
closeImageBtn.addEventListener("click", () => {
  imagePanel.style.display = "none";
  imagePanel.setAttribute("aria-hidden", "true");
});
imagePanel.addEventListener("click", (e) => { if (e.target === imagePanel) closeImageBtn.click(); });

genImageBtn.addEventListener("click", async () => {
  const prompt = (imgPrompt.value || "").trim();
  if (!prompt) return alert("Enter a prompt");
  imageResult.innerHTML = '<div class="hint">Generating... (may take ~10s)</div>';
  try {
    if (typeof websim !== "undefined" && websim.imageGen) {
      const aspect = imgAspect.value;
      const res = await websim.imageGen({ prompt, aspect_ratio: aspect });
      const img = document.createElement("img");
      img.src = res.url;
      img.alt = prompt;
      img.style.maxWidth = "100%";
      imageResult.innerHTML = "";
      imageResult.appendChild(img);
      const dl = document.createElement("a");
      dl.href = res.url;
      dl.target = "_blank";
      dl.className = "small-btn";
      dl.textContent = "Open / Download";
      imageResult.appendChild(dl);
    } else {
      const src = `https://placehold.co/600x400?text=${encodeURIComponent(prompt)}`;
      imageResult.innerHTML = `<img src="${src}" style="max-width:100%;border-radius:8px"/><div style="margin-top:8px"><a href="${src}" target="_blank" class="small-btn">Open</a></div>`;
    }
  } catch (err) {
    imageResult.innerHTML = `<div class="hint">Error: ${err.message || err}</div>`;
  }
});

// Chat UI logic with persistence
let originalAppendChat = appendChat;
appendChat = function (role, text) {
  originalAppendChat(role, text);
  const last = conversationHistory[conversationHistory.length - 1];
  if (!last || last.role !== role || last.content !== text) {
    conversationHistory.push({ role, content: text });
  }
  if (conversationHistory.length > 200) conversationHistory.splice(0, conversationHistory.length - 200);
  persistChat();
};

// when sending message, replace previous push logic (prevent duplicate push)
async function sendChatMessage(text) {
  appendChat("user", text);
  conversationHistory = conversationHistory.slice(0, -1);
  conversationHistory.push({ role: "user", content: text });
  persistChat();
  appendChat("assistant", "Thinking...");
  let assistantText = "Sorry, no response.";
  try {
    if (typeof websim !== "undefined" && websim.chat) {
      const toSend = conversationHistory.slice(-8);
      const completion = await websim.chat.completions.create({
        messages: [
          { role: "system", content: "You are a concise helpful assistant." },
          ...toSend,
        ],
      });
      assistantText = completion.content || "";
    } else {
      assistantText = "Echo: " + text;
    }
  } catch (err) {
    console.error("Chat error", err);
    assistantText = "Error: " + (err.message || "failed to fetch");
  }
  const last = chatLog.querySelector(".chat-assistant:last-child");
  if (last && last.textContent === "Thinking...") last.textContent = assistantText;
  conversationHistory.push({ role: "assistant", content: assistantText });
  persistChat();
}

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const val = chatInput.value.trim();
  if (!val) return;
  chatInput.value = "";
  sendChatMessage(val);
});

chatClose.addEventListener("click", () => { chatPanel.style.display = "none"; });
openChatBtn.addEventListener("click", () => {
  closeTools();
  chatPanel.style.display = "flex";
  chatPanel.setAttribute("aria-hidden", "false");
});
chatClear.addEventListener("click", () => {
  if (!confirm("Clear chat history?")) return;
  conversationHistory = [];
  persistChat();
  chatLog.innerHTML = "";
});

// Export / Import widgets
const exportWidgetsBtn = document.getElementById("export-widgets");
const importWidgetsBtn = document.getElementById("import-widgets");

exportWidgetsBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(settings.widgets, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "widgets.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
});

importWidgetsBtn.addEventListener("click", () => {
  const txt = prompt("Paste JSON array of widgets:");
  if (!txt) return;
  try {
    const arr = JSON.parse(txt);
    if (!Array.isArray(arr)) throw new Error("Not an array");
    // basic validation
    arr.forEach((w) => {
      if (w && w.type) settings.widgets.push(w);
    });
    saveSettings();
    renderWidgets();
    alert("Imported " + arr.length + " widgets");
  } catch (err) {
    alert("Invalid JSON: " + err.message);
  }
});

// Timer tool implementation
function openTimer() {
  timerPanel.style.display = "flex";
  timerPanel.setAttribute("aria-hidden", "false");
}
function closeTimer() {
  timerPanel.style.display = "none";
  timerPanel.setAttribute("aria-hidden", "true");
}
let timerInterval = null;
let timerRemaining = 0;
function formatMs(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}
startTimerBtn.addEventListener("click", () => {
  const mins = Number(timerMinInput.value) || 0;
  timerRemaining = mins * 60 * 1000;
  if (timerInterval) clearInterval(timerInterval);
  timerDisplay.textContent = formatMs(timerRemaining);
  timerInterval = setInterval(() => {
    timerRemaining -= 1000;
    if (timerRemaining <= 0) {
      clearInterval(timerInterval);
      timerInterval = null;
      timerDisplay.textContent = "00:00";
      try { new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg").play(); } catch(e){}
      alert("Timer finished");
      return;
    }
    timerDisplay.textContent = formatMs(timerRemaining);
  }, 1000);
});
stopTimerBtn.addEventListener("click", () => {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
  timerDisplay.textContent = "00:00";
});
closeTimerBtn.addEventListener("click", closeTimer);
openTimerBtn.addEventListener("click", () => { openTools(); openTimer(); });

// init
renderShortcuts();
renderWidgets();

// update after load
applyTheme();
startClock();
updateWidgetColumns();
window.addEventListener("focus", applyTheme);

// Optional: theme toggle quick
themeBtn.addEventListener("click", () => {
  settings.theme = settings.theme === "dark" ? "light" : settings.theme === "light" ? "auto" : "dark";
  saveSettings();
  applyTheme();
});

function updateWidgetColumns() {
  widgetsArea.classList.remove("widgets-cols-1","widgets-cols-2","widgets-cols-3");
  widgetsArea.classList.add(`widgets-cols-${settings.widgetColumns || 3}`);
}
updateWidgetColumns();

// --- AI background generation: replace decorative SVG waves with an AI image of waves ---
async function generateAIBackground() {
  const container = document.querySelector(".bg-waves");
  if (!container) return;
  // show a subtle loading overlay inside the bg-waves area
  container.dataset.loading = "true";
  container.style.opacity = "0.8";

  const prompt = "A high-resolution, cinematic ocean with gentle rolling waves and soft sunlight reflecting on the water, photorealistic, wide composition, calm and dreamy vibe";
  try {
    if (typeof websim !== "undefined" && websim.imageGen) {
      const res = await websim.imageGen({ prompt, aspect_ratio: "16:9" });
      const img = document.createElement("img");
      img.className = "bg-ai";
      img.alt = "AI-generated ocean waves background";
      img.src = res.url;
      img.decoding = "async";
      // clear SVG children and insert image
      container.innerHTML = "";
      container.appendChild(img);
    } else {
      // fallback placeholder
      const img = document.createElement("img");
      img.className = "bg-ai";
      img.alt = "Placeholder ocean waves";
      img.src = `https://placehold.co/1600x900?text=${encodeURIComponent("Ocean+Waves")}`;
      container.innerHTML = "";
      container.appendChild(img);
    }
  } catch (err) {
    console.error("AI background generation error:", err);
    // keep SVGs if image generation failed, but add slight tint
    container.style.opacity = "1";
  } finally {
    delete container.dataset.loading;
  }
}

// start background generation but don't block UI
generateAIBackground();

