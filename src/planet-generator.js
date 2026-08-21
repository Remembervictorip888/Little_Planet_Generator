/* ============================================================================
 * planet-generator.js — 星球生成器（可复用独立模块）
 * ----------------------------------------------------------------------------
 * 功能（全部内建，零依赖、纯矢量、离线可用）：
 *   • 三档脸谱：svg 表情脸（眼/眉/嘴/泪/腮红）| emoji 脸（类型 emoji 居中）| 无脸
 *   • 6 种情绪（smile/happy/laugh/cry/angry/sleepy）+ 8 种动作
 *     （float/bob/bounce/sway/pulse/tremble/sad/none）+ speed/faceColor/face 可配置
 *   • 动画默认全开：整星浮动/弹跳等 + 星环慢旋 + 月亮轻晃 + 星点闪烁 +
 *     角落 emoji 弹跳 + 球体高光（shine）+ 腮红（blush）+ 星星 twinkle
 *   • 互动层：点击「噗叽」挤压；svg 表情脸星球点击后随机换表情 2s 彩蛋
 *   • 无障碍：prefers-reduced-motion 自动降级为温和漂浮（尊重系统设置）
 *
 * 用法（HTML 中引入后调用；本注释不含任何关闭标签，可安全内联）：
 *   1) 引入文件：script src="planet-generator.js"
 *   2) PlanetGen.configure({ planets: { "INTJ":"深空孤星 🌑", ... } });  // 必填：类型→名字+emoji
 *   3) PlanetGen.injectCSS();          // 注入动画关键帧（一次即可）
 *   4) PlanetGen.attachInteractions(); // 全局点击互动（squish + 表情彩蛋）
 *   5) el.innerHTML = PlanetGen.planetSVG("INTJ", 104, "小明", "兴奋", { emotion:"happy" });
 *   6) el.innerHTML += PlanetGen.planetMini("ENFP", 44, "小明");
 *
 *   opt 参数（planetSVG / planetMini 第五参）：
 *     { emotion:"happy"|"smile"|"laugh"|"cry"|"angry"|"sleepy",
 *       motion:"float"|"bob"|"bounce"|"sway"|"pulse"|"tremble"|"sad"|"none",
 *       speed:1,            // 动作节奏倍率
*   face:"auto"|"svg"|"chibi"|"emoji"|"none"|false,  // 脸谱强制模式
 *       faceColor:"#231A4D" }              // 表情描边色
 *   脸谱 auto 规则：size>=46 → svg 表情脸；32~45 → chibi 简笔脸；<32 → 无脸
 * ========================================================================== */
