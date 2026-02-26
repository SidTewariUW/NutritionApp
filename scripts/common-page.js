import { resetState } from "./storage.js";

function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    return;
  }

  let refreshing = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (refreshing) {
      return;
    }
    refreshing = true;
    window.location.reload();
  });

  window.addEventListener("load", async () => {
    try {
      const registration = await navigator.serviceWorker.register("/service-worker.js");
      await registration.update();
      if (registration.waiting) {
        registration.waiting.postMessage({ type: "SKIP_WAITING" });
      }
    } catch {
      // Prototype mode: registration errors are non-blocking.
    }
  });
}

function highlightNav(pageId) {
  const links = document.querySelectorAll(".nav-link");
  links.forEach((link) => {
    link.classList.toggle("active", link.dataset.page === pageId);
  });
}

function renderClock() {
  const stamp = document.querySelector("#todayStamp");
  if (!stamp) {
    return;
  }
  stamp.textContent = new Date().toLocaleString();
}

async function clearAppCaches() {
  if (!("caches" in window)) {
    return;
  }
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
}

function wireResetButton() {
  const btn = document.querySelector("#resetStateBtn");
  if (!btn) {
    return;
  }
  btn.addEventListener("click", async () => {
    resetState();
    await clearAppCaches();
    window.location.reload();
  });
}

export function initCommon(pageId) {
  registerServiceWorker();
  highlightNav(pageId);
  renderClock();
  wireResetButton();
}
