"use strict";

window.MoodFixed = (() => {
  const data = window.MoodData;
  const catalogURL = new URL("fixed_recipes.json", document.currentScript?.src || document.baseURI);
  let all = Object.freeze([]);
  let personality = all;
  let zodiac = all;
  let byId = Object.freeze(Object.create(null));
  let aliases = byId;

  function freezeTree(value) {
    if (value && typeof value === "object") {
      for (const child of Object.values(value)) freezeTree(child);
      Object.freeze(value);
    }
    return value;
  }

  function readCatalog(records) {
    const ids = Object.create(null);
    const legacy = Object.create(null);
    if (!Array.isArray(records) || records.length !== 28) throw new Error("限定酒单数量有误。");
    for (const entry of records) {
      const match = /^(mbti|zodiac)-([a-z]+)$/.exec(entry.id);
      if (!match || entry.editable !== false || ids[entry.id] || legacy[match[2]]) {
        throw new Error("限定酒单编号有误。");
      }
      const file = match[1] === "mbti" ? match[2].toUpperCase() : match[2];
      if (entry.image !== "fixed_drinks/" + file + ".jpg") throw new Error("限定酒单图片有误。");
      ids[entry.id] = entry;
      legacy[match[2]] = entry;
    }
    const people = records.filter((entry) => entry.category === "MBTI特调");
    const signs = records.filter((entry) => entry.category === "星座特调");
    if (people.length !== 16 || signs.length !== 12) throw new Error("限定酒单分类有误。");
    all = freezeTree(records);
    personality = Object.freeze(people);
    zodiac = Object.freeze(signs);
    byId = Object.freeze(ids);
    aliases = Object.freeze(legacy);
  }

  const ready = (window.MoodEmbedded?.fixedRecipes
    ? Promise.resolve(window.MoodEmbedded.fixedRecipes)
    : fetch(catalogURL)
    .then((response) => {
      if (!response.ok) throw new Error("限定酒单暂时无法读取。");
      return response.json();
    }))
    .then(readCatalog);

  function find(id) {
    if (typeof id !== "string") return null;
    const key = id.trim().toLowerCase();
    return byId[key] || aliases[key] || null;
  }

  function resolve(raw) {
    if (typeof raw === "string") return find(raw);
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
    if (byId[raw.id] === raw) return raw;
    if (raw.fixedId != null) return find(raw.fixedId);
    // A free work's local save ID is independent of the limited collection.
    if (raw.seriesId) return find(raw.seriesId);
    if (raw.type === "fixed") return find(raw.id);
    return null;
  }

  function thumbnail(value) {
    const entry = resolve(value);
    return entry ? "assets/fixed/" + entry.id + ".webp" : "";
  }

  function zeroProof(value) {
    const entry = resolve(value);
    if (!entry) return false;
    const ingredients = entry.ingredients.map((line) => line.display);
    return ingredients.some((line) => line.includes("无酒精基底")) &&
      !ingredients.some((line) => /金酒|威士忌|朗姆酒|伏特加|龙舌兰|味美思|起泡酒|苦精/.test(line));
  }

  function make(value, presentation = {}) {
    const entry = resolve(value);
    if (!entry) throw new RangeError("找不到这款限定特调。");
    const work = {
      ...data.fresh(),
      fixedId: entry.id,
      type: "fixed",
      editable: false,
      mode: entry.category === "MBTI特调" ? "personality" : "zodiac",
      seriesId: entry.id,
      name: entry.name,
      note: entry.description,
      glass: entry.glass,
      image: entry.image,
      tags: entry.flavor.split("、"),
      zeroProof: zeroProof(entry),
      served: true,
      step: 4,
      progress: 100,
      items: [],
      garnishes: [],
    };
    // Only the owner's presentation and gift data travel between versions.
    // All recipe facts above come from the immutable catalog on every load.
    for (const key of ["id", "author", "date"]) {
      if (typeof presentation[key] === "string") work[key] = presentation[key];
    }
    if (typeof presentation.completedAt === "string" || Number.isFinite(presentation.completedAt)) {
      work.completedAt = presentation.completedAt;
    }
    if (Object.hasOwn(data.scenes, presentation.scene)) work.scene = presentation.scene;
    if (["3:4", "1:1", "9:16"].includes(presentation.ratio)) work.ratio = presentation.ratio;
    if (["signature", "identity", "gift"].includes(presentation.template)) work.template = presentation.template;
    if (Number.isFinite(presentation.position)) work.position = Math.max(0, Math.min(1, presentation.position));
    for (const key of ["showRecipe", "showTags"]) {
      if (typeof presentation[key] === "boolean") work[key] = presentation[key];
    }
    const gift = presentation.gift;
    if (gift && typeof gift === "object" && !Array.isArray(gift)) {
      work.gift = {};
      for (const key of ["recipient", "sender", "message", "theme"]) {
        if (typeof gift[key] === "string") work.gift[key] = gift[key];
      }
    }
    return work;
  }

  function migrate(raw) {
    const entry = resolve(raw);
    if (!entry) return raw;
    const work = make(entry.id, typeof raw === "object" ? raw : {});
    if (raw && typeof raw === "object") {
      const prior = raw.legacyRecipe;
      if (prior && resolve(prior) === entry) {
        work.legacyRecipe = JSON.parse(JSON.stringify(prior));
      } else if (!raw.fixedId && typeof raw.seriesId === "string" && aliases[raw.seriesId.toLowerCase()] === entry) {
        work.legacyRecipe = JSON.parse(JSON.stringify(raw));
      }
    }
    return work;
  }

  return Object.freeze({
    ready,
    get all() { return all; },
    get byId() { return byId; },
    get personality() { return personality; },
    get zodiac() { return zodiac; },
    resolve, make, migrate, normalize: migrate, thumbnail, zeroProof,
  });
})();
