/* Cache availability is reported only after the worker verifies every asset. */
(() => {
  let registration, installPrompt, reloadRequested = false;
  const state = { phase: MoodRuntime.embedded ? "embedded" : "preparing", cached: 0, total: 0, update: false, installable: false };
  const notify = () => window.dispatchEvent(new CustomEvent("moodoffline", { detail: { ...state } }));
  const status = () => registration?.active?.postMessage({ type: "STATUS" });
  const failed = () => { if (state.phase !== "ready") state.phase = "failed"; notify(); };
  function watch(worker) {
    if (!worker) return;
    worker.addEventListener("statechange", () => {
      if (worker.state === "installed") {
        state.update = !!registration.waiting;
        status(); notify();
      }
      if (worker.state === "redundant") failed();
    });
  }
  async function prepare() {
    if (MoodRuntime.embedded) return;
    if (!("serviceWorker" in navigator) || !isSecureContext || location.protocol === "file:") {
      state.phase = "unavailable"; notify(); return;
    }
    try {
      if (state.phase === "failed" && registration?.active) {
        registration.active.postMessage({ type: "REPAIR" });
        return;
      }
      if (!registration) {
        registration = await navigator.serviceWorker.register("./sw.js", { scope: "./", updateViaCache: "none" });
        registration.addEventListener("updatefound", () => watch(registration.installing));
        watch(registration.installing);
      } else await registration.update();
      state.update = !!registration.waiting;
      status(); notify();
      navigator.serviceWorker.ready.then(() => status());
    } catch { failed(); }
  }
  if ("serviceWorker" in navigator && !MoodRuntime.embedded) {
    navigator.serviceWorker.addEventListener("message", e => {
      if (!e.data || e.data.type !== "OFFLINE_STATUS") return;
      Object.assign(state, { phase: e.data.phase, cached: e.data.cached, total: e.data.total });
      state.update = !!registration?.waiting;
      notify();
    });
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (reloadRequested) location.reload();
      else status();
    });
  }
  window.addEventListener("beforeinstallprompt", e => {
    e.preventDefault(); installPrompt = e; state.installable = true; notify();
  });
  window.addEventListener("appinstalled", () => { installPrompt = null; state.installable = false; notify(); });
  window.MoodOffline = {
    state, prepare, status,
    update() {
      if (!registration?.waiting) return prepare();
      reloadRequested = true;
      registration.waiting.postMessage({ type: "SKIP_WAITING" });
    },
    async install() {
      if (!installPrompt) return;
      await installPrompt.prompt(); await installPrompt.userChoice;
      installPrompt = null; state.installable = false; notify();
    },
  };
  if (!MoodRuntime.embedded) prepare();
})();
