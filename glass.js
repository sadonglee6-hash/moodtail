/* Dynamic glass and drink renderer. Geometry uses a square, 360-unit camera frame. */
(() => {
  "use strict";
  const N = 360;
  const CX = 180;
  const perspective = 0.146;
  const tau = 2 * Math.PI;
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const metadata = {
    rocks: {
      capacity: 240,
      box: [90.29, 88.07, 180.06, 214.14],
      interior: [
        [107.36, 84.56],
        [111.86, 84.56],
        [117.65, 84.56],
        [123.44, 83.92],
        [129.23, 83.92],
        [135.02, 83.92],
        [140.8, 83.28],
        [146.59, 83.28],
        [152.38, 83.28],
        [158.17, 83.28],
        [163.95, 83.28],
        [169.74, 82.64],
        [175.53, 82.64],
        [181.32, 82.64],
        [187.1, 82.64],
        [192.89, 81.99],
        [198.68, 81.99],
        [204.47, 81.99],
        [210.26, 81.99],
        [216.04, 81.99],
        [221.83, 81.99],
        [227.62, 81.35],
        [233.41, 79.83],
        [239.19, 76.75],
        [244.98, 72.55],
        [245.62, 72.02],
      ],
      tilt: 0.1825,
      base: { x: 180, y: 299, radius: 79.42 },
      maxIceDiameter: 61,
    },
    highball: {
      capacity: 310,
      box: [124.73, 25.76, 111.16, 275.73],
      interior: [
        [36.94, 50.3],
        [40.66, 50.3],
        [46.87, 50.3],
        [51.84, 50.3],
        [58.05, 49.68],
        [63.02, 49.68],
        [69.23, 49.68],
        [74.2, 49.68],
        [80.41, 49.68],
        [85.37, 49.68],
        [91.58, 49.68],
        [96.55, 49.68],
        [102.76, 49.68],
        [107.73, 49.06],
        [113.94, 49.06],
        [118.91, 49.06],
        [125.12, 49.06],
        [130.09, 49.06],
        [136.3, 49.06],
        [141.26, 49.06],
        [147.47, 49.06],
        [152.44, 49.06],
        [158.65, 49.06],
        [163.62, 49.06],
        [169.83, 49.06],
        [174.8, 49.06],
        [181.01, 49.06],
        [185.98, 49.06],
        [192.19, 49.06],
        [197.16, 49.06],
        [203.37, 49.06],
        [208.33, 49.06],
        [214.54, 49.06],
        [219.51, 48.44],
        [225.72, 48.44],
        [230.69, 48.44],
        [236.9, 48.44],
        [241.87, 47.76],
        [248.08, 45.64],
        [253.05, 43.26],
        [254.91, 42.23],
      ],
      tilt: 0.1444,
      base: { x: 180, y: 299, radius: 51.23 },
      maxIceDiameter: 44,
    },
    collins: {
      capacity: 350,
      box: [125.24, 15.11, 109.53, 287.04],
      interior: [
        [25.18, 49.1],
        [29.59, 49.1],
        [35.25, 49.1],
        [40.92, 49.1],
        [46.58, 48.47],
        [52.25, 48.47],
        [57.92, 48.47],
        [63.58, 48.47],
        [69.25, 48.47],
        [74.91, 48.47],
        [80.58, 48.47],
        [86.24, 48.47],
        [91.91, 47.84],
        [97.57, 47.84],
        [103.24, 47.84],
        [108.9, 47.84],
        [114.57, 47.84],
        [120.23, 47.84],
        [125.9, 47.84],
        [131.56, 47.84],
        [137.23, 47.84],
        [142.89, 47.84],
        [148.56, 47.21],
        [154.22, 47.21],
        [159.89, 47.21],
        [165.55, 47.21],
        [171.22, 47.21],
        [176.88, 47.21],
        [182.55, 47.21],
        [188.21, 47.21],
        [193.88, 47.21],
        [199.54, 47.21],
        [205.21, 47.21],
        [210.88, 47.21],
        [216.54, 47.21],
        [222.21, 46.58],
        [227.87, 46.58],
        [233.54, 46.55],
        [239.2, 45.49],
        [244.87, 43.53],
        [250.53, 40.92],
      ],
      tilt: 0.1372,
      base: { x: 180, y: 299, radius: 49.73 },
      maxIceDiameter: 39,
    },
    martini: {
      capacity: 165,
      box: [91.63, 36.24, 176.73, 265.68],
      interior: [
        [52.63, 83.68],
        [56.14, 81.93],
        [61.99, 77.25],
        [66.67, 73.74],
        [72.53, 69.05],
        [77.21, 64.96],
        [83.06, 60.86],
        [87.74, 56.76],
        [93.59, 52.08],
        [98.28, 48.57],
        [104.13, 43.89],
        [108.81, 39.79],
        [114.66, 35.11],
        [119.34, 31.02],
        [125.2, 22.03],
        [129.88, 14.15],
        [135.73, 6.44],
      ],
      tilt: 0.149,
      base: { x: 180, y: 299, radius: 60.28 },
      maxIceDiameter: 32,
    },
    margarita: {
      capacity: 220,
      box: [83.95, 39.31, 192.09, 261.94],
      interior: [
        [57.34, 91.54],
        [60.72, 90.98],
        [66.35, 90.98],
        [70.86, 89.85],
        [76.49, 88.72],
        [81.0, 86.47],
        [86.63, 83.65],
        [91.14, 80.27],
        [96.77, 74.08],
        [101.28, 66.75],
        [106.91, 53.23],
        [111.41, 48.73],
        [117.05, 46.47],
        [121.55, 45.35],
        [127.19, 42.38],
        [131.69, 34.8],
        [137.33, 22.42],
        [141.83, 13.33],
        [142.4, 12.39],
      ],
      tilt: 0.1545,
      base: { x: 180, y: 299, radius: 61.97 },
      maxIceDiameter: 36,
    },
    coupe: {
      capacity: 185,
      box: [91.19, 52.29, 178.75, 249.57],
      interior: [
        [67.71, 81.38],
        [71.7, 81.95],
        [76.84, 83.09],
        [81.98, 84.24],
        [87.12, 84.24],
        [92.26, 83.67],
        [97.4, 81.95],
        [102.54, 79.67],
        [107.68, 76.81],
        [112.82, 72.24],
        [117.96, 66.53],
        [123.1, 51.44],
        [128.24, 30.95],
        [133.38, 13.4],
        [133.95, 11.99],
      ],
      tilt: 0.1418,
      base: { x: 180, y: 299, radius: 61.96 },
      maxIceDiameter: 27,
    },
    tulip: {
      capacity: 180,
      box: [113.09, 35.88, 133.81, 265.37],
      interior: [
        [46.0, 59.6],
        [49.93, 57.35],
        [54.99, 53.97],
        [60.05, 51.73],
        [65.11, 49.48],
        [70.17, 48.35],
        [75.23, 47.23],
        [80.29, 46.67],
        [85.35, 46.67],
        [90.41, 47.79],
        [95.47, 48.91],
        [100.53, 50.6],
        [105.59, 52.29],
        [110.65, 53.97],
        [115.71, 56.22],
        [120.77, 58.47],
        [125.83, 59.6],
        [130.89, 61.28],
        [135.95, 61.85],
        [141.01, 61.85],
        [146.07, 61.28],
        [151.13, 60.16],
        [156.19, 57.91],
        [161.25, 53.34],
        [166.31, 40.6],
        [171.37, 23.63],
        [175.31, 11.81],
      ],
      tilt: 0.1132,
      base: { x: 180, y: 299, radius: 55.1 },
      maxIceDiameter: 33,
    },
    hurricane: {
      capacity: 380,
      box: [114.8, 17.42, 130.98, 284.46],
      interior: [
        [26.66, 60.59],
        [30.69, 58.85],
        [35.89, 54.82],
        [41.08, 51.93],
        [46.27, 49.05],
        [51.47, 46.74],
        [56.66, 45.01],
        [61.85, 43.85],
        [67.05, 42.12],
        [72.24, 41.54],
        [77.43, 40.97],
        [82.62, 40.39],
        [87.82, 40.39],
        [93.01, 40.97],
        [98.2, 41.54],
        [103.4, 42.12],
        [108.59, 42.7],
        [113.78, 43.85],
        [118.98, 45.58],
        [124.17, 46.74],
        [129.36, 47.89],
        [134.55, 49.62],
        [139.75, 50.78],
        [144.94, 51.93],
        [150.13, 53.08],
        [155.33, 54.24],
        [160.52, 54.82],
        [165.71, 54.82],
        [170.91, 54.82],
        [176.1, 54.24],
        [181.29, 53.66],
        [186.48, 52.51],
        [191.68, 50.78],
        [196.87, 48.47],
        [202.06, 43.1],
        [207.26, 32.79],
        [212.45, 20.77],
        [215.33, 15.0],
      ],
      tilt: 0.1152,
      base: { x: 180, y: 299, radius: 56.55 },
      maxIceDiameter: 41,
    },
    balloon: {
      capacity: 350,
      box: [82.05, 27.32, 195.34, 274.49],
      interior: [
        [35.74, 69.32],
        [39.67, 71.57],
        [44.72, 74.94],
        [49.77, 78.31],
        [54.82, 81.11],
        [59.87, 83.36],
        [64.93, 85.6],
        [69.98, 87.85],
        [75.03, 89.53],
        [80.08, 90.65],
        [85.13, 91.78],
        [90.19, 92.34],
        [95.24, 92.9],
        [100.29, 92.9],
        [105.34, 92.34],
        [110.39, 91.78],
        [115.44, 90.65],
        [120.5, 89.53],
        [125.55, 87.29],
        [130.6, 84.48],
        [135.65, 81.67],
        [140.7, 75.01],
        [145.76, 56.16],
        [150.81, 32.18],
        [154.18, 16.28],
      ],
      tilt: 0.0842,
      base: { x: 180, y: 299, radius: 63.71 },
      maxIceDiameter: 51,
    },
    round_rocks: {
      capacity: 260,
      box: [66.29, 85.29, 227.43, 216.57],
      interior: [
        [97.29, 83.43],
        [101.29, 85.14],
        [106.43, 87.43],
        [111.57, 89.71],
        [116.71, 92.0],
        [121.86, 94.29],
        [127.0, 96.57],
        [132.14, 98.29],
        [137.29, 100.0],
        [142.43, 101.71],
        [147.57, 102.86],
        [152.71, 104.57],
        [157.86, 105.71],
        [163.0, 106.29],
        [168.14, 107.43],
        [173.29, 108.0],
        [178.43, 108.57],
        [183.57, 108.57],
        [188.71, 109.14],
        [193.86, 109.14],
        [199.0, 108.57],
        [204.14, 108.57],
        [209.29, 108.0],
        [214.43, 106.86],
        [219.57, 104.72],
        [224.71, 97.41],
        [229.86, 87.58],
        [232.71, 81.71],
      ],
      tilt: 0.1055,
      base: { x: 180, y: 299, radius: 80.0 },
      maxIceDiameter: 68,
    },
    sidecar: {
      capacity: 75,
      box: [130.26, 93.63, 101.32, 207.65],
      interior: [
        [99.11, 45.64],
        [102.3, 44.27],
        [106.41, 41.53],
        [110.52, 39.7],
        [114.62, 37.88],
        [118.73, 36.51],
        [122.84, 35.6],
        [126.95, 34.68],
        [131.05, 34.68],
        [135.16, 35.14],
        [139.27, 36.05],
        [143.38, 37.42],
        [147.48, 38.79],
        [151.59, 40.16],
        [155.7, 41.07],
        [159.81, 41.07],
        [163.91, 35.57],
        [168.02, 24.16],
        [172.13, 10.98],
        [172.58, 9.58],
      ],
      tilt: 0.071,
      base: { x: 180, y: 299, radius: 48.83 },
      maxIceDiameter: 21,
    },
  };
  function frame(rect) {
    const size = Math.min(rect.w, rect.h);
    return { x: rect.x + (rect.w - size) / 2, y: rect.y + rect.h - size, w: size, h: size };
  }
  const glassKey = (recipe) =>
    recipe.glass === "flute" ? "tulip" : Object.hasOwn(metadata, recipe.glass) ? recipe.glass : "rocks";
  const data = (id) => window.MoodData?.byId?.[id];
  function radius(profile, y) {
    if (y <= profile[0][0]) return profile[0][1];
    for (let i = 1; i < profile.length; i++) {
      const [yb, rb] = profile[i];
      if (y <= yb) {
        const [ya, ra] = profile[i - 1];
        return ra + ((rb - ra) * (y - ya)) / (yb - ya);
      }
    }
    return 0;
  }
  function rgba(color, alpha = 1) {
    return (
      "rgba(" + color.map((n) => Math.round(clamp(n, 0, 255))).join(",") + "," + clamp(alpha, 0, 1) + ")"
    );
  }
  function rgb(hex) {
    const v = String(hex || "#d6b77a").replace("#", "");
    const n = parseInt(
      v.length === 3
        ? v
            .split("")
            .map((x) => x + x)
            .join("")
        : v.slice(0, 6),
      16,
    );
    return Number.isFinite(n) ? [(n >> 16) & 255, (n >> 8) & 255, n & 255] : [210, 180, 135];
  }
  const tint = (col, white, t) => col.map((v, i) => v + (white[i] - v) * t);
  const light = (col, t) => tint(col, [255, 246, 222], t);
  const dark = (col, t) => tint(col, [22, 12, 9], t);
  function rand(seed) {
    let a = seed | 0;
    return () => {
      a = (Math.imul(1664525, a) + 1013904223) | 0;
      return (a >>> 0) / 4294967296;
    };
  }
  function seedOf(s) {
    let h = 1;
    for (const c of s) h = (Math.imul(h, 31) + c.charCodeAt(0)) | 0;
    return h;
  }
  function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, tau);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function linear(ctx, x0, y0, x1, y1, stops) {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [p, c] of stops) g.addColorStop(p, c);
    return g;
  }
  function spot(ctx, x, y, r, stops) {
    const g = ctx.createRadialGradient(x, y, 0.01, x, y, Math.max(0.02, r));
    for (const [p, c] of stops) g.addColorStop(p, c);
    return g;
  }
  function stroke(ctx, pts, ink, width, close = false, fill) {
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    if (close) ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (ink) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function curve(ctx, a, b, c, d, color, w) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.bezierCurveTo(...b, ...c, ...d);
    ctx.strokeStyle = color;
    ctx.lineWidth = w;
    ctx.stroke();
  }
  for (const glass of Object.values(metadata)) {
    const [y, rx] = glass.interior[0],
      ry = glass.tilt * rx;
    glass.rim = { x: CX, y, rx, ry, left: { x: CX - rx, y }, right: { x: CX + rx, y } };
    glass.surface = { x: CX, y, rx, ry };
    glass.floatArea = { x: CX, y, rx: rx * 0.78, ry: ry * 0.76 };
    glass.bottom = glass.interior.at(-1)[0];
  }
  // Compatibility lookup without adding a twelfth model to the cup selector.
  Object.defineProperty(metadata, "flute", { value: metadata.tulip, enumerable: false });
  const crafts = Object.entries({
    clear: "清透",
    amber: "琥珀",
    fruit_juice: "果汁",
    cream: "乳白",
    pink_lilac: "双色渐变",
    sunset: "三色渐变",
    tricolor: "三色分层",
    layered: "分层",
    rainbow: "彩虹",
    pearlescent: "珠光",
    slush: "冰沙",
    sparkling: "气泡",
    tea: "茶汤",
    garden: "花园",
    smoke: "烟熏",
    deconstructed: "解构展示",
    jam_marbling: "果酱晕染",
    red_white_cloud: "红白云雾",
  }).map(([id, name]) => ({ id, name }));
  const foams = Object.entries({
    none: "无泡沫",
    ramos: "拉莫斯高泡沫",
    sour: "酸酒薄泡沫",
    milk: "奶盖",
    pink: "粉色泡沫",
    bubbly: "气泡沫",
  }).map(([id, name]) => ({ id, name }));
  const legacy = {
    lemon: "fruit/lemon_wheel",
    rosemary: "botanical/rosemary",
    mintleaf: "botanical/mint",
    daisy: "botanical/daisy",
    gold: "creative/gold_leaf",
    cherry: "fruit/cherry_pick",
    petalice: "ice/petal",
  };
  const scriptURL = document.currentScript?.src || document.baseURI;
  const art = {},
    pending = new Map(),
    vessels = {};
  let notification = 0;
  function loaded() {
    if (!notification)
      notification = requestAnimationFrame(() => {
        notification = 0;
        window.dispatchEvent(new Event("moodglassready"));
      });
  }
  function request(key) {
    if (!key || pending.has(key)) return pending.get(key);
    const original = key.startsWith("item/");
    if (!original && window.MoodArt?.byKey?.[key] && window.MoodArt.load) {
      const promise = window.MoodArt.load(key).then(
        (image) => {
          art[key] = image;
          loaded();
        },
        () => {
          window.dispatchEvent(new CustomEvent("moodglassasseterror", { detail: { key } }));
        },
      );
      pending.set(key, promise);
      return promise;
    }
    const file = original
      ? "assets/items/" + key.slice(5) + ".webp"
      : window.MoodArt?.byKey?.[key]?.path || "assets/v22/" + key + ".webp";
    const promise = new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        art[key] = im;
        if (original) vessels[key.slice(5)] = im;
        loaded();
        resolve();
      };
      im.onerror = () => resolve();
      im.src = new URL(MoodRuntime.asset(file), scriptURL).href;
    });
    pending.set(key, promise);
    return promise;
  }
  function get(key) {
    if (!art[key]) request(key);
    return art[key];
  }
  function assetKey(id) {
    if (legacy[id]) return legacy[id];
    const it = data(id);
    if (it?.assetKey) return it.assetKey;
    if (it?.category === "ice") return "ice/" + id;
    const g = /^g_(fruit|botanical|creative)_(.+)$/.exec(id || "");
    return g ? g[1] + "/" + g[2] : null;
  }
  function ready(recipe) {
    const wanted = new Set(["item/shaker", "item/jigger", "props/serving_tray", "glass/sidecar"]);
    if (!recipe) {
      for (const id of Object.keys(metadata)) wanted.add("glass/" + id);
      for (const k of Object.keys(window.MoodArt?.byKey || {}))
        if (!k.startsWith("liquid_reference/")) wanted.add(k);
      for (const it of window.MoodData?.all || [])
        if (it.category === "garnish" || it.category === "ice") wanted.add(assetKey(it.id));
      for (const f of foams) if (f.id !== "none") wanted.add("foam/" + f.id);
      for (const fx of ["smoke", "shimmer", "jam_marbling", "red_white_cloud"]) wanted.add("vfx/" + fx);
    } else {
      wanted.add("glass/" + glassKey(recipe));
      for (const line of [...(recipe.items || []), ...(recipe.garnishes || [])])
        wanted.add(assetKey(line.id));
      if (recipe.foam && recipe.foam !== "none") wanted.add("foam/" + recipe.foam);
      for (const key of effects(recipe.craft)) wanted.add(key);
    }
    for (const v of ["gin", "vodka", "rum", "whisky", "tequila", "zero", "soda", "tonic", "ginger"])
      wanted.add("item/" + v);
    return Promise.all([...wanted].filter(Boolean).map(request));
  }
  function effects(craft) {
    const key = {
      smoke: "smoke",
      pearlescent: "shimmer",
      jam_marbling: "jam_marbling",
      red_white_cloud: "red_white_cloud",
    }[craft];
    return key ? ["vfx/" + key] : craft === "slush" ? ["ice/crushed"] : [];
  }
  function suggest(recipe) {
    const lines = (recipe.items || []).filter((line) => data(line.id) && line.amount > 0);
    const has = (id) => lines.some((line) => line.id === id);
    const amount = (cat) =>
      lines.reduce((sum, line) => sum + (data(line.id).category === cat ? line.amount : 0), 0);
    if (has("crushed") && amount("fruit") > 20) return "slush";
    if (has("coconut")) return "cream";
    if (amount("soda") > 16) return "sparkling";
    if (amount("tea") >= Math.max(12, amount("fruit"))) return "tea";
    if (amount("fruit") >= 18) return "fruit_juice";
    if (amount("floral") > 0 || has("mint")) return "garden";
    if (has("whisky") || has("rum")) return "amber";
    return "clear";
  }
  const volumeTables = {};
  for (const [id, g] of Object.entries(metadata)) {
    const t = [];
    let v = 0;
    for (let y = g.bottom; y >= g.rim.y + 1.5; y -= 0.45) {
      t.push([y, v]);
      v += Math.max(1, radius(g.interior, y)) ** 2 * 0.45;
    }
    for (const row of t) row[1] /= v;
    volumeTables[id] = t;
  }
  function atFraction(id, fraction) {
    const table = volumeTables[id];
    let lo = 0,
      hi = table.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (table[mid][1] < fraction) lo = mid + 1;
      else hi = mid;
    }
    return table[lo][0];
  }
  function iceDisplacement(recipe) {
    if (recipe.served && recipe.strain) return 0;
    return (recipe.items || []).reduce((sum, line) => {
      if (data(line.id)?.category !== "ice" || !(line.amount > 0)) return sum;
      const key = assetKey(line.id)?.split("/")[1] || line.id;
      const ml = { cube: 15, sphere: 26, crushed: 7, diamond: 18, petal: 15, spear: 19 }[key] || 15;
      return sum + Math.min(8, line.amount) * ml;
    }, 0);
  }
  function liquidCapacity(recipe) {
    const capacity = metadata[glassKey(recipe)].capacity;
    // Full ice occupies at most one third of the vessel in this simulation.
    // Any excess portions become smaller chips, as in the composition below.
    return Math.floor(capacity - Math.min(iceDisplacement(recipe), capacity / 3));
  }
  function drink(recipe, fill = 1) {
    const key = glassKey(recipe),
      b = metadata[key],
      p = b.interior;
    const pigments = [0, 0, 0],
      lines = [];
    let vol = 0,
      weight = 0,
      opacity = 0;
    for (const { id, amount, juice } of recipe.items || []) {
      const it = data(id),
        qty = Number(amount);
      if (!it || !(qty > 0)) continue;
      if (it.category === "ice") continue;
      if (it.category === "garnish" || it.category === "glass") continue;
      const pigment = rgb(it.color),
        a = clamp((it.opacity ?? 0.6) * (it.category === "fruit" && Number.isFinite(juice) ? 1.12 - .35 * clamp(juice / qty, 0, 1) : 1) + (recipe.muddled && it.category === "fruit" ? .08 : 0), 0.03, 1),
        w = qty * (0.035 + Math.pow(a, 1.7));
      for (let c = 0; c < 3; c++) pigments[c] += w * Math.log(Math.max(0.025, pigment[c] / 255));
      vol += qty;
      weight += w;
      opacity += qty * a;
      lines.push({ id, amount: qty, color: pigment, category: it.category });
    }
    const displacement = b.capacity - liquidCapacity(recipe);
    const fraction = clamp(((vol + Math.min(displacement, vol * 0.5)) * fill) / b.capacity, 0, 0.993);
    const y = atFraction(key, fraction),
      r = Math.max(1, radius(p, y));
    const craft =
      recipe.craftConfirmed !== false && crafts.some((c) => c.id === recipe.craft) ? recipe.craft : "clear";
    const foam = foams.some((f) => f.id === recipe.foam) ? recipe.foam : "none";
    return {
      key,
      p,
      b,
      vol,
      y,
      r,
      tilt: b.tilt,
      col: pigments.map((c) => 255 * Math.exp(c / Math.max(0.001, weight))),
      opacity: opacity / Math.max(0.001, vol),
      lines,
      fraction,
      craft,
      foam,
      fill,
    };
  }
  function interior(ctx, d) {
    const p = d.p,
      [y, r] = p[0],
      [bottom, br] = p.at(-1);
    ctx.beginPath();
    ctx.moveTo(CX - r, y);
    ctx.ellipse(CX, y, r, r * d.tilt, 0, Math.PI, tau);
    for (const [yy, rr] of p) ctx.lineTo(CX + rr, yy);
    ctx.ellipse(CX, bottom, br, br * d.tilt, 0, 0, Math.PI);
    for (let i = p.length - 1; i >= 0; i--) ctx.lineTo(CX - p[i][1], p[i][0]);
    ctx.closePath();
  }
  function bodyPath(ctx, d, tilt = 0) {
    const { y, r, b } = d;
    ctx.beginPath();
    ctx.moveTo(CX - r, y);
    ctx.ellipse(CX, y, r, r * d.tilt, tilt, Math.PI, tau);
    ctx.lineTo(355, y + tilt * r);
    ctx.lineTo(355, b.bottom + 48);
    ctx.lineTo(5, b.bottom + 48);
    ctx.lineTo(5, y - tilt * r);
    ctx.closePath();
  }
  function volumeStops(d, palette, hard) {
    const list = d.lines.length ? d.lines : [{ amount: 1, color: d.col }];
    const base = [];
    if (hard)
      for (const l of list) base.push({ color: tint(l.color, d.col, 0.1), portion: l.amount / d.vol });
    else
      for (let i = 0; i < palette.length; i++)
        base.push({ color: tint(rgb(palette[i]), d.col, 0.19), portion: list[i % list.length].amount });
    const total = base.reduce((v, l) => v + l.portion, 0);
    let cumulative = 0;
    // Locate boundaries by volume in a tapered bowl rather than by height.
    return base.map((l) => {
      const low = atFraction(d.key, (d.fraction * cumulative) / total);
      cumulative += l.portion;
      const high = atFraction(d.key, (d.fraction * cumulative) / total);
      return { color: l.color, high, low };
    });
  }
  const gradColors = {
    pink_lilac: ["#8164ac", "#d96590"],
    sunset: ["#a22b33", "#e86c2d", "#ffbc4b"],
    tricolor: ["#3f6486", "#8ec0af", "#d98b9e"],
    rainbow: ["#69528e", "#426796", "#508c94", "#72a465", "#e2b94b", "#df7936", "#b94142"],
  };
  function liquid(ctx, d, t, motion, pour) {
    let col = d.col.slice(),
      alpha = 0.14 + 0.88 * d.opacity ** 0.73;
    const craft = d.craft;
    if (craft === "cream" || craft === "red_white_cloud") {
      col = tint(col, [248, 231, 204], craft === "cream" ? 0.68 : 0.76);
      alpha = 0.965;
    }
    if (craft === "amber") {
      col = tint(col, [173, 84, 18], 0.64);
      alpha = 0.82;
    }
    if (craft === "tea") {
      const tea = d.lines.filter((l) => l.category === "tea").sort((a, b) => b.amount - a.amount)[0];
      col = tint(col, tea ? tea.color : [152, 83, 32], 0.69);
      alpha = 0.73;
    }
    if (craft === "fruit_juice") {
      const fruit = d.lines.filter((l) => l.category === "fruit").sort((a, b) => b.amount - a.amount)[0];
      if (fruit) col = tint(col, fruit.color, 0.55);
      const mean = col[0] * 0.26 + col[1] * 0.58 + col[2] * 0.16;
      col = col.map((v) => clamp(v + (v - mean) * 0.26, 0, 255));
      alpha = 0.93;
    }
    if (craft === "slush") {
      col = light(col, 0.24);
      alpha = 0.91;
    }
    if (craft === "garden") {
      col = tint(col, [126, 148, 67], 0.55);
      alpha = 0.77;
    }
    if (craft === "pearlescent") {
      col = light(col, 0.27);
      alpha = 0.86;
    }
    if (craft === "smoke") {
      col = tint(col, [133, 81, 40], 0.49);
      alpha = 0.77;
    }
    const { y, r, b } = d,
      tilt = Math.sin(t * 6.8) * motion * 0.028;
    ctx.save();
    interior(ctx, d);
    ctx.clip();
    ctx.save();
    bodyPath(ctx, d, tilt);
    ctx.clip();
    const bottom = b.bottom + radius(d.p, b.bottom) * d.tilt;
    const height = Math.max(1, bottom - y),
      left = CX - b.rim.rx * 1.45;
    let upper = col;
    ctx.fillStyle = linear(ctx, 0, y, 0, bottom, [
      [0, rgba(light(col, 0.18), alpha)],
      [0.11, rgba(col, alpha)],
      [0.52, rgba(dark(col, 0.23), alpha)],
      [0.87, rgba(dark(col, 0.41), Math.min(1, alpha + 0.07))],
      [1, rgba(light(col, 0.18), alpha)],
    ]);
    ctx.fillRect(0, y - r * d.tilt - 5, N, bottom - y + r * d.tilt + 8);
    if (gradColors[craft] || craft === "layered") {
      const hard = craft === "layered";
      const bands = volumeStops(d, gradColors[craft] || [], hard);
      upper = bands.at(-1).color;
      let g = ctx.createLinearGradient(0, y, 0, bottom);
      if (hard || craft === "rainbow" || craft === "tricolor") {
        g.addColorStop(0, rgba(upper, 0.96));
        for (const band of bands.slice().reverse()) {
          const pos = clamp((band.low - y) / height, 0, 1);
          g.addColorStop(
            Math.max(0, pos - (hard || craft === "tricolor" ? 0.009 : 0.045)),
            rgba(band.color, 0.94),
          );
          g.addColorStop(pos, rgba(dark(band.color, 0.08), 0.93));
        }
      } else {
        g.addColorStop(0, rgba(upper, 0.96));
        for (const band of bands.slice().reverse())
          g.addColorStop(clamp(((band.low + band.high) / 2 - y) / height, 0, 1), rgba(band.color, 0.95));
      }
      g.addColorStop(1, rgba(dark(bands[0].color, 0.19), 0.94));
      ctx.fillStyle = g;
      ctx.fillRect(0, y - r * d.tilt - 6, N, height + r * d.tilt + 8);
    }
    ctx.fillStyle = linear(ctx, left, 0, 2 * CX - left, 0, [
      [0, "rgba(28,13,7,.30)"],
      [0.11, rgba(light(upper, 0.64), 0.33)],
      [0.25, "rgba(255,239,202,.045)"],
      [0.49, "rgba(255,249,219,.09)"],
      [0.75, "rgba(48,23,14,.10)"],
      [0.93, rgba(light(upper, 0.65), 0.38)],
      [1, "rgba(32,16,9,.33)"],
    ]);
    ctx.fillRect(0, y - r * d.tilt - 4, N, height + r * d.tilt + 8);
    // Transmitted light bends along the thick heel and narrowly up each wall.
    // A clipped caustic and a darker optical center give the bowl its depth.
    ctx.fillStyle = linear(ctx, CX - r, 0, CX + r, 0, [
      [0, rgba(light(col, 0.35), 0.21)],
      [0.08, rgba(light(col, 0.66), 0.28)],
      [0.17, rgba(col, 0)],
      [0.4, rgba(dark(col, 0.88), 0.12)],
      [0.57, rgba(dark(col, 0.84), 0.16)],
      [0.75, rgba(col, 0)],
      [0.89, rgba(light(col, 0.65), 0.22)],
      [1, rgba(dark(col, 0.77), 0.23)],
    ]);
    ctx.fillRect(0, y - r * d.tilt - 3, N, height + r * d.tilt + 8);
    ctx.save();
    ctx.translate(CX - r * 0.13, bottom - height * 0.07);
    ctx.scale(1, 0.22);
    ctx.fillStyle = spot(ctx, 0, 0, r * 0.83, [
      [0, rgba(light(col, 0.62), 0.27)],
      [0.4, rgba(light(col, 0.35), 0.15)],
      [1, rgba(col, 0)],
    ]);
    ctx.fillRect(-r, -r, 2 * r, 2 * r);
    ctx.restore();
    if (["pearlescent", "jam_marbling", "red_white_cloud", "smoke"].includes(craft)) {
      const fx = get(effects(craft)[0]);
      if (fx) {
        ctx.save();
        const w = Math.max(12, r * (craft === "smoke" ? 1.55 : 2.25)),
          h = height + r * d.tilt * 1.3;
        ctx.globalAlpha = craft === "smoke" ? 0.15 : craft === "pearlescent" ? 0.24 : 0.83;
        if (craft === "pearlescent") ctx.globalCompositeOperation = "screen";
        ctx.drawImage(fx, CX - w * 0.5 + Math.sin(t * 0.55) * r * 0.036, y - r * d.tilt, w, h);
        ctx.restore();
      }
    }
    if (craft === "slush") {
      const shard = get("ice/crushed"),
        random = rand(1913);
      if (shard)
        for (let i = 0; i < 65; i++) {
          const x = CX + (random() - 0.5) * r * 2.45,
            yy = y + random() * height,
            w = 4 + random() * 13;
          ctx.save();
          ctx.translate(x, yy);
          ctx.rotate((random() - 0.5) * 1.3);
          ctx.globalAlpha = 0.34 + random() * 0.4;
          ctx.drawImage(shard, -w / 2, -w * 0.28, w, w * 0.56);
          ctx.restore();
        }
    }
    if (craft === "slush" || craft === "garden") {
      const random = rand(craft === "slush" ? 149 : 157);
      const grains = craft === "slush" ? 205 : 45;
      for (let i = 0; i < grains; i++) {
        const x = 44 + random() * 272,
          yy = y + random() * height;
        if (craft === "slush")
          ellipse(
            ctx,
            x,
            yy,
            0.3 + random() * 1.75,
            0.3 + random() * 0.9,
            rgba(light(col, 0.83), 0.15 + random() * 0.3),
          );
        else
          stroke(
            ctx,
            [
              [x, yy],
              [x + random() * 2.1, yy + random() * 1.2],
            ],
            rgba(dark(col, 0.53), 0.22 + random() * 0.23),
            0.48,
          );
      }
    }
    if (pour && !pour.serving && pour.progress < 1) {
      const spread = clamp(pour.progress, 0, 1),
        s = 12 + spread * 44,
        px = CX - r * 0.18;
      ctx.fillStyle = spot(ctx, px, y + s * 0.33, s, [
        [0, rgba(rgb(pour.color || "#e4c08a"), 0.52 * (1 - spread))],
        [1, "rgba(0,0,0,0)"],
      ]);
      ctx.fillRect(px - s, y - s, s * 2, s * 2);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(CX, y);
    ctx.rotate(tilt);
    ellipse(
      ctx,
      0,
      0,
      r,
      r * d.tilt,
      linear(ctx, 0, -r * d.tilt, 0, r * d.tilt, [
        [0, rgba(dark(upper, 0.31), 0.83)],
        [0.32, rgba(light(upper, 0.36), 0.79)],
        [0.74, rgba(upper, 0.76)],
        [1, rgba(light(upper, 0.48), 0.81)],
      ]),
      rgba(light(upper, 0.78), 0.77),
      0.65,
    );
    if (craft === "slush") {
      const shard = get("ice/crushed"),
        random = rand(515);
      if (shard)
        for (let i = 0; i < 17; i++) {
          const w = r * (0.16 + random() * 0.31),
            x = (random() - 0.5) * (2 * r - w);
          ctx.save();
          ctx.globalAlpha = 0.67;
          ctx.drawImage(shard, x - w / 2, -w * 0.37 + (random() - 0.5) * r * d.tilt, w, w * 0.45);
          ctx.restore();
        }
    }
    if (motion > 0.03)
      ellipse(
        ctx,
        -r * 0.14,
        0,
        r * (0.2 + 0.55 * ((t * 1.7) % 1)),
        r * d.tilt * 0.51,
        null,
        rgba(light(upper, 0.72), 0.38 * motion),
        0.55,
      );
    ctx.restore();
    if (craft === "smoke") {
      const smoke = get("vfx/smoke"),
        space = y - d.b.rim.y;
      if (smoke && space > 3) {
        const w = Math.min(d.b.rim.rx * 1.32, space * 0.85),
          h = space * 0.93;
        ctx.save();
        ctx.globalAlpha = 0.64;
        ctx.drawImage(smoke, CX - w * 0.52 + Math.sin(t * 0.58) * w * 0.08, y - h, w, h);
        ctx.restore();
      }
    }
    ctx.restore();
  }
  function foamHeight(d) {
    if (!(d.vol * d.fill > 0) || d.foam === "none") return 0;
    return Math.min(
      d.r * ({ ramos: 0.55, sour: 0.055, milk: 0.22, pink: 0.17, bubbly: 0.088 }[d.foam] || 0),
      d.b.rim.rx * 0.52,
    );
  }
  function foam(ctx, d) {
    const height = foamHeight(d);
    if (!height) return;
    const ry = d.r * d.tilt,
      top = d.y - height;
    ctx.save();
    interior(ctx, d);
    // A Ramos crown may rise a little above the lip. Its sides remain supported
    // by the vertical projection of the real opening, even in a flared bowl.
    const cap = d.b.rim;
    ctx.rect(CX - cap.rx + 0.7, top - ry - 0.2, (cap.rx - 0.7) * 2, Math.max(0, cap.y - top + ry + 0.3));
    ctx.clip();
    const image = get("foam/" + d.foam);
    const w = d.r * 2.008;
    if (image) ctx.drawImage(image, CX - w / 2, top - ry, w, height + ry * 2.05);
    else ellipse(ctx, CX, top + 0.8, d.r, ry, d.foam === "pink" ? "#dcb5b8" : "#e3d4b8");
    ctx.restore();
  }
  const ICE_SCALE = 2.2;
  function ice(ctx, x, y, size, angle, id) {
    const key = assetKey(id) || "ice/cube",
      img = get(key);
    if (!img) return;
    let w = size * 2,
      h = (w * img.naturalHeight) / img.naturalWidth;
    if (key.endsWith("/spear")) {
      w = size * 2.25;
      h = (w * img.naturalHeight) / img.naturalWidth;
      angle -= 1.1;
    }
    if (key.endsWith("/crushed")) {
      w = size * 2.8;
      h = (w * img.naturalHeight) / img.naturalWidth;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  let iceLayer;
  function contents(ctx, recipe, d, t, motion) {
    const list = (recipe.items || []).filter((i) => data(i.id)?.category === "ice" && i.amount > 0);
    if (!list.length || d.fill <= 0) return;
    if (!iceLayer) {
      iceLayer = document.createElement("canvas");
      iceLayer.width = iceLayer.height = 660;
    }
    const c = iceLayer.getContext("2d");
    c.save();
    c.setTransform(660 / N, 0, 0, 660 / N, 0, 0);
    c.clearRect(0, 0, N, N);
    c.save();
    interior(c, d);
    c.clip();
    let index = 0;
    for (const line of list) {
      const random = rand(seedOf(line.id));
      const n = Math.min(4, Math.ceil(line.amount * d.fill));
      for (let i = 0; i < n && index < 9; i++, index++) {
        const liquid = d.vol > 0;
        const r = liquid ? d.r : radius(d.p, d.b.bottom - 8);
        const size = ICE_SCALE * Math.max(2.5, Math.min(d.b.maxIceDiameter * 0.5, r * 0.57) * (1 - 0.11 * random()));
        const factor = index === 0 ? -0.1 : index % 2 ? -0.66 : 0.62;
        const x = CX + Math.max(0, r - size) * factor + (random() - 0.5) * Math.min(5, r * 0.12);
        const y = liquid
          ? clamp(
              d.y +
                size * (0.23 + 0.52 * Math.floor(index / 3)) +
                (random() - 0.5) * size * 0.55 +
                motion * Math.sin(t * 2 + index) * 2,
              d.b.rim.y + 1,
              d.b.bottom - size * 0.25,
            )
          : d.b.bottom - size * (0.37 + Math.floor(index / 3) * 0.56);
        ice(c, x, y, size, (random() - 0.5) * 0.56 + Math.sin(t * 2 + index) * motion * 0.07, line.id);
      }
    }
    c.restore();
    if (d.vol > 0) {
      c.globalCompositeOperation = "source-atop";
      const top = d.y - d.r * d.tilt;
      c.fillStyle = linear(c, 0, top, 0, Math.max(top + 1, d.b.bottom + 9), [
        [0, rgba(d.col, 0)],
        [0.17, rgba(d.col, 0.17 + d.opacity * 0.07)],
        [1, rgba(dark(d.col, 0.28), 0.38 + d.opacity * 0.19)],
      ]);
      c.fillRect(0, top, N, N - top);
    }
    c.restore();
    ctx.drawImage(iceLayer, 0, 0, N, N);
  }
  function bubbles(ctx, recipe, d, t) {
    const soda = recipe.items?.some((i) => data(i.id)?.category === "soda" && i.amount > 0);
    const chilled = recipe.items?.some((i) => data(i.id)?.category === "ice" && i.amount > 0);
    if (!soda && !chilled && d.craft !== "sparkling") return;
    ctx.save();
    interior(ctx, d);
    ctx.clip();
    if ((soda || d.craft === "sparkling") && d.vol * d.fill > 0) {
      const random = rand(934),
        depth = Math.max(0.5, d.b.bottom - d.y);
      for (let i = 0; i < (d.craft === "sparkling" ? 81 : 39); i++) {
        const v = random(),
          speed = random() * 5 + 3,
          size = random() * 0.83 + 0.24;
        const y = d.b.bottom - ((v + (t * speed) / depth) % 1) * depth;
        const x = CX + (random() - 0.5) * 1.91 * radius(d.p, y);
        if (y < d.y + 1) continue;
        ellipse(ctx, x, y, size, size * 1.08, null, "rgba(255,248,221,.64)", 0.41);
        ellipse(ctx, x - size * 0.21, y - size * 0.27, size * 0.27, size * 0.18, "rgba(255,248,231,.79)");
      }
    }
    if (chilled) {
      const random = rand(11927);
      for (let i = 0; i < 59; i++) {
        const y = d.b.rim.y + 3 + random() * (d.b.bottom - d.b.rim.y - 6),
          s = 0.27 + random() ** 2 * 1.05;
        const x = CX + (random() - 0.5) * 1.95 * radius(d.p, y);
        ellipse(ctx, x, y, s * 0.77, s * 1.07, "rgba(61,52,41,.19)", "rgba(251,233,203,.21)", 0.28);
        ellipse(ctx, x - s * 0.26, y - s * 0.45, s * 0.27, s * 0.19, "rgba(255,246,225,.77)");
      }
    }
    ctx.restore();
  }
  function garnishType(id) {
    const key = assetKey(id) || "",
      name = key.split("/")[1] || "";
    if (/_rim$/.test(name)) return "rim";
    if (/_(pick|stack)$/.test(name) || name === "gold_pick") return "pick";
    if (/twist|helix/.test(name)) return "peel";
    if (/choux|macaron/.test(name)) return "pastry";
    if (/rosemary|thyme|lavender|cinnamon|caramel_shard/.test(name)) return "stem";
    if (/gold_leaf|silver_leaf|chocolate|rose_petals/.test(name)) return "scatter";
    if (key.startsWith("botanical/")) return "flower";
    return "wheel";
  }
  function supportedOnFoam(d) {
    return ["ramos", "milk", "pink"].includes(d.foam) && d.r > 22 && d.vol * d.fill > 0;
  }
  function trayPoint(index) {
    const anchors = [
      [281, 289],
      [101, 291],
      [262, 298],
      [81, 297],
      [288, 300],
      [118, 297],
      [272, 286],
      [90, 284],
      [248, 292],
    ];
    return anchors[Math.abs(index) % anchors.length];
  }
  function placement(d, x, y, id, index = 0) {
    const type = garnishType(id);
    if (index >= 4 || (type === "pastry" && !supportedOnFoam(d))) {
      const p = trayPoint((index >= 4 ? index - 4 : index) + (d.craft === "deconstructed" ? 1 : 0));
      const pointerInTray = Number.isFinite(x) && Number.isFinite(y) && y * N > 276 && y * N < 316;
      return {
        x: pointerInTray ? clamp(x * N, 68, 306) / N : p[0] / N,
        y: pointerInTray ? clamp(y * N, 281, 305) / N : p[1] / N,
        support: "tray",
      };
    }
    const float = ["flower", "scatter", "pastry"].includes(type) && d.vol * d.fill > 0;
    const r = float ? d.r : d.b.rim.rx;
    const cy = float ? d.y - foamHeight(d) : d.b.rim.y;
    if (type === "rim") return { x: CX / N, y: cy / N, support: "rim" };
    const limit = r * (float ? 0.73 : type === "pick" ? 0.42 : 0.94);
    const off = clamp((Number.isFinite(x) ? x * N : CX + r * 0.68) - CX, -limit, limit);
    const edge = Math.sqrt(Math.max(0, 1 - (off / r) ** 2)) * r * d.tilt;
    const raw = Number.isFinite(y) ? y * N : cy - edge;
    const py = float ? clamp(raw, cy - edge * 0.72, cy + edge * 0.63) : cy + (raw >= cy ? 1 : -1) * edge;
    return { x: (CX + off) / N, y: py / N, support: float ? "surface" : "rim" };
  }
  function place(recipe, x, y, id) {
    const d = drink(recipe),
      g = recipe.garnishes || [];
    const exact = g.findIndex((v) => v.id === id && v.x === x && v.y === y);
    const index = exact >= 0 ? exact : g.findIndex((v) => v.id === id);
    return placement(d, x, y, id, index >= 0 ? index : 0);
  }
  function arrange(recipe) {
    const d = drink(recipe),
      xs = [0.7, -0.57, 0.18, -0.17],
      occupied = new Set();
    return (recipe.garnishes || []).map((g, i) => {
      const type = garnishType(g.id);
      const slot = type === "pick" ? 0.03 : xs[i % 4];
      const pos = placement(
        d,
        (CX + d.b.rim.rx * slot) / N,
        (d.b.rim.y + (i === 1 ? 1 : -1) * d.b.rim.ry) / N,
        g.id,
        i,
      );
      const repeat = occupied.has(type);
      occupied.add(type);
      return {
        ...g,
        ...pos,
        angle: type === "pick" ? -8 : type === "stem" ? (slot < 0 ? -12 : 14) : type === "peel" ? 8 : 0,
        scale: pos.support === "tray" ? 0.7 : clamp(1 - i * 0.11 - (repeat ? 0.08 : 0), 0.56, 1),
      };
    });
  }
  function garnishLayer(ctx, recipe, d, layer) {
    const count = recipe.garnishes?.length || 0;
    for (const [i, g] of (recipe.garnishes || []).entries()) {
      const key = assetKey(g.id);
      if (!key) continue;
      const pos = placement(d, g.x, g.y, g.id, i),
        type = garnishType(g.id);
      const front = pos.support === "rim" && (pos.y * N >= d.b.rim.y - 0.2 || type === "rim");
      const target = pos.support === "tray" ? "tray" : front ? "front" : "back";
      if (target !== layer) continue;
      const img = get(key);
      if (!img) continue;
      const x = pos.x * N,
        y = pos.y * N;
      const R = pos.support === "surface" ? d.r : d.b.rim.rx;
      const rimFactor = clamp(R / 65, 0.54, 1.23);
      const scale = clamp(g.scale || 1, 0.35, 1.8) * (pos.support === "tray" ? 0.74 : 1);
      let w = 29 * rimFactor,
        h,
        ox = 0.5,
        oy = 0.5;
      switch (type) {
        case "wheel":
          w = clamp(R * 0.68, 13, 42);
          oy = 0.65;
          break;
        case "peel":
          w = clamp(R * 0.42, 11, 27);
          oy = 0.18;
          break;
        case "stem":
          w = clamp(R * 0.36, 10, 28);
          oy = 0.89;
          break;
        case "pick":
          w = Math.min(2.1 * R, 118);
          oy = 0.56;
          break;
        case "flower":
          w = clamp(R * 0.48, 11, 31);
          break;
        case "scatter":
          w = clamp(R * 0.7, 16, 39);
          break;
        case "pastry":
          w = clamp(R * 0.64, 16, 37);
          oy = 0.8;
          break;
        case "rim":
          w = R * 2.08;
          break;
      }
      if (count > 3 && ["wheel", "flower", "stem"].includes(type)) w *= 0.9;
      h = (w * img.naturalHeight) / img.naturalWidth;
      if (type === "rim") h = 2 * d.b.rim.ry + 2.5;
      if (pos.support === "surface" && type !== "pastry") h *= 0.65;
      let bias = 0;
      if (type === "pick" && ["fruit/grape_pick", "creative/gold_pick"].includes(key)) {
        w *= 0.63;
        h = (w * img.naturalHeight) / img.naturalWidth;
        bias = 37;
      }
      if (key === "fruit/apple_stack") {
        w = clamp(R * 0.72, 13, 43);
        h = (w * img.naturalHeight) / img.naturalWidth;
        oy = 0.83;
      }
      const fixed = type === "rim";
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(fixed ? 0 : (((g.angle || 0) + bias) * Math.PI) / 180);
      ctx.scale(fixed ? 1 : scale, fixed ? 1 : scale);
      if (pos.support === "tray" || pos.support === "surface") {
        ctx.save();
        ctx.globalAlpha = 0.47;
        ellipse(ctx, 0, h * (0.8 - oy), w * 0.35, Math.max(1.0, w * 0.061), "rgba(62,35,21,.56)");
        ctx.restore();
      }
      ctx.drawImage(img, -w * ox, -h * oy, w, h);
      ctx.restore();
    }
  }
  function absorption(ctx, d) {
    if (!(d.vol * d.fill > 0)) return;
    const strength = {
      clear: 0.8,
      amber: 1.0,
      tea: 0.86,
      fruit_juice: 0.64,
      garden: 0.63,
      smoke: 0.74,
      sparkling: 0.7,
      deconstructed: 0.7,
    }[d.craft];
    if (!strength) return;
    let pigment = d.col;
    if (d.craft === "amber") pigment = tint(pigment, [169, 74, 9], 0.67);
    const peak = Math.max(1, ...pigment);
    const dye = pigment.map((v) => 255 * (0.04 + 0.96 * (v / peak) ** 1.65));
    const a = clamp((0.17 + d.opacity * 0.9) * strength, 0, 0.83);
    ctx.save();
    interior(ctx, d);
    ctx.clip();
    bodyPath(ctx, d);
    ctx.clip();
    ctx.globalCompositeOperation = "multiply";
    const low = d.b.bottom + radius(d.p, d.b.bottom) * d.tilt;
    ctx.fillStyle = linear(ctx, 0, d.y - d.r * d.tilt, 0, low, [
      [0, rgba(dye, a * 0.56)],
      [0.32, rgba(dye, a)],
      [0.8, rgba(dye, a * 0.96)],
      [1, rgba(dye, a * 0.61)],
    ]);
    ctx.fillRect(0, d.y - d.r * d.tilt - 2, N, low - d.y + d.r * d.tilt + 4);
    ctx.restore();
  }
  function drawGlass(ctx, recipe, d, t, motion, options) {
    const body = get("glass/" + d.key);
    ctx.save();
    ctx.translate(CX, d.b.base.y);
    ctx.scale(1, 0.11);
    const r = d.b.base.radius;
    ellipse(
      ctx,
      0,
      -1,
      r * 1.35,
      r * 1.02,
      spot(ctx, 0, 0, r * 1.36, [
        [0, "rgba(11,5,3,.53)"],
        [0.63, "rgba(18,9,3,.30)"],
        [1, "rgba(15,8,3,0)"],
      ]),
    );
    ctx.restore();
    if (body) {
      ctx.save();
      ctx.globalAlpha *= 0.27;
      ctx.drawImage(body, ...d.b.box);
      ctx.restore();
    }
    if (
      recipe.step === 2 &&
      !recipe.served &&
      !options.pour?.serving &&
      ["pink_lilac", "sunset", "tricolor", "rainbow", "layered"].includes(d.craft)
    )
      d.craft = "clear";
    if (d.vol * d.fill > 0.001) liquid(ctx, d, t, motion, options.pour);
    contents(ctx, recipe, d, t, motion);
    if (d.vol * d.fill > 0.001) foam(ctx, d);
    garnishLayer(ctx, recipe, d, "back");
    if (body) {
      ctx.save();
      ctx.globalAlpha *= 0.87;
      ctx.drawImage(body, ...d.b.box);
      ctx.restore();
    } else {
      interior(ctx, d);
      ctx.strokeStyle = "rgba(230,209,171,.58)";
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
    absorption(ctx, d);
    bubbles(ctx, recipe, d, t);
    garnishLayer(ctx, recipe, d, "front");
  }
  function addition(ctx, d, pour, t) {
    if (!pour || !(pour.progress >= 0 && pour.progress < 1)) return;
    const item = data(pour.id),
      cat = item?.category,
      p = clamp(pour.progress, 0, 1);
    if (!item) return;
    if (!pour.serving && cat === "ice") {
      const y = -5 + (d.y + 8) * p * p;
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - p) * 9);
      ice(ctx, CX - d.r * 0.17, y, ICE_SCALE * Math.min(15, d.b.maxIceDiameter / 2), p * 0.7, pour.id);
      ctx.restore();
      return;
    }
    request("item/" + (cat === "base" || cat === "soda" ? item.id : "jigger"));
    const destX = CX - d.r * 0.18,
      jet = cat === "flavour" ? 3.5 : 2.45;
    const topY = pour.origin ? pour.origin.y * N : Math.max(12, d.p[0][0] - 48),
      startX = pour.origin ? pour.origin.x * N : destX - 13,
      surface = d.vol ? d.y : d.b.bottom;
    const serving = !!pour.serving,
      fluidStart = serving ? 0.29 : 0.13;
    const bottle = serving ? vessels.shaker : vessels[item.id] || vessels.jigger;
    const ease = Math.min(1, p / fluidStart),
      fade = Math.min(1, p * 14, (1 - p) * 14);
    ctx.save();
    ctx.globalAlpha = fade;
    if (bottle && !pour.hideVessel) {
      const h = serving ? 101 : 78,
        w = (h * bottle.width) / bottle.height,
        cut = serving ? 0.22 : 0;
      const slide = serving ? (1 - ease) * 26 : 0;
      ctx.save();
      ctx.translate(startX - slide, topY + slide);
      ctx.rotate((serving ? 1.88 : 1.99) * ease);
      ctx.drawImage(
        bottle,
        0,
        bottle.height * cut,
        bottle.width,
        bottle.height * (1 - cut),
        -w / 2,
        -2,
        w,
        h * (1 - cut),
      );
      if (serving && p < 0.32) {
        const cap = Math.min(1, p / 0.16);
        ctx.globalAlpha = fade * (1 - Math.max(0, (p - 0.15) / 0.17));
        ctx.drawImage(
          bottle,
          0,
          0,
          bottle.width,
          bottle.height * cut,
          -w / 2 + cap * 6,
          -h * cut - 2 - cap * 17,
          w,
          h * cut,
        );
      }
      ctx.restore();
    }
    if (p < fluidStart) {
      ctx.restore();
      return;
    }
    ctx.globalAlpha *= Math.min(1, (p - fluidStart) * 14, (1 - p) * 12);
    const color = rgb(pour.color || item.color),
      sway = 0.7 * Math.sin(t * 20);
    ctx.beginPath();
    ctx.moveTo(startX - 1, topY);
    ctx.bezierCurveTo(startX + 9, topY + 7, destX + sway, surface - 21, destX + jet, surface);
    ctx.lineTo(destX - jet * 0.49, surface + 1);
    ctx.bezierCurveTo(destX - 2 + sway, surface - 26, startX + 7, topY + 9, startX - 2, topY + 1);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, startX, topY, destX, surface, [
      [0, rgba(light(color, 0.45), 0.91)],
      [0.3, rgba(color, 0.7)],
      [0.72, rgba(light(color, 0.16), 0.73)],
      [1, rgba(light(color, 0.58), 0.68)],
    ]);
    ctx.fill();
    curve(
      ctx,
      [startX, topY],
      [startX + 7, topY + 8],
      [destX - 1 + sway, surface - 22],
      [destX, surface],
      rgba(light(color, 0.72), 0.75),
      0.55,
    );
    ellipse(ctx, destX, surface, 6 + ((t * 13) % 6), 1.5, null, rgba(light(color, 0.85), 0.63), 0.56);
    ctx.restore();
  }
  function draw(ctx, recipe, rect, options = {}) {
    if (!ctx || !recipe || !(rect?.w > 0 && rect.h > 0)) return;
    const f = frame(rect),
      fill = clamp(options.fill ?? 1, 0, 1);
    const t = Number(options.time) || 0,
      motion = clamp(options.motion || 0, 0, 1);
    let main = recipe,
      side = null;
    if (recipe.craftConfirmed !== false && recipe.craft === "deconstructed" && recipe.items?.length) {
      const lines = recipe.items.filter((i) => data(i.id)?.unit === "ml");
      const flavor =
        lines
          .filter((i) => !["base", "soda"].includes(data(i.id)?.category))
          .sort((a, b) => data(b.id).opacity * b.amount - data(a.id).opacity * a.amount)[0] || lines[0];
      if (flavor) {
        const sample = Math.min(28, flavor.amount * 0.45);
        main = {
          ...recipe,
          items: recipe.items.map((i) => (i === flavor ? { ...i, amount: i.amount - sample } : i)),
        };
        side = {
          glass: "sidecar",
          items: [{ ...flavor, amount: sample }],
          garnishes: [],
          foam: "none",
          craft: "clear",
        };
      }
    }
    const d = drink(main, fill);
    const tray =
      !!side || (main.garnishes || []).some((g, i) => placement(d, g.x, g.y, g.id, i).support === "tray");
    ctx.save();
    ctx.translate(f.x, f.y);
    ctx.scale(f.w / N, f.h / N);
    if (tray) {
      const img = get("props/serving_tray");
      if (img) ctx.drawImage(img, 49, 257, 270, 64);
    }
    drawGlass(ctx, main, d, t, motion, options);
    if (side) {
      ctx.save();
      ctx.translate(179, 111);
      ctx.scale(0.63, 0.63);
      drawGlass(ctx, side, drink(side, fill), t, 0, {});
      ctx.restore();
    }
    garnishLayer(ctx, main, d, "tray");
    addition(ctx, d, options.pour, t);
    ctx.restore();
  }
  // Cue just the initial glass. Exporters can await every dependency of a
  // specific recipe, or call the original no-argument ready() for the full set.
  request("glass/rocks");
  request("item/jigger");
  request("item/shaker");
  window.MoodGlass = { draw, place, frame, ready, metadata, crafts, foams, suggest, arrange, liquidCapacity };
})();
