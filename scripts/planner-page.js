import { mealSlots, recipes, weekdays } from "./data.js";
import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import { generateShoppingList, getRecipeById, setMealPlan } from "./core.js";

const state = loadState();
initCommon("planner");

const el = {
  dayInput: document.querySelector("#dayInput"),
  slotInput: document.querySelector("#slotInput"),
  recipeInput: document.querySelector("#recipeInput"),
  assignBtn: document.querySelector("#assignBtn"),
  clearSlotBtn: document.querySelector("#clearSlotBtn"),
  clearWeekBtn: document.querySelector("#clearWeekBtn"),
  plannerStatus: document.querySelector("#plannerStatus"),
  generateShoppingBtn: document.querySelector("#generateShoppingBtn"),
  manualItemInput: document.querySelector("#manualItemInput"),
  manualQtyInput: document.querySelector("#manualQtyInput"),
  addShoppingItemBtn: document.querySelector("#addShoppingItemBtn"),
  planGrid: document.querySelector("#planGrid"),
  shoppingList: document.querySelector("#shoppingList")
};

function fillSelects() {
  weekdays.forEach((day) => {
    const option = document.createElement("option");
    option.value = day;
    option.textContent = day;
    el.dayInput.append(option);
  });

  mealSlots.forEach((slot) => {
    const option = document.createElement("option");
    option.value = slot;
    option.textContent = slot;
    el.slotInput.append(option);
  });

  recipes
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .forEach((recipe) => {
      const option = document.createElement("option");
      option.value = recipe.id;
      option.textContent = `${recipe.name} (${recipe.minutes}m)`;
      el.recipeInput.append(option);
    });
}

function renderPlanGrid() {
  el.planGrid.innerHTML = "";
  weekdays.forEach((day) => {
    const row = document.createElement("div");
    row.className = "plan-row";
    const slots = mealSlots
      .map((slot) => {
        const recipeId = state.mealPlans?.[day]?.[slot] || "";
        const recipe = getRecipeById(recipeId);
        return `${slot}: ${recipe ? recipe.name : "--"}`;
      })
      .join(" | ");
    row.innerHTML = `
      <p class="plan-head">${day}</p>
      <p>${slots}</p>
    `;
    el.planGrid.append(row);
  });
}

function renderShopping() {
  el.shoppingList.innerHTML = "";
  if (!state.shoppingList.length) {
    el.shoppingList.innerHTML = `<div class="list-item">Shopping list is empty.</div>`;
    return;
  }
  state.shoppingList.forEach((item) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.innerHTML = `
      <div class="list-item-row">
        <label style="display:flex;align-items:center;gap:8px;">
          <input type="checkbox" data-toggle="${item.id}" ${item.purchased ? "checked" : ""}>
          <span>${item.name} x${item.qty}</span>
        </label>
        <button class="btn" data-remove="${item.id}" style="padding:4px 8px;">Remove</button>
      </div>
    `;
    el.shoppingList.append(row);
  });

  el.shoppingList.querySelectorAll("[data-toggle]").forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const id = checkbox.dataset.toggle;
      const target = state.shoppingList.find((item) => item.id === id);
      if (!target) {
        return;
      }
      target.purchased = checkbox.checked;
      saveState(state);
      renderShopping();
    });
  });

  el.shoppingList.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.remove;
      state.shoppingList = state.shoppingList.filter((item) => item.id !== id);
      saveState(state);
      renderShopping();
    });
  });
}

function wireEvents() {
  el.assignBtn.addEventListener("click", () => {
    const day = el.dayInput.value;
    const slot = el.slotInput.value;
    const recipeId = el.recipeInput.value;
    setMealPlan(state, day, slot, recipeId);
    saveState(state);
    renderPlanGrid();
    el.plannerStatus.innerHTML = `<span class="ok">${day} ${slot} assigned.</span>`;
  });

  el.clearSlotBtn.addEventListener("click", () => {
    const day = el.dayInput.value;
    const slot = el.slotInput.value;
    if (state.mealPlans?.[day]) {
      state.mealPlans[day][slot] = "";
      saveState(state);
      renderPlanGrid();
      el.plannerStatus.textContent = `${day} ${slot} cleared.`;
    }
  });

  el.clearWeekBtn.addEventListener("click", () => {
    state.mealPlans = {};
    saveState(state);
    renderPlanGrid();
    el.plannerStatus.innerHTML = `<span class="ok">Entire week cleared.</span>`;
  });

  el.generateShoppingBtn.addEventListener("click", () => {
    generateShoppingList(state);
    saveState(state);
    renderShopping();
    el.plannerStatus.innerHTML = `<span class="ok">Shopping list generated from plan and pantry.</span>`;
  });

  el.addShoppingItemBtn.addEventListener("click", () => {
    const name = el.manualItemInput.value.trim().toLowerCase();
    const qty = Number(el.manualQtyInput.value);
    if (!name) {
      el.plannerStatus.innerHTML = `<span class="warn">Manual item cannot be empty.</span>`;
      return;
    }
    state.shoppingList.push({
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      qty: Number.isFinite(qty) && qty > 0 ? qty : 1,
      purchased: false
    });
    saveState(state);
    renderShopping();
    el.manualItemInput.value = "";
    el.manualQtyInput.value = "1";
    el.plannerStatus.innerHTML = `<span class="ok">Manual item added.</span>`;
  });
}

function init() {
  fillSelects();
  renderPlanGrid();
  renderShopping();
  wireEvents();
}

init();
