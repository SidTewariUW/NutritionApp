import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import {
  addHydration,
  calculateStreak,
  getHydrationToday,
  isoToday,
  logMealToday,
  streakTier,
  weeklyConsistency
} from "./core.js";

const state = loadState();
initCommon("habit");

const el = {
  streakValue: document.querySelector("#streakValue"),
  tierValue: document.querySelector("#tierValue"),
  consistencyValue: document.querySelector("#consistencyValue"),
  logCountValue: document.querySelector("#logCountValue"),
  logTodayBtn: document.querySelector("#logTodayBtn"),
  habitStatus: document.querySelector("#habitStatus"),
  habitCalendar: document.querySelector("#habitCalendar"),
  hydrationToday: document.querySelector("#hydrationToday"),
  hydrationGoal: document.querySelector("#hydrationGoal"),
  hydrationFill: document.querySelector("#hydrationFill"),
  waterGoalInput: document.querySelector("#waterGoalInput"),
  saveWaterGoalBtn: document.querySelector("#saveWaterGoalBtn"),
  reflectionInput: document.querySelector("#reflectionInput"),
  saveReflectionBtn: document.querySelector("#saveReflectionBtn"),
  reflectionStatus: document.querySelector("#reflectionStatus")
};

function renderStats() {
  const streak = calculateStreak(state.loggedDays);
  const consistency = weeklyConsistency(state.loggedDays);
  el.streakValue.textContent = String(streak);
  el.tierValue.textContent = streakTier(streak);
  el.consistencyValue.textContent = `${consistency}%`;
  el.logCountValue.textContent = String(state.loggedDays.length);
}

function renderCalendar() {
  const set = new Set(state.loggedDays);
  el.habitCalendar.innerHTML = "";
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = date.toISOString().slice(0, 10);
    const done = set.has(key);
    const cell = document.createElement("div");
    cell.className = `calendar-cell${done ? " done" : ""}`;
    cell.textContent = `${date.toLocaleDateString(undefined, { weekday: "short" })} ${done ? "ON" : "--"}`;
    el.habitCalendar.append(cell);
  }
}

function renderHydration() {
  const today = getHydrationToday(state);
  const goal = Number(state.hydration.goalMl || 2200);
  const percent = Math.max(0, Math.min(100, Math.round((today / goal) * 100)));
  el.hydrationToday.textContent = `${today} ml`;
  el.hydrationGoal.textContent = `${goal} ml`;
  el.hydrationFill.style.width = `${percent}%`;
  el.waterGoalInput.value = String(goal);
}

function renderReflection() {
  const today = isoToday();
  el.reflectionInput.value = state.reflectionByDay[today] || "";
}

function wireEvents() {
  el.logTodayBtn.addEventListener("click", () => {
    const created = logMealToday(state);
    saveState(state);
    renderStats();
    renderCalendar();
    el.habitStatus.innerHTML = created
      ? `<span class="ok">Today logged. Flame increased.</span>`
      : "Today was already logged.";
  });

  document.querySelectorAll("[data-water]").forEach((btn) => {
    btn.addEventListener("click", () => {
      addHydration(state, Number(btn.dataset.water));
      saveState(state);
      renderHydration();
    });
  });

  el.saveWaterGoalBtn.addEventListener("click", () => {
    const value = Number(el.waterGoalInput.value);
    if (!value || value < 1000 || value > 5000) {
      el.habitStatus.innerHTML = `<span class="warn">Hydration goal must be 1000-5000 ml.</span>`;
      return;
    }
    state.hydration.goalMl = value;
    saveState(state);
    renderHydration();
    el.habitStatus.innerHTML = `<span class="ok">Hydration goal updated.</span>`;
  });

  el.saveReflectionBtn.addEventListener("click", () => {
    state.reflectionByDay[isoToday()] = el.reflectionInput.value.trim();
    saveState(state);
    el.reflectionStatus.innerHTML = `<span class="ok">Reflection saved.</span>`;
  });
}

function init() {
  renderStats();
  renderCalendar();
  renderHydration();
  renderReflection();
  wireEvents();
}

init();
