"use strict";
window.MoodSeries = (() => {
  const D = window.MoodData;
  const own = (object, key) => typeof key === "string" && Object.hasOwn(object, key);
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const entry = (mode, code, name, note, glass, amounts, garnish, scene, color, tags) => ({
    id: code.toLowerCase(),
    code,
    mode,
    name,
    note,
    glass,
    items: Object.entries(amounts).map(([id, amount]) => ({ id, amount })),
    garnishes: garnish.split(" ").map((id, index) => ({
      id,
      x: index ? 0.35 : 0.7,
      y: index ? 0.35 : 0.16,
      angle: index ? -12 : 8,
      scale: 1,
    })),
    scene,
    color,
    tags,
  });
  const personalityPour = (...fields) => entry("personality", ...fields);
  const zodiacPour = (...fields) => entry("zodiac", ...fields);
  const moodPour = (...fields) => entry("mood", ...fields);
  const personality = [], zodiac = [];
  const moods = [
    moodPour(
      "Joy",
      "Sunroom Fizz",
      "Orange, peach and little bubbles fill a sunlit flute.",
      "flute",
      { zero: 32, orange: 24, peach: 14, soda: 35 },
      "gold",
      "golden",
      "#dfad69",
      ["Citrus", "Peach", "Sparkling"],
    ),
    moodPour(
      "Freedom",
      "Open Water",
      "A long rum highball opens with lime and ends with a sprig of fresh mint.",
      "highball",
      { rum: 36, lime: 17, mint: 6, soda: 45, cube: 1 },
      "mintleaf",
      "blue",
      "#bac394",
      ["Lime", "Mint", "Crisp"],
    ),
    moodPour(
      "Romance",
      "Rose Letter",
      "Rose and lychee soften the strawberry at the heart of this little martini.",
      "martini",
      { vodka: 36, strawberry: 20, lychee: 14, rose: 5 },
      "daisy",
      "silk",
      "#cf8d91",
      ["Rose", "Strawberry", "Soft"],
    ),
    moodPour(
      "Calm",
      "Still Garden",
      "Jasmine and chamomile settle into a quiet garden of green tea and lychee.",
      "martini",
      { zero: 35, jasmine: 25, chamomile: 6, lychee: 13 },
      "mintleaf",
      "botanical",
      "#c7c09b",
      ["Jasmine", "Floral", "Gentle"],
    ),
    moodPour(
      "Anticipation",
      "First Light",
      "Grapefruit and ginger reach the rim just before a bright splash of tonic.",
      "flute",
      { gin: 30, grapefruit: 20, ginger: 22, tonic: 30 },
      "lemon",
      "golden",
      "#d5a27a",
      ["Ginger", "Citrus", "Crisp"],
    ),
    moodPour(
      "Nostalgia",
      "Last Record",
      "Black tea and vanilla bring a soft, familiar finish to an amber whisky pour.",
      "rocks",
      { whisky: 40, blacktea: 26, vanilla: 7, orange: 12, sphere: 1 },
      "cherry",
      "midnight",
      "#b3845e",
      ["Vanilla", "Black tea", "Oak"],
    ),
    moodPour(
      "Tired",
      "Quiet Chair",
      "Honey and peach melt into warm-toned oolong over a single cube.",
      "rocks",
      { zero: 30, oolong: 34, peach: 18, honey: 6, cube: 1 },
      "daisy",
      "minimal",
      "#c39c71",
      ["Oolong", "Peach", "Honey"],
    ),
    moodPour(
      "Loneliness",
      "Window Seat",
      "A dark berry note lingers under Earl Grey, lifted by a fragrant lemon wheel.",
      "rocks",
      { rum: 32, earlgrey: 30, blueberry: 17, vanilla: 5, sphere: 1 },
      "lemon",
      "blue",
      "#ac8590",
      ["Bergamot", "Berry", "Mellow"],
    ),
    moodPour(
      "Uncertainty",
      "Between Tides",
      "Tonic and lime run through jasmine tea, leaving a light herbal finish.",
      "highball",
      { gin: 32, jasmine: 24, lime: 12, tonic: 38, cube: 1 },
      "rosemary",
      "blue",
      "#b9c09b",
      ["Crisp", "Jasmine", "Lime"],
    ),
    moodPour(
      "Crush",
      "First Blush",
      "A strawberry blush rises through lychee and elderflower bubbles.",
      "flute",
      { zero: 28, strawberry: 21, lychee: 13, elderflower: 5, soda: 32 },
      "cherry",
      "silk",
      "#de989f",
      ["Strawberry", "Floral", "Sparkling"],
    ),
    moodPour(
      "Passion",
      "Scarlet Pulse",
      "Strawberry meets grapefruit and tequila under a bright twist of ginger.",
      "margarita",
      { tequila: 38, strawberry: 25, grapefruit: 16, ginger: 14, crushed: 1 },
      "lemon",
      "golden",
      "#cb7b6c",
      ["Strawberry", "Ginger", "Tart"],
    ),
    moodPour(
      "Release",
      "After Rain",
      "Fresh lime, ginger and mint cool down a long, sparkling pour.",
      "highball",
      { vodka: 36, lime: 17, ginger: 28, mint: 6, soda: 28, crushed: 1 },
      "mintleaf",
      "botanical",
      "#b6bb89",
      ["Lime", "Ginger", "Fresh"],
    ),
  ];
  const moodText = [["喜悦", "暖阳气泡", "橙汁、蜜桃和细小气泡，收藏一束明亮的光。"], ["自由", "开阔水面", "青柠与薄荷轻轻伸展，留下一段清爽的余味。"], ["浪漫", "玫瑰来信", "玫瑰与荔枝柔和交织，草莓留下一抹绯红。"], ["平静", "静谧花园", "茉莉花茶和洋甘菊，呈现淡雅的植物气息。"], ["期待", "晨光初现", "西柚、姜汁与气泡，为下一刻留白。"], ["怀念", "旧日唱片", "红茶与香草在琥珀色中留下熟悉的印记。"], ["疲惫", "窗边座椅", "蜂蜜、蜜桃与乌龙，是这一刻的色彩记录。"], ["孤独", "临窗一席", "深色莓果与伯爵茶，写下独处时的风景。"], ["迷茫", "潮汐之间", "汤力与青柠穿过茉莉花茶，记录尚未命名的心绪。"], ["心动", "初见微红", "草莓与荔枝，在接骨木花的气泡中相遇。"], ["热烈", "绯红脉搏", "草莓、西柚和姜汁，组成鲜明的味觉节奏。"], ["释然", "雨后微风", "青柠、姜汁和薄荷，把这一刻画成清透的绿色。"]];
  moods.forEach((e,i)=> { [e.code,e.name,e.note]=moodText[i]; e.tags=D.tags(e); if(e.glass==="flute") e.glass="tulip"; });
  const catalog = new Map([...personality, ...zodiac, ...moods].map((item) => [item.id, item]));
  function make(selection, zero = false) {
    const e = catalog.get(typeof selection === "string" ? selection.toLowerCase() : selection?.id);
    if (!e) throw new TypeError("Unknown collection recipe.");
    const recipe = {
      ...D.fresh(),
      name: e.name,
      note: e.note,
      glass: e.glass,
      scene: e.scene,
      garnishes: copy(e.garnishes),
      seriesId: e.id,
      mode: e.mode,
      mood: e.mode === "mood" ? e.id : "",
      color: e.color,
      tags: e.tags.slice(),
      zeroProof: false,
    };
    for (const line of e.items) {
      const id = zero === true && D.byId[line.id].alcoholic ? "zero" : line.id;
      add(recipe, id, line.amount);
    }
    recipe.zeroProof = !recipe.items.some((line) => D.byId[line.id].alcoholic);
    return recipe;
  }
  function add(recipe, id, amount) {
    const present = recipe.items.find((line) => line.id === id);
    if (present) present.amount += amount;
    else recipe.items.push({ id, amount });
  }
  const choices = {
    color: [
      { id: "ruby", label: "绯红", color: "#b66068", accent: "strawberry" },
      { id: "amber", label: "琥珀", color: "#bb874e", accent: "oolong" },
      { id: "citrus", label: "柑橘金", color: "#e0b75d", accent: "passionfruit" },
      { id: "sage", label: "鼠尾草绿", color: "#a7b381", accent: "matcha" },
      { id: "berry", label: "莓果紫", color: "#9b7d9b", accent: "blueberry" },
      { id: "pearl", label: "珍珠白", color: "#ded7ba", accent: "lychee" },
    ],
    place: [
      { id: "bar", label: "午夜酒吧", scene: "midnight", garnish: "cherry" },
      { id: "garden", label: "静谧花园", scene: "botanical", garnish: "rosemary" },
      { id: "coast", label: "海边", scene: "blue", garnish: "mintleaf" },
      { id: "terrace", label: "落日露台", scene: "golden", garnish: "lemon" },
      { id: "atelier", label: "阳光影棚", scene: "minimal", garnish: "gold" },
      { id: "lounge", label: "丝绒休憩室", scene: "silk", garnish: "daisy" },
    ],
    taste: [
      { id: "sweet", label: "柔和香甜", ingredient: "honey", amount: 8 },
      { id: "tart", label: "清亮酸爽", ingredient: "lime", amount: 14 },
      { id: "bitter", label: "干爽微苦", ingredient: "tonic", amount: 24 },
      { id: "fruity", label: "丰盈果香", ingredient: "peach", amount: 17 },
      { id: "floral", label: "细腻花香", ingredient: "elderflower", amount: 7 },
      { id: "herbal", label: "清新草本", ingredient: "mint", amount: 7 },
    ],
  };
  const themes = [
    { id: "celebration", label: "庆祝" },
    { id: "gratitude", label: "感谢" },
    { id: "romance", label: "浪漫" },
    { id: "encouragement", label: "鼓励" },
    { id: "friendship", label: "友谊" },
    { id: "just-because", label: "只因是你" },
  ];
  function recommend(answers = {}) {
    const key = String(answers.mood || "calm").toLowerCase();
    const e = moods.find((item) => item.id === key) || catalog.get("calm");
    const recipe = make(e, answers.zero === true);
    const find = (kind) => choices[kind].find((option) => option.id === answers[kind]);
    const color = find("color"),
      place = find("place"),
      taste = find("taste");
    if (color) {
      add(recipe, color.accent, 19);
      recipe.color = color.color;
    }
    if (taste) add(recipe, taste.ingredient, taste.amount);
    if (place) {
      recipe.scene = place.scene;
      recipe.garnishes[0].id = place.garnish;
    }
    recipe.answers = {
      mood: e.id,
      color: color?.id || "",
      place: place?.id || "",
      taste: taste?.id || "",
      zero: answers.zero === true,
    };
    recipe.tags = tasteLabels(recipe);
    if (color && taste) {
      recipe.note =
        e.name +
        "，加入" +
        D.byId[color.accent].en.toLowerCase() +
        "与" +
        D.byId[taste.ingredient].en.toLowerCase() +
        "。";
    }
    return recipe;
  }
  function tasteLabels(recipe) {
    return D.profile(recipe)
      .map((score, index) => ({ score, label: D.english[index] }))
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((item) => item.label);
  }
  // Gift links carry a versioned, allowlisted snapshot. They need neither a
  // local storage key nor the original browser's collection or saved profile.
  const MAX_PAYLOAD = 24000;
  const valid = (condition) => {
    if (!condition) throw new TypeError("This gift contains an invalid or unsupported value.");
  };
  const object = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
  function textValue(value, limit) {
    valid(
      typeof value === "string" &&
        [...value].length <= limit &&
        !/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/u.test(value),
    );
    return value;
  }
  function number(value, low, high) {
    valid(Number.isFinite(value) && value >= low && value <= high);
    return value;
  }
  function bool(value) {
    valid(typeof value === "boolean");
    return value;
  }
  function pick(value, options) {
    valid(options.includes(value));
    return value;
  }
  function readGift(gift) {
    valid(object(gift));
    return {
      recipient: textValue(gift.recipient ?? "", 100),
      sender: textValue(gift.sender ?? "", 100),
      message: textValue(gift.message ?? "", 1000),
      theme: pick(
        gift.theme ?? "just-because",
        themes.map((t) => t.id),
      ),
    };
  }
  function readRecipe(source) {
    if (window.MoodFixed?.resolve(source)) {
      const canonical=MoodFixed.make(MoodFixed.resolve(source).id);
      for(const [key,limit] of [["author",100],["date",45]]) canonical[key]=textValue(source[key]??"",limit);
      canonical.scene=pick(source.scene??"midnight",Object.keys(D.scenes));
      canonical.ratio=pick(source.ratio??"3:4",["3:4","1:1","9:16"]);
      canonical.template=pick(source.template??"identity",["signature","identity","gift"]);
      canonical.position=number(source.position??.5,0,1);
      for(const key of ["showRecipe","showTags"])canonical[key]=bool(source[key]??true);
      return canonical;
    }
    valid(!source?.fixedId && source?.type!=="fixed");
    valid(object(source) && own(D.byId, source.glass) && D.byId[source.glass].category === "glass");
    valid(Array.isArray(source.items) && source.items.length > 0 && source.items.length <= D.all.length);
    const recipe = D.fresh(),
      seen = new Set();
    recipe.glass = source.glass;
    recipe.items = source.items.map((line) => {
      valid(object(line) && own(D.byId, line.id) && !seen.has(line.id));
      const item = D.byId[line.id];
      valid(item.category !== "glass" && item.category !== "garnish");
      const amount = number(line.amount, 0.001, item.category === "ice" ? 8 : 999);
      seen.add(line.id);
      const out = { id: line.id, amount };
      if (line.juice !== undefined) {
        valid(item.category === "fruit");
        out.juice = number(line.juice, 0, amount);
      }
      return out;
    });
    valid(D.volume(recipe) > 0);
    const extras = source.garnishes ?? [];
    valid(Array.isArray(extras) && extras.length <= 12);
    recipe.garnishes = extras.map((g) => {
      valid(object(g) && own(D.byId, g.id) && D.byId[g.id].category === "garnish");
      return {
        id: g.id,
        x: number(g.x, 0, 1),
        y: number(g.y, 0, 1),
        angle: number(g.angle ?? 0, -360, 360),
        scale: number(g.scale ?? 1, 0.1, 4),
      };
    });
    for (const [key, limit] of [
      ["name", 100],
      ["author", 100],
      ["note", 600],
      ["date", 45],
    ]) {
      recipe[key] = textValue(source[key] ?? "", limit);
    }
    recipe.scene = pick(source.scene ?? recipe.scene, Object.keys(D.scenes));
    recipe.ratio = pick(source.ratio ?? recipe.ratio, ["3:4", "1:1", "9:16"]);
    recipe.position = number(source.position ?? recipe.position, 0, 1);
    recipe.method = pick(source.method ?? recipe.method, ["shake", "stir"]);
    recipe.step = number(source.step ?? 4, 0, 4);
    valid(Number.isInteger(recipe.step));
    recipe.progress = number(source.progress ?? 100, 0, 100);
    for (const key of ["showRecipe", "showTags", "muddled", "strain", "served"]) {
      recipe[key] = bool(source[key] ?? recipe[key]);
    }
    if (source.seriesId) {
      const e = catalog.get(source.seriesId);
      valid(!!e);
      recipe.seriesId = e.id;
      recipe.mode = e.mode;
      recipe.mood = e.mode === "mood" ? e.id : "";
    } else {
      recipe.mode = "free";
      recipe.mood = "";
    }
    if (source.color !== undefined && source.color !== "") {
      valid(typeof source.color === "string" && /^#[0-9a-fA-F]{6}$/.test(source.color));
      recipe.color = source.color;
    }
    if (source.tags !== undefined) {
      valid(Array.isArray(source.tags) && source.tags.length <= 8);
      recipe.tags = source.tags.map((value) => textValue(value, 40));
    }
    if (object(source.answers) && recipe.mode === "mood") {
      const answer = source.answers;
      valid(answer.mood === recipe.mood);
      recipe.answers = { mood: recipe.mood, zero: bool(answer.zero ?? false) };
      for (const kind of ["color", "place", "taste"]) {
        recipe.answers[kind] = pick(answer[kind] ?? "", ["", ...choices[kind].map((o) => o.id)]);
      }
    }
    recipe.zeroProof = !recipe.items.some((line) => D.byId[line.id].alcoholic);
    recipe.craft=pick(source.craft??"clear",MoodGlass.crafts.map(c=>c.id));
    recipe.foam=pick(source.foam??"none",MoodGlass.foams.map(c=>c.id));
    recipe.craftConfirmed=bool(source.craftConfirmed??false);
    recipe.template=pick(source.template??"signature",["signature","identity","gift"]);
    return recipe;
  }
  function encodeGift(recipe, gift) {
    const snapshot = { version: 1, recipe: readRecipe(recipe), gift: readGift(gift) };
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    valid(bytes.length <= (MAX_PAYLOAD * 3) / 4);
    const base = btoa(String.fromCharCode(...bytes));
    return base.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function decodeGift(payload) {
    if (
      typeof payload !== "string" ||
      !payload.length ||
      payload.length > MAX_PAYLOAD ||
      payload.length % 4 === 1 ||
      !/^[A-Za-z0-9_-]+$/.test(payload)
    )
      return null;
    try {
      const base = payload.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(base.padEnd(Math.ceil(base.length / 4) * 4, "="));
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
      valid(object(value) && value.version === 1);
      return { recipe: readRecipe(value.recipe), gift: readGift(value.gift) };
    } catch {
      return null;
    }
  }

  const increment = (counts, id) => {
    counts[id] = (counts[id] || 0) + 1;
  };
  function top(counts) {
    return Object.keys(counts).sort((a, b) => counts[b] - counts[a] || a.localeCompare(b))[0] || null;
  }
  const parseColor = (color) => [1, 3, 5].map((start) => parseInt(color.slice(start, start + 2), 16));
  function actualColor(items) {
    let total = 0;
    const density = [0, 0, 0];
    for (const { id, amount } of items) {
      const it = D.byId[id];
      if (it.unit !== "ml") continue;
      const weight = amount * (0.07 + it.opacity ** 2);
      total += weight;
      parseColor(it.color).forEach((value, channel) => {
        density[channel] -= weight * Math.log(Math.max(0.03, value / 255));
      });
    }
    if (!total) return null;
    const actual = density.map((v) => 255 * Math.exp(-v / total));
    // Nearest palette swatch under red-mean RGB distance, using actual pours.
    let best = null,
      shortest = Infinity;
    for (const { id, color } of choices.color) {
      const [r, g, b] = parseColor(color);
      const mid = (r + actual[0]) / 2;
      const distance =
        (2 + mid / 256) * (r - actual[0]) ** 2 +
        4 * (g - actual[1]) ** 2 +
        (2 + (255 - mid) / 256) * (b - actual[2]) ** 2;
      if (distance < shortest) {
        best = id;
        shortest = distance;
      }
    }
    return best;
  }
  function stats(works = []) {
    const ingredients = {},
      colors = {},
      glasses = {},
      scenes = {},
      modes = {},
      moodCounts = {};
    const scores = [0, 0, 0, 0, 0, 0],
      tastedSeries = new Set();
    let total = 0,
      zeroProof = 0,
      totalMl = 0;
    const saved = Array.isArray(works) ? works : [];
    for (const work of saved) {
      if (
        !object(work) ||
        !Array.isArray(work.items) ||
        !own(D.byId, work.glass) ||
        D.byId[work.glass].category !== "glass"
      )
        continue;
      const items = work.items.filter(
        (line) =>
          object(line) &&
          own(D.byId, line.id) &&
          Number.isFinite(line.amount) &&
          line.amount > 0 &&
          ["base", "fruit", "tea", "floral", "flavour", "soda", "ice"].includes(
            D.byId[line.id].category,
          ),
      );
      const ml = D.volume({ items });
      if (!ml) continue;
      total++;
      totalMl += ml;
      const used = new Set(
        items.filter((line) => D.byId[line.id].category !== "ice").map((line) => line.id),
      );
      for (const id of used) increment(ingredients, id);
      if (!items.some((l) => D.byId[l.id].alcoholic)) zeroProof++;
      for (const [index, value] of D.profile({ items }).entries()) scores[index] += value;
      const color = actualColor(items);
      if (color) increment(colors, color);
      increment(glasses, work.glass);
      if (own(D.scenes, work.scene)) increment(scenes, work.scene);
      const found = catalog.get(work.seriesId);
      if (found) {
        tastedSeries.add(found.id);
        if (found.mode === "mood") increment(moodCounts, found.id);
      }
      increment(modes, found?.mode || "free");
    }
    const mean = scores.map((v) => (total ? Math.round(v / total) : 0));
    const peak = Math.max(...mean);
    const nicknames = [
      "蜜糖收藏家",
      "柑橘寻味者",
      "苦味诗人",
      "果园守望者",
      "花香造梦者",
      "草本调香师",
    ];
    return {
      total,
      zeroProof,
      totalMl,
      scores: mean,
      ingredients,
      colors,
      glasses,
      scenes,
      modes,
      moods: moodCounts,
      collectedSeries: [...tastedSeries],
      favoriteIngredient: top(ingredients),
      favoriteColor: top(colors),
      favoriteGlass: top(glasses),
      favoriteScene: top(scenes),
      favoriteMood: top(moodCounts),
      nickname: total ? (peak > 0 ? nicknames[mean.indexOf(peak)] : "极简创作者") : "",
    };
  }
  return { personality, zodiac, moods, choices, themes, make, recommend, encodeGift, decodeGift, stats };
})();
