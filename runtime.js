/* One asset resolver for the hosted game and its self-contained offline edition. */
(() => {
  const embedded = window.MoodEmbedded;
  const asset = path => embedded?.assets[String(path).replace(/^\.\//, "").split("?")[0]] || path;
  window.MoodRuntime = Object.freeze({
    embedded: !!embedded,
    publicURL: "https://sadonglee6-hash.github.io/moodtail/",
    asset,
    html: markup => markup.replace(/(\bsrc=["'])([^"']+)(["'])/g,
      (_, before, path, after) => before + asset(path) + after),
  });
})();
