import { moods } from "./data.js";
import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import {
  calculateStreak,
  readinessIndex,
  streakTier,
  upsertTodayCheckin,
  weeklyConsistency
} from "./core.js";

const state = loadState();
initCommon("checkin");

const el = {
  energyButtons: Array.from(document.querySelectorAll("#energyButtons .tag-btn")),
  stressInput: document.querySelector("#stressInput"),
  sleepInput: document.querySelector("#sleepInput"),
  moodInput: document.querySelector("#moodInput"),
  focusWindowInput: document.querySelector("#focusWindowInput"),
  notesInput: document.querySelector("#notesInput"),
  saveCheckinBtn: document.querySelector("#saveCheckinBtn"),
  checkinStatus: document.querySelector("#checkinStatus"),
  readinessValue: document.querySelector("#readinessValue"),
  tierValue: document.querySelector("#tierValue"),
  stressValue: document.querySelector("#stressValue"),
  sleepValue: document.querySelector("#sleepValue"),
  trendBars: document.querySelector("#trendBars"),
  checkinAdvice: document.querySelector("#checkinAdvice"),
  checkinHistoryBody: document.querySelector("#checkinHistoryBody")
};

let selectedEnergy = state.energy || "Medium";

function energyToBarValue(energy, stress) {
  const base = energy === "Low" ? 28 : energy === "High" ? 82 : 58;
  return Math.max(8, Math.min(46, base - (Number(stress) - 1) * 7));
}

function renderMoodOptions() {
  el.moodInput.innerHTML = "";
  moods.forEach((mood) => {
    const option = document.createElement("option");
    option.value = mood;
    option.textContent = mood;
    el.moodInput.append(option);
  });
}

function renderEnergyButtons() {
  el.energyButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.energy === selectedEnergy);
  });
}

function renderFormFromState() {
  const latest = [...state.checkins].sort((a, b) => a.day.localeCompare(b.day)).at(-1);
  const source = latest || {
    energy: state.energy,
    stress: state.stress,
    mood: state.mood,
    sleepHours: state.sleepHours,
    focusWindow: state.focusWindow,
    notes: ""
  };

  selectedEnergy = source.energy;
  el.stressInput.value = String(source.stress);
  el.sleepInput.value = String(source.sleepHours);
  el.moodInput.value = source.mood;
  el.focusWindowInput.value = source.focusWindow;
  el.notesInput.value = source.notes || "";
  renderEnergyButtons();
}

function renderTelemetry() {
  el.readinessValue.textContent = `${readinessIndex(state)}%`;
  el.tierValue.textContent = streakTier(calculateStreak(state.loggedDays));
  el.stressValue.textContent = String(state.stress);
  el.sleepValue.textContent = `${state.sleepHours}h`;

  el.trendBars.innerHTML = "";
  const recent = [...state.checkins].sort((a, b) => a.day.localeCompare(b.day)).slice(-7);
  for (let i = 0; i < 7; i += 1) {
    const entry = recent[i];
    const bar = document.createElement("div");
    bar.className = "mini-bar";
    const stick = document.createElement("div");
    stick.className = "mini-bar-stick";
    const height = entry ? energyToBarValue(entry.energy, entry.stress) : 8;
    stick.style.height = `${height}px`;
    bar.title = entry ? `${entry.day} - ${entry.energy} / stress ${entry.stress}` : "No data";
    bar.append(stick);
    el.trendBars.append(bar);
  }
}

function renderAdvice() {
  const lines = [];
  const readiness = readinessIndex(state);
  const consistency = weeklyConsistency(state.loggedDays);
  if (state.stress >= 4) {
    lines.push("Stress is high: use No-Cook or sub-10 minute meals.");
  }
  if (state.sleepHours <= 6) {
    lines.push("Low sleep detected: prioritize hydration and fast protein.");
  }
  if (readiness >= 75) {
    lines.push("High readiness: consider batch-cooking 2 meals today.");
  }
  if (consistency < 50) {
    lines.push("Consistency is low: schedule at least 2 fixed nudge times.");
  }
  if (!lines.length) {
    lines.push("Balanced state detected. Continue with current routine.");
  }

  el.checkinAdvice.innerHTML = "";
  lines.forEach((line) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent = line;
    el.checkinAdvice.append(row);
  });
}

function renderHistory() {
  const entries = [...state.checkins].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 10);
  el.checkinHistoryBody.innerHTML = "";
  entries.forEach((entry) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${entry.day}</td>
      <td>${entry.energy}</td>
      <td>${entry.stress}</td>
      <td>${entry.mood}</td>
      <td>${entry.sleepHours}</td>
      <td>${entry.focusWindow}</td>
    `;
    el.checkinHistoryBody.append(tr);
  });
}

function wireEvents() {
  el.energyButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedEnergy = btn.dataset.energy;
      renderEnergyButtons();
    });
  });

  el.saveCheckinBtn.addEventListener("click", () => {
    const sleepHours = Number(el.sleepInput.value);
    const stress = Number(el.stressInput.value);
    if (!sleepHours || sleepHours < 3 || sleepHours > 12) {
      el.checkinStatus.innerHTML = `<span class="warn">Sleep must be between 3 and 12 hours.</span>`;
      return;
    }

    upsertTodayCheckin(state, {
      energy: selectedEnergy,
      stress,
      mood: el.moodInput.value,
      sleepHours,
      focusWindow: el.focusWindowInput.value,
      notes: el.notesInput.value.trim()
    });
    saveState(state);
    renderTelemetry();
    renderAdvice();
    renderHistory();
    el.checkinStatus.innerHTML = `<span class="ok">Check-in saved for today.</span>`;
  });
}

function init() {
  renderMoodOptions();
  renderFormFromState();
  renderTelemetry();
  renderAdvice();
  renderHistory();
  wireEvents();
}

init();
