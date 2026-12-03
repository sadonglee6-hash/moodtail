"use strict";
(async () => {
  try { await MoodFixed.ready; } catch {
    document.querySelector("#game").innerHTML='<div class="load-failure"><h1>Moodtail</h1><p>特调资料暂时未能加载，请检查连接后重试。</p><button onclick="location.reload()">重新加载</button></div>';
    return;
  }
  const F = MoodFixed;
  const modeName = id => ({free:"自由特调",mood:"情绪特调",personality:"MBTI特调",zodiac:"星座特调",gift:"赠予一杯",all:"全部作品"}[id] || "自由特调");
  const units = text => String(text).replace(/\bml\b/g,"毫升");
  const D = MoodData,
    S = MoodSeries,
    G = MoodGlass,
    A = MoodAudio,
    root = document.querySelector("#game"),
    dialog = document.querySelector("#dialog");
  const keys = {
    draft: "moodtail.draft.1",
    cellar: "moodtail.cellar.1",
    audio: "moodtail.audio.1",
    unlocks: "moodtail.unlocked.2",
    diary: "moodtail.diary.2",
  };
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const $ = (s) => document.querySelector(s);
  const icons = {
    menu: "M4 6h16M4 12h16M4 18h16",
    sound: "M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4",
    full: "M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5",
    close: "m5 5 14 14M19 5 5 19",
    undo: "m8 4-5 5 5 5M4 9h9a7 7 0 0 1 7 7v2",
    redo: "m16 4 5 5-5 5m4-5h-9a7 7 0 0 0-7 7v2",
    check: "m4 12 5 5L20 5",
    arrow: "M4 12h15m-5-5 5 5-5 5",
  };
  const icon = (n) =>
    '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[n] + '"/></svg>';
  const button = (act, label, id = "", cls = "secondary") =>
    '<button class="' +
    cls +
    '" data-act="' +
    act +
    '" data-id="' +
    esc(id) +
    '">' +
    label +
    "</button>";
  function read(k, f) {
    try {
      return JSON.parse(localStorage.getItem(k)) ?? f;
    } catch {
      return f;
    }
  }
  function write(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      toast("浏览器存储空间已满，请下载作品保留副本。");
      return false;
    }
  }
  function clean(raw) {
    if(F.resolve(raw)) return F.migrate(raw);
    const r = { ...D.fresh(), ...raw };
    r.type="free"; delete r.fixedId;
    if(r.glass==="flute")r.glass="tulip";
    r.craft=G.crafts.some(c=>c.id===r.craft)?r.craft:"clear";
    r.foam=G.foams.some(c=>c.id===r.foam)?r.foam:"none";
    r.glass = D.byId[r.glass]?.category === "glass" ? r.glass : "rocks";
    r.items = Array.isArray(r.items)
      ? r.items
          .filter((i) => D.byId[i?.id] && Number.isFinite(i.amount) && i.amount > 0)
          .map((i) => ({ ...i, amount: Math.min(999, i.amount) }))
      : [];
    r.garnishes = Array.isArray(r.garnishes)
      ? r.garnishes.filter((i) => D.byId[i?.id]?.category === "garnish")
      : [];
    r.step = Math.min(4, Math.max(0, Number(r.step) || 0));
    r.mode = r.mode || "free";
    r.template = r.template || "signature";
    return r;
  }
  let recipe = clean(read(keys.draft, {})),
    works = read(keys.cellar, []),
    unlocks = read(keys.unlocks, []),
    diary = read(keys.diary, []),
    settings = { music: false, room: false, fx: true, ...read(keys.audio, {}) };
  if (!Array.isArray(works)) works = [];
  if (!Array.isArray(unlocks)) unlocks = [];
  if (!Array.isArray(diary)) diary = [];
  works=works.map(clean);
  unlocks=[...new Set(unlocks.map(id=>F.resolve(id)?.id||id))];
  diary=diary.map(e=>({...e,recipe:clean(e.recipe)}));
  let screen = "menu",
    category = "base",
    page = 0,
    rpage = 0,
    drawer = recipe.step>=2?"tools":"ingredients",
    past = [],
    future = [],
    amount = 0,
    fruit = "juice",
    garnishPage = 0,
    fixedTab = "recipe",
    selectedGarnish = 0,
    anim = null,
    frame = 0,
    toastTimer,
    posterJob = 0,
    hold = null,
    ignoreClick = 0,
    moodStep = 0,
    answers = {},
    seriesType = "personality",
    seriesPage = 0,
    seriesSelected = null,
    collection = false,
    cellarPage = 0,
    cellarFilter = "all",
    month = new Date().toISOString().slice(0, 7),
    giftOpen = null,
    editing = null;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const stages = ["选杯", "配料", "调和", "装饰", "出品"];
  write(keys.cellar,works);write(keys.unlocks,unlocks);write(keys.diary,diary);
  function toast(s) {
    $("#toast").textContent = s;
    $("#toast").classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => $("#toast").classList.remove("show"), 2700);
  }
  function persist() {
    write(keys.draft, recipe);
  }
  function checkpoint() {
    past.push(copy(recipe));
    if (past.length > 60) past.shift();
    future = [];
  }
  function change(fn) {
    checkpoint();
    fn();
    persist();
    render();
  }
  function audio(id, p = 0.6) {
    A.play(id, p, settings);
  }
  function uid() {
    return crypto.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
  }
  function go(to) {
    if (anim?.kind === "mix" || anim?.kind === "pour") {
      toast("请先完成当前动作。");
      return;
    }
    stopHold();
    root.classList.add("transitioning");
    setTimeout(() => root.classList.remove("transitioning"), 550);
    screen = to;
    dialog.close();
    if (F.resolve(recipe) && to === "lab") to="studio";
    if (to === "studio") recipe.step = 4;
    location.hash = to === "menu" ? "bar" : to === "studio" ? "studio" : "lab";
    render();
  }
  function brand() {
    return '<button class="brand" data-act="menu" aria-label="打开游戏菜单"><img src="assets/mark.svg" alt=""><strong>Moodtail</strong></button>';
  }
  function chrome() {
    return (
      brand() +
      '<div class="top-right"><div class="top-name"><small>' +
      esc(modeName(recipe.mode)) +
      "</small><em>" +
      esc(recipe.name || "等待你的专属特调") +
      "</em></div>" +
      button("sound", icon("sound"), "", "icon-btn") +
      button("fullscreen", icon("full"), "", "icon-btn") +
      button("menu", icon("menu"), "", "icon-btn") +
      "</div>"
    );
  }
  function counter(home = false) {
    return (
      '<section class="counter ' +
      (home ? "home-counter" : "") +
      '" aria-label="可交互的调酒吧台"><canvas id="glass" aria-label="实时呈现的特调"></canvas><img class="prop jigger" src="assets/items/jigger.webp" alt=""><div class="shaker" id="shaker"><img id="shaker-body" src="assets/tools/shaker-0.webp" alt="三段式金属摇酒器"><img class="cap" id="shaker-cap" src="assets/tools/shaker-cap.webp" alt=""></div><img id="spoon" class="prop spoon" src="assets/items/spoon.webp" alt=""><img class="prop strainer" src="assets/items/strainer.webp" alt=""></section>'
    );
  }
  function menuView() {
    return (
      '<div class="scene"><div class="menu-shade"></div>' +
      chrome() +
      counter(true) +
      '<section class="main-menu"><div class="mode-list">' +
      [
        ["free", "自由特调", ""],
        ["mood", "情绪特调", ""],
        ["personality", "MBTI特调", "十六人格系列"],
        ["zodiac", "星座特调", "星座系列"],
      ]
        .map(([id, n, t]) => button("mode", "<b>" + n + "</b>", id, ""))
        .join("") +
      '</div></section><div class="menu-bottom">' +
      button("cellar", "私人酒藏", "", "") +
      button("collection", "特调图鉴", "", "") +
      button("gift-start", "赠予一杯", "", "") +
      button("diary", "情绪酒记", "", "") +
      button("profile", "我的风味档案", "", "") +
      button("offline", "离线与备份", "", "") +
      button("continue", "继续调酒", "", "right text-btn") +
      "</div></div>"
    );
  }
  function pager(act, p, total) {
    return (
      '<div class="pager"><button data-act="' +
      act +
      '" data-id="-1" aria-label="上一页" ' +
      (p <= 0 ? "disabled" : "") +
      ">‹</button><span>" +
      (p + 1) +
      " / " +
      Math.max(1, total) +
      '</span><button data-act="' +
      act +
      '" data-id="1" aria-label="下一页" ' +
      (p >= total - 1 ? "disabled" : "") +
      ">›</button></div>"
    );
  }
  const recipePageSize = () => (innerHeight < 760 ? 3 : 4);
  function lines() {
    const list = recipe.items.slice(rpage * recipePageSize(), (rpage + 1) * recipePageSize());
    return list.length
      ? list
          .map(
            (i) =>
              '<div class="recipe-line"><span>' +
              esc(D.lineName(i)) +
              "</span><small>" +
              i.amount +
              " " +
              D.unitLabel(D.byId[i.id].unit) +
              "</small>" +
              button("less", "−", i.id, "") +
              button("more", "+", i.id, "") +
              button("remove", "×", i.id, "") +
              "</div>",
          )
          .join("")
      : '<p class="help">先挑选一只酒杯，<br>再加入喜欢的风味。</p>';
  }
  function recipePanel() {
    return (
      '<aside class="recipe-panel deco ' +
      (drawer === "recipe" ? "open" : "") +
      '"><div class="recipe-title"><img src="' +
      D.byId[recipe.glass].image +
      '" alt=""><h2>' +
      esc(recipe.name || "你的专属特调") +
      '</h2></div><p class="note">' +
      esc(recipe.note || "从杯型与风味出发，创作只属于你的这一杯。") +
      '</p><div class="recipe-lines">' +
      lines() +
      '</div><div class="recipe-bottom"><span>' +
      D.volume(recipe) + " / " + capacity() +
      " 毫升 · " +
      D.byId[recipe.glass].en +
      "</span>" +
      pager("recipe-page", rpage, Math.ceil(recipe.items.length / recipePageSize())) +
      "</div></aside>"
    );
  }
  const groups = [
    ["base", "基酒"],
    ["fruit", "果汁"],
    ["tea", "茶饮"],
    ["floral", "花香"],
    ["flavour", "风味"],
    ["soda", "气泡饮"],
    ["ice", "冰块"],
  ];
  function item(it) {
    return (
      '<button class="item ' +
      (it.id === recipe.glass ? "selected" : "") +
      '" draggable="true" data-act="item" data-id="' +
      it.id +
      '" title="' +
      it.en +
      (it.tags.length ? " · " + it.tags.join(", ") : "") +
      '"><img draggable="false" src="' +
      it.image +
      '" alt=""><span>' +
      it.en +
      "</span></button>"
    );
  }
  function library() {
    const group = recipe.step === 0 ? "glass" : category,
      list = D.all.filter((i) => i.category === group),
      per = innerWidth <= 1100 && innerWidth > 800 ? 6 : 8;
    page = Math.min(page, Math.max(0, Math.ceil(list.length / per) - 1));
    return (
      '<aside class="ingredient-panel ' +
      (drawer === "ingredients" ? "open" : "") +
      '">' +
      (recipe.step === 0
        ? '<div class="panel-title" style="margin-bottom:12px">酒杯</div>'
        : '<div class="category-row">' +
          [
            ["base", "基酒"],
            ["fruit", "果汁"],
            ["flavour", "风味"],
            ["ice", "冰块"],
          ]
            .map(([id, n]) => button("category", n, id, category === id ? "selected" : ""))
            .join("") +
          '</div><select class="category-select" id="category" aria-label="原料分类">' +
          groups
            .map(
              ([id, n]) =>
                '<option value="' +
                id +
                '" ' +
                (id === category ? "selected" : "") +
                ">" +
                n +
                "</option>",
            )
            .join("") +
          "</select>") +
      '<div class="items">' +
      list
        .slice(page * per, (page + 1) * per)
        .map(item)
        .join("") +
      "</div>" +
      pager("item-page", page, Math.ceil(list.length / per)) +
      "</aside>"
    );
  }
  function tools() {
    return (
      '<div class="tools-row">' +
      [
        ["jigger", "配料"],
        ["muddler", "捣压"],
        ["strainer", "滤冰"],
        ["tongs", "冰块"],
      ]
        .map(([id, n]) =>
          button(
            "tool",
            '<img src="assets/items/' + id + '.webp" alt=""><span>' + n + "</span>",
            id,
            id === "strainer" && recipe.strain ? "selected" : "",
          ),
        )
        .join("") +
      "</div>"
    );
  }
  function garnishOptions() {
    const list=D.all.filter(i=>i.category==="garnish"),per=4;
    garnishPage=Math.max(0,Math.min(garnishPage,Math.ceil(list.length/per)-1));
    return '<div class="garnish-options">'+list.slice(garnishPage*per,(garnishPage+1)*per).map(item).join("")+'</div>'+pager("garnish-page",garnishPage,Math.ceil(list.length/per));
  }
  function capacity(glass=recipe.glass){return G.liquidCapacity({...recipe,glass,served:false});}
  function finishControls(){
    return '<div class="finish-controls">'+button("finish","呈现工艺 · "+(G.crafts.find(c=>c.id===recipe.craft)?.name||"清透"),"","secondary")+button("smart-garnish","智能摆盘","","text-btn")+'</div>';
  }
  function finishModal(){
    const recommended=G.suggest(recipe);
    modal("呈现工艺",'<p class="help">根据配方建议：'+esc(G.crafts.find(c=>c.id===recommended)?.name||"清透")+'。选择后应用；分层与渐变视为调和后的二次呈现。</p><div class="craft-grid">'+G.crafts.map(c=>button("craft",c.name,c.id,"choice "+(recipe.craft===c.id?"selected":""))).join("")+'</div><h3 class="foam-title">泡沫层</h3><div class="foam-grid">'+G.foams.map(c=>button("foam",c.name,c.id,"choice "+(recipe.foam===c.id?"selected":""))).join("")+'</div><p class="small muted">虚拟视觉工艺，不保证实际配方能产生相同效果。</p>');
  }
  function garnishEditor(){
    const g=recipe.garnishes[selectedGarnish];if(!g)return '<p class="help">先选择一项装饰。</p>';
    return '<div class="row between"><select id="g-select" aria-label="当前装饰">'+recipe.garnishes.map((x,i)=>'<option value="'+i+'" '+(i===selectedGarnish?'selected':'')+'>'+esc(D.byId[x.id].name)+' '+(i+1)+'</option>').join("")+'</select>'+button("g-remove","移除","","text-btn")+'</div><div class="row"><label style="flex:1">旋转<input data-g="angle" type="range" min="-90" max="90" value="'+g.angle+'"></label><label style="flex:1">缩放<input data-g="scale" type="range" min=".65" max="1.5" step=".05" value="'+g.scale+'"></label></div>';
  }
  function rightPanel() {
    let body = "";
    if (recipe.step < 2)
      body =
        '<h2 class="panel-title">调酒工具</h2><p class="help">' +
        (recipe.step === 0
          ? "十一种杯型，<br>挑选适合这一杯的轮廓。"
          : "点击或拖入原料；长按可逐渐添加。用量受杯型容量限制。") +
        "</p>" +
        tools() +
        '<div class="panel-title">杯上装饰</div>' +
        garnishOptions();
    if (recipe.step === 2)
      body =
        '<h2 class="panel-title">调和</h2><div class="methods">' +
        button(
          "mix",
          '<img src="assets/tools/shaker-0.webp" alt="">摇酒',
          "shake",
          "method " + (recipe.method === "shake" ? "selected" : ""),
        ) +
        button(
          "mix",
          '<img src="assets/items/spoon.webp" alt="">搅拌',
          "stir",
          "method " + (recipe.method === "stir" ? "selected" : ""),
        ) +
        '</div><p class="help" id="mix-status">' +
        (recipe.progress >= 100
          ? "已完成调和，<br>可以注入酒杯。"
          : "选择摇酒或搅拌，<br>自动完成调和。") +
        '</p><div class="meter"><i id="mix-progress" style="width:' +
        recipe.progress +
        '%"></i></div><div class="panel-title">装饰</div>' +
        garnishOptions();
    if (recipe.step === 3) {
      const compact=(innerWidth<801&&innerHeight<700)||(innerHeight<501&&innerWidth<1100);
      body='<h2 class="panel-title">装饰</h2>'+garnishOptions()+'<p class="help">拖动装饰可调整落点，也可智能摆盘。</p>'+(recipe.garnishes.length?(compact?button("g-editor","调整装饰","","secondary"):garnishEditor()):"");
    }
    return (
      '<aside class="action-panel deco ' +
      (recipe.step < 2 ? "has-tools " : "") +
      (drawer === "tools" ? "open" : "") +
      '">' +
      body + finishControls() +
      "</aside>"
    );
  }
  function nextLabel() {
    return recipe.step === 0
      ? "下一步：配料"
      : recipe.step === 1
        ? "下一步：调和"
        : recipe.step === 2
          ? "注杯并装饰"
          : "完成出品";
  }
  function lab() {
    return (
      '<div class="scene">' +
      chrome() +
      '<nav class="steps" aria-label="调酒阶段">' +
      stages
        .map(
          (s, i) =>
            '<button data-act="step" data-id="' +
            i +
            '" class="' +
            (recipe.step === i ? "active" : "") +
            '" ' +
            ((i > 1 && !D.volume(recipe)) || (i > 2 && !recipe.served) ? "disabled" : "") +
            "><span>" +
            (i + 1) +
            "</span>" +
            s +
            "</button>",
        )
        .join("") +
      "</nav>" +
      counter() +
      recipePanel() +
      library() +
      rightPanel() +
      '<div class="garnish-tray"><img src="assets/v22/props/serving_tray.webp" class="tray-base" alt=""><img src="assets/v22/fruit/dried_orange.webp" alt=""><img src="assets/v22/fruit/cherry_pick.webp" alt=""><img src="assets/v22/botanical/rosemary.webp" alt=""></div><div class="drawer-tabs">' +
      ["recipe", "ingredients", "tools"]
        .map((n) => button("drawer", ({recipe:"配方",ingredients:"原料",tools:"工具"}[n]), n, drawer === n ? "selected" : ""))
        .join("") +
      '</div><div class="history">' +
      button("undo", icon("undo"), "", "icon-btn") +
      button("redo", icon("redo"), "", "icon-btn") +
      '</div><div class="action-footer"><div class="small" style="text-align:center;color:#e3c39a">' +
      (recipe.step === 1
        ? (amount ? amount + " 毫升定量" : "按原料默认定量") + " · " + D.tags(recipe).join(" / ")
        : "") +
      '</div><button class="primary" data-act="next" ' +
      ((recipe.step === 1 && !D.volume(recipe)) || (recipe.step === 2 && recipe.progress < 100)
        ? "disabled"
        : "") +
      ">" +
      nextLabel() +
      "</button></div></div>"
    );
  }
  function studio() {
    const fixed=F.resolve(recipe);
    let html = (
      '<div class="scene"><div class="menu-shade"></div>' +
      chrome() +
      '<div class="studio"><div class="poster-holder"><canvas id="poster" aria-label="特调海报预览"></canvas></div><section class="studio-controls deco"><h2>你的专属特调</h2><div class="two"><label>特调名称<input data-field="name" maxlength="52" value="' +
      esc(recipe.name) +
      '"></label><label>创作者<input data-field="author" maxlength="32" value="' +
      esc(recipe.author) +
      '" placeholder="你的昵称"></label></div><label>创作寄语<textarea data-field="note" maxlength="180">' +
      esc(recipe.note) +
      '</textarea></label><div class="scene-options">' +
      Object.entries(D.scenes)
        .map(([id, [n]]) =>
          button(
            "scene",
            '<img src="' +
              (id === "midnight" ? "assets/bar-v2.webp" : "assets/studio/" + id + ".webp") +
              '" alt="">' +
              n,
            id,
            recipe.scene === id ? "selected" : "",
          ),
        )
        .join("") +
      '</div><div class="seg">' +
      ["signature", "identity", "gift"]
        .map((n) =>
          button(
            "template",
            ({signature:"特调海报",identity:"身份特调卡",gift:"礼物卡"}[n]),
            n,
            recipe.template === n ? "selected" : "",
          ),
        )
        .join("") +
      '</div><div class="row between"><div class="seg">' +
      ["3:4", "1:1", "9:16"]
        .map((n) => button("ratio", n, n, recipe.ratio === n ? "selected" : ""))
        .join("") +
      '</div><label class="check"><input data-field="showRecipe" type="checkbox" ' +
      (recipe.showRecipe ? "checked" : "") +
      '>配方</label><label class="check"><input data-field="showTags" type="checkbox" ' +
      (recipe.showTags ? "checked" : "") +
      '>风味</label></div><label>构图位置<input data-field="position" type="range" min=".35" max=".65" step=".01" value="' +
      recipe.position +
      '"></label><div class="row">' +
      button("save", "收藏到私人酒藏", "", "primary") +
      button("export", "下载高清图片", "", "primary gold") +
      '</div><div class="small-actions">' +
      button("edit", "继续创作", "", "text-btn") +
      button("gift", "赠予这一杯", "", "text-btn") +
      button("diary-add", "记入情绪酒记", "", "text-btn") +
      "</div></section></div></div>"
    );
    if(fixed){
      html=html.replace(/<label>特调名称<input[^>]*><\/label>/,'<div class="fixed-studio-title"><small>'+esc(fixed.tag)+'</small><h3>'+esc(fixed.name)+'</h3></div>');
      html=html.replace(/<label>创作寄语<textarea[\s\S]*?<\/textarea><\/label>/,'<p class="help">'+esc(fixed.description)+'</p>');
      html=html.replace(button("edit","继续创作","","text-btn"),button("fixed-detail","查看固定配方",fixed.id,"text-btn"));
      html=html.replace(/<div class="scene-options">[\s\S]*?<\/div>/,'<p class="small muted">成品图保留原始构图与布景。</p>');
      html=html.replace(/<label>构图位置<input[^>]*><\/label>/,"");
    }
    return html;
  }

  function render() {
    if(F.resolve(recipe)&&screen==="lab")screen="studio";
    if (screen === "lab" && recipe.step === 4) {
      recipe.step = 3;
      persist();
    }
    cancelAnimationFrame(frame);
    root.innerHTML = MoodRuntime.html(screen === "menu" ? menuView() : screen === "studio" ? studio() : lab());
    root.querySelectorAll("[data-act=undo]").forEach((b) => (b.disabled = !past.length));
    root.querySelectorAll("[data-act=redo]").forEach((b) => (b.disabled = !future.length));
    root
      .querySelectorAll("[data-act=fullscreen]")
      .forEach((b) => b.setAttribute("aria-label", "切换全屏"));
    root
      .querySelectorAll("[data-act=sound]")
      .forEach((b) => b.setAttribute("aria-label", "声音设置"));
    if (screen === "studio") paintPoster();
    else {
      draw();
      attachGlass();
    }
  }
  function paintPoster() {
    const c = $("#poster"),
      job = ++posterJob;
    if (c)
      MoodPoster.paint(c, copy(recipe), 800, () => job === posterJob).catch(() =>
        toast("海报暂时未能绘制，请重试。"),
      );
  }
  function modal(title, html) {
    dialog.innerHTML = MoodRuntime.html(
      '<div class="modal-head"><h2>' +
      title +
      "</h2>" +
      button("close", icon("close"), "", "icon-btn") +
      '</div><div class="modal-body">' +
      html +
      "</div>");
    if (!dialog.open) dialog.showModal();
  }
  function menu() {
    modal(
      "酒吧菜单",
      '<div class="choose-grid">' +
        [
          ["resume", "继续游戏"],
          ["home", "主菜单"],
          ["cellar", "私人酒藏"],
          ["collection", "特调图鉴"],
          ["gift", "赠予一杯"],
          ["diary", "情绪酒记"],
          ["profile", "风味档案"],
          ["sound", "设置"],
          ["offline", "离线与备份"],
        ]
          .map(([id, n]) => button(id, n, "", "choice"))
          .join(""),
    );
  }
  function sound() {
    modal(
      "声音设置",
      ["music", "room", "fx"]
        .map(
          (k, i) =>
            '<label class="row between" style="padding:18px 0;border-bottom:1px solid var(--line);font-size:17px">' +
            ["轻柔爵士乐", "酒吧环境声", "调酒音效"][i] +
            '<input type="checkbox" data-sound="' +
            k +
            '" ' +
            (settings[k] ? "checked" : "") +
            "></label>",
        )
        .join("") +
        '<p class="small muted" style="margin-top:15px">切换场景时保留声音设置。</p>',
    );
  }
  function offlinePanel() {
    modal("离线游玩与酒藏备份", '<div class="offline-panel"><section><h3>把酒吧带在身边</h3><p id="offline-status" role="status"></p><div class="row offline-actions">' +
      button("offline-prepare", "重新检查离线缓存") + button("offline-update", "更新并刷新") + button("offline-install", "安装到桌面") +
      '</div>' + (MoodRuntime.embedded ? '<p class="small muted">这个文件已包含全部游玩素材，无需连接网站。移动或更换文件前，请导出酒藏备份。</p>' :
      '<p class="small muted">首次联网加载时会保存全部游玩素材。显示「已可离线游玩」后，可在此浏览器中断网重开。清理浏览器数据会移除缓存和酒藏。</p><a class="secondary" href="downloads/Moodtail-Offline.zip" download>下载完整离线版 ZIP</a><p class="small muted">下载后解压，双击其中的 HTML 文件，即可在电脑浏览器中直接游玩。下载需要联网。</p>') +
      '</section><section><h3>带上你的私人酒藏</h3><p class="small muted">先收藏当前作品，再导出酒藏、图鉴和日记。在新网址或离线版中导入备份即可继续收藏。同编号作品与同一天的日记保留本机版本。</p><div class="row">' +
      button("backup-export", "导出酒藏与日记") + button("backup-import", "导入备份") +
      '</div><input id="backup-file" type="file" accept="application/json,.json" hidden><p class="small muted">备份仅保存在你的设备，导入时不会上传文件。</p></section><a class="text-btn" href="' + MoodRuntime.publicURL + '">打开 GitHub Pages 在线版 ↗</a></div>');
    offlineStatus(); MoodOffline.status();
  }
  function offlineStatus() {
    const target = $("#offline-status");
    if (!target || !dialog.open) return;
    const s = MoodOffline.state;
    target.textContent = ({embedded:"完整离线版 · 全部素材已内置", ready:"已可离线游玩 · 全部素材已缓存", preparing:"正在保存离线素材… " + (s.total ? s.cached + " / " + s.total : ""), failed:"离线缓存未完成，请联网后重试。", unavailable:"此浏览器暂不支持网页离线缓存，请下载完整离线版。"})[s.phase] + (s.update ? " · 新版本已准备好" : "");
    $("[data-act=offline-update]").hidden = !s.update;
    $("[data-act=offline-install]").hidden = !s.installable;
    $("[data-act=offline-prepare]").hidden = MoodRuntime.embedded;
  }
  function exportBackup() {
    download(new Blob([JSON.stringify({format:"moodtail-backup",version:1,exportedAt:new Date().toISOString(),works,unlocks,diary},null,2)], {type:"application/json"}), "Moodtail-酒藏备份-" + new Date().toISOString().slice(0,10) + ".json");
    toast("酒藏与日记备份已准备下载。");
  }
  async function importBackup(file) {
    if (!file) return;
    try {
      if (file.size > 8 * 1024 * 1024) throw Error();
      const data = JSON.parse(await file.text());
      if (data.format !== "moodtail-backup" || data.version !== 1 || ![data.works,data.unlocks,data.diary].every(a=>Array.isArray(a)&&a.length<=2000)) throw Error();
      const restore = raw => {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw Error();
        if (raw.fixedId && !F.resolve(raw)) throw Error();
        if (raw.id != null && (typeof raw.id !== "string" || raw.id.length > 160)) throw Error();
        for (const [key,value] of Object.entries(D.fresh())) {
          if (raw[key] == null || value == null) continue;
          if (Array.isArray(value) ? !Array.isArray(raw[key]) : typeof value !== typeof raw[key]) throw Error();
        }
        if (raw.tags && (!Array.isArray(raw.tags) || raw.tags.some(t=>typeof t!=="string"))) throw Error();
        if ((raw.items?.length||0)>200 || (raw.garnishes?.length||0)>200) throw Error();
        if (raw.gift && ["recipient","sender","message","theme"].some(k=>raw.gift[k]!=null&&typeof raw.gift[k]!=="string")) throw Error();
        return clean(raw);
      };
      const addedWorks = data.works.map(restore);
      if (addedWorks.some(w=>!w.id)) throw Error();
      const addedDiary = data.diary.map(e=>{
        if (!e || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || typeof e.mood!=="string" || !/^#[0-9a-f]{6}$/i.test(e.color)) throw Error();
        return {date:e.date,mood:e.mood,color:e.color,recipe:restore(e.recipe)};
      });
      if (data.unlocks.some(id=>typeof id!=="string"||id.length>160)) throw Error();
      const mergedWorks = [...new Map([...addedWorks,...works].map(w=>[w.id,w])).values()];
      const mergedDiary = [...new Map([...addedDiary,...diary].map(e=>[e.date,e])).values()];
      const mergedUnlocks = [...new Set([...unlocks,...data.unlocks.map(id=>F.resolve(id)?.id||id)])];
      const updates = [[keys.cellar,mergedWorks],[keys.diary,mergedDiary],[keys.unlocks,mergedUnlocks]];
      const previous = updates.map(([key])=>[key,localStorage.getItem(key)]);
      try { for(const [key,value] of updates) localStorage.setItem(key,JSON.stringify(value)); }
      catch(error) { for(const [key,value] of previous) { if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value); } throw error; }
      const count = mergedWorks.length - works.length;
      works=mergedWorks;diary=mergedDiary;unlocks=mergedUnlocks;
      toast("已导入备份，新增 " + count + " 杯作品；原有收藏已保留。");
    } catch { toast("无法导入：请使用有效的 Moodtail 酒藏备份，并确认浏览器有可用存储空间。"); }
  }
  window.addEventListener("moodoffline", offlineStatus);
  function startRecipe(r) {
    if(F.resolve(r)){recipe=clean(r);persist();go("studio");return;}
    checkpoint();
    recipe = clean(r);
    recipe.id = null;
    recipe.served = false;
    recipe.progress = 0;
    recipe.step = 0;
    page = 0;
    rpage = 0;
    drawer = "ingredients";
    category = "base";
    persist();
    go("lab");
  }
  function chooseMode(id) {
    if (id === "free") {
      if (D.volume(recipe))
        modal(
          "重新开始一杯？",
          '<p class="help">可以继续当前配方，也可以开始新的创作。</p><div class="dialog-actions">' +
            button("continue", "继续调酒", "", "primary") +
            button("fresh", "重新开始", "", "secondary") +
            "</div>",
        );
      else startRecipe(D.fresh());
    } else if (id === "mood") {
      answers = { zero: true };
      moodStep = 0;
      moodQuestion();
    } else {
      seriesType = id;
      seriesPage = 0;
      seriesSelected = null;
      collection = false;
      seriesModal();
    }
  }
  function moodQuestion() {
    const field = ["mood", "color", "place", "taste"][moodStep],
      list = moodStep === 0 ? S.moods.map((m) => ({ id: m.id, label: m.code })) : S.choices[field];
    modal(
      "情绪特调",
      '<div class="question"><div class="subtle-title">' +
        (moodStep + 1) +
        " / 4</div><h3>" +
        [
          "此刻是什么心情？",
          "内心是什么颜色？",
          "向往怎样的场景？",
          "想遇见什么风味？",
        ][moodStep] +
        '</h3><div class="choose-grid">' +
        list
          .map((o) =>
            button(
              "mood-choice",
              (o.color ? '<i class="swatch" style="background:' + o.color + '"></i>' : "") +
                esc(o.label),
              o.id,
              "choice " + (answers[field] === o.id ? "selected" : ""),
            ),
          )
          .join("") +
        '</div></div><div class="dialog-actions">' +
        button("mood-back", moodStep ? "返回" : "关闭", "", "text-btn") +
        '<label class="check"><input id="mood-zero" type="checkbox" ' +
        (answers.zero ? "checked" : "") +
        '>无酒精</label><button class="primary" data-act="mood-next" ' +
        (!answers[field] ? "disabled" : "") +
        ">" +
        (moodStep === 3 ? "查看推荐特调" : "继续") +
        "</button></div>",
    );
  }
  function recommend() {
    recipe = clean(S.recommend(answers));
    modal(
      "这一刻的情绪特调",
      '<div class="detail-layout"><canvas id="recommend-glass"></canvas><div class="detail-copy"><div class="subtle-title">' +
        esc(S.moods.find(m=>m.id===(recipe.mood||answers.mood))?.code||"") +
        "</div><h3>" +
        esc(recipe.name) +
        "</h3><p>" +
        esc(recipe.note) +
        '</p><div class="tags">' +
        D.tags(recipe)
          .map((t) => "<span>" + t + "</span>")
          .join("") +
        '</div><p class="small">这是此刻的创意表达；每一项原料都可以自由修改。</p>' +
        button("recommend-start", "开始亲手调制", "", "primary") +
        "</div></div>",
    );
    drawSmall($("#recommend-glass"), recipe);
  }
  function entries() {
    return seriesType === "mood" ? S.moods : F[seriesType];
  }
  function starSign(code) {
    const names = [
      "Aries",
      "Taurus",
      "Gemini",
      "Cancer",
      "Leo",
      "Virgo",
      "Libra",
      "Scorpio",
      "Sagittarius",
      "Capricorn",
      "Aquarius",
      "Pisces",
    ];
    const index = names.indexOf(code),
      symbols = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];
    if (index < 0) return "";
    return (
      '<span class="star-sign" aria-label="' +
      code +
      '">' +
      symbols[index] +
      '<svg viewBox="0 0 90 30" aria-hidden="true"><path d="M3 21 24 8 47 23 70 7 87 14" fill="none" stroke="currentColor"/><circle cx="3" cy="21" r="2"/><circle cx="24" cy="8" r="2"/><circle cx="47" cy="23" r="2"/><circle cx="70" cy="7" r="2"/><circle cx="87" cy="14" r="2"/></svg></span>'
    );
  }
  function seriesModal() {
    if(seriesType!=="mood"){fixedCatalog();return;}
    const all = entries(),
      entry = seriesSelected || all[seriesPage * 8];
    seriesSelected = entry;
    const found = all.filter((e) => unlocks.includes(e.id)).length;
    const title = {
      personality: "十六人格系列",
      zodiac: "星座系列",
      mood: "情绪系列",
    }[seriesType];
    modal(
      collection ? "特调图鉴" : title,
      (collection
        ? '<div class="series-tabs">' +
          ["mood", "personality", "zodiac"]
            .map((id) =>
              button(
                "series-tab",
                {
                  mood: "情绪系列",
                  personality: "十六人格系列",
                  zodiac: "星座系列",
                }[id],
                id,
                seriesType === id ? "selected" : "",
              ),
            )
            .join("") +
          "</div>"
        : "") +
        '<div class="folio"><canvas class="folio-preview" id="series-glass"></canvas><div><div class="folio-heading"><div class="subtle-title">' +
        (collection
          ? found + " / " + all.length + " 已收藏"
          : seriesType === "personality"
            ? "十六种独特表达"
            : "十二段星光故事") +
        "</div><h3>" +
        (seriesType === "zodiac" ? starSign(entry.code) : "") +
        esc(entry.name) +
        "</h3><p>" +
        esc(entry.note) +
        '</p></div><div class="folio-list">' +
        all
          .slice(seriesPage * 8, seriesPage * 8 + 8)
          .map((e) =>
            button(
              "series-pick",
              "<code>" +
                esc(e.code) +
                "</code><span><strong>" +
                esc(e.name) +
                "</strong><small>" +
                (collection
                  ? unlocks.includes(e.id)
                    ? "已收藏"
                    : "等待首次出品"
                  : e.tags.join(" · ")) +
                "</small></span>",
              e.id,
              "folio-entry " +
                (e.id === entry.id ? "selected " : "") +
                (collection && !unlocks.includes(e.id) ? "locked" : ""),
            ),
          )
          .join("") +
        '</div></div></div><div class="dialog-actions">' +
        pager("series-page", seriesPage, Math.ceil(all.length / 8)) +
        '<label class="check"><input id="series-zero" type="checkbox">无酒精</label>' +
        button("series-start", "开始制作", "", "primary") +
        '</div><p class="small muted" style="margin-top:12px">' +
        (seriesType === "personality"
          ? "人格标签仅用于趣味创作和身份表达。"
          : seriesType === "zodiac"
            ? "用风味收藏一段星光。"
            : "收藏值得记住的创作时刻。") +
        "</p>",
    );
    drawSmall($("#series-glass"), S.make(entry), collection && !unlocks.includes(entry.id));
  }
  function fixedCatalog(){
    const all=entries(),count=all.filter(e=>unlocks.includes(e.id)).length;
    const tabs=collection?'<div class="series-tabs">'+["mood","personality","zodiac"].map(id=>button("series-tab",id==="mood"?"情绪系列":modeName(id),id,id===seriesType?"selected":"")).join("")+'</div>':"";
    const per=8;
    modal(collection?"特调图鉴":modeName(seriesType),tabs+'<div class="fixed-catalog-heading"><span>'+count+' / '+all.length+' 已收藏</span><span>'+(seriesType==="personality"?"十六种独特表达":"十二段星光故事")+'</span></div><div class="fixed-catalog">'+all.slice(seriesPage*per,(seriesPage+1)*per).map(e=>button("fixed-detail",'<img loading="lazy" class="'+(collection&&!unlocks.includes(e.id)?"silhouette":"")+'" src="'+F.thumbnail(e)+'" alt="'+esc(e.name)+'"><span><small>'+esc(e.tag)+'</small><strong>'+esc(e.name)+'</strong><em>'+(unlocks.includes(e.id)?"已收藏":"查看特调")+'</em></span>',e.id,"fixed-entry")).join("")+'</div><div class="dialog-actions">'+pager("series-page",seriesPage,Math.ceil(all.length/per))+'</div><p class="small muted">人格与星座仅作趣味创作与身份表达。</p>');
  }
  function fixedDetail(id){
    const e=F.resolve(id);if(!e)return;
    seriesSelected=e;seriesType=e.category==="MBTI特调"?"personality":"zodiac";seriesPage=Math.floor(F[seriesType].indexOf(e)/8);
    const alcohol=!F.zeroProof(e);
    modal(modeName(e.category==="MBTI特调"?"personality":"zodiac"),'<div class="fixed-detail"><figure><img src="'+e.image+'" alt="'+esc(e.name)+'完整成品，包括杯底与配件"><figcaption>'+esc(e.color)+'</figcaption></figure><div class="fixed-info"><small>'+esc(e.tag)+' · '+(alcohol?"含酒精原料":"配方未列酒精原料")+'</small><h3>'+esc(e.name)+'</h3><p class="fixed-concept">'+esc(e.description)+'</p><div class="fixed-specs"><span>'+esc(e.glass)+'</span><span>'+esc(e.flavor)+'</span></div><div class="seg fixed-tabs">'+button("fixed-tab","配方","recipe",fixedTab==="recipe"?"selected":"")+button("fixed-tab","制作步骤","steps",fixedTab==="steps"?"selected":"")+'</div><div class="fixed-content">'+(fixedTab==="recipe"?'<ul class="fixed-ingredients">'+e.ingredients.map(i=>'<li>'+esc(units(i.display))+'</li>').join("")+'</ul>':'<ol class="fixed-steps">'+e.steps.map(t=>'<li>'+esc(t)+'</li>').join("")+'</ol>')+'</div><p class="recipe-note">'+esc(e.recipeNote)+'</p><div class="fixed-actions">'+button("fixed-collect",unlocks.includes(e.id)?"已收藏 · 查看作品":"收藏特调",e.id,"primary")+button("fixed-studio","制作海报",e.id,"secondary")+button("fixed-back","返回酒单","","text-btn")+'</div></div></div>');
  }
  function chooseFixed(id){
    const e=F.resolve(id);if(!e)return;
    recipe=F.make(e.id);recipe.id=works.find(w=>w.fixedId===e.id)?.id||null;recipe.date=new Date().toLocaleDateString("sv-SE");recipe.completedAt=new Date().toISOString();persist();
  }
  function invalidate() {
    recipe.served = false;
    recipe.progress = 0;
    if (recipe.step > 1) recipe.step = 1;
  }
  function adjust(id, n) {
    const it = D.byId[id];
    if(it.category==="ice"&&n>0){
      const next=copy(recipe),line=next.items.find(x=>x.id===id);if(line)line.amount+=n;else next.items.push({id,amount:n});next.served=false;
      if(D.volume(next)>G.liquidCapacity(next)){toast("冰块需要预留空间，请先减少液体用量。");return;}
    }
    let l = recipe.items.find((x) => x.id === id);
    if (!l) {
      l = { id, amount: 0 };
      recipe.items.push(l);
    }
    if(it.unit==="ml" && n>0){
      const available=Math.max(0,capacity()-D.volume(recipe));
      if(n>available)toast("已达到杯型容量；可减少用量或换用更大的杯子。");
      n=Math.min(n,available);
    }
    const oldAmount=l.amount,oldJuice=l.juice??(it.name.endsWith("汁")?oldAmount:0);
    l.amount = Math.max(0, Math.min(it.category==="ice"?4:999, l.amount + n));
    if(it.category==="fruit")l.juice=Math.max(0,Math.min(l.amount,oldJuice+(fruit==="juice"?n:0)));
    recipe.items = recipe.items.filter((x) => x.amount > 0);
    invalidate();
  }
  function add(id, point) {
    if (anim?.kind === "mix" || anim?.kind === "pour") return;
    const it = D.byId[id];
    if (!it) return;
    if (it.category === "glass") {
      if(D.volume(recipe)>capacity(id)){toast("这只杯子的容量不足，请先减少配方用量。");return;}
      change(() => {recipe.glass = id;recipe.garnishes=G.arrange(recipe);});
      audio("glass");
      return;
    }
    if (it.category === "garnish") {
      if (recipe.garnishes.length >= 4) {
        toast("最多保留四处装饰，让杯中留有呼吸感。");
        return;
      }
      change(() => {
        recipe.garnishes.push({
          id,
          ...G.place(
            recipe,
            point?.x ?? 0.38 + (recipe.garnishes.length % 3) * 0.13,
            point?.y ?? 0.24,
            id,
          ),
          angle: 0,
          scale: 1,
        });
        if(!point)recipe.garnishes=G.arrange(recipe);
        selectedGarnish = recipe.garnishes.length - 1;
      });
      audio("glass", 0.3);
      return;
    }
    const before = copy(recipe);
    change(() => adjust(id, it.unit === "ml" ? amount || it.amount : 1));
    if(JSON.stringify(before.items)===JSON.stringify(recipe.items))return;
    anim = {
      kind: "add",
      id,
      before,
      start: performance.now(),
      duration: it.category === "flavour" ? 1100 : 850,
    };
    audio(
      it.category === "ice"
        ? "ice"
        : it.category === "soda"
          ? "bubble"
          : it.category === "fruit" && fruit === "fruit"
            ? "plop"
            : "pour",
    );
    draw();
  }
  function next() {
    if (recipe.step === 0) {
      change(() => (recipe.step = 1));
      return;
    }
    if (recipe.step === 1) {
      if(D.volume(recipe)>capacity()){toast("当前配方超过杯型容量，请先减少用量。");return;}
      if (!D.volume(recipe)) return;
      change(() => (recipe.step = 2));
      drawer = "tools";
      render();
      return;
    }
    if (recipe.step === 2) {
      if (recipe.progress < 100) return;
      pour();
      return;
    }
    if (recipe.step === 3) {
      serve();
    }
  }
  function serve() {
    clearTimeout(toastTimer);$("#toast").classList.remove("show");
    recipe.served = true;
    recipe.step = 4;
    recipe.name = recipe.name || "我的特调";
    recipe.date = recipe.date || new Date().toLocaleDateString("sv-SE");
    recipe.completedAt = recipe.completedAt || new Date().toISOString();
    if (recipe.seriesId && !unlocks.includes(recipe.seriesId)) {
      unlocks.push(recipe.seriesId);
      write(keys.unlocks, unlocks);
    }
    persist();
    screen="reveal";
    render();
    root.querySelector(".scene")?.classList.add("revealing");
    root.insertAdjacentHTML("beforeend",'<div class="reveal-caption"><h2>'+esc(recipe.name)+'</h2><p>'+D.tags(recipe).map(esc).join(" · ")+'</p>'+button("reveal-studio","进入摄影棚","","primary")+'</div>');
    setTimeout(()=>{if(screen==="reveal"){screen="studio";go("studio");}},reduced.matches?350:3200);
  }
  function mix(method) {
    if(D.volume(recipe)>capacity()){toast("当前配方超过杯型容量，请先减少用量。");return;}
    if (anim?.kind === "mix" || anim?.kind === "pour") return;
    if (!D.volume(recipe)) {
      toast("请先加入液体原料。");
      return;
    }
    checkpoint();
    recipe.method = method;
    recipe.step = 2;
    recipe.progress = 0;
    recipe.served = false;
    drawer = "tools";
    render();
    anim = {
      kind: "mix",
      method,
      start: performance.now(),
      duration: reduced.matches ? 600 : method === "shake" ? 6800 : 6000,
      lastBeat: -1,
    };
    lock(true);
    draw();
  }
  function pour() {
    if (anim || recipe.progress < 100) return;
    checkpoint();
    anim = { kind: "pour", start: performance.now(), duration: reduced.matches ? 500 : 3400 };
    lock(true);
    audio("pour");
    draw();
  }
  function lock(on) {
    root.querySelectorAll("button,select,input").forEach((b) => {
      if (!["sound", "fullscreen"].includes(b.dataset.act)) b.disabled = on;
    });
  }
  function glassFrame(w, h) {
    return { x: w * 0.09, y: h * 0.18, w: w * 0.75, h: h * 0.82 };
  }
  function drawSmall(canvas, r, silhouette = false) {
    if(F.resolve(r)){
      const e=F.resolve(r),image=new Image();canvas.width=600;canvas.height=600;
      image.onload=()=>{const ctx=canvas.getContext("2d"),scale=Math.min(570/image.width,570/image.height);ctx.clearRect(0,0,600,600);if(silhouette)ctx.filter="brightness(.15)";ctx.drawImage(image,(600-image.width*scale)/2,(600-image.height*scale)/2,image.width*scale,image.height*scale);ctx.filter="none";};image.src=MoodRuntime.asset(e.image);return;
    }
    if (!canvas) return;
    canvas.width = 600;
    canvas.height = 600;
    G.ready(r).then(() => {
      const ctx = canvas.getContext("2d");
      ctx.clearRect(0, 0, 600, 600);
      if (silhouette) {
        ctx.filter = "brightness(0.15) sepia(1)";
        ctx.globalAlpha = 0.65;
      }
      G.draw(ctx, r, { x: 0, y: 0, w: 600, h: 600 }, { time: 0 });
      ctx.filter = "none";
      ctx.globalAlpha = 1;
    });
  }
  function draw(now = performance.now()) {
    cancelAnimationFrame(frame);
    const c = $("#glass");
    if (!c || document.hidden) return;
    const b = c.getBoundingClientRect(),
      w = b.width,
      h = b.height,
      dpr = Math.min(devicePixelRatio, 1.6);
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
      c.width = w * dpr;
      c.height = h * dpr;
    }
    const ctx = c.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    let r = screen === "menu" ? D.fromPreset(D.presets[0]) : copy(recipe),
      options = { time: now / 1000, motion: 0 };
    if (r.served && r.strain) r.items = r.items.filter((i) => D.byId[i.id].category !== "ice");
    const shaker = $("#shaker"),
      body = $("#shaker-body"),
      cap = $("#shaker-cap"),
      spoon = $("#spoon");
    let again = false;
    if (anim) {
      let p = Math.min(1, (now - anim.start) / anim.duration);
      again = p < 1;
      if (anim.kind === "add") {
        let old = anim.before.items.find((i) => i.id === anim.id)?.amount || 0;
        r.items = r.items.map((i) =>
          i.id === anim.id ? { ...i, amount: old + (i.amount - old) * p } : i,
        );
        options.pour = {
          id: anim.id,
          color: D.byId[anim.id].color,
          progress: p,
          juice: fruit === "juice",
        };
        options.motion = Math.sin(p * Math.PI);
      }
      if (anim.kind === "mix") {
        recipe.progress = Math.round(p * 100);
        const prog = $("#mix-progress");
        if (prog) prog.style.width = p * 100 + "%";
        const status = $("#mix-status");
        if (status)
          status.innerHTML =
            p < 0.12
              ? "轻轻抬起摇酒器…"
              : p < 0.2
                ? "进入调和节奏…"
                : p < 0.8
                  ? "正在冰镇调和…"
                  : p < 0.92
                    ? "缓缓收势…"
                    : "调和完成。";
        const t = p * 6.8,
          ease = (x) => x * x * (3 - 2 * x),
          lift = t < 0.8 ? ease(t / 0.8) : t > 6.2 ? 1 - ease((t - 6.2) / 0.6) : 1,
          amp = t < 1.4 ? Math.max(0, (t - 0.8) / 0.6) : t > 5.4 ? Math.max(0, 1 - (t - 5.4) / 0.8) : 1,
          phase = (t - 1.4) * Math.PI * 5.3;
        if (anim.method === "shake") {
          const x = Math.sin(phase) * 30 * amp,
            y = Math.sin(phase + 0.4) * -23 * amp;
          shaker.style.transform =
            "translate(" +
            x +
            "px," +
            (-h * 0.18 * lift + y) +
            "px) rotate(" +
            (-25 * lift + Math.sin(phase + 0.65) * 12 * amp) +
            "deg) rotateY(" +
            Math.sin(phase) * 14 * amp +
            "deg)";
          shaker.style.filter =
            "drop-shadow(8px " +
            (14 + lift * 20) +
            "px 9px #10050080) blur(" +
            (reduced.matches ? 0 : Math.abs(Math.cos(phase)) * amp * 0.25) +
            "px)";
          const angle = [2, 1, 0, 3, 4][
            Math.max(0, Math.min(4, 2 + Math.round(Math.sin(phase) * 2 * amp)))
          ];
          body.src = MoodRuntime.asset("assets/tools/shaker-" + angle + ".webp");
        } else {
          spoon.style.opacity = 1;
          spoon.style.transform =
            "translate(" +
            Math.cos(t * 6) * 17 +
            "px," +
            Math.sin(t * 6) * 6 +
            "px) rotate(" +
            Math.sin(t * 6) * 13 +
            "deg)";
          options.motion = 0.7;
        }
        const beat = Math.floor(t * (anim.method === "shake" ? 5.3 : 2.5));
        if (amp > 0.2 && beat !== anim.lastBeat) {
          audio(anim.method, amp * 0.8);
          anim.lastBeat = beat;
        }
        if (p === 1) {
          recipe.progress = 100;
          persist();
          anim = null;
          render();
          toast("调和完成，可以注杯。");
          return;
        }
      }
      if (anim?.kind === "pour") {
        const q = Math.max(0, Math.min(1, (p - 0.26) / 0.62));
        options.fill = q;
        const liquid = r.items.find((i) => D.byId[i.id].unit === "ml");
        if (liquid)
          options.pour = {
            id: liquid.id,
            color: D.byId[liquid.id].color,
            serving: true,
            hideVessel: true,
            progress: p,
          };
        options.motion = 0.5 * Math.sin(p * Math.PI);
        const arc = Math.sin(Math.PI * Math.min(1, p / 0.9));
        shaker.style.transform =
          "translate(" + -w * 0.2 * arc + "px," + -h * 0.24 * arc + "px) rotate(" + -75 * arc + "deg)";
        const gf = G.frame(glassFrame(w, h)),
          angle = (-75 * arc * Math.PI) / 180;
        const ox = shaker.offsetWidth * 0.5,
          oy = shaker.offsetHeight * 0.7,
          dy = shaker.offsetHeight * 0.22 - oy;
        const nx = shaker.offsetLeft + ox - dy * Math.sin(angle) - w * 0.2 * arc;
        const ny = shaker.offsetTop + oy + dy * Math.cos(angle) - h * 0.24 * arc;
        if (options.pour) options.pour.origin = { x: (nx - gf.x) / gf.w, y: (ny - gf.y) / gf.h };
        body.src = MoodRuntime.asset(p > 0.17 && p < 0.9 ? "assets/tools/shaker-open.webp" : "assets/tools/shaker-0.webp");
        cap.style.opacity = p < 0.3 ? Math.sin((Math.PI * p) / 0.3) : 0;
        cap.style.transform = "translate(15px," + -80 * p + "px) rotate(" + p * 40 + "deg)";
        if (recipe.strain) r.items = r.items.filter((i) => D.byId[i.id].category !== "ice");
        if (p === 1) {
          recipe.served = true;
          recipe.step = 3;
          persist();
          anim = null;
          drawer = "tools";
          render();
          audio("glass");
          toast("已注入酒杯，可以添加最后的装饰。");
          return;
        }
      }
      if (p === 1) anim = null;
    }
    const rect = glassFrame(w, h);
    ctx.save();
    const f = G.frame(rect);
    const bottom = f.y + f.h * 0.825;
    ctx.translate(0, bottom);
    ctx.scale(1, -0.2);
    ctx.translate(0, -bottom);
    ctx.globalAlpha = 0.1;
    G.draw(ctx, r, rect, { ...options, time: 0, pour: null });
    ctx.restore();
    if (recipe.step === 2 && recipe.method === "shake" && screen === "lab" && anim?.kind !== "pour")
      ctx.globalAlpha = 0.62;
    G.draw(ctx, r, rect, options);
    ctx.globalAlpha = 1;
    if (again) frame = requestAnimationFrame(draw);
    else if (!reduced.matches && (r.items.some((i) => D.byId[i.id].category === "soda")||["pearlescent","sparkling","smoke","red_white_cloud"].includes(r.craft)))
      frame = requestAnimationFrame((t) => {
        if (t - now > 90) draw(t);
        else frame = requestAnimationFrame(draw);
      });
  }
  function localPoint(e) {
    const c = $("#glass"),
      b = c.getBoundingClientRect(),
      f = G.frame(glassFrame(b.width, b.height));
    return { x: (e.clientX - b.x - f.x) / f.w, y: (e.clientY - b.y - f.y) / f.h };
  }
  function attachGlass() {
    const c = $("#glass");
    if (!c) return;
    c.addEventListener("dragover", (e) => e.preventDefault());
    c.addEventListener("drop", (e) => {
      e.preventDefault();
      add(e.dataTransfer.getData("text/moodtail"), localPoint(e));
    });
    let dragging = null;
    c.addEventListener("pointerdown", (e) => {
      if (recipe.step !== 3) return;
      const p = localPoint(e);
      let near = 0.18;
      recipe.garnishes.forEach((g, i) => {
        const a = G.place(recipe, g.x, g.y, g.id),
          dist = Math.hypot(a.x - p.x, a.y - p.y);
        if (dist < near) {
          near = dist;
          dragging = i;
        }
      });
      if (dragging !== null) {
        checkpoint();
        selectedGarnish = dragging;
        c.setPointerCapture(e.pointerId);
      }
    });
    c.addEventListener("pointermove", (e) => {
      if (dragging === null) return;
      const g = recipe.garnishes[dragging];
      Object.assign(g, G.place(recipe, localPoint(e).x, localPoint(e).y, g.id));
      draw();
    });
    function end() {
      if (dragging !== null) {
        dragging = null;
        persist();
        render();
      }
    }
    c.addEventListener("pointerup", end);
    c.addEventListener("pointercancel", end);
  }
  function save() {
    if(F.resolve(recipe)){
      recipe=clean(recipe);
      if(!unlocks.includes(recipe.fixedId)){unlocks.push(recipe.fixedId);write(keys.unlocks,unlocks);}
    }
    if (!recipe.served) {
      toast("请先完成调和与出品。");
      return false;
    }
    recipe.id = recipe.id || uid();
    recipe.name = recipe.name.trim() || "我的特调";
    const latest = read(keys.cellar, []).map(clean),
      i = latest.findIndex((w) => w.id === recipe.id);
    if (i >= 0) latest[i] = copy(recipe);
    else latest.unshift(copy(recipe));
    if (!write(keys.cellar, latest)) return false;
    works = latest;
    persist();
    toast("已保存到私人酒藏。");
    return true;
  }
  function cellar() {
    works = read(keys.cellar, []).map(clean);
    const list = works.filter((r) => cellarFilter === "all" || (cellarFilter === "gift" ? !!r.gift : r.mode === cellarFilter));
    cellarPage = Math.min(cellarPage, Math.max(0, Math.ceil(list.length / 6) - 1));
    modal(
      "私人酒藏",
      '<div class="row between" style="margin-bottom:14px"><span class="small muted">' +
        works.length +
        ' 杯珍藏作品</span><select id="cellar-filter" aria-label="筛选酒藏">' +
        ["all", "free", "mood", "personality", "zodiac", "gift"]
          .map((m) => '<option value="'+m+'" '+(cellarFilter===m?"selected":"")+'>'+modeName(m)+"</option>")
          .join("") +
        "</select></div>" +
        (list.length
          ? '<div class="cabinet">' +
            list
              .slice(cellarPage * 6, cellarPage * 6 + 6)
              .map((r) =>
                button(
                  "work",
                  '<canvas data-work="' +
                    esc(r.id) +
                    '"></canvas><strong>' +
                    esc(r.name) +
                    "</strong><small>" +
                    esc(r.date) +
                    " · " +
                    esc(modeName(r.mode)) +
                    "</small>",
                  r.id,
                  "shelf-work",
                ),
              )
              .join("") +
            "</div>"
          : '<div class="empty">酒柜正等待你的第一杯作品。</div>') +
        '<div style="margin-top:18px">' +
        pager("cellar-page", cellarPage, Math.ceil(list.length / 6)) +
        "</div>",
    );
    dialog
      .querySelectorAll("[data-work]")
      .forEach((c) => drawSmall(c, clean(works.find((w) => w.id === c.dataset.work))));
  }
  function workDetail(id) {
    const r = works.find((w) => w.id === id);
    if (!r) return;
    modal(
      "私人酒藏中的作品",
      '<div class="detail-layout"><canvas id="work-poster"></canvas><div class="detail-copy"><h3>' +
        esc(r.name) +
        '</h3><div class="small muted">' +
        esc(r.date) +
        " · " +
        esc(modeName(r.mode)) +
        (r.mood ? " · " + esc(S.moods.find(m=>m.id===r.mood)?.code||r.mood) : "") +
        "</div><p>" +
        esc(r.note) +
        '</p><div class="tags">' +
        (F.resolve(r)?F.resolve(r).flavor.split("、"):D.tags(r))
          .map((t) => "<span>" + t + "</span>")
          .join("") +
        '</div><p class="small">' +
        (F.resolve(r)?F.resolve(r).ingredients.map(i=>esc(units(i.display))):r.items.map((i) => esc(D.lineName(i)) + " " + i.amount + " " + D.unitLabel(D.byId[i.id].unit))).join(" · ") +
        '</p><div class="row">' +
        (F.resolve(r)?button("work-edit","制作海报",id,"primary")+button("fixed-detail","查看配方",r.fixedId,"secondary"):button("work-edit", "编辑作品", id, "primary") + button("work-remake", "再次调制", id, "secondary")) +
        '</div><div class="row">' +
        button("work-gift", "赠予这一杯", id, "text-btn") +
        button("work-delete", "删除", id, "text-btn") +
        "</div></div></div>",
    );
    MoodPoster.paint($("#work-poster"), clean(r), 600);
  }
  function radar(scores) {
    const point = (v, i) => {
      const a = (i * Math.PI) / 3 - Math.PI / 2;
      return [140 + v * Math.cos(a), 105 + v * Math.sin(a)];
    };
    const poly = (rad) => Array.from({ length: 6 }, (_, i) => point(rad, i).join(",")).join(" ");
    return (
      '<svg class="radar" viewBox="0 0 280 220" role="img" aria-label="六维创作风味图谱">' +
      [25, 50, 75]
        .map((r) => '<polygon points="' + poly(r) + '" stroke="#a9844c55" fill="none"/>')
        .join("") +
      '<polygon points="' +
      scores.map((s, i) => point(s * 0.75, i).join(",")).join("") +
      '" stroke="#e6ba76" fill="#dfad6155"/>' +
      D.english
        .map((n, i) => {
          const [x, y] = point(98, i);
          return (
            '<text x="' +
            x +
            '" y="' +
            (y + 4) +
            '" fill="#e5cba5" text-anchor="middle" font-size="11">' +
            n +
            "</text>"
          );
        })
        .join("") +
      "</svg>"
    );
  }
  function profile() {
    const st = S.stats(works);
    const top = (map) => Object.entries(map || {}).sort((a, b) => b[1] - a[1])[0]?.[0];
    const ingredient = top(st.ingredients),
      glass = top(st.glasses),
      scene = top(st.scenes),
      color = top(st.colors);
    const decorations = {};
    for (const work of works)
      for (const g of work.garnishes || []) decorations[g.id] = (decorations[g.id] || 0) + 1;
    const decoration = top(decorations);
    modal(
      "我的风味档案",
      st.total
        ? '<div class="stats"><div>' +
            radar(st.scores) +
            '<p class="small muted" style="text-align:center">创作偏好，来自 ' +
            st.total +
            ' 杯已完成的自由创作。</p></div><div><h3 style="font-size:28px;font-style:italic">' +
            esc(st.nickname) +
            "</h3><dl><dt>常用原料</dt><dd>" +
            esc(D.byId[ingredient]?.en || ingredient || "—") +
            "</dd><dt>偏爱杯型</dt><dd>" +
            esc(D.byId[glass]?.en || "—") +
            "</dd><dt>偏爱摄影场景</dt><dd>" +
            esc(D.scenes[scene]?.[0] || "—") +
            "</dd><dt>常用装饰</dt><dd>" +
            esc(D.byId[decoration]?.en || "—") +
            "</dd><dt>偏爱色系</dt><dd>" +
            esc(S.choices.color.find(c=>c.id===color)?.label || "—") +
            '</dd></dl><p class="small muted">基于已完成的自由创作；固定酒单不计入个人调配偏好。</p></div></div>'
        : '<div class="empty">完成并保存第一杯自由创作后，将生成风味档案。</div>',
    );
  }
  function diaryAdd() {
    if (!save()) return;
    const date = new Date().toLocaleDateString("sv-SE");
    modal(
      "记下这一刻",
      '<div class="gift-form"><label>日期<input id="diary-date" type="date" value="' +
        date +
        '"></label><label>今日心情<select id="diary-mood">' +
        S.moods
          .map(
            (m) =>
              '<option value="' +
              m.id +
              '" ' +
              (recipe.mood === m.id ? "selected" : "") +
              ">" +
              esc(m.code) +
              "</option>",
          )
          .join("") +
        "</select></label>" +
        button("diary-confirm", "记入我的酒记", "", "primary") +
        "</div>",
    );
  }
  function diaryView() {
    const d = new Date(month + "-01T12:00:00"),
      days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(),
      offset = (d.getDay() + 6) % 7,
      list = diary.filter((e) => e.date.startsWith(month));
    modal(
      "情绪酒记",
      '<div class="row between" style="margin-bottom:15px">' +
        button("month", "‹", "-1", "text-btn") +
        "<h3>" +
        d.toLocaleDateString("zh-CN", { month: "long", year: "numeric" }) +
        "</h3>" +
        button("month", "›", "1", "text-btn") +
        '</div><div class="calendar">' +
        ["一", "二", "三", "四", "五", "六", "日"]
          .map((x) => '<span class="small muted" style="text-align:center">' + x + "</span>")
          .join("") +
        Array(offset).fill("<span></span>").join("") +
        Array.from({ length: days }, (_, i) => {
          const date = month + "-" + String(i + 1).padStart(2, "0"),
            entry = list.find((e) => e.date === date);
          return button(
            "diary-day",
            i + 1 + (entry ? '<i style="background:' + esc(entry.color) + '"></i>' : ""),
            date,
            "day " + (entry ? "has" : ""),
          );
        }).join("") +
        '</div><div class="spectrum">' +
        list
          .map(
            (e) =>
              '<i title="' +
              esc(e.date + " · " + (S.moods.find(m=>m.id===e.mood)?.code||"")) +
              '" style="background:' +
              esc(e.color) +
              '"></i>',
          )
          .join("") +
        '</div><p class="small muted">' +
        (list.length
          ? list.length + " 次本月创作。选择日期可重温作品。"
          : "将完成的特调记入酒记，留下当日的色彩。") +
        "</p>" +
        (list.length
          ? '<div class="tags">' +
            D.tags({ items: list.flatMap((e) => e.recipe.items) })
              .map((x) => "<span>" + x + "</span>")
              .join("") +
            "</div>"
          : "") +
        '<div class="dialog-actions">' +
        button("profile", "查看风味档案", "", "text-btn") +
        "</div>",
    );
  }
  function giftForm() {
    if (!recipe.served) {
      modal(
        "赠予一杯",
        '<p class="help">为心中的那个人，制作一杯专属特调。</p><div class="dialog-actions">' +
          button("gift-new", "开始制作礼物", "", "primary") +
          button("cellar", "从私人酒藏选择", "", "secondary") +
          "</div>",
      );
      return;
    }
    const g = recipe.gift || {};
    modal(
      "赠予一杯",
      '<div class="gift-form"><div class="gift-fields"><label>收件人<input id="gift-to" maxlength="40" value="' +
        esc(g.recipient || "") +
        '"></label><label>赠送者<input id="gift-from" maxlength="40" value="' +
        esc(g.sender || recipe.author) +
        '"></label></div><label>特调名称<input id="gift-name" maxlength="52" ' + (F.resolve(recipe)?"readonly":"") + ' value="' +
        esc(recipe.name) +
        '"></label><label>想对对方说的话<textarea id="gift-message" maxlength="360">' +
        esc(g.message || "") +
        '</textarea></label><label>赠送主题<select id="gift-theme">' +
        S.themes
          .map(
            (t) =>
              '<option value="' +
              t.id +
              '" ' +
              (g.theme === t.id ? "selected" : "") +
              ">" +
              t.label +
              "</option>",
          )
          .join("") +
        '</select></label><p class="small muted">生成分享链接前，将先预览昵称与留言。</p>' +
        button("gift-preview", "预览礼物", "", "primary") +
        "</div>",
    );
  }
  function previewGift() {
    const recipient = $("#gift-to").value.trim(),
      sender = $("#gift-from").value.trim();
    if (!recipient || !sender) {
      toast("请填写收件人与赠送者昵称。");
      return;
    }
    recipe.name = F.resolve(recipe)?.name || $("#gift-name").value.trim() || "赠予一杯";
    recipe.gift = {
      recipient,
      sender,
      message: $("#gift-message").value,
      theme: $("#gift-theme").value,
    };
    persist();
    modal(
      "预览礼物",
      '<div class="detail-layout"><canvas id="gift-preview-canvas"></canvas><div class="detail-copy"><div class="subtle-title">持有链接的人可见</div><h3>赠予 ' +
        esc(recipient) +
        "</h3><p>赠送者 " +
        esc(sender) +
        "</p><p>" +
        esc(recipe.gift.message) +
        '</p><p class="small muted">链接包含特调资料、双方昵称和赠言。请确认内容后再分享。</p>' +
        button("gift-link", "生成分享链接", "", "primary") +
        button("gift", "修改赠言", "", "text-btn") +
        "</div></div>",
    );
    MoodPoster.paint($("#gift-preview-canvas"), { ...recipe, template: "gift" }, 600);
  }
  function giftLink() {
    try {
      const payload = S.encodeGift(recipe, recipe.gift),
        url = new URL(MoodRuntime.publicURL);
      url.hash = "gift=" + payload;
      modal(
        "你的数字特调礼物",
        '<div class="gift-form"><p class="help">封存这一杯心意。</p><input class="gift-link" id="share-url" readonly value="' +
          esc(url.href) +
          '"><div class="row">' +
          button("copy-link", "复制链接", "", "primary") +
          button("native-share", "分享…", "", "secondary") +
          '</div><p class="small muted">' +
          (false
            ? "配方数据包含在链接中。"
            : "链接携带完整配方和赠言，可在其他设备上打开。") +
          "</p>" +
          button("gift-file", "下载离线礼物", "", "text-btn") +
          "</div>",
      );
    } catch {
      toast("礼物内容过长，请缩短留言后重试。");
    }
  }
  function receiveGift(payload) {
    const data = S.decodeGift(payload);
    if (!data) {
      toast("礼物链接不完整或无法识别。");
      return;
    }
    giftOpen = data;
    screen = "menu";
    render();
    modal(
      "赠予一杯",
      '<button class="envelope" data-act="open-gift"><span class="subtle-title">只赠予你的这一杯</span><strong style="font:italic 32px var(--serif)">赠予 ' +
        esc(data.gift.recipient) +
        '</strong><span class="seal">M</span><span>打开礼物</span></button>',
    );
  }
  function openGift() {
    const env = dialog.querySelector(".envelope");
    env.classList.add("opened");
    setTimeout(
      () => {
        recipe = clean(giftOpen.recipe);
        recipe.gift = giftOpen.gift;
        recipe.served = true;
        recipe.template = "gift";
        if(!F.resolve(recipe))recipe.mode = "gift";
        recipe.id = null;
        persist();
        go("studio");
        toast("赠送者 " + giftOpen.gift.sender + "，赠予你这一份心意。");
      },
      reduced.matches ? 20 : 700,
    );
  }
  async function download(blob, name) {
    const url = URL.createObjectURL(blob),
      a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }
  async function exportPoster() {
    try {
      const c = document.createElement("canvas");
      await MoodPoster.paint(c, copy(recipe), 1440);
      const b = await new Promise((r) => c.toBlob(r, "image/png"));
      if (!b) throw Error();
      await download(b, (recipe.name || "Moodtail").replace(/[\\/:*?"<>|]/g, "-") + ".png");
      toast("高清海报已准备下载。");
    } catch {
      toast("海报导出失败，请重试。");
    }
  }
  async function portableGift() {
    try {
      const c = document.createElement("canvas");
      await MoodPoster.paint(c, { ...recipe, template: "gift" }, 900);
      const png = c.toDataURL(),
        data = S.encodeGift(recipe, recipe.gift);
      const style =
        "html,body{margin:0;height:100%;background:#200c11;color:#f1d6aa;font-family:Georgia,serif}main{height:100%;display:grid;place-items:center;text-align:center}button,a{background:#5a1928;color:#f1d6aa;border:1px solid #b68b52;border-radius:4px;padding:12px 20px;cursor:pointer;font:18px Georgia}#art{display:none;max-height:80vh;max-width:90vw}h1{font-weight:normal;font-style:italic}";
      const html =
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>赠予一杯 · Moodtail</title><style>' +
        style +
        '</style><main><div><div id="letter"><p>M O O D T A I L</p><h1>赠予 ' +
        esc(recipe.gift.recipient) +
        "</h1><p>这一杯来自 " +
        esc(recipe.gift.sender) +
        '</p><button id="open">打开礼物</button></div><img id="art" alt="专属特调礼物" src="' +
        png +
        '"><p id="actions" hidden><a download="Moodtail-gift.png" href="' +
        png +
        '">保存海报</a> <button id="save">保存配方</button></p></div></main><script>document.getElementById("open").onclick=()=>{document.getElementById("letter").style.display="none";document.getElementById("art").style.display="inline-block";document.getElementById("actions").hidden=false};document.getElementById("save").onclick=()=>{let a=document.createElement("a");a.href=URL.createObjectURL(new Blob([' +
        JSON.stringify(JSON.stringify({ moodtailGift: data })) +
        '],{type:"application/json"}));a.download="Moodtail-gift.json";a.click()};<\/script></html>';
      await download(new Blob([html], { type: "text/html" }), "Moodtail-gift.html");
      toast("离线礼物可在其他设备打开。");
    } catch {
      toast("礼物导出失败，请重试。");
    }
  }
  function tool(id) {
    if (id === "jigger") {
      modal(
        "量酒设置",
        '<p class="help">选择每次添加的用量。</p><div class="choose-grid" style="margin-top:20px">' +
          [0, 5, 15, 30, 45, 60]
            .map((n) =>
              button(
                "measure",
                n ? n + " 毫升" : "默认",
                String(n),
                "choice " + (amount === n ? "selected" : ""),
              ),
            )
            .join("") +
          '</div><div class="dialog-actions"><span>水果风味形态</span><div class="seg">' +
          button("fruit-form", "果泥", "fruit", fruit === "fruit" ? "selected" : "") +
          button("fruit-form", "鲜榨果汁", "juice", fruit === "juice" ? "selected" : "") +
          "</div></div>",
      );
      return;
    }
    if (id === "tongs") {
      category = "ice";
      page = 0;
      recipe.step = 1;
      drawer = "ingredients";
      render();
      return;
    }
    if (id === "strainer") {
      change(() => (recipe.strain = !recipe.strain));
      toast(recipe.strain ? "滤冰开启：冰块留在摇酒器中。" : "滤冰关闭：冰块随酒液进入杯中。");
      return;
    }
    if (id === "muddler") {
      if (!recipe.items.some((i) => D.byId[i.id].category === "fruit" || i.id === "mint")) {
        toast("请先加入果泥或薄荷。");
        return;
      }
      change(() => {
        recipe.muddled = true;
        invalidate();
      });
      audio("plop");
      toast("已轻轻捣压，让风味融入液体。");
    }
  }
  function step(n) {
    if ((n > 1 && !D.volume(recipe)) || (n > 2 && !recipe.served)) return;
    if (n === 4) {
      serve();
      return;
    }
    change(() => {
      recipe.step = n;
      if (n === 2) {
        recipe.progress = 0;
        recipe.served = false;
      }
    });
    drawer = n === 2 || n === 3 ? "tools" : "ingredients";
    render();
  }
  function undo(redo = false) {
    if (anim?.kind === "mix" || anim?.kind === "pour") return;
    const from = redo ? future : past,
      to = redo ? past : future;
    if (!from.length) return;
    to.push(copy(recipe));
    recipe = from.pop();
    anim = null;
    persist();
    render();
  }
  async function act(el) {
    const a = el.dataset.act,
      id = el.dataset.id;
    if ((anim?.kind === "mix" || anim?.kind === "pour") && !["sound", "fullscreen", "close"].includes(a))
      return;
    switch (a) {
      case "offline": offlinePanel(); break;
      case "offline-prepare": MoodOffline.prepare(); break;
      case "offline-update": MoodOffline.update(); break;
      case "offline-install": MoodOffline.install(); break;
      case "backup-export": exportBackup(); break;
      case "backup-import": $("#backup-file").click(); break;
      case "reveal-studio": go("studio");break;
      case "finish": finishModal();break;
      case "craft": change(()=>{recipe.craft=id;recipe.craftConfirmed=true;});finishModal();break;
      case "foam": change(()=>{recipe.foam=id;recipe.garnishes=G.arrange(recipe);});finishModal();break;
      case "smart-garnish": change(()=>recipe.garnishes=G.arrange(recipe));toast("已根据杯型与液面调整摆盘；可撤销或手动微调。");break;
      case "g-editor":modal("调整装饰",garnishEditor());break;
      case "garnish-page": garnishPage+=Number(id);render();break;
      case "fixed-detail": fixedTab="recipe";fixedDetail(id);break;
      case "fixed-tab": fixedTab=id;fixedDetail(seriesSelected.id);break;
      case "fixed-back": seriesModal();break;
      case "fixed-studio": chooseFixed(id);go("studio");break;
      case "fixed-collect": chooseFixed(id);save();workDetail(recipe.id);break;
      case "close":
      case "resume":
        dialog.close();
        break;
      case "menu":
        menu();
        break;
      case "home":
        go("menu");
        break;
      case "sound":
        sound();
        break;
      case "fullscreen":
        try {
          if (document.fullscreenElement) await document.exitFullscreen();
          else await document.documentElement.requestFullscreen();
        } catch {
          toast("可使用浏览器的全屏菜单。");
        }
        break;
      case "mode":
        chooseMode(id);
        break;
      case "fresh":
        startRecipe(D.fresh());
        break;
      case "continue":
        go(recipe.served && recipe.step === 4 ? "studio" : "lab");
        break;
      case "item":
        add(id);
        break;
      case "drawer":
        drawer = id;
        render();
        break;
      case "category":
        category = id;
        page = 0;
        if (recipe.step === 0) recipe.step = 1;
        render();
        break;
      case "item-page":
        page += Number(id);
        render();
        break;
      case "recipe-page":
        rpage += Number(id);
        render();
        break;
      case "next":
        next();
        break;
      case "step":
        step(Number(id));
        break;
      case "mix":
        mix(id);
        break;
      case "tool":
        tool(id);
        break;
      case "measure":
        amount = Number(id);
        dialog.close();
        render();
        break;
      case "fruit-form":
        fruit = id;
        tool("jigger");
        break;
      case "less":
      case "more":
      case "remove":
        change(() => {
          if (a === "remove") {
            recipe.items = recipe.items.filter((i) => i.id !== id);
            invalidate();
          } else adjust(id, (a === "more" ? 1 : -1) * (D.byId[id].unit === "ml" ? 5 : 1));
          rpage = Math.min(rpage, Math.max(0, Math.ceil(recipe.items.length / recipePageSize()) - 1));
        });
        break;
      case "undo":
        undo();
        break;
      case "redo":
        undo(true);
        break;
      case "g-remove":
        change(() => {
          recipe.garnishes.splice(selectedGarnish, 1);
          selectedGarnish = Math.max(0, selectedGarnish - 1);
        });
        if(dialog.open&&dialog.querySelector("#g-select"))modal("调整装饰",garnishEditor());
        break;
      case "mood-choice":
        answers[["mood", "color", "place", "taste"][moodStep]] = id;
        moodQuestion();
        break;
      case "mood-back":
        if (moodStep) {
          moodStep--;
          moodQuestion();
        } else dialog.close();
        break;
      case "mood-next":
        if (moodStep < 3) {
          moodStep++;
          moodQuestion();
        } else recommend();
        break;
      case "recommend-start":
        startRecipe(recipe);
        break;
      case "series-pick":
        seriesSelected = entries().find((e) => e.id === id);
        seriesModal();
        break;
      case "series-page":
        seriesPage += Number(id);
        seriesSelected = null;
        seriesModal();
        break;
      case "series-tab":
        seriesType = id;
        seriesPage = 0;
        seriesSelected = null;
        seriesModal();
        break;
      case "series-start":
        if(F.resolve(seriesSelected)){fixedDetail(seriesSelected.id);break;}
        startRecipe(S.make(seriesSelected, $("#series-zero").checked));
        break;
      case "collection":
        collection = true;
        seriesType = "personality";
        seriesPage = 0;
        seriesSelected = null;
        seriesModal();
        break;
      case "cellar":
        cellar();
        break;
      case "cellar-page":
        cellarPage += Number(id);
        cellar();
        break;
      case "work":
        workDetail(id);
        break;
      case "work-edit":
        recipe = clean(works.find((w) => w.id === id));
        go("studio");
        break;
      case "work-remake":
        startRecipe(works.find((w) => w.id === id));
        break;
      case "work-gift":
        recipe = clean(works.find((w) => w.id === id));
        giftForm();
        break;
      case "work-delete":
        modal(
          "删除这杯作品？",
          '<p class="help">将从私人酒藏中删除这杯作品。</p><div class="dialog-actions">' +
            button("delete-confirm", "删除作品", id, "primary") +
            button("cellar", "保留作品", "", "secondary") +
            "</div>",
        );
        break;
      case "delete-confirm":
        {
          const next = read(keys.cellar, []).filter((w) => w.id !== id);
          if (write(keys.cellar, next)) {
            works = next;
            cellar();
          }
        }
        break;
      case "edit":
        if(F.resolve(recipe)){fixedDetail(recipe.fixedId);break;}
        recipe.step = 3;
        go("lab");
        break;
      case "scene":
      case "ratio":
      case "template":
        change(() => (recipe[a] = id));
        break;
      case "save":
        save();
        break;
      case "export":
        el.disabled = true;
        await exportPoster();
        el.disabled = false;
        break;
      case "profile":
        profile();
        break;
      case "diary":
        diaryView();
        break;
      case "diary-add":
        diaryAdd();
        break;
      case "diary-confirm":
        {
          const date = $("#diary-date").value,
            mood = $("#diary-mood").value;
          if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            toast("请选择有效日期。");
            return;
          }
          const color = S.moods.find((m) => m.id === mood)?.color || "#c49760";
          diary = read(keys.diary, []).filter((e) => e.date !== date);
          diary.push({ date, mood, color, recipe: copy(recipe) });
          if (write(keys.diary, diary)) {
            month = date.slice(0, 7);
            diaryView();
          }
        }
        break;
      case "month":
        {
          let d = new Date(month + "-01T12:00:00");
          d.setMonth(d.getMonth() + Number(id));
          month = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
          diaryView();
        }
        break;
      case "diary-day":
        {
          const e = diary.find((d) => d.date === id);
          if (e) {
            recipe = clean(e.recipe);
            go("studio");
          } else toast("这一天尚未记录作品。");
        }
        break;
      case "gift-start":
      case "gift":
        giftForm();
        break;
      case "gift-new":
        {
          const r = D.fresh();
          r.mode = "gift";
          startRecipe(r);
        }
        break;
      case "gift-preview":
        previewGift();
        break;
      case "gift-link":
        giftLink();
        break;
      case "copy-link":
        try {
          await navigator.clipboard.writeText($("#share-url").value);
          toast("礼物链接已复制。");
        } catch {
          $("#share-url").select();
          toast("请选择并复制礼物链接。");
        }
        break;
      case "native-share":
        try {
          if (navigator.share)
            await navigator.share({ title: "赠予一杯 · Moodtail", url: $("#share-url").value });
          else {
            await navigator.clipboard.writeText($("#share-url").value);
            toast("礼物链接已复制。");
          }
        } catch (e) {
          if (e.name !== "AbortError") toast("请使用“复制链接”分享礼物。");
        }
        break;
      case "gift-file":
        el.disabled = true;
        await portableGift();
        el.disabled = false;
        break;
      case "open-gift":
        openGift();
        break;
    }
  }
  function stopHold() {
    if (!hold) return;
    clearTimeout(hold.timer);
    clearInterval(hold.interval);
    if (hold.started) {
      ignoreClick = performance.now() + 400;
      persist();
      render();
    }
    hold = null;
  }
  document.addEventListener("error",e=>{
    const img=e.target;if(!(img instanceof HTMLImageElement))return;
    const path=img.getAttribute("src");
    const art=MoodArt.all.find(a=>a.path===path||a.optimizedPath===path);
    if(art && !img.dataset.fallback){img.dataset.fallback="1";img.src=art.fallbackPath;return;}
    const entry=F.resolve(img.closest("[data-act=fixed-detail]")?.dataset.id);
    if(entry && !img.dataset.fallback){img.dataset.fallback="1";img.src=entry.image;return;}
    img.alt=(img.alt||"素材")+"暂未载入";img.classList.add("asset-missing");
  },true);
  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-act]");
    if (el && !(el.dataset.act === "item" && performance.now() < ignoreClick)) act(el);
  });
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest("[data-act=item]");
    if (!el || anim?.kind === "mix" || anim?.kind === "pour") return;
    const it = D.byId[el.dataset.id];
    if (it.unit !== "ml") return;
    const h = (hold = { id: it.id, x: e.clientX, y: e.clientY, started: false });
    h.timer = setTimeout(() => {
      if (hold !== h) return;
      checkpoint();
      h.started = true;
      const tick = () => {
        const before = copy(recipe);
        adjust(h.id, 2);
        persist();
        render();
        anim = { kind: "add", id: h.id, before, start: performance.now(), duration: 115 };
        draw();
      };
      tick();
      audio("pour");
      h.interval = setInterval(tick, 115);
    }, 450);
  });
  document.addEventListener("pointermove", (e) => {
    if (hold && !hold.started && Math.hypot(e.clientX - hold.x, e.clientY - hold.y) > 8) stopHold();
  });
  document.addEventListener("pointerup", stopHold);
  document.addEventListener("pointercancel", stopHold);
  window.addEventListener("blur", stopHold);
  document.addEventListener("dragstart", (e) => {
    const el = e.target.closest("[draggable=true]");
    if (!el) return;
    stopHold();
    e.dataTransfer.setData("text/moodtail", el.dataset.id);
  });
  document.addEventListener("focusout", () => (editing = null));
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (t.dataset.field || t.dataset.g) {
      if (editing !== t) {
        checkpoint();
        editing = t;
      }
      if(F.resolve(recipe) && ["name","note"].includes(t.dataset.field))return;
      if (t.dataset.field)
        recipe[t.dataset.field] =
          t.type === "checkbox" ? t.checked : t.type === "range" ? Number(t.value) : t.value;
      else if (recipe.garnishes[selectedGarnish])
        recipe.garnishes[selectedGarnish][t.dataset.g] = Number(t.value);
      persist();
      if (screen === "studio") paintPoster();
      else draw();
    }
  });
  document.addEventListener("change", (e) => {
    const t = e.target;
    if (t.id === "backup-file") { importBackup(t.files[0]); t.value=""; }
    if (t.id === "category") {
      category = t.value;
      page = 0;
      render();
    }
    if (t.id === "g-select") {
      selectedGarnish = Number(t.value);
      render();
      if(dialog.open)modal("调整装饰",garnishEditor());
    }
    if (t.id === "mood-zero") answers.zero = t.checked;
    if (t.id === "cellar-filter") {
      cellarFilter = t.value;
      cellarPage = 0;
      cellar();
    }
    if (t.dataset.sound) {
      settings[t.dataset.sound] = t.checked;
      write(keys.audio, settings);
      A.configure(settings);
    }
  });
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "z" && !e.target.matches("input,textarea,select")) {
      e.preventDefault();
      undo(e.shiftKey);
    }
  });
  document.addEventListener("pointerdown", () => A.configure(settings), { once: true });
  document.addEventListener("visibilitychange", () => {
    A.visibility(settings);
    if (document.hidden) {
      cancelAnimationFrame(frame);
      stopHold();
      if (anim) anim.paused = performance.now();
    } else {
      if (anim?.paused) anim.start += performance.now() - anim.paused;
      draw();
    }
  });
  window.addEventListener("resize", () => {
    if (screen !== "studio") draw();
  });
  window.addEventListener("moodglassready", () => draw());
  window.addEventListener("storage", (e) => {
    if (e.key === keys.cellar) works = read(keys.cellar, []);
  });
  window.addEventListener("hashchange", () => {
    const h = location.hash.slice(1);
    if (h.startsWith("gift=")) {
      receiveGift(h.slice(5));
      return;
    }
    const next = h === "lab" ? "lab" : h === "studio" && recipe.served ? "studio" : "menu";
    if (next !== screen && !anim && screen!=="reveal") {
      screen = next;
      render();
    }
  });
  const hash = location.hash.slice(1);
  if (hash === "lab") screen = "lab";
  if (hash === "studio" && recipe.served) screen = "studio";
  render();
  if (hash.startsWith("gift=")) receiveGift(hash.slice(5));
})();
