import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import {
  mockDetectIngredients,
  suggestRecipesFromIngredients,
  syncPantryFromDetections
} from "./core.js";

const state = loadState();
initCommon("scanner");

const el = {
  fridgeInput: document.querySelector("#fridgeInput"),
  sensitivityInput: document.querySelector("#sensitivityInput"),
  scanBtn: document.querySelector("#scanBtn"),
  syncPantryBtn: document.querySelector("#syncPantryBtn"),
  clearPantryBtn: document.querySelector("#clearPantryBtn"),
  scanStatus: document.querySelector("#scanStatus"),
  detectionList: document.querySelector("#detectionList"),
  scannerSuggestions: document.querySelector("#scannerSuggestions"),
  pantryList: document.querySelector("#pantryList")
};

function renderDetections() {
  const detections = state.latestDetections || [];
  el.detectionList.innerHTML = "";
  if (!detections.length) {
    el.detectionList.innerHTML = `<div class="list-item">No detections yet.</div>`;
    return;
  }
  detections.forEach((item) => {
    const row = document.createElement("div");
    row.className = "detect-row";
    row.innerHTML = `
      <div class="detect-head">
        <span>${item.ingredient}</span>
        <span>${item.confidence}%</span>
      </div>
      <div class="detect-meter">
        <div class="detect-fill" style="width:${item.confidence}%"></div>
      </div>
    `;
    el.detectionList.append(row);
  });
}

function renderSuggestions() {
  const ingredients = (state.latestDetections || []).map((item) => item.ingredient);
  const suggestions = suggestRecipesFromIngredients(ingredients, 5);
  el.scannerSuggestions.innerHTML = "";
  if (!suggestions.length) {
    el.scannerSuggestions.innerHTML = `<div class="list-item">No recipe overlaps found.</div>`;
    return;
  }
  suggestions.forEach(({ recipe, overlap }) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent = `${recipe.name} - overlap: ${overlap.join(", ")} - ${recipe.minutes} min`;
    el.scannerSuggestions.append(row);
  });
}

function renderPantry() {
  el.pantryList.innerHTML = "";
  if (!state.pantry.length) {
    el.pantryList.innerHTML = `<div class="list-item">Pantry empty.</div>`;
    return;
  }
  state.pantry.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-item-row">
        <span>${item}</span>
        <button class="btn" data-remove="${item}" style="padding:4px 8px;">Remove</button>
      </div>
    `;
    el.pantryList.append(row);
  });

  el.pantryList.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const name = btn.dataset.remove.toLowerCase();
      state.pantry = state.pantry.filter((item) => item.toLowerCase() !== name);
      saveState(state);
      renderPantry();
    });
  });
}

function wireEvents() {
  el.sensitivityInput.value = String(state.scannerSensitivity || 60);

  el.scanBtn.addEventListener("click", () => {
    const file = el.fridgeInput.files?.[0];
    state.scannerSensitivity = Number(el.sensitivityInput.value);
    state.latestDetections = mockDetectIngredients(file?.name || "", state.scannerSensitivity);
    saveState(state);
    renderDetections();
    renderSuggestions();
    el.scanStatus.innerHTML = `<span class="ok">Scan complete with confidence profile.</span>`;
  });

  el.syncPantryBtn.addEventListener("click", () => {
    if (!state.latestDetections.length) {
      el.scanStatus.innerHTML = `<span class="warn">Run a scan first.</span>`;
      return;
    }
    const added = syncPantryFromDetections(state, state.latestDetections, 55);
    saveState(state);
    renderPantry();
    el.scanStatus.innerHTML = `<span class="ok">Pantry synced. Added ${added} items.</span>`;
  });

  el.clearPantryBtn.addEventListener("click", () => {
    state.pantry = [];
    saveState(state);
    renderPantry();
    el.scanStatus.innerHTML = `<span class="ok">Pantry cleared.</span>`;
  });
}

function init() {
  renderDetections();
  renderSuggestions();
  renderPantry();
  wireEvents();
}

init();
