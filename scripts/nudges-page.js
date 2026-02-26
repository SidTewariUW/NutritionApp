import { initCommon } from "./common-page.js";
import { loadState, saveState } from "./storage.js";
import { buildNudgeQueue, parseTimes, sampleNudgeMessage } from "./core.js";

const state = loadState();
initCommon("nudges");

const el = {
  nudgeForm: document.querySelector("#nudgeForm"),
  phoneInput: document.querySelector("#phoneInput"),
  channelInput: document.querySelector("#channelInput"),
  toneInput: document.querySelector("#toneInput"),
  timesInput: document.querySelector("#timesInput"),
  quietStartInput: document.querySelector("#quietStartInput"),
  quietEndInput: document.querySelector("#quietEndInput"),
  studyModeInput: document.querySelector("#studyModeInput"),
  recoveryModeInput: document.querySelector("#recoveryModeInput"),
  testNudgeBtn: document.querySelector("#testNudgeBtn"),
  nudgeStatus: document.querySelector("#nudgeStatus"),
  nudgeQueue: document.querySelector("#nudgeQueue"),
  nudgeLogList: document.querySelector("#nudgeLogList")
};

function renderForm() {
  const nudges = state.nudges;
  el.phoneInput.value = nudges.phone;
  el.channelInput.value = nudges.channel;
  el.toneInput.value = nudges.tone;
  el.timesInput.value = nudges.times.join(", ");
  el.quietStartInput.value = nudges.quietStart;
  el.quietEndInput.value = nudges.quietEnd;
  el.studyModeInput.checked = nudges.studyMode;
  el.recoveryModeInput.checked = nudges.recoveryMode;
}

function renderQueue() {
  el.nudgeQueue.innerHTML = "";
  if (!state.nudges.phone || !state.nudges.times.length) {
    el.nudgeQueue.innerHTML = `<div class="list-item">No schedule configured.</div>`;
    return;
  }
  const queue = buildNudgeQueue(state.nudges, 6);
  queue.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent =
      `#${index + 1} ${item.date.toLocaleString()} - ${item.blocked ? "suppressed (quiet window)" : "send"}`;
    el.nudgeQueue.append(row);
  });
}

function renderLog() {
  el.nudgeLogList.innerHTML = "";
  if (!state.nudgeLog.length) {
    el.nudgeLogList.innerHTML = `<div class="list-item">No test nudges sent yet.</div>`;
    return;
  }
  [...state.nudgeLog].reverse().slice(0, 12).forEach((entry) => {
    const row = document.createElement("div");
    row.className = "list-item";
    row.textContent = `${entry.at} - ${entry.message}`;
    el.nudgeLogList.append(row);
  });
}

function wireEvents() {
  el.nudgeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const phone = el.phoneInput.value.trim();
    const times = parseTimes(el.timesInput.value);
    if (!phone) {
      el.nudgeStatus.innerHTML = `<span class="warn">Contact is required.</span>`;
      return;
    }
    if (!times.length) {
      el.nudgeStatus.innerHTML = `<span class="warn">Use valid HH:MM time entries.</span>`;
      return;
    }
    state.nudges.phone = phone;
    state.nudges.channel = el.channelInput.value;
    state.nudges.tone = el.toneInput.value;
    state.nudges.times = times;
    state.nudges.quietStart = el.quietStartInput.value || "22:00";
    state.nudges.quietEnd = el.quietEndInput.value || "07:00";
    state.nudges.studyMode = el.studyModeInput.checked;
    state.nudges.recoveryMode = el.recoveryModeInput.checked;
    saveState(state);
    renderQueue();
    el.nudgeStatus.innerHTML = `<span class="ok">Nudge profile saved.</span>`;
  });

  el.testNudgeBtn.addEventListener("click", () => {
    if (!state.nudges.phone) {
      el.nudgeStatus.innerHTML = `<span class="warn">Save profile before sending test nudge.</span>`;
      return;
    }
    const message = sampleNudgeMessage(state);
    state.nudgeLog.push({
      at: new Date().toLocaleString(),
      message
    });
    state.nudgeLog = state.nudgeLog.slice(-40);
    saveState(state);
    renderLog();
    el.nudgeStatus.innerHTML = `<span class="ok">Test nudge simulated: ${message}</span>`;
  });
}

function init() {
  renderForm();
  renderQueue();
  renderLog();
  wireEvents();
}

init();
