"use strict";
window.MoodPoster = (() => {
  const images = new Map(),
    D = MoodData;
  const serif = '"Songti SC","STSong","Baskerville",serif',
    sans = '"PingFang SC","Avenir Next",sans-serif';
  function load(path) {
    if (!images.has(path))
      images.set(
        path,
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = () => resolve(null);
          image.src = MoodRuntime.asset(path);
        }),
      );
    return images.get(path);
  }
  function cover(ctx, image, w, h) {
    const s = Math.max(w / image.width, h / image.height);
    ctx.drawImage(
      image,
      (w - image.width * s) / 2,
      (h - image.height * s) / 2,
      image.width * s,
      image.height * s,
    );
  }
  function wrap(ctx, value, width) {
    const lines=[]; let line="";
    for(const char of String(value||"")){
      if(char==="\n"){lines.push(line);line="";continue;}
      if(ctx.measureText(line+char).width>width && line){lines.push(line);line=char;}else line+=char;
    }
    if(line)lines.push(line);return lines;
  }
  function text(ctx, s, x, y, size, width, family = serif) {
    ctx.font = size + "px " + family;
    while (ctx.measureText(s).width > width && size > 16) ctx.font = --size + "px " + family;
    ctx.fillText(s, x, y);
  }
  async function fixedPaint(canvas,raw,width,current){
    const e=MoodFixed.resolve(raw),r=MoodFixed.migrate(raw),image=await load(e.image);
    if(!image)throw Error("成品图暂未载入");
    if(!current())return;
    const w=1080,h=Math.round(w*({"3:4":4/3,"1:1":1,"9:16":16/9}[r.ratio]||4/3));
    canvas.width=width;canvas.height=Math.round(width*h/w);
    const ctx=canvas.getContext("2d");ctx.scale(width/w,width/w);
    ctx.fillStyle="#160f0d";ctx.fillRect(0,0,w,h);
    const border=ctx.createLinearGradient(0,0,w,h);border.addColorStop(0,"#80592f");border.addColorStop(.5,"#e5c383");border.addColorStop(1,"#80592f");
    ctx.strokeStyle=border;ctx.lineWidth=1;ctx.strokeRect(32,32,w-64,h-64);
    ctx.fillStyle="#e6c590";ctx.font="36px "+serif;ctx.fillText("Moodtail",65,86);
    ctx.textAlign="right";ctx.font="19px "+sans;ctx.fillText(r.template==="identity"?e.tag+" · "+e.category:r.template==="gift"?"赠予一杯":"专属特调",w-65,82);
    ctx.textAlign="center";
    const gift=r.template==="gift"?r.gift:null;
    const caption=gift?.message||e.description;
    ctx.font="23px "+serif;const notes=wrap(ctx,caption,w-150).slice(0,6);
    ctx.font="19px "+sans;const ingredients=r.showRecipe?wrap(ctx,e.ingredients.map(i=>i.display.replace(/\bml\b/g,"毫升")).join(" · "),w-150):[];
    const detailsH=152+notes.length*30+ingredients.length*26+(r.showTags?33:0)+(gift?34:0);
    const pictureBottom=h-detailsH-68,availableH=Math.max(260,pictureBottom-110),scale=Math.min((w-100)/image.width,availableH/image.height);
    const iw=image.width*scale,ih=image.height*scale;
    ctx.drawImage(image,(w-iw)/2,110+(availableH-ih)/2,iw,ih);
    let y=pictureBottom+40;ctx.fillStyle="#f4e2c2";
    text(ctx,e.name,w/2,y,50,w-140);y+=43;
    ctx.font="20px "+sans;ctx.fillStyle="#cfb181";
    ctx.fillText(gift?"赠予 "+gift.recipient+" · 来自 "+gift.sender:(r.author?"珍藏者 "+r.author:"固定特调酒单")+(r.date?" · "+r.date:""),w/2,y);y+=34;
    ctx.font="23px "+serif;ctx.fillStyle="#eadbc2";
    for(const line of notes){ctx.fillText(line,w/2,y);y+=30;}
    if(r.showTags){ctx.font="19px "+sans;ctx.fillStyle="#cfb181";ctx.fillText(e.flavor,w/2,y+5);y+=33;}
    ctx.font="19px "+sans;ctx.fillStyle="#d5c8b6";
    for(const line of ingredients){ctx.fillText(line,w/2,y);y+=26;}
    ctx.font="14px "+sans;ctx.fillStyle="#aa9274";
    ctx.fillText(e.recipeNote,w/2,h-49);
  }
  async function paint(canvas, raw, width = 1440, current = () => true) {
    if(window.MoodFixed?.resolve(raw))return fixedPaint(canvas,raw,width,current);
    const r = { ...D.fresh(), ...raw },
      scene = D.scenes[r.scene] ? r.scene : "midnight",
      background = await load(
        scene === "midnight" ? "assets/bar-v2.webp" : "assets/studio/" + scene + ".webp",
      );
    await MoodGlass.ready(r);
    if (!current()) return;
    const w = 1080,
      h = Math.round(w * ({ "3:4": 4 / 3, "1:1": 1, "9:16": 16 / 9 }[r.ratio] || 4 / 3));
    canvas.width = width;
    canvas.height = Math.round((width * h) / w);
    const ctx = canvas.getContext("2d");
    ctx.scale(width / w, width / w);
    const bright = ["silk", "minimal", "golden"].includes(scene),
      ink = bright ? "#33251f" : "#f5e6cd",
      accent = bright ? "#76583b" : "#d6b47a";
    ctx.fillStyle = D.scenes[scene][2];
    ctx.fillRect(0, 0, w, h);
    if (background) cover(ctx, background, w, h);
    let shade = ctx.createLinearGradient(0, 0, 0, h);
    shade.addColorStop(0, bright ? "#fff8e040" : "#110d1650");
    shade.addColorStop(0.35, "#00000000");
    shade.addColorStop(0.7, bright ? "#f2e7d260" : "#0d0c0c7a");
    shade.addColorStop(1, bright ? "#efe4d7f0" : "#100f10f0");
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    if (scene === "blue") {
      ctx.save();
      ctx.globalAlpha = 0.11;
      ctx.strokeStyle = "#c8edff";
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.ellipse(w * 0.5, h * 0.57 + i * 9, 350 + i * 13, 14 + i * 2, -0.1, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = ink;
    ctx.textAlign = "left";
    ctx.font = "39px " + serif;
    ctx.fillText("Moodtail", 65, 82);
    ctx.textAlign = "right";
    ctx.font = "15px " + sans;

    ctx.textAlign = "center";
    const template = r.template || "signature",
      identity = (r.mode === "mood" ? window.MoodSeries.moods : window.MoodSeries?.[r.mode] || []).find((e) => e.id === r.seriesId),
      gift = r.gift || {};
    ctx.fillStyle = accent;
    ctx.font = "17px " + sans;
    ctx.fillText(
      template === "gift"
        ? (
            window.MoodSeries?.themes.find((t) => t.id === gift.theme)?.label || "赠予一杯"
          ).toUpperCase()
        : template === "identity"
          ? r.mode === "mood"
            ? "情绪特调"
            : "原创特调"
          : "你的专属特调",
      w / 2,
      137,
    );
    if (template === "identity") {
      ctx.font = "42px " + serif;
      ctx.fillText(identity?.code || "原创", w / 2, 191);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.ellipse(w / 2, h * 0.4, w * 0.3, w * 0.19, -0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
    const note = template === "gift" ? gift.message || r.note : r.note,
      recipeText = r.showRecipe
        ? r.items
            .map((i) => D.lineName(i) + " " + i.amount + " " + D.unitLabel(D.byId[i.id].unit))
            .concat(r.garnishes.map((g) => D.byId[g.id].en))
            .join(" · ")
        : "";
    ctx.font = "25px " + serif;
    let notes = wrap(ctx, note, w - 170);
    ctx.font = "17px " + sans;
    let recipes = wrap(ctx, recipeText, w - 160);
    const linesHeight =
        Math.min(6, notes.length) * 31 + Math.min(5, recipes.length) * 24 + (r.showTags ? 37 : 0),
      captionH = 150 + linesHeight,
      top = h - captionH - 34;
    const bottom = top - 35,
      size = Math.max(280, Math.min(w * 0.96, (bottom - 150) * 1.48)),
      rect = { x: w * (r.position || 0.5) - size / 2, y: bottom - size * 0.825, w: size, h: size };
    const drink =
      r.served && r.strain ? { ...r, items: r.items.filter((i) => D.byId[i.id].category !== "ice") } : r;
    const ground = ctx.createRadialGradient(w / 2, bottom, 20, w / 2, bottom, size * 0.25);
    ground.addColorStop(0, bright ? "#50372430" : "#00000070");
    ground.addColorStop(1, "#00000000");
    ctx.fillStyle = ground;
    ctx.save();
    ctx.translate(0, bottom);
    ctx.scale(1, 0.17);
    ctx.translate(0, -bottom);
    ctx.fillRect(w / 2 - size * 0.3, bottom - size * 0.3, size * 0.6, size * 0.6);
    ctx.restore();
    ctx.save();
    ctx.translate(0, bottom);
    ctx.scale(1, -0.18);
    ctx.translate(0, -bottom);
    ctx.globalAlpha = bright ? 0.11 : 0.16;
    MoodGlass.draw(ctx, drink, rect, { time: 1.7 });
    ctx.restore();
    MoodGlass.draw(ctx, drink, rect, { time: 1.7 });
    ctx.fillStyle = ink;
    let y = top + 25;
    text(ctx, r.name || "我的特调", w / 2, y, template === "signature" ? 59 : 52, w - 140);
    y += 46;
    ctx.font = "italic 24px " + serif;
    ctx.fillStyle = accent;
    ctx.fillText(
      template === "gift"
        ? "赠予 " + (gift.recipient || "你") + " · 来自 " + (gift.sender || r.author || "一位朋友")
        : "创作者 " + (r.author || "你") + (r.date ? " · " + r.date : ""),
      w / 2,
      y,
    );
    y += 35;
    ctx.font = "25px " + serif;
    ctx.fillStyle = ink;
    for (const line of notes.slice(0, 6)) {
      ctx.fillText(line, w / 2, y);
      y += 31;
    }
    if (r.showTags) {
      ctx.fillStyle = accent;
      ctx.font = "17px " + sans;
      ctx.fillText(D.tags(r).join("    /    "), w / 2, y + 4);
      y += 37;
    }
    ctx.font = "17px " + sans;
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.8;
    for (const line of recipes.slice(0, 5)) {
      ctx.fillText(line, w / 2, y);
      y += 24;
    }
    ctx.globalAlpha = 1;
  }
  return { paint };
})();
