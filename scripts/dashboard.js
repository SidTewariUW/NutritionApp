import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import {
  buildNudgeQueue,
  calculateStreak,
  getHydrationToday,
  getLatestCheckin,
  missionConfidence,
  pickRecipe,
  readinessIndex,
  streakTier
} from "./core.js";

const state = loadState();
initCommon("home");

const el = {
  kpiReadiness: document.querySelector("#kpiReadiness"),
  kpiStreak: document.querySelector("#kpiStreak"),
  kpiHydration: document.querySelector("#kpiHydration"),
  kpiAccepted: document.querySelector("#kpiAccepted"),
  kpiTier: document.querySelector("#kpiTier"),
  kpiPantry: document.querySelector("#kpiPantry"),
  quickStatus: document.querySelector("#quickStatus"),
  homeQueue: document.querySelector("#homeQueue"),
  recentCheckins: document.querySelector("#recentCheckins"),
  homeRecommendation: document.querySelector("#homeRecommendation")
};

function renderKpis() {
  const streak = calculateStreak(state.loggedDays);
  el.kpiReadiness.textContent = `${readinessIndex(state)}%`;
  el.kpiStreak.textContent = String(streak);
  el.kpiHydration.textContent = `${getHydrationToday(state)} ml`;
  el.kpiAccepted.textContent = String(state.acceptedMeals);
  el.kpiTier.textContent = streakTier(streak);
  el.kpiPantry.textContent = String(state.pantry.length);
}

function renderQueue() {
  const queue = buildNudgeQueue(state.nudges, 4);
  el.homeQueue.innerHTML = "";
  if (!state.nudges.phone || !state.nudges.times.length) {
    el.homeQueue.innerHTML = `<div class="list-item">No nudge profile configured yet.</div>`;
    return;
  }
  queue.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent =
      `${item.date.toLocaleString()} - ${item.blocked ? "quiet-window hold" : "scheduled"}`;
    el.homeQueue.append(row);
  });
}

function renderRecentCheckins() {
  const entries = [...state.checkins].sort((a, b) => b.day.localeCompare(a.day)).slice(0, 5);
  el.recentCheckins.innerHTML = "";
  if (!entries.length) {
    el.recentCheckins.innerHTML = `<div class="list-item">No check-ins yet. Start from Check-in page.</div>`;
    return;
  }
  entries.forEach((entry) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent =
      `${entry.day} - ${entry.energy} energy, stress ${entry.stress}, mood ${entry.mood}`;
    el.recentCheckins.append(row);
  });
}

function renderRecommendation() {
  const latest = getLatestCheckin(state);
  const { recipe, fallback } = pickRecipe(state);
  if (!recipe) {
    el.homeRecommendation.innerHTML = "<p>No recipe available.</p>";
    return;
  }
  const confidence = missionConfidence(recipe, state);
  el.homeRecommendation.innerHTML = `
    <h3>${recipe.name}</h3>
    <p class="recipe-meta">${recipe.effort} effort - ${recipe.minutes} min - ${recipe.calories} kcal</p>
    <p class="recipe-desc">${recipe.description}</p>
    <p class="recipe-meta mono">P ${recipe.macros.protein}g | C ${recipe.macros.carbs}g | F ${recipe.macros.fats}g</p>
    <p class="recipe-meta">Current mode: ${latest.energy} energy / stress ${latest.stress}</p>
    <p class="recipe-meta">Confidence ${confidence}%</p>
    <p class="recipe-meta">${fallback || "No fallback needed."}</p>
  `;
}

function renderQuickStatus() {
  const today = new Date().toISOString().slice(0, 10);
  const hasCheckin = state.checkins.some((item) => item.day === today);
  if (!hasCheckin) {
    el.quickStatus.innerHTML = `<span class="warn">No check-in saved for today.</span>`;
    return;
  }
  el.quickStatus.innerHTML = `<span class="ok">Today check-in complete. Continue to shuffle.</span>`;
}

function init() {
  saveState(state);
  renderKpis();
  renderQueue();
  renderRecentCheckins();
  renderRecommendation();
  renderQuickStatus();
}

init();
