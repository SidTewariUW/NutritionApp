import { missionTags } from "./data.js";
import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import { getRecipeById, missionConfidence, pickRecipe } from "./core.js";

const state = loadState();
initCommon("shuffle");

const el = {
  filterTags: document.querySelector("#filterTags"),
  maxMinutesInput: document.querySelector("#maxMinutesInput"),
  pantryOnlyInput: document.querySelector("#pantryOnlyInput"),
  filterStatus: document.querySelector("#filterStatus"),
  recipeCard: document.querySelector("#recipeCard"),
  confidenceFill: document.querySelector("#confidenceFill"),
  confidenceValue: document.querySelector("#confidenceValue"),
  shuffleBtn: document.querySelector("#shuffleBtn"),
  acceptBtn: document.querySelector("#acceptBtn"),
  saveBtn: document.querySelector("#saveBtn"),
  shuffleStatus: document.querySelector("#shuffleStatus"),
  loadoutList: document.querySelector("#loadoutList"),
  sprintDurationInput: document.querySelector("#sprintDurationInput"),
  sprintClock: document.querySelector("#sprintClock"),
  sprintStartBtn: document.querySelector("#sprintStartBtn"),
  sprintPauseBtn: document.querySelector("#sprintPauseBtn"),
  sprintResetBtn: document.querySelector("#sprintResetBtn"),
  sprintStatus: document.querySelector("#sprintStatus")
};

let currentRecipe = null;
let sprintSeconds = Math.max(60, Number(state.sprintDuration || 10) * 60);
let sprintTimer = null;

function renderFilterChips() {
  el.filterTags.innerHTML = "";
  missionTags.forEach((tag) => {
    const btn = document.createElement("button");
    btn.className = "tag-btn";
    btn.textContent = tag;
    btn.dataset.tag = tag;
    btn.classList.toggle("active", state.activeFilters.includes(tag));
    btn.addEventListener("click", () => {
      if (state.activeFilters.includes(tag)) {
        state.activeFilters = state.activeFilters.filter((item) => item !== tag);
      } else {
        state.activeFilters.push(tag);
      }
      saveState(state);
      renderFilterChips();
      shuffleRecipe("Filters updated.");
    });
    el.filterTags.append(btn);
  });
}

function renderRecipeCard(recipe, fallback) {
  if (!recipe) {
    el.recipeCard.innerHTML = "<p>No recipe available.</p>";
    el.confidenceFill.style.width = "0%";
    el.confidenceValue.textContent = "";
    return;
  }
  const confidence = missionConfidence(recipe, state);
  el.recipeCard.innerHTML = `
    <h3>${recipe.name}</h3>
    <p class="recipe-meta">${recipe.effort} effort - ${recipe.minutes} min - ${recipe.calories} kcal</p>
    <p class="recipe-desc">${recipe.description}</p>
    <p class="recipe-meta mono">P ${recipe.macros.protein}g | C ${recipe.macros.carbs}g | F ${recipe.macros.fats}g</p>
    <p class="recipe-meta">Tags: ${recipe.tags.join(", ")}</p>
    <p class="recipe-meta">Ingredients: ${recipe.ingredients.join(", ")}</p>
  `;
  el.confidenceFill.style.width = `${confidence}%`;
  el.confidenceValue.textContent = `${confidence}% confidence`;
  el.filterStatus.textContent = fallback || "All constraints satisfied.";
}

function shuffleRecipe(message) {
  const { recipe, fallback } = pickRecipe(state, currentRecipe?.id || "");
  currentRecipe = recipe;
  renderRecipeCard(recipe, fallback);
  if (message) {
    el.shuffleStatus.textContent = message;
  }
}

