import { effortOrder, recipes, scanPools } from "./data.js";

export function isoToday() {
  return new Date().toISOString().slice(0, 10);
}

export function calculateStreak(loggedDays) {
  const logged = new Set(loggedDays);
  const cursor = new Date();
  let streak = 0;
  while (true) {
    const key = cursor.toISOString().slice(0, 10);
    if (!logged.has(key)) {
      break;
    }
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function streakTier(streak) {
  if (streak >= 21) {
    return "Legend";
  }
  if (streak >= 10) {
    return "On-Fire";
  }
  if (streak >= 4) {
    return "Focused";
  }
  return "Rookie";
}

function energyNumeric(energy) {
  if (energy === "Low") {
    return 35;
  }
  if (energy === "High") {
    return 90;
  }
  return 65;
}

export function getLatestCheckin(state) {
  if (!state.checkins.length) {
    return {
      day: isoToday(),
      energy: state.energy,
      stress: state.stress,
      mood: state.mood,
      sleepHours: state.sleepHours,
      focusWindow: state.focusWindow,
      notes: ""
    };
  }
  return [...state.checkins].sort((a, b) => a.day.localeCompare(b.day)).at(-1);
}

export function upsertTodayCheckin(state, payload) {
  const today = isoToday();
  const checkin = {
    day: today,
    energy: payload.energy,
    stress: Number(payload.stress),
    mood: payload.mood,
    sleepHours: Number(payload.sleepHours),
    focusWindow: payload.focusWindow,
    notes: payload.notes || ""
  };

  const idx = state.checkins.findIndex((entry) => entry.day === today);
  if (idx >= 0) {
    state.checkins[idx] = checkin;
  } else {
    state.checkins.push(checkin);
  }
  state.checkins.sort((a, b) => a.day.localeCompare(b.day));
  state.checkins = state.checkins.slice(-30);

  state.energy = checkin.energy;
  state.stress = checkin.stress;
  state.mood = checkin.mood;
  state.sleepHours = checkin.sleepHours;
  state.focusWindow = checkin.focusWindow;
}

export function readinessIndex(state) {
  const latest = getLatestCheckin(state);
  const base = energyNumeric(latest.energy);
  const stressPenalty = (Number(latest.stress || 3) - 1) * 8;
  const sleepBonus = Math.min(10, Math.max(-8, (Number(latest.sleepHours) - 7) * 3));
  const streakBonus = Math.min(12, calculateStreak(state.loggedDays) * 2);
  const raw = base - stressPenalty + sleepBonus + streakBonus;
  return Math.max(0, Math.min(100, Math.round(raw)));
}

export function weeklyConsistency(loggedDays) {
  const set = new Set(loggedDays);
  let done = 0;
  for (let i = 0; i < 7; i += 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    if (set.has(date.toISOString().slice(0, 10))) {
      done += 1;
    }
  }
  return Math.round((done / 7) * 100);
}

export function logMealToday(state) {
  const today = isoToday();
  if (!state.loggedDays.includes(today)) {
    state.loggedDays.push(today);
    state.loggedDays.sort();
    return true;
  }
  return false;
}

export function getHydrationToday(state) {
  const today = isoToday();
  return Number(state.hydration.byDay[today] || 0);
}

export function addHydration(state, ml) {
  const today = isoToday();
  const current = getHydrationToday(state);
  state.hydration.byDay[today] = Math.max(0, current + Number(ml));
}

function recipeOverlapWithPantry(recipe, pantry) {
  const lookup = new Set(pantry.map((item) => item.toLowerCase()));
  return recipe.ingredients.filter((item) => lookup.has(item.toLowerCase())).length;
}

function filteredByEnergy(state) {
  const maxEffort = effortOrder.indexOf(state.energy);
  return recipes.filter((recipe) => effortOrder.indexOf(recipe.effort) <= maxEffort);
}

export function getFilteredRecipes(state) {
  const base = filteredByEnergy(state).filter((recipe) => recipe.minutes <= Number(state.maxMinutes || 60));
  const withTags = state.activeFilters.length
    ? base.filter((recipe) => state.activeFilters.every((tag) => recipe.tags.includes(tag)))
    : base;
  const withPantry = state.pantryOnly
    ? withTags.filter((recipe) => recipeOverlapWithPantry(recipe, state.pantry) >= 2)
    : withTags;

  if (withPantry.length > 0) {
    return { pool: withPantry, fallback: "" };
  }
  if (withTags.length > 0) {
    return { pool: withTags, fallback: "Pantry-only constraint removed due to no matches." };
  }
  if (base.length > 0) {
    return { pool: base, fallback: "Tag constraints relaxed due to no matches." };
  }
  return { pool: recipes, fallback: "Energy and time constraints relaxed due to no matches." };
}

function recipeScore(recipe, state) {
  const overlap = recipeOverlapWithPantry(recipe, state.pantry);
  let score = overlap * 1.8;
  score += recipe.tags.includes("High Protein") ? 1 : 0;
  score += recipe.tags.includes("Quick") ? 1.2 : 0;
  score += Number(state.stress) >= 4 && recipe.tags.includes("No-Cook") ? 2.2 : 0;
  score += Number(state.sleepHours) <= 6 && recipe.minutes <= 12 ? 1.5 : 0;
  return score + Math.random();
}

export function pickRecipe(state, currentRecipeId = "") {
  const { pool, fallback } = getFilteredRecipes(state);
  const sorted = [...pool].sort((a, b) => recipeScore(b, state) - recipeScore(a, state));
  const top = sorted.slice(0, Math.min(4, sorted.length));
  const withoutCurrent = top.filter((recipe) => recipe.id !== currentRecipeId);
  const candidates = withoutCurrent.length ? withoutCurrent : top;
  const recipe = candidates[Math.floor(Math.random() * candidates.length)] || null;
  return { recipe, fallback };
}

export function missionConfidence(recipe, state) {
  if (!recipe) {
    return 0;
  }
  const overlap = recipeOverlapWithPantry(recipe, state.pantry);
  const energyPenalty = state.energy === "Low" && recipe.effort === "High" ? 20 : 0;
  const stressBonus = Number(state.stress) >= 4 && recipe.tags.includes("No-Cook") ? 12 : 0;
  const overlapBonus = Math.min(30, overlap * 8);
  const base = 58 + overlapBonus + stressBonus - energyPenalty;
  return Math.max(5, Math.min(99, Math.round(base)));
}

export function getRecipeById(recipeId) {
  return recipes.find((item) => item.id === recipeId) || null;
}

export function parseTimes(raw) {
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .filter((part) => /^([01]\d|2[0-3]):([0-5]\d)$/.test(part));
}

function timeToMinutes(value) {
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

function inQuietWindow(minutes, quietStart, quietEnd) {
  const start = timeToMinutes(quietStart);
  const end = timeToMinutes(quietEnd);
  if (start === end) {
    return false;
  }
  if (start < end) {
    return minutes >= start && minutes < end;
  }
  return minutes >= start || minutes < end;
}

export function buildNudgeQueue(nudges, count = 6) {
  const now = new Date();
  const queue = [];
  for (let dayOffset = 0; dayOffset < 4; dayOffset += 1) {
    for (const time of nudges.times) {
      const [h, m] = time.split(":").map(Number);
      const date = new Date(now);
      date.setDate(now.getDate() + dayOffset);
      date.setHours(h, m, 0, 0);
      if (date < now) {
        continue;
      }
      const blocked = inQuietWindow(h * 60 + m, nudges.quietStart, nudges.quietEnd);
      queue.push({ date, blocked });
    }
  }
  queue.sort((a, b) => a.date - b.date);
  return queue.slice(0, count);
}

export function sampleNudgeMessage(state) {
  const readiness = readinessIndex(state);
  const prefix = `[${state.nudges.channel}]`;
  if (state.nudges.tone === "Direct") {
    return `${prefix} Fuel now. Pick one low-friction meal in under 10 min.`;
  }
  if (state.nudges.tone === "Tactical") {
    return `${prefix} Tactical check: readiness ${readiness}%. Protect focus with a meal now.`;
  }
  return `${prefix} Quick support ping: eat something simple and keep your momentum.`;
}

export function mockDetectIngredients(fileName, sensitivity) {
  const safeName = fileName || "scan";
  const hash = Array.from(safeName).reduce((sum, ch) => sum + ch.charCodeAt(0), 31);
  const pool = scanPools[hash % scanPools.length];
  const floor = Math.max(35, Math.min(90, Number(sensitivity || 60) - 18));
  return pool.map((ingredient, index) => {
    const confidence = Math.max(floor, 45 + ((hash + index * 13) % 56));
    return { ingredient, confidence };
  });
}

export function syncPantryFromDetections(state, detections, minConfidence = 55) {
  const known = new Set(state.pantry.map((item) => item.toLowerCase()));
  let added = 0;
  for (const item of detections) {
    if (item.confidence < minConfidence) {
      continue;
    }
    const key = item.ingredient.toLowerCase();
    if (!known.has(key)) {
      state.pantry.push(item.ingredient);
      known.add(key);
      added += 1;
    }
  }
  return added;
}

export function suggestRecipesFromIngredients(ingredients, limit = 4) {
  const lookup = new Set(ingredients.map((item) => item.toLowerCase()));
  return recipes
    .map((recipe) => {
      const overlap = recipe.ingredients.filter((item) => lookup.has(item.toLowerCase()));
      return { recipe, overlap };
    })
    .filter((item) => item.overlap.length > 0)
    .sort((a, b) => b.overlap.length - a.overlap.length)
    .slice(0, limit);
}

export function setMealPlan(state, day, slot, recipeId) {
  if (!state.mealPlans[day]) {
    state.mealPlans[day] = {};
  }
  state.mealPlans[day][slot] = recipeId;
}

export function getPlannedRecipeIds(state) {
  const ids = [];
  for (const dayPlans of Object.values(state.mealPlans)) {
    for (const recipeId of Object.values(dayPlans || {})) {
      if (recipeId) {
        ids.push(recipeId);
      }
    }
  }
  return ids;
}

export function generateShoppingList(state) {
  const pantry = new Set(state.pantry.map((item) => item.toLowerCase()));
  const existing = new Map();
  for (const item of state.shoppingList) {
    existing.set(item.name.toLowerCase(), item.purchased === true);
  }

  const counts = {};
  for (const recipeId of getPlannedRecipeIds(state)) {
    const recipe = getRecipeById(recipeId);
    if (!recipe) {
      continue;
    }
    for (const ingredient of recipe.ingredients) {
      const key = ingredient.toLowerCase();
      if (pantry.has(key)) {
        continue;
      }
      counts[key] = (counts[key] || 0) + 1;
    }
  }

  state.shoppingList = Object.entries(counts)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, qty], index) => ({
      id: `${Date.now()}-${index}-${name}`,
      name,
      qty,
      purchased: existing.get(name) || false
    }));
}