(function (global) {
  "use strict";

  /* ---------------- 可配置项 ---------------- */
  var PLANET = {};              // { "INTJ":"深空孤星 🌑", ... } — 由 configure 注入
  var CUSTOM_TYPES = {};        // { "MARS": { hue:10, group:"SP", ring:true, moon:false } }
  var FACE_COLOR = "#231A4D";
  var _pid = 0;

  function configure(cfg) {
    cfg = cfg || {};
    if (cfg.planets) Object.assign(PLANET, cfg.planets);
    if (cfg.customTypes) Object.assign(CUSTOM_TYPES, cfg.customTypes);
    if (cfg.faceColor) FACE_COLOR = cfg.faceColor;
  }

  /* ---------------- 基础 ---------------- */
  function planetEmoji(t) {
    var m = (PLANET[t] || "").match(/\p{Extended_Pictographic}/u);
    return m ? m[0] : "🪐";
  }
  function escAttr(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  function planetHue(t, name, opt) {
    opt = opt || {};
    // Custom type hue override
    if (CUSTOM_TYPES[t] && opt.colorMode !== "mono") {
      return CUSTOM_TYPES[t].hue;
    }
    var g = getGroup(t);
    var base = { NT: 262, NF: 322, SJ: 168, SP: 18 }[g] || 262;
    if (opt.colorMode === "mono") {
      var monoHue = opt.hue != null ? opt.hue : [262, 322, 168, 18][Math.abs(opt.seed != null ? opt.seed : 0) % 4];
      return ((monoHue % 360) + 360) % 360;
    }
    var shift = t[3] === "J" ? -10 : 12;
    var h = (base + shift + (t[0] === "E" ? 8 : 0) + 360) % 360;
    if (name && name !== "访客") {
      var s = 0; for (var i = 0; i < name.length; i++) s = (s * 31 + name.charCodeAt(i)) >>> 0;
      h = (h + (s % 24) - 12 + 360) % 360;
    }
    if (opt.seed != null) h = (h + ((opt.seed % 13) - 6) + 360) % 360;
    return h;
  }

  /* 气质地表质感（轻微、不抢表情）：NT 星云斑 / NF 气态横纹 / SJ 陨石坑；脸区（x 34~66, y 38~70）禁画元素 */
  function planetSurface(grp, h, seed) {
    var useLCG = !(seed === undefined || seed === null);
    seed = useLCG ? Math.abs(seed) : -1;
    function lcg(i) { return ((seed * (i + 1) * 9301 + 49297) % 233280) / 233280; }
    var ok = function (x, y) { return !(x >= 34 && x <= 66 && y >= 38 && y <= 70); };
    var s = "";
    if (grp === "NT") {
      var nt = [
        { cx:28, cy:40, r:13, hOff:0,   op:.28, sat:60, lig:82 },
        { cx:72, cy:66, r:11, hOff:70,  op:.24, sat:55, lig:80 },
        { cx:64, cy:30, r:8,  hOff:140, op:.22, sat:55, lig:84 }
      ];
      for (var i = 0; i < nt.length; i++) {
        var e = nt[i];
        if (useLCG) {
          var cx2 = Math.round(e.cx + (lcg(i*2) - 0.5) * 24);
          var cy2 = Math.round(e.cy + (lcg(i*2+1) - 0.5) * 24);
          if (!ok(cx2, cy2)) continue;
          s += '<circle cx="' + cx2 + '" cy="' + cy2 + '" r="' + (e.r + (lcg(i*2+2) - 0.5) * 6).toFixed(1) + '" fill="hsl(' + ((h + e.hOff) % 360) + ',' + (e.sat + lcg(i*2+3) * 10).toFixed(0) + '%,' + (e.lig + lcg(i*2+4) * 8).toFixed(0) + '%)" opacity="' + Math.max(0.12, Math.min(0.45, e.op + (lcg(i*2+5) - 0.5) * 0.14)).toFixed(2) + '"/>';
        } else if (ok(e.cx, e.cy)) {
          s += '<circle cx="' + e.cx + '" cy="' + e.cy + '" r="' + e.r + '" fill="hsl(' + ((h + e.hOff) % 360) + ',' + e.sat + '%,' + e.lig + '%)" opacity="' + e.op.toFixed(2) + '"/>';
        }
      }
    } else if (grp === "NF") {
      if (useLCG) {
        var y1 = Math.round(30 + (lcg(0) - 0.5) * 12);
        var y2 = Math.round(76 + (lcg(1) - 0.5) * 12);
        var w1 = Math.round(7 + (lcg(2) - 0.5) * 4);
        var w2 = Math.round(9 + (lcg(3) - 0.5) * 4);
        var op1 = Math.max(0.15, Math.min(0.45, 0.30 + (lcg(4) - 0.5) * 0.14)).toFixed(2);
        var op2 = Math.max(0.15, Math.min(0.45, 0.28 + (lcg(5) - 0.5) * 0.14)).toFixed(2);
        s += '<path d="M18 ' + y1 + 'Q50 ' + (y1 - 6) + ' 82 ' + y1 + '" fill="none" stroke="hsl(' + h + ',55%,72%)" stroke-width="' + w1 + '" opacity="' + op1 + '"/>';
        s += '<path d="M18 ' + y2 + 'Q50 ' + (y2 + 6) + ' 82 ' + y2 + '" fill="none" stroke="hsl(' + h + ',50%,62%)" stroke-width="' + w2 + '" opacity="' + op2 + '"/>';
      } else {
        s += '<path d="M18 30Q50 24 82 30" fill="none" stroke="hsl(' + h + ',55%,72%)" stroke-width="7" opacity=".3"/>';
        s += '<path d="M18 76Q50 82 82 76" fill="none" stroke="hsl(' + h + ',50%,62%)" stroke-width="9" opacity=".28"/>';
      }
    } else if (grp === "SJ") {
      var sj = [
        { cx:32, cy:32, r:5.5, r2:1.4, cx2:30.5, cy2:30.5, op:.5, op2:.7 },
        { cx:70, cy:42, r:4,   r2:1.2, cx2:69,   cy2:41,   op:.45,op2:.6 },
        { cx:62, cy:74, r:3.5, r2:0,   cx2:0,    cy2:0,    op:.4, op2:0 }
      ];
      for (var j = 0; j < sj.length; j++) {
        var e2 = sj[j];
        if (useLCG) {
          var cx3 = Math.round(e2.cx + (lcg(j*3) - 0.5) * 20);
          var cy3 = Math.round(e2.cy + (lcg(j*3+1) - 0.5) * 20);
          if (!ok(cx3, cy3)) continue;
          s += '<circle cx="' + cx3 + '" cy="' + cy3 + '" r="' + (e2.r + (lcg(j*3+2) - 0.5) * 3).toFixed(1) + '" fill="hsl(' + h + ',30%,36%)" opacity="' + Math.max(0.2, Math.min(0.65, e2.op + (lcg(j*3+3) - 0.5) * 0.2)).toFixed(2) + '"/>';
          if (e2.r2 > 0) {
            s += '<circle cx="' + (cx3 - 1.5 + lcg(j*3+4) * 3).toFixed(1) + '" cy="' + (cy3 - 1.5 + lcg(j*3+5) * 3).toFixed(1) + '" r="' + (e2.r2 + (lcg(j*3+6) - 0.5) * 0.8).toFixed(1) + '" fill="hsl(' + h + ',40%,84%)" opacity="' + Math.max(0.3, Math.min(0.85, e2.op2 + (lcg(j*3+7) - 0.5) * 0.2)).toFixed(2) + '"/>';
          }
        } else {
          if (ok(e2.cx, e2.cy)) {
            s += '<circle cx="' + e2.cx + '" cy="' + e2.cy + '" r="' + e2.r + '" fill="hsl(' + h + ',30%,36%)" opacity="' + e2.op.toFixed(2) + '"/>';
            if (e2.r2 > 0) s += '<circle cx="' + e2.cx2 + '" cy="' + e2.cy2 + '" r="' + e2.r2 + '" fill="hsl(' + h + ',40%,84%)" opacity="' + e2.op2.toFixed(2) + '"/>';
          }
        }
      }
      // Dust dots (always present, no face-zone check needed for tiny dots)
      if (useLCG) {
        s += '<circle cx="' + (24 + lcg(10) * 8).toFixed(1) + '" cy="' + (64 + lcg(11) * 8).toFixed(1) + '" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/>';
        s += '<circle cx="' + (76 - lcg(12) * 8).toFixed(1) + '" cy="' + (26 + lcg(13) * 8).toFixed(1) + '" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/>';
        s += '<circle cx="' + (40 + lcg(14) * 8).toFixed(1) + '" cy="' + (80 - lcg(15) * 8).toFixed(1) + '" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/>';
      } else {
        s += '<circle cx="24" cy="64" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/><circle cx="76" cy="26" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/><circle cx="40" cy="80" r="1" fill="hsl(' + h + ',40%,84%)" opacity=".4"/>';
      }
    }
    return s;
  }

  /* ---------------- 情绪 ↔ 动作映射 ---------------- */
  var STATE_EMO = Object.freeze({ 平静: "smile", 兴奋: "happy", 疲惫: "sleepy", 压力: "angry" });
  var EMO_MOTION = Object.freeze({ smile: "float", happy: "bob", laugh: "bounce", cry: "sad", angry: "tremble", sleepy: "sway" });
  function stateToEmotion(state) { return STATE_EMO[state] || "smile"; }
  function emotionToMotion(e) { return EMO_MOTION[e] || "float"; }

  /* chibi 简笔脸：emoji 渲染不可靠的兜底（默认 32~45px），粗线条大眼小嘴，小尺寸也可读 */
  function planetChibiFace(c, delay) {
    delay = parseFloat(delay) || 0;
    return '<g class="pf-face" style="animation:pf-settle .7s ease-out ' + delay.toFixed(2) + 's both;transform-box:fill-box;transform-origin:center">'
      + '<g class="pf-eyes" style="animation:pf-blink 3.6s ease-in-out ' + (delay + 1.1).toFixed(2) + 's infinite;transform-box:fill-box;transform-origin:center">'
      + '<circle cx="40" cy="55.5" r="5.2" fill="' + c + '"/><circle cx="60" cy="55.5" r="5.2" fill="' + c + '"/>'
      + '</g>'
      + '<path d="M39 67Q50 75 61 67" fill="none" stroke="' + c + '" stroke-width="3.6" stroke-linecap="round"/>'
      + '<circle cx="33.5" cy="62.5" r="4.2" fill="#FF9AAF" opacity=".5"/><circle cx="66.5" cy="62.5" r="4.2" fill="#FF9AAF" opacity=".5"/>'
      + '</g>';
  }

  /* ---------------- 表情层 ---------------- */
  function planetFace(emo, c, delay) {
    delay = parseFloat(delay) || 0;
    var eye =
      emo === "happy" ? '<path d="M37.5 57.5Q40 53.5 42.5 57.5" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/><path d="M57.5 57.5Q60 53.5 62.5 57.5" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/>'
      : emo === "laugh" ? '<path d="M38.5 55Q41 58.5 43.5 55" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/><path d="M56.5 55Q59 58.5 61.5 55" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/>'
      : emo === "cry" ? '<path d="M38 54Q41 58 44 54" stroke="' + c + '" fill="none" stroke-width="2.5" stroke-linecap="round"/><path d="M56 54Q59 58 62 54" stroke="' + c + '" fill="none" stroke-width="2.5" stroke-linecap="round"/>'
      : emo === "angry" ? '<path d="M38 58.5L44 55" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/><path d="M62 58.5L56 55" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"/>'
      : emo === "sleepy" ? '<path d="M38 57L44 57" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/><path d="M56 57L62 57" stroke="' + c + '" stroke-width="2.5" stroke-linecap="round"/>'
      : '<circle cx="41" cy="56" r="3" fill="' + c + '"/><circle cx="59" cy="56" r="3" fill="' + c + '"/>';
    var brow = emo === "angry" ? '<path d="M35.5 50.5L44.5 53.5M64.5 50.5L55.5 53.5" stroke="' + c + '" stroke-width="2.8" stroke-linecap="round"/>' : "";
    var mouth =
      emo === "happy" ? '<path d="M41 65Q50 75.5 59 65Z" fill="' + c + '"/>'
      : emo === "laugh" ? '<ellipse cx="50" cy="68" rx="6" ry="6.8" fill="' + c + '"/><path d="M50 68.8Q52.8 67.4 50 66.2Q47.2 67.4 50 68.8Z" fill="#FF9AAF"/>'
      : emo === "cry" ? '<path d="M41 71.5Q50 62.5 59 71.5" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/>'
      : emo === "angry" ? '<path d="M42 69.5L46 67.8L50 69.5L54 67.8L58 69.5" stroke="' + c + '" fill="none" stroke-width="2.4" stroke-linejoin="round"/>'
      : emo === "sleepy" ? '<path d="M42 69.5Q50 66 58 69.5" stroke="' + c + '" fill="none" stroke-width="2.4" stroke-linecap="round"/>'
      : '<path d="M41 66Q50 73 59 66" stroke="' + c + '" fill="none" stroke-width="2.6" stroke-linecap="round"/>';
    var tears = emo === "cry" ? '<circle class="pf-tear" cx="38" cy="59.5" r="2" fill="#8ED6FF" style="animation:pf-tear 1.9s linear ' + delay.toFixed(2) + 's infinite"/><circle class="pf-tear" cx="62" cy="59.5" r="2" fill="#8ED6FF" style="animation:pf-tear 1.9s linear ' + (delay + 0.65).toFixed(2) + 's infinite"/>' : "";
    var blush = (emo === "cry" || emo === "angry") ? "" : '<circle cx="34.5" cy="63" r="3.8" fill="#FF9AAF" opacity=".5"/><circle cx="65.5" cy="63" r="3.8" fill="#FF9AAF" opacity=".5"/>';
    return '<g class="pf-face" style="animation:pf-settle .7s ease-out ' + delay.toFixed(2) + 's both;transform-box:fill-box;transform-origin:center">'
      + '<g class="pf-eyes" style="animation:pf-blink 3.6s ease-in-out ' + (delay + 1.1).toFixed(2) + 's infinite;transform-box:fill-box;transform-origin:center">' + eye + '</g>'
      + brow
      + '<g class="pf-mouth">' + mouth + '</g>'
      + tears
      + blush
      + '</g>';
  }

  /* ---------------- 辅助函数 ---------------- */
  function getGroup(t) {
    if (CUSTOM_TYPES[t]) return CUSTOM_TYPES[t].group;
    return t[1] === "N" ? (t[2] === "T" ? "NT" : "NF") : (t[3] === "J" ? "SJ" : "SP");
  }

  /* ---------------- 主生成器 ---------------- */
  function planetSVG(t, size, name, state, opt) {
    if (!t || t.length < 4) throw new Error("PlanetGen.planetSVG: invalid type code \"" + t + "\"");
    size = size || 120;
    opt = opt || {};
    var frameBg = opt.frameBg !== false;
    var emo = opt.emotion || stateToEmotion(state);
    var mot = opt.motion || emotionToMotion(emo);
    var spd = opt.speed || 1;
    var h = planetHue(t, name, opt);
    var em = planetEmoji(t);
    var uid = t + "_" + (++_pid);
    var c1 = "hsl(" + h + ",78%,74%)", c2 = "hsl(" + h + ",62%,46%)", c3 = "hsl(" + h + ",60%,24%)";
    var faceC = opt.faceColor || FACE_COLOR;
    var mood = { 平静: [h, 0.30], 兴奋: [(h + 330) % 360, 0.45], 疲惫: [(h + 210) % 360, 0.18], 压力: [(h + 12) % 360, 0.55] }[state] || [h, 0.30];
    var seed = t.charCodeAt(0) + t.charCodeAt(1) * 3 + t.charCodeAt(2) * 7 + t.charCodeAt(3) * 13;
    var dur = ((3.2 + (seed % 4) * 0.7) / spd).toFixed(2);
    var delay = (seed % 5) * 0.55 / spd;  // number, NOT string — .toFixed(2) only at string sites
    var ds = delay.toFixed(2);
    var faceMode = opt.face === "svg" || opt.face === "emoji" || opt.face === "chibi" || opt.face === "none" || opt.face === false ? opt.face : (size >= 46 ? "svg" : (size >= 32 ? "chibi" : "none"));
    var stars = "";
    for (var i = 0; i < 16; i++) {
      var r = ((seed * (i + 3) * 9301 + 49297) % 233280) / 233280;
      var sx = (r * 100).toFixed(1);
      var sy = (((seed * (i + 5)) % 233280) / 233280 * 100).toFixed(1);
      var sr = (0.3 + (i % 4) / 8).toFixed(2);
      var op = (0.35 + ((seed >> i) & 7) / 20).toFixed(2);
      stars += '<circle cx="' + sx + '" cy="' + sy + '" r="' + sr + '" fill="#fff" opacity="' + op + '" style="animation:pf-twinkle ' + (2.2 + (i % 4) * 0.5) + 's ease-in-out ' + ((i % 5) * 0.45).toFixed(2) + 's infinite"/>';
    }
    var ct = CUSTOM_TYPES[t];
    var ring = ct ? !!ct.ring : t[3] === "J";
    var moon = ct ? !!ct.moon : t[2] === "F";
    var ringSvg = ring ? '<g class="pf-ring" style="animation:pf-ringspin 26s linear ' + ds + 's infinite;transform-box:fill-box;transform-origin:center"><ellipse cx="50" cy="54" rx="46" ry="14" fill="none" stroke="' + c1 + '" stroke-width="3" opacity=".85"/><ellipse cx="50" cy="54" rx="46" ry="14" fill="none" stroke="' + c3 + '" stroke-width="1" opacity=".4"/></g>' : "";
    var moonSvg = moon ? '<g style="animation:pf-ebob 3.4s ease-in-out ' + ((delay + 1.6) % 3).toFixed(2) + 's infinite;transform-box:fill-box;transform-origin:center"><circle cx="80" cy="30" r="7" fill="hsl(' + ((h + 40) % 360) + ',60%,80%)"/><circle cx="77" cy="27" r="2" fill="hsl(' + ((h + 40) % 360) + ',50%,58%)"/></g>' : "";
    var extra = "";
    var grp = getGroup(t);
    if (grp === "NT") extra += '<circle cx="20" cy="20" r="3" fill="hsl(' + ((h + 60) % 360) + ',70%,82%)" style="animation:pf-twinkle 2.4s ease-in-out ' + ds + 's infinite"/><circle cx="88" cy="80" r="2.4" fill="hsl(' + ((h + 120) % 360) + ',70%,84%)" style="animation:pf-twinkle 3.1s ease-in-out ' + ((delay + 1.2) % 3).toFixed(2) + 's infinite"/>';
    else if (grp === "NF") extra += '<path d="M15 13l1.6 4.4L21 19l-4.4 1.6L15 25l-1.6-4.4L9 19l4.4-1.6z" fill="#FFE27A" opacity=".9" style="animation:pf-twinkle 2.6s ease-in-out ' + ds + 's infinite"/><path d="M85 70l1.2 3.3L89.5 74.5l-3.3 1.2L85 79l-1.2-3.3L81.5 74.5l3.3-1.2z" fill="#FFE27A" opacity=".7" style="animation:pf-twinkle 3.4s ease-in-out ' + ((delay + 1.5) % 3).toFixed(2) + 's infinite"/>';
    else if (grp === "SJ") extra += '<g class="pf-ring" style="animation:pf-ringspin 38s linear ' + ds + 's infinite;transform-box:fill-box;transform-origin:center"><ellipse cx="50" cy="54" rx="49" ry="15.5" fill="none" stroke="' + c1 + '" stroke-width="1.2" opacity=".35"/></g>';
    else extra += '<path d="M14 86 Q34 72 62 56" fill="none" stroke="hsl(' + ((h + 40) % 360) + ',80%,70%)" stroke-width="5" stroke-linecap="round" opacity=".5"/>';
    var spRing = grp === "SP" ? '<g transform="rotate(-18 50 54)" style="animation:pf-ringspin 38s linear ' + ds + 's infinite;transform-box:fill-box;transform-origin:center"><ellipse cx="50" cy="54" rx="48" ry="13" fill="none" stroke="hsl(' + h + ',60%,75%)" stroke-width="1.6" opacity=".4"/><ellipse cx="50" cy="54" rx="48" ry="13" fill="none" stroke="hsl(' + h + ',50%,55%)" stroke-width=".8" opacity=".25"/></g><circle cx="78" cy="32" r="5" fill="hsl(' + ((h + 40) % 360) + ',55%,76%)" style="animation:pf-ebob 3.6s ease-in-out ' + ((delay + 1.3) % 3).toFixed(2) + 's infinite;transform-box:fill-box;transform-origin:center"/><circle cx="76.5" cy="30.5" r="1.4" fill="hsl(' + ((h + 40) % 360) + ',45%,55%)"/>' : "";
    var surface = opt.surface !== "off" && size >= 40 ? ('<g clip-path="url(#sf' + uid + ')">' + planetSurface(grp, h, opt.seed) + '</g>') : "";
    var crescent = opt.surface !== "off" ? '<path d="M50 22 A32 32 0 0 1 50 86 A26 26 0 0 0 50 22 Z" fill="#000" opacity=".18"/>' : "";
    var moveStyle = mot && mot !== "none" ? ('animation:pf-' + mot + ' ' + dur + 's ease-in-out ' + ds + 's infinite;') : "";
    var shine = '<ellipse cx="39" cy="42" rx="9" ry="5.2" fill="#fff" opacity=".32" transform="rotate(-25 39 42)"/>';
    var faceHtml =
      faceMode === "svg" ? planetFace(emo, faceC, delay)
      : faceMode === "chibi" ? planetChibiFace(faceC, delay)
      : faceMode === "emoji" ? '<g class="pf-face"><circle cx="50" cy="56" r="24" fill="#fff" opacity=".1" style="animation:pf-halo 2.8s ease-in-out ' + ds + 's infinite"/><text x="50" y="62" font-size="30" text-anchor="middle" style="animation:pf-ebob 2.2s ease-in-out ' + ds + 's infinite;transform-box:fill-box;transform-origin:center">' + em + '</text></g>'
      : "";
    var cornerEmoji = faceMode === "emoji" ? "" : '<text x="84" y="90" font-size="22" text-anchor="middle" style="animation:pf-ebob 2.8s ease-in-out ' + ((delay + 0.8) % 4).toFixed(2) + 's infinite;transform-box:fill-box;transform-origin:center">' + em + '</text>';
    var label = (name ? name + " · " : "") + t + " Planet";
    return '<svg class="pf-card" role="img" aria-label="' + escAttr(label) + '" data-t="' + escAttr(t) + '" data-size="' + size + '" data-name="' + escAttr(name) + '" data-state="' + escAttr(state) + '" data-emotion="' + escAttr(emo) + '" data-motion="' + escAttr(mot) + '" data-face="' + faceMode + '" viewBox="0 0 100 100" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg">'
      + '<defs>'
      + '<radialGradient id="pg' + uid + '" cx="38%" cy="34%" r="75%"><stop offset="0" stop-color="' + c1 + '"/><stop offset=".6" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c3 + '"/></radialGradient>'
      + '<radialGradient id="gl' + uid + '" cx="50%" cy="50%" r="50%"><stop offset=".55" stop-color="hsl(' + mood[0] + ',80%,62%)" stop-opacity="' + mood[1] + '"/><stop offset="1" stop-color="hsl(' + mood[0] + ',80%,62%)" stop-opacity="0"/></radialGradient>'
      + (opt.surface !== "off" && size >= 40 ? ('<clipPath id="sf' + uid + '"><circle cx="50" cy="54" r="32"/></clipPath>') : "")
      + '</defs>'
      + (frameBg ? '<rect width="100" height="100" rx="22" fill="#0E0B2E"/>' : '')
      + stars
      + '<g class="pf-move" style="transform-box:fill-box;transform-origin:center;' + moveStyle + '">'
      + '<circle cx="50" cy="54" r="47" fill="url(#gl' + uid + ')"/>'
      + extra + ringSvg + spRing
      + '<circle cx="50" cy="54" r="32" fill="url(#pg' + uid + ')"/>'
      + surface + crescent
      + shine + moonSvg
      + faceHtml
      + cornerEmoji
      + '</g></svg>';
  }

  /* 行内迷你星球（贴类型名旁） */
  function planetMini(t, px, name, opt) {
    px = px || 22;
    return planetSVG(t, px, name, undefined, opt);
  }

  /* ---------------- 动画关键帧（单一真相） ---------------- */
  var PF_CSS =
    ".pf-move,.pf-face,.pf-eyes{transform-box:fill-box;transform-origin:center;will-change:transform}"
    + "@keyframes pf-float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-6px) rotate(-1.5deg)}}"
    + "@keyframes pf-bob{0%,100%{transform:translateY(0)}30%{transform:translateY(-7px) rotate(-3deg)}70%{transform:translateY(1px) rotate(2deg)}}"
    + "@keyframes pf-bounce{0%,100%{transform:translateY(0)}25%{transform:translateY(-9px) scale(1.05,.95)}55%{transform:translateY(0) scale(.97,1.03)}75%{transform:translateY(-4px)}}"
    + "@keyframes pf-sway{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}"
    + "@keyframes pf-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}"
    + "@keyframes pf-tremble{0%,100%{transform:translate(0,0)}20%{transform:translate(-1.6px,-1px)}40%{transform:translate(1.6px,1px)}60%{transform:translate(-1px,1.4px)}80%{transform:translate(1px,-1.4px)}}"
    + "@keyframes pf-sad{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(4px) rotate(2deg)}}"
    + "@keyframes pf-settle{0%{transform:scale(.92)}100%{transform:scale(1)}}"
    + "@keyframes pf-blink{0%,90%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}}"
    + "@keyframes pf-tear{0%{opacity:.85;transform:translate(0,0)}60%{opacity:.9}100%{opacity:0;transform:translate(-2px,15px)}}"
    + "@keyframes pf-twinkle{0%,100%{opacity:.9}50%{opacity:.25}}"
    + "@keyframes pf-ebob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.5px)}}"
    + "@keyframes pf-halo{0%,100%{opacity:.08;transform:scale(1)}50%{opacity:.28;transform:scale(1.15)}}"
    + "@keyframes pf-ringspin{from{transform:rotate(-20deg)}to{transform:rotate(340deg)}}"
    + "@keyframes pf-squish{0%{transform:scale(1)}30%{transform:scale(.86,1.14)}60%{transform:scale(1.12,.92)}100%{transform:scale(1)}}"
    + ".pf-card{transition:transform .22s cubic-bezier(.34,1.56,.64,1)}.pf-card:hover{transform:scale(1.06)}"
    + ".pf-move.pf-squish{animation:pf-squish .32s cubic-bezier(.34,1.56,.64,1) !important}"
    + "@media (prefers-reduced-motion:reduce){.pf-move{animation:pf-float 5.5s ease-in-out 0s infinite!important}.pf-face{animation:pf-settle .8s ease-out 0s both!important}.pf-eyes{animation:pf-blink 9s ease-in-out 2s infinite!important}.pf-tear{animation:none!important}}";

  function injectCSS() {
    try {
      if (!document.getElementById("pf-css")) {
        var st = document.createElement("style");
        st.id = "pf-css";
        st.textContent = PF_CSS;
        document.head.appendChild(st);
      }
    } catch (e) {
      if (typeof console !== "undefined") console.warn("PlanetGen.injectCSS:", e);
    }
  }

  /* ---------------- 互动层（squish + 表情彩蛋） ---------------- */
  var _pendingEgg = null;
  function _pfSquish(node) {
    var m = node ? node.querySelector(".pf-move") : null;
    if (m) {
      m.classList.remove("pf-squish");
      void m.offsetWidth;
      m.classList.add("pf-squish");
      setTimeout(function () { m.classList.remove("pf-squish"); }, 360);
    }
  }
  function _pfRerender(card, opts) {
    var t = card.getAttribute("data-t");
    if (!t) return card;
    var size = parseInt(card.getAttribute("data-size") || "120", 10);
    var name = card.getAttribute("data-name") || "";
    var state = card.getAttribute("data-state") || null;
    var frag = document.createElement("div");
    frag.innerHTML = planetSVG(t, size, name, state, opts);
    var svg = frag.firstChild;
    card.replaceWith(svg);
    return svg;
  }
  function attachInteractions() {
    if (attachInteractions._done) return;
    attachInteractions._done = true;
    document.addEventListener("click", function (e) {
      var card = e.target.closest(".pf-card");
      if (!card) return;
      _pfSquish(card);
      if (card.hasAttribute("data-no-egg")) return;   // 页面可加 data-no-egg 关掉彩蛋
      if (card.getAttribute("data-face") !== "svg") return; // 彩蛋仅 svg 表情脸
      // 清除前一组 pending timer，防止快速点击重叠
      if (_pendingEgg) { _pendingEgg.forEach(function (id) { clearTimeout(id); }); _pendingEgg = null; }
      var curEmo = card.getAttribute("data-emotion") || "smile";
      var pool = ["happy", "laugh", "cry", "angry", "sleepy", "smile"].filter(function (x) { return x !== curEmo; });
      var rnd = pool[Math.floor(Math.random() * pool.length)];
      var motion = card.getAttribute("data-motion") || null;
      var node = card;
      var t1 = setTimeout(function () { node = _pfRerender(node, { emotion: rnd, motion: motion || undefined }); _pfSquish(node); }, 380);
      var t2 = setTimeout(function () { _pfRerender(node, { emotion: curEmo, motion: motion || undefined }); }, 2380);
      _pendingEgg = [t1, t2];
    });
  }

  /* ---------------- PNG 导出（浏览器环境） ---------------- */
  function planetToPNG(t, size, name, state, opt) {
    return new Promise(function (resolve, reject) {
      try {
        var svgStr = planetSVG(t, size, name, state, opt);
        var blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        var url = URL.createObjectURL(blob);
        var img = new Image();
        img.onload = function () {
          var canvas = document.createElement("canvas");
          canvas.width = size || 120;
          canvas.height = size || 120;
          var ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(url);
          resolve(canvas.toDataURL("image/png"));
        };
        img.onerror = function () {
          URL.revokeObjectURL(url);
          reject(new Error("SVG to PNG conversion failed"));
        };
        img.src = url;
      } catch (e) { reject(e); }
    });
  }

  function planetDownload(t, size, name, state, opt, filename) {
    filename = filename || ("planet-" + t + "-" + Date.now() + ".png");
    return planetToPNG(t, size, name, state, opt).then(function (dataUrl) {
      var a = document.createElement("a");
      a.href = dataUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  }

  /* ---------------- 动画控制实例 ---------------- */
  function create(container, t, size, name, state, opt) {
    var el = typeof container === "string" ? document.querySelector(container) : container;
    if (!el) throw new Error("PlanetGen.create: container not found");
    var currentOpts = Object.assign({}, opt);
    var destroyed = false;
    var svg = null;

    function render() {
      el.innerHTML = planetSVG(t, size, name, state, currentOpts);
      svg = el.querySelector("svg");
    }

    render();

    return {
      element: svg,
      setEmotion: function (emo) {
        currentOpts.emotion = emo;
        if (!destroyed) render();
      },
      setMotion: function (mot) {
        currentOpts.motion = mot;
        if (!destroyed) render();
      },
      setOptions: function (opts) {
        Object.assign(currentOpts, opts);
        if (!destroyed) render();
      },
      pause: function () {
        if (!destroyed && svg) {
          var move = svg.querySelector(".pf-move");
          if (move) move.style.animationPlayState = "paused";
        }
      },
      resume: function () {
        if (!destroyed && svg) {
          var move = svg.querySelector(".pf-move");
          if (move) move.style.animationPlayState = "running";
        }
      },
      destroy: function () {
        destroyed = true;
        el.innerHTML = "";
        svg = null;
      }
    };
  }

  /* ---------------- 导出 ---------------- */
  var PlanetGen = {
    configure: configure,
    injectCSS: injectCSS,
    attachInteractions: attachInteractions,
    planetSVG: planetSVG,
    planetMini: planetMini,
    planetToPNG: planetToPNG,
    planetDownload: planetDownload,
    create: create,
    planetFace: planetFace,
    planetSurface: planetSurface,
    planetChibiFace: planetChibiFace,
    stateToEmotion: stateToEmotion,
    emotionToMotion: emotionToMotion,
    planetHue: planetHue,
    planetEmoji: planetEmoji,
    getGroup: getGroup,
    PF_CSS: PF_CSS,
    PLANET: PLANET,
    CUSTOM_TYPES: CUSTOM_TYPES,
  };

  if (typeof module !== "undefined" && module.exports) module.exports = PlanetGen;
  global.PlanetGen = PlanetGen;
})(typeof window !== "undefined" ? window : globalThis);
