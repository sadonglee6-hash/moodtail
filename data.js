"use strict";
window.MoodData = (() => {
  const groups = {
    glass: ["酒杯", "酒杯"],
    base: ["基酒", "基酒"],
    fruit: ["果汁与果泥", "果汁与果泥"],
    tea: ["茶饮", "茶饮"],
    floral: ["花香", "花香"],
    flavour: ["风味", "风味"],
    soda: ["气泡饮", "气泡饮"],
    ice: ["冰块", "冰块"],
    garnish: ["装饰", "装饰"],
  };
  const dimensions = ["甜", "酸", "苦", "果香", "花香", "草本"];
  const english = ["甜", "酸", "苦", "果香", "花香", "草本"];
  // Six sensory scores use the same 0–5 scale across every ingredient.
  const lists = {
    glass: [
      ["rocks", "Old Fashioned", "Old Fashioned"],
      ["martini", "Martini", "Martini"],
      ["highball", "Highball", "Highball"],

      ["margarita", "Margarita", "Margarita"],
    ],
    base: [
      ["gin", "London Dry Gin", "London Dry Gin", "cad8c6", 0.19, "001015"],
      ["vodka", "Vodka", "Vodka", "e2e4df", 0.12, "000000"],
      ["rum", "Amber Rum", "Amber Rum", "d89a59", 0.57, "301100"],
      ["whisky", "Whisky", "Whisky", "b66623", 0.7, "302101"],
      ["tequila", "Tequila", "Tequila", "e6d8af", 0.25, "101103"],
      ["zero", "Zero Proof", "Zero Proof", "e5dbcb", 0.18, "100002"],
    ],
    fruit: [
      ["strawberry", "Strawberry", "Strawberry", "c24449", 0.66, "420500"],
      ["blueberry", "Blueberry", "Blueberry", "694762", 0.63, "320500"],
      ["lime", "Lime", "Lime", "c8cd83", 0.39, "051401"],
      ["peach", "Peach", "Peach", "eeb996", 0.48, "410510"],
      ["passionfruit", "Passion Fruit", "Passion Fruit", "e6a437", 0.57, "340500"],
      ["grapefruit", "Grapefruit", "Grapefruit", "d98769", 0.47, "234500"],
      ["lychee", "Lychee", "Lychee", "f1d9c5", 0.33, "410530"],
      ["orange", "Orange", "Orange", "dc913e", 0.55, "330500"],
    ],
    tea: [
      ["jasmine", "Jasmine Tea", "Jasmine Tea", "c9b76b", 0.31, "102054"],
      ["oolong", "Oolong", "Oolong", "b07c42", 0.42, "103013"],
      ["blacktea", "Black Tea", "Black Tea", "9f5730", 0.52, "203002"],
      ["earlgrey", "Earl Grey", "Earl Grey", "b97840", 0.48, "103233"],
      ["matcha", "Matcha", "Matcha", "8e975b", 0.78, "104004"],
    ],
    floral: [
      ["rose", "Rose", "Rose", "cd8b91", 0.35, "200150"],
      ["osmanthus", "Osmanthus", "Osmanthus", "d4a85b", 0.31, "200250"],
      ["lavender", "Lavender", "Lavender", "a495ad", 0.33, "101053"],
      ["chamomile", "Chamomile", "Chamomile", "d4bd7b", 0.33, "201143"],
      ["elderflower", "Elderflower", "Elderflower", "ddca9b", 0.32, "320251"],
    ],
    flavour: [
      ["honey", "Honey", "Honey", "bc8533", 0.67, "500020"],
      ["vanilla", "Vanilla", "Vanilla", "ccb18b", 0.56, "500022"],
      ["caramel", "Caramel", "Caramel", "925326", 0.75, "502000"],
      ["coconut", "Coconut", "Coconut", "eee2ce", 0.78, "300300"],
      ["mint", "Mint", "Mint", "a7b78d", 0.32, "001005"],
      ["cinnamon", "Cinnamon", "Cinnamon", "9b724e", 0.56, "202004"],
    ],
    soda: [
      ["soda", "Soda Water", "Soda Water", "e4e4dc", 0.1, "010000"],
      ["tonic", "Tonic Water", "Tonic Water", "d7e0cc", 0.16, "213102"],
      ["ginger", "Ginger Ale", "Ginger Ale", "d8b879", 0.28, "311103"],
    ],
    ice: [
      ["cube", "Clear Cube", "Clear Cube"],
      ["sphere", "Ice Sphere", "Ice Sphere"],
      ["crushed", "Crushed Ice", "Crushed Ice"],
      ["petalice", "Petal Ice", "Petal Ice"],
    ],
    garnish: [
      ["rosemary", "Rosemary", "Rosemary"],
      ["lemon", "Lemon Wheel", "Lemon Wheel"],
      ["daisy", "Daisy", "Daisy"],
      ["cherry", "Cherry", "Cherry"],
      ["mintleaf", "Mint Leaf", "Mint Leaf"],
      ["gold", "Gold Leaf", "Gold Leaf"],
    ],
  };
  const doses = {
    base: 45,
    fruit: 20,
    tea: 30,
    floral: 5,
    flavour: 10,
    soda: 60,
    ice: 1,
    garnish: 1,
    glass: 1,
  };
  const accents = {
    cube: ["b9d2d4", 0.2, "000000"],
    sphere: ["cbd9da", 0.17, "000000"],
    crushed: ["daeaeb", 0.41, "000000"],
    petalice: ["d5b5bd", 0.29, "000010"],
    rosemary: ["81916b", 0.84, "001005"],
    lemon: ["e5c455", 0.77, "051400"],
    daisy: ["f0deac", 0.86, "000030"],
    cherry: ["962331", 0.93, "410500"],
    mintleaf: ["6f985f", 0.9, "001005"],
    gold: ["d8b35e", 0.95, "000000"],
  };
  const byId = {},
    all = [];
  for (const [category, rows] of Object.entries(lists)) {
    for (const [id, name, en, hex = "ddd8c7", opacity = 0.25, score = "000000"] of rows) {
      const unit =
        category === "ice"
          ? "portion"
          : category === "garnish"
            ? "piece"
            : category === "glass"
              ? "glass"
              : "ml";
      const [pigment, alpha, taste] = accents[id] || [hex, opacity, score];
      const scores = [...taste].map(Number);
      const tags = dimensions.filter((_, i) => scores[i] >= 3);
      const item = {
        id,
        category,
        name,
        en,
        color: "#" + pigment,
        opacity: alpha,
        scores,
        tags,
        amount: doses[category],
        unit,
        alcoholic: category === "base" && id !== "zero",
        image: "assets/items/" + id + ".webp",
      };
      byId[id] = item;
      all.push(item);
    }
  }
  const botanical = {
    id: "butterflypea",
    category: "tea",
    name: "Butterfly Pea Tea",
    en: "Butterfly Pea Tea",
    color: "#4b6c9b",
    opacity: 0.69,
    scores: [0, 0, 1, 0, 3, 2],
    tags: ["花香", "草本"],
    amount: 25,
    unit: "ml",
    alcoholic: false,
    image: "assets/items/jasmine.webp",
  };
  byId[botanical.id] = botanical;
  all.push(botanical);
  const labels = {"rocks": "古典杯", "martini": "马天尼杯", "highball": "高球杯", "flute": "郁金香杯", "margarita": "玛格丽特杯", "gin": "干金酒", "vodka": "伏特加", "rum": "琥珀朗姆酒", "whisky": "威士忌", "tequila": "龙舌兰酒", "zero": "无酒精基底", "strawberry": "草莓果泥", "blueberry": "蓝莓果泥", "lime": "青柠汁", "peach": "蜜桃汁", "passionfruit": "百香果汁", "grapefruit": "西柚汁", "lychee": "荔枝汁", "orange": "橙汁", "jasmine": "茉莉花茶", "oolong": "乌龙茶", "blacktea": "红茶", "earlgrey": "伯爵茶", "matcha": "抹茶", "rose": "玫瑰糖浆", "osmanthus": "桂花糖浆", "lavender": "薰衣草糖浆", "chamomile": "洋甘菊茶", "elderflower": "接骨木花糖浆", "honey": "蜂蜜", "vanilla": "香草糖浆", "caramel": "焦糖糖浆", "coconut": "椰奶", "mint": "薄荷汁", "cinnamon": "肉桂糖浆", "soda": "苏打水", "tonic": "汤力水", "ginger": "姜汁汽水", "cube": "透明方冰", "sphere": "球冰", "crushed": "碎冰", "petalice": "花瓣冰", "rosemary": "迷迭香", "lemon": "柠檬薄片", "daisy": "小雏菊", "cherry": "樱桃串签", "mintleaf": "薄荷叶", "gold": "金箔", "butterflypea": "蝶豆花茶"};
  for (const item of all) item.name = item.en = labels[item.id] || item.name;
  const glassNames = {collins:"柯林斯杯",coupe:"碟形香槟杯",tulip:"郁金香杯",hurricane:"飓风杯",balloon:"大肚高脚杯",round_rocks:"球形威士忌杯",sidecar:"解构特调小杯"};
  for (const [id,name] of Object.entries(glassNames)) {
    const item={...byId.rocks,id,name,en:name,image:"assets/v22/glass/"+id+".webp"};
    all.push(item); byId[id]=item;
  }
  byId.flute={...byId.tulip,id:"flute"};
  for(const it of all.filter(x=>x.category==="glass")) it.image="assets/v22/glass/"+it.id+".webp";
  const legacyAssets={cube:"ice/cube",sphere:"ice/sphere",crushed:"ice/crushed",petalice:"ice/petal",rosemary:"botanical/rosemary",lemon:"fruit/lemon_wheel",daisy:"botanical/daisy",cherry:"fruit/cherry_pick",mintleaf:"botanical/mint",gold:"creative/gold_leaf"};
  const used=new Set(Object.values(legacyAssets));
  for(const [id,key] of Object.entries(legacyAssets)) Object.assign(byId[id],{assetKey:key,image:"assets/v22/"+key+".webp"});
  for(const asset of window.MoodArt?.all || []) {
    if(used.has(asset.key)||!["fruit","botanical","creative","ice"].includes(asset.category))continue;
    const isIce=asset.category==="ice",id=isIce?"ice_"+asset.id:"g_"+asset.category+"_"+asset.id;
    const it={id,category:isIce?"ice":"garnish",name:asset.name,en:asset.name,assetKey:asset.key,image:asset.optimizedPath||asset.path,color:"#d4bc86",opacity:.3,scores:[0,0,0,0,0,0],tags:[],amount:1,unit:isIce?"portion":"piece",alcoholic:false};
    all.push(it);byId[id]=it;
  }
  const unitLabel = unit => ({ml:"毫升",portion:"份",piece:"件",glass:"只"}[unit] || unit);
  const fresh = () => ({
    id: null,
    type: "free",
    craft: "clear",
    craftConfirmed: false,
    foam: "none",
    mode: "free",
    template: "signature",
    glass: "rocks",
    items: [],
    garnishes: [],
    step: 0,
    progress: 0,
    method: "shake",
    muddled: false,
    strain: false,
    served: false,
    name: "",
    author: "",
    note: "",
    date: "",
    scene: "midnight",
    ratio: "3:4",
    position: 0.5,
    showRecipe: true,
    showTags: true,
  });
  const presets = [
    {
      id: "amber",
      name: "琥珀夜曲",
      en: "Amber Nocturne",
      profile: "Whisky · Orange · Honey",
      glass: "rocks",
      items: [
        ["whisky", 45],
        ["orange", 20],
        ["honey", 5],
        ["cube", 1],
      ],
      garnish: "rosemary",
      image: "assets/card-amber.webp",
      note: "橙香融入琥珀色光影，蜂蜜留下柔和余韵。",
    },
    {
      id: "garden",
      name: "花园微风",
      en: "Garden Gimlet",
      profile: "Gin · Lime · Jasmine",
      glass: "martini",
      items: [
        ["gin", 45],
        ["lime", 20],
        ["jasmine", 20],
      ],
      garnish: "mintleaf",
      image: "assets/card-garden.webp",
      note: "清亮青柠、茉莉花茶与杜松子香气。",
    },
    {
      id: "rose",
      name: "丝绒玫瑰",
      en: "Velvet Rose",
      profile: "Zero Proof · Strawberry · Rose",
      glass: "flute",
      items: [
        ["zero", 30],
        ["strawberry", 25],
        ["rose", 10],
        ["soda", 40],
      ],
      garnish: "daisy",
      image: "assets/card-rose.webp",
      note: "草莓与玫瑰的柔香，沿着气泡缓缓上升。",
    },
  ];
  function volume(recipe) {
    return recipe.items.reduce(
      (total, line) => total + (byId[line.id]?.unit === "ml" ? line.amount : 0),
      0,
    );
  }
  function profile(recipe) {
    const scores = Array(6).fill(0);
    const ml = volume(recipe);
    for (const { id, amount } of recipe.items) {
      const item = byId[id];
      if (item?.unit === "ml") item.scores.forEach((v, i) => (scores[i] += v * amount));
    }
    return scores.map((v) => (ml ? Math.round((v / ml) * 20) : 0));
  }
  function tags(recipe) {
    return profile(recipe)
      .map((v, i) => [v, i])
      .filter(([v]) => v > 0)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 3)
      .map(([, i]) => dimensions[i]);
  }
  function fromPreset(p) {
    const r = fresh();
    Object.assign(r, {
      name: p.name,
      glass: p.glass,
      note: p.note,
      items: p.items.map(([id, amount]) => ({ id, amount })),
      step: 1,
    });
    return r;
  }
  const scenes = {
    midnight: ["午夜酒吧", "#281a15", "#281a15", "#7b5237"],
    golden: ["日落金光", "#77452e", "#77452e", "#e9ad67"],
    botanical: ["植物花园", "#263d32", "#263d32", "#8d9b75"],
    blue: ["蓝调水岸", "#1e3045", "#1e3045", "#8997ac"],
    silk: ["丝绸珍珠", "#80696b", "#80696b", "#e9cfc2"],
    minimal: ["极简影棚", "#777671", "#777671", "#d4cdc2"],
  };
  function lineName(line) {
    const it=byId[line.id];if(!it)return "未知原料";
    if(it.category!=="fruit" || line.juice===undefined)return it.name;
    const name=it.name.replace(/果泥$|汁$/,"");
    return name+(line.juice===line.amount?"汁":line.juice>0?"汁与果泥":"果泥");
  }
  return {
    all,
    unitLabel,
    byId,
    lineName,
    groups,
    dimensions,
    english,
    fresh,
    presets,
    fromPreset,
    volume,
    profile,
    tags,
    scenes,
  };
})();
