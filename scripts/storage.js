const KEY = "go-macro-prototype-state-v2";

const defaultState = {
  energy: "Medium",
  stress: 3,
  mood: "Steady",
  sleepHours: 7,
  focusWindow: "Midday",
  checkins: [],
  acceptedMeals: 0,
  loggedDays: [],
  hydration: {
    goalMl: 2200,
    byDay: {}
  },
  reflectionByDay: {},
  activeFilters: [],
  maxMinutes: 35,
  pantryOnly: false,
  savedRecipes: [],
  pantry: [],
  latestDetections: [],
  scannerSensitivity: 60,
  mealPlans: {},
  shoppingList: [],
  nudges: {
    phone: "",
    channel: "SMS",
    times: [],
    tone: "Supportive",
    quietStart: "22:00",
    quietEnd: "07:00",
    studyMode: true,
    recoveryMode: true
  },
  nudgeLog: [],
  sprintDuration: 10
};

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(defaultState));
}

export function loadState() {
  const base = cloneDefaultState();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      return base;
    }

    const parsed = JSON.parse(raw);
    const merged = {
      ...base,
      ...parsed,
      checkins: Array.isArray(parsed?.checkins) ? parsed.checkins : [],
      loggedDays: Array.isArray(parsed?.loggedDays) ? parsed.loggedDays : [],
      activeFilters: Array.isArray(parsed?.activeFilters) ? parsed.activeFilters : [],
      savedRecipes: Array.isArray(parsed?.savedRecipes) ? parsed.savedRecipes : [],
      pantry: Array.isArray(parsed?.pantry) ? parsed.pantry : [],
      latestDetections: Array.isArray(parsed?.latestDetections) ? parsed.latestDetections : [],
      mealPlans: parsed?.mealPlans && typeof parsed.mealPlans === "object" ? parsed.mealPlans : {},
      shoppingList: Array.isArray(parsed?.shoppingList) ? parsed.shoppingList : [],
      hydration: {
        ...base.hydration,
        ...(parsed?.hydration || {}),
        byDay:
          parsed?.hydration?.byDay && typeof parsed.hydration.byDay === "object"
            ? parsed.hydration.byDay
            : {}
      },
      reflectionByDay:
        parsed?.reflectionByDay && typeof parsed.reflectionByDay === "object"
          ? parsed.reflectionByDay
          : {},
      nudges: {
        ...base.nudges,
        ...(parsed?.nudges || {}),
        times: Array.isArray(parsed?.nudges?.times) ? parsed.nudges.times : []
      },
      nudgeLog: Array.isArray(parsed?.nudgeLog) ? parsed.nudgeLog : []
    };

    if (Array.isArray(parsed?.energyHistory) && !merged.checkins.length) {
      merged.checkins = parsed.energyHistory.map((entry) => ({
        day: entry.day,
        energy: entry.energy || merged.energy,
        stress: Number(entry.stress || merged.stress),
        mood: merged.mood,
        sleepHours: merged.sleepHours,
        focusWindow: merged.focusWindow,
        notes: ""
      }));
    }

    return merged;
  } catch {
    return base;
  }
}

export function saveState(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

export function resetState() {
  localStorage.removeItem(KEY);
}