function renderLoadout() {
  el.loadoutList.innerHTML = "";
  if (!state.savedRecipes.length) {
    el.loadoutList.innerHTML = `<div class="list-item">No saved loadout meals yet.</div>`;
    return;
  }

  state.savedRecipes.forEach((recipeId) => {
    const recipe = getRecipeById(recipeId);
    if (!recipe) {
      return;
    }
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-item-row">
        <span>${recipe.name}</span>
        <button class="btn" data-remove="${recipe.id}" style="padding:4px 8px;">Remove</button>
      </div>
    `;
    el.loadoutList.append(row);
  });

  el.loadoutList.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.remove;
      state.savedRecipes = state.savedRecipes.filter((recipeId) => recipeId !== id);
      saveState(state);
      renderLoadout();
    });
  });
}

function formatClock(seconds) {
  const safe = Math.max(0, seconds);
  const mm = String(Math.floor(safe / 60)).padStart(2, "0");
  const ss = String(safe % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}

function renderSprint() {
  el.sprintDurationInput.value = String(state.sprintDuration || 10);
  el.sprintClock.textContent = formatClock(sprintSeconds);
}

function resetSprint() {
  sprintSeconds = Number(state.sprintDuration || 10) * 60;
  renderSprint();
}

function startSprint() {
  if (sprintTimer) {
    return;
  }
  if (sprintSeconds <= 0) {
    resetSprint();
  }
  el.sprintStatus.textContent = "Sprint in progress.";
  sprintTimer = window.setInterval(() => {
    sprintSeconds -= 1;
    renderSprint();
    if (sprintSeconds <= 0) {
      window.clearInterval(sprintTimer);
      sprintTimer = null;
      el.sprintStatus.innerHTML = `<span class="ok">Sprint complete. Execute meal now.</span>`;
    }
  }, 1000);
}

function pauseSprint() {
  if (!sprintTimer) {
    return;
  }
  window.clearInterval(sprintTimer);
  sprintTimer = null;
  el.sprintStatus.textContent = "Sprint paused.";
}

function wireEvents() {
  el.maxMinutesInput.value = String(state.maxMinutes || 35);
  el.pantryOnlyInput.value = state.pantryOnly ? "on" : "off";

  el.maxMinutesInput.addEventListener("change", () => {
    state.maxMinutes = Number(el.maxMinutesInput.value);
    saveState(state);
    shuffleRecipe("Max minutes updated.");
  });

  el.pantryOnlyInput.addEventListener("change", () => {
    state.pantryOnly = el.pantryOnlyInput.value === "on";
    saveState(state);
    shuffleRecipe("Pantry mode updated.");
  });

  el.shuffleBtn.addEventListener("click", () => shuffleRecipe("New mission generated."));

  el.acceptBtn.addEventListener("click", () => {
    if (!currentRecipe) {
      return;
    }
    state.acceptedMeals += 1;
    saveState(state);
    el.shuffleStatus.innerHTML = `<span class="ok">Mission accepted.</span>`;
  });

  el.saveBtn.addEventListener("click", () => {
    if (!currentRecipe) {
      return;
    }
    if (!state.savedRecipes.includes(currentRecipe.id)) {
      state.savedRecipes.push(currentRecipe.id);
      state.savedRecipes = state.savedRecipes.slice(-12);
      saveState(state);
      renderLoadout();
      el.shuffleStatus.innerHTML = `<span class="ok">Saved to loadout.</span>`;
      return;
    }
    el.shuffleStatus.textContent = "Recipe already in loadout.";
  });

  el.sprintDurationInput.addEventListener("change", () => {
    state.sprintDuration = Number(el.sprintDurationInput.value);
    saveState(state);
    if (!sprintTimer) {
      resetSprint();
    }
  });
  el.sprintStartBtn.addEventListener("click", startSprint);
  el.sprintPauseBtn.addEventListener("click", pauseSprint);
  el.sprintResetBtn.addEventListener("click", () => {
    pauseSprint();
    resetSprint();
    el.sprintStatus.textContent = "Sprint reset.";
  });
}

function init() {
  renderFilterChips();
  renderLoadout();
  renderSprint();
  shuffleRecipe("");
  wireEvents();
}

init();
