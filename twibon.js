/* 201FUL — Twibon WOW DAY: selfie / unggah foto + frame, diproses 100% di browser */
(function () {
  "use strict";

  var C = {
    navy: "#0A3876",
    navyDeep: "#082b5c",
    gold: "#D4A12E",
    cream: "#FBF3E4",
    coral: "#E8663D",
    white: "#ffffff",
    bunting: ["#F6894B", "#F9C43A", "#4CC79A", "#4AA8E8", "#9B6BE0", "#F07AAE"],
  };
  var DISPLAY = "Fredoka, 'Trebuchet MS', sans-serif";
  var BODY = "'Plus Jakarta Sans', system-ui, sans-serif";

  /* ---------------- Assets ---------------- */
  var assets = {};
  function loadImg(key, src) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { assets[key] = img; resolve(); };
      img.onerror = function () { resolve(); };
      img.src = src;
    });
  }

  /* ---------------- Drawing helpers ---------------- */
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function bunting(ctx, x0, x1, y, size, sag) {
    var n = Math.max(3, Math.round((x1 - x0) / (size * 1.08)));
    var step = (x1 - x0) / n;
    ctx.save();
    ctx.strokeStyle = "rgba(10,56,118,.55)";
    ctx.lineWidth = Math.max(2, size * 0.04);
    ctx.beginPath();
    ctx.moveTo(x0, y);
    ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y);
    ctx.stroke();
    for (var i = 0; i < n; i++) {
      var cx = x0 + step * (i + 0.5);
      var t = (cx - x0) / (x1 - x0);
      var cy = y + sag * 4 * t * (1 - t);
      var hw = step * 0.43;
      ctx.fillStyle = C.bunting[i % C.bunting.length];
      ctx.beginPath();
      ctx.moveTo(cx - hw, cy);
      ctx.lineTo(cx + hw, cy);
      ctx.lineTo(cx, cy + size * 0.95);
      ctx.closePath();
      ctx.shadowColor = "rgba(0,0,0,.12)";
      ctx.shadowBlur = size * 0.08;
      ctx.shadowOffsetY = size * 0.04;
      ctx.fill();
    }
    ctx.restore();
  }

  function sparkle(ctx, cx, cy, r, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - r);
    ctx.quadraticCurveTo(cx, cy, cx + r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + r);
    ctx.quadraticCurveTo(cx, cy, cx - r, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - r);
    ctx.fill();
    ctx.restore();
  }

  function heart(ctx, cx, cy, s, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.35);
    ctx.bezierCurveTo(cx - s * 0.9, cy - s * 0.2, cx - s * 0.45, cy - s * 0.85, cx, cy - s * 0.38);
    ctx.bezierCurveTo(cx + s * 0.45, cy - s * 0.85, cx + s * 0.9, cy - s * 0.2, cx, cy + s * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function font(weight, size, family) { return weight + " " + size + "px " + family; }

  /* Shrinks the font until the text fits maxW. Returns final size. */
  function fit(ctx, text, weight, size, family, maxW) {
    ctx.font = font(weight, size, family);
    while (size > 10 && ctx.measureText(text).width > maxW) {
      size -= 2;
      ctx.font = font(weight, size, family);
    }
    return size;
  }

  function spaced(ctx, text, x, y, spacing, align) {
    var chars = text.split("");
    var total = 0;
    chars.forEach(function (ch) { total += ctx.measureText(ch).width + spacing; });
    total -= spacing;
    var start = align === "center" ? x - total / 2 : align === "right" ? x - total : x;
    ctx.save();
    ctx.textAlign = "left";
    chars.forEach(function (ch) {
      ctx.fillText(ch, start, y);
      start += ctx.measureText(ch).width + spacing;
    });
    ctx.restore();
  }

  function wrapLines(ctx, text, maxW) {
    var words = text.split(" ");
    var lines = [];
    var line = "";
    words.forEach(function (w) {
      var test = line ? line + " " + w : w;
      if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
      else line = test;
    });
    if (line) lines.push(line);
    return lines;
  }

  function drawLogo(ctx, key, x, y, w) {
    var img = assets[key];
    if (!img) return 0;
    var h = w * (img.height / img.width);
    ctx.drawImage(img, x, y, w, h);
    return h;
  }

  function drawBadge(ctx, cx, cy, d, ring) {
    var img = assets.badge;
    if (ring) {
      ctx.save();
      ctx.fillStyle = C.white;
      ctx.shadowColor = "rgba(0,0,0,.18)";
      ctx.shadowBlur = d * 0.06;
      ctx.shadowOffsetY = d * 0.02;
      ctx.beginPath();
      ctx.arc(cx, cy, d / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.strokeStyle = C.gold;
      ctx.lineWidth = d * 0.035;
      ctx.beginPath();
      ctx.arc(cx, cy, d / 2 - d * 0.04, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (!img) return;
    var inner = ring ? d * 0.8 : d;
    var s = Math.min(inner / img.width, inner / img.height);
    var w = img.width * s, h = img.height * s;
    ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
  }

  function rainbowWord(ctx, text, cx, baseline, size) {
    ctx.save();
    ctx.font = font(700, size, DISPLAY);
    ctx.textAlign = "left";
    var colors = ["#F6894B", "#F9C43A", "#4CC79A", null, "#4AA8E8", "#9B6BE0", "#F07AAE", C.gold];
    var widths = text.split("").map(function (ch) { return ctx.measureText(ch).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + size * 0.02 * (text.length - 1);
    var x = cx - total / 2;
    text.split("").forEach(function (ch, i) {
      if (ch !== " ") {
        ctx.lineJoin = "round";
        ctx.lineWidth = size * 0.1;
        ctx.strokeStyle = C.white;
        ctx.strokeText(ch, x, baseline);
        ctx.fillStyle = colors[i % colors.length] || C.navy;
        ctx.fillText(ch, x, baseline);
      }
      x += widths[i] + size * 0.02;
    });
    ctx.restore();
  }

  function supportLine(name, fallback) {
    name = (name || "").trim();
    return name ? name + " dukung WOW DAY" : fallback;
  }

  /* ---------- Shared theme painters ---------- */

  function creamBack(ctx, f) {
    ctx.fillStyle = C.cream;
    ctx.fillRect(0, 0, f.w, f.h);
  }

  function photoCard(ctx, p, pad, radius) {
    ctx.save();
    ctx.shadowColor = "rgba(10,56,118,.22)";
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 12;
    ctx.fillStyle = C.white;
    rr(ctx, p.x - pad, p.y - pad, p.w + pad * 2, p.h + pad * 2, radius);
    ctx.fill();
    ctx.restore();
  }

  function coralPill(ctx, label, cx, cy, size) {
    ctx.save();
    ctx.font = font(700, size, DISPLAY);
    var sp = size * 0.14;
    var tw = ctx.measureText(label).width + sp * label.length;
    var h = size * 2;
    ctx.fillStyle = "#F48A5E";
    ctx.shadowColor = "rgba(10,56,118,.18)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 5;
    rr(ctx, cx - tw / 2 - size, cy - h / 2, tw + size * 2, h, h / 2); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = C.white;
    ctx.textBaseline = "middle";
    spaced(ctx, label, cx, cy + 1, sp, "center");
    ctx.restore();
  }

  function navyBack(ctx, f) {
    var g = ctx.createLinearGradient(0, 0, 0, f.h);
    g.addColorStop(0, "#0d3f86");
    g.addColorStop(1, C.navyDeep);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, f.w, f.h);
    ctx.save();
    ctx.strokeStyle = "rgba(255,255,255,.07)";
    ctx.lineWidth = 2;
    [180, 300, 420, 540, 660].forEach(function (r) {
      ctx.beginPath(); ctx.arc(f.w * 0.86, f.h * 0.38, r, 0, Math.PI * 2); ctx.stroke();
    });
    ctx.restore();
    sparkle(ctx, f.w - 105, f.h * 0.11, 34, C.gold);
    sparkle(ctx, 80, f.h * 0.47, 26, C.gold);
    sparkle(ctx, f.w - 80, f.h * 0.72, 22, "rgba(255,255,255,.8)");
    sparkle(ctx, 110, f.h * 0.26, 14, "rgba(255,255,255,.7)");
    var p = f.photo;
    ctx.save();
    rotateAround(ctx, p);
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    ctx.fillStyle = C.white;
    rr(ctx, p.x - 28, p.y - 28, p.w + 56, p.h + 28 + f.capH, 14);
    ctx.fill();
    ctx.restore();
  }

  function polaroidCaption(ctx, f) {
    var p = f.photo;
    ctx.save();
    rotateAround(ctx, p);
    ctx.fillStyle = C.navy;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var size = Math.round(f.capH * 0.38);
    ctx.font = font(600, size, DISPLAY);
    var cap = "Semua punya panggung";
    var cw = ctx.measureText(cap).width;
    var cy = p.y + p.h + f.capH / 2;
    ctx.fillText(cap, p.x + p.w / 2 - size * 0.5, cy);
    heart(ctx, p.x + p.w / 2 + cw / 2 + size * 0.1, cy + 2, size * 0.78, "#F07AAE");
    ctx.restore();
    tape(ctx, p.x + p.w / 2 - 90, p.y - 62, 180, 54, -4, "rgba(249,196,58,.92)");
  }

  function creamWaveFooter(ctx, f, top) {
    ctx.fillStyle = C.cream;
    ctx.beginPath();
    ctx.moveTo(0, top + 40);
    ctx.quadraticCurveTo(f.w / 2, top, f.w, top + 40);
    ctx.lineTo(f.w, f.h);
    ctx.lineTo(0, f.h);
    ctx.closePath();
    ctx.fill();
  }

  /* ---- Panggung (stage) theme, drawn procedurally so it fits any size ---- */
  function rand(seed) {
    var s = seed;
    return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function starFace(ctx, cx, cy, r, rot) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot || 0);
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5;
      var rad = i % 2 ? r * 0.5 : r;
      ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    }
    ctx.closePath();
    ctx.fillStyle = "#FFC83D";
    ctx.shadowColor = "rgba(0,0,0,.18)"; ctx.shadowBlur = r * 0.15; ctx.shadowOffsetY = r * 0.06;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineJoin = "round";
    ctx.lineWidth = r * 0.07;
    ctx.strokeStyle = "#E9A317";
    ctx.stroke();
    ctx.fillStyle = "#5a3a12";
    ctx.beginPath(); ctx.arc(-r * 0.2, -r * 0.05, r * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.2, -r * 0.05, r * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = r * 0.06;
    ctx.strokeStyle = "#5a3a12";
    ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = "rgba(240,122,174,.6)";
    ctx.beginPath(); ctx.arc(-r * 0.34, r * 0.12, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(r * 0.34, r * 0.12, r * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function curtain(ctx, f, L, mirror) {
    var cw = L.curtainW, top = 0, tieY = L.tieY, floorY = L.floorY;
    ctx.save();
    if (mirror) { ctx.translate(f.w, 0); ctx.scale(-1, 1); }
    var g = ctx.createLinearGradient(0, 0, cw, 0);
    for (var i = 0; i <= 8; i++) g.addColorStop(i / 8, i % 2 ? "#f0566b" : "#c41f3c");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.lineTo(cw, top);
    ctx.bezierCurveTo(cw * 0.98, tieY * 0.55, cw * 0.55, tieY * 0.88, cw * 0.6, tieY);
    ctx.bezierCurveTo(cw * 0.5, tieY + (floorY - tieY) * 0.35, cw * 0.95, floorY - 60, cw * 1.02, floorY);
    ctx.lineTo(0, floorY);
    ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.35)"; ctx.shadowBlur = 24; ctx.shadowOffsetX = 8;
    ctx.fill();
    ctx.shadowColor = "transparent";
    // tieback
    ctx.fillStyle = "#FFC94A";
    ctx.strokeStyle = "#D99A1E";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(cw * 0.5, tieY, cw * 0.4, 16, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#F2B233";
    rr(ctx, cw * 0.5 - 14, tieY + 14, 28, 70, 10); ctx.fill();
    ctx.restore();
  }

  function valance(ctx, f, L) {
    var vh = L.valanceH, n = 6, seg = f.w / n, depth = vh * 0.55;
    var g = ctx.createLinearGradient(0, 0, 0, vh + depth);
    g.addColorStop(0, "#b81c37");
    g.addColorStop(1, "#ee4b62");
    ctx.save();
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(f.w, 0);
    ctx.lineTo(f.w, vh);
    for (var i = n - 1; i >= 0; i--) ctx.quadraticCurveTo(seg * i + seg / 2, vh + depth * 2, seg * i, vh);
    ctx.closePath();
    ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.strokeStyle = "#FFC94A";
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(f.w, vh);
    for (var j = n - 1; j >= 0; j--) ctx.quadraticCurveTo(seg * j + seg / 2, vh + depth * 2, seg * j, vh);
    ctx.stroke();
    ctx.fillStyle = "#F2B233";
    for (var k = 0; k <= n; k++) { rr(ctx, seg * k - 12, vh - 6, 24, 54, 10); ctx.fill(); }
    ctx.restore();
  }

  function marquee(ctx, f, L) {
    var m = L.marquee;
    var x = (f.w - m.w) / 2;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.3)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    var g = ctx.createLinearGradient(0, m.y, 0, m.y + m.h);
    g.addColorStop(0, "#4774ee"); g.addColorStop(1, "#1f45c4");
    ctx.fillStyle = g;
    rr(ctx, x, m.y, m.w, m.h, 26); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.lineWidth = 10; ctx.strokeStyle = "#FFC94A";
    rr(ctx, x, m.y, m.w, m.h, 26); ctx.stroke();
    // bulbs
    var gap = 34, inset = 16;
    ctx.fillStyle = "#fffbe8";
    for (var bx = x + 30; bx <= x + m.w - 30; bx += gap) {
      ctx.beginPath(); ctx.arc(bx, m.y + inset, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(bx, m.y + m.h - inset, 5.5, 0, Math.PI * 2); ctx.fill();
    }
    // text
    var s = m.text;
    ctx.font = font(700, s * 0.62, DISPLAY);
    var probe = ctx.measureText("Semua Punya ").width;
    ctx.font = font(700, s, DISPLAY);
    probe += ctx.measureText("PANGGUNG!").width;
    if (probe > m.w - 90) s = s * (m.w - 90) / probe;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.font = font(700, s * 0.62, DISPLAY);
    var a = "Semua Punya ";
    var aw = ctx.measureText(a).width;
    ctx.font = font(700, s, DISPLAY);
    var b = "PANGGUNG!";
    var bw = ctx.measureText(b).width;
    var tx = f.w / 2 - (aw + bw) / 2;
    var ty = m.y + m.h / 2 + 3;
    ctx.font = font(700, s * 0.62, DISPLAY);
    ctx.fillStyle = "#FFD23F";
    ctx.fillText(a, tx, ty);
    ctx.font = font(700, s, DISPLAY);
    ctx.lineJoin = "round";
    ctx.lineWidth = s * 0.16;
    ctx.strokeStyle = "#F07A2A";
    ctx.strokeText(b, tx + aw, ty);
    ctx.fillStyle = C.white;
    ctx.fillText(b, tx + aw, ty);
    ctx.restore();
  }

  function stageFloor(ctx, f, L) {
    var y = L.floorY;
    ctx.save();
    ctx.fillStyle = "#F3A64A";
    ctx.fillRect(0, y, f.w, f.h - y);
    ctx.strokeStyle = "rgba(190,110,30,.45)";
    ctx.lineWidth = 3;
    var row = 0;
    for (var py = y + 46; py < f.h + 46; py += 46, row++) {
      ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(f.w, py); ctx.stroke();
      for (var px = (row % 2) * 90; px < f.w; px += 180) {
        ctx.beginPath(); ctx.moveTo(px, py - 46); ctx.lineTo(px, py); ctx.stroke();
      }
    }
    ctx.fillStyle = "#FFC94A";
    ctx.fillRect(0, y - 8, f.w, 18);
    ctx.fillStyle = "#fffbe8";
    for (var bx = 20; bx < f.w; bx += 44) { ctx.beginPath(); ctx.arc(bx, y + 1, 5, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }

  function photoLights(ctx, p) {
    ctx.save();
    ctx.strokeStyle = "#FFC94A";
    ctx.lineWidth = 14;
    ctx.strokeRect(p.x - 7, p.y - 7, p.w + 14, p.h + 14);
    ctx.fillStyle = "#fffbe8";
    var step = 46;
    for (var x = p.x; x <= p.x + p.w; x += step) {
      ctx.beginPath(); ctx.arc(x, p.y - 7, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    for (var y = p.y + step; y <= p.y + p.h; y += step) {
      ctx.beginPath(); ctx.arc(p.x - 7, y, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(p.x + p.w + 7, y, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function whitePill(ctx, text, cx, cy, size, deg, color) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(deg * Math.PI / 180);
    ctx.font = font(700, size, DISPLAY);
    var w = ctx.measureText(text).width + size * 1.6;
    var h = size * 1.9;
    ctx.fillStyle = C.white;
    ctx.shadowColor = "rgba(0,0,0,.2)"; ctx.shadowBlur = 10; ctx.shadowOffsetY = 4;
    rr(ctx, -w / 2, -h / 2, w, h, h / 2); ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 0, 2);
    ctx.restore();
  }

  function namePill(ctx, text, x, y, size, maxW) {
    ctx.save();
    var sz = fit(ctx, text, 700, size, BODY, maxW);
    ctx.font = font(700, sz, BODY);
    var tw = ctx.measureText(text).width;
    var h = sz * 2;
    ctx.fillStyle = "rgba(10,56,118,.9)";
    rr(ctx, x, y, tw + sz * 1.9, h, h / 2); ctx.fill();
    ctx.fillStyle = C.white;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x + sz * 0.95, y + h / 2 + 1);
    ctx.restore();
  }

  function panggungFrame(id, label, group, w, h, L) {
    return {
      id: id, label: label, group: group, w: w, h: h, L: L,
      photo: L.photo,
      back: function (ctx, f) {
        ctx.fillStyle = "#1d3f9a";
        ctx.fillRect(0, 0, f.w, f.h);
      },
      front: function (ctx, f, opt) {
        var p = f.photo;
        photoLights(ctx, p);
        bunting(ctx, p.x - 10, p.x + p.w + 10, p.y - 4, L.buntingSize, 12);
        var nm = (opt.name || "").trim();
        if (nm) namePill(ctx, nm + " dukung WOW DAY", p.x + 24, p.y + L.buntingSize + 30, L.nameSize, p.w - 48);
        stageFloor(ctx, f, L);
        // confetti on curtains
        var r = rand(7);
        var colors = C.bunting.concat(["#ffffff"]);
        curtain(ctx, f, L, false);
        curtain(ctx, f, L, true);
        for (var i = 0; i < 40; i++) {
          var side = i % 2;
          var cx = side ? f.w - r() * L.curtainW * 0.9 : r() * L.curtainW * 0.9;
          var cy = L.valanceH + r() * (L.floorY - L.valanceH - 40);
          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(r() * Math.PI);
          ctx.fillStyle = colors[i % colors.length];
          ctx.globalAlpha = 0.9;
          ctx.fillRect(-8, -4, 16, 8);
          ctx.restore();
        }
        valance(ctx, f, L);
        marquee(ctx, f, L);
        L.stars.forEach(function (s) { starFace(ctx, s[0], s[1], s[2], s[3]); });
        whitePill(ctx, "10 Desember 2026", L.pillL[0], L.pillL[1], L.pillSize, -4, "#1f45c4");
        whitePill(ctx, "@201ful", L.pillR[0], L.pillR[1], L.pillSize, 3, "#F07A2A");
        drawBadge(ctx, f.w / 2, L.badgeY, L.badgeD, false);
      },
    };
  }

  /* ---------------- Frames ---------------- */
  var FRAMES = [
    /* ===== STORY 9:16 ===== */
    {
      id: "story-poster",
      label: "Poster",
      group: "story",
      w: 1080,
      h: 1920,
      photo: { x: 0, y: 0, w: 1080, h: 1230, r: 0, rot: 0 },
      back: creamBack,
      front: function (ctx, f, opt) {
        // top gradient for legibility
        var g = ctx.createLinearGradient(0, 0, 0, 300);
        g.addColorStop(0, "rgba(10,56,118,.35)");
        g.addColorStop(1, "rgba(10,56,118,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, f.w, 300);
        bunting(ctx, -30, f.w + 30, 4, 84, 14);
        // logo card
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,.94)";
        ctx.shadowColor = "rgba(0,0,0,.15)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 6;
        rr(ctx, 52, 140, 290, 160, 26); ctx.fill();
        ctx.restore();
        drawLogo(ctx, "logo", 72, 158, 250);
        drawBadge(ctx, 930, 222, 190, true);
        // name pill over photo
        var line = supportLine(opt.name, "Aku dukung WOW DAY 2026");
        ctx.save();
        var sz = fit(ctx, line, 700, 34, BODY, 860);
        ctx.font = font(700, sz, BODY);
        var tw = ctx.measureText(line).width;
        ctx.fillStyle = "rgba(10,56,118,.9)";
        rr(ctx, 52, 1100, tw + 64, 70, 35); ctx.fill();
        ctx.fillStyle = C.white;
        ctx.textBaseline = "middle";
        ctx.fillText(line, 84, 1136);
        ctx.restore();
        // gold wave + cream panel
        ctx.save();
        ctx.fillStyle = C.gold;
        ctx.beginPath();
        ctx.moveTo(0, 1222);
        ctx.quadraticCurveTo(540, 1270, 1080, 1196);
        ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.cream;
        ctx.beginPath();
        ctx.moveTo(0, 1238);
        ctx.quadraticCurveTo(540, 1284, 1080, 1212);
        ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
        ctx.restore();
        ctx.save();
        ctx.fillStyle = C.coral;
        ctx.font = font(800, 30, BODY);
        ctx.textBaseline = "alphabetic";
        spaced(ctx, "WOW DAY • KAMIS, 10 DESEMBER 2026", 64, 1360, 5, "left");
        ctx.fillStyle = C.navy;
        ctx.font = font(700, 112, DISPLAY);
        ctx.fillText("Semua Punya", 60, 1490);
        ctx.fillText("Panggung!", 60, 1606);
        ctx.font = font(500, 34, BODY);
        ctx.fillStyle = "#24497f";
        var lines = wrapLines(ctx, "Sehari bersama anak-anak Down syndrome. Bermain, berkarya, dan bersinar bersama LP201.", 950);
        lines.forEach(function (l, i) { ctx.fillText(l, 64, 1680 + i * 48); });
        ctx.restore();
        // navy footer
        ctx.save();
        ctx.fillStyle = C.gold;
        ctx.beginPath();
        ctx.moveTo(0, 1808); ctx.quadraticCurveTo(540, 1772, 1080, 1808);
        ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.navy;
        ctx.beginPath();
        ctx.moveTo(0, 1822); ctx.quadraticCurveTo(540, 1786, 1080, 1822);
        ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
        ctx.fillStyle = C.white;
        ctx.font = font(800, 30, BODY);
        ctx.textBaseline = "middle";
        spaced(ctx, "ONE TEAM • ONE HEART • ONE LOVE", 540, 1868, 5, "center");
        ctx.restore();
      },
    },
    {
      id: "story-navy",
      label: "Navy Emas",
      group: "story",
      w: 1080,
      h: 1920,
      capH: 140,
      photo: { x: 170, y: 300, w: 740, h: 900, r: 6, rot: -2.5 },
      back: navyBack,
      front: function (ctx, f, opt) {
        drawLogo(ctx, "logoWhite", 64, 70, 250);
        ctx.save();
        ctx.fillStyle = C.gold;
        ctx.font = font(700, 30, BODY);
        ctx.textBaseline = "middle";
        spaced(ctx, "WOW DAY 2026", 1016, 128, 6, "right");
        ctx.restore();
        polaroidCaption(ctx, f);
        var nm = (opt.name || "").trim();
        ctx.save();
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = C.white;
        var lead = nm ? nm + " dukung" : "Aku dukung";
        var sz = fit(ctx, lead, 700, 76, DISPLAY, 940);
        ctx.font = font(700, sz, DISPLAY);
        ctx.fillText(lead, 540, 1478);
        ctx.fillStyle = "#F9C43A";
        ctx.font = font(700, 128, DISPLAY);
        ctx.fillText("WOW DAY!", 540, 1610);
        ctx.restore();
        creamWaveFooter(ctx, f, 1710);
        ctx.save();
        ctx.fillStyle = C.navy;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = font(700, 32, BODY);
        ctx.fillText("Kamis, 10 Desember 2026", 540, 1800);
        ctx.font = font(600, 28, BODY);
        ctx.fillStyle = "#24497f";
        ctx.fillText("Allianz Eco Park, Ancol  ·  @201ful", 540, 1852);
        ctx.restore();
      },
    },
    panggungFrame("story-panggung", "Panggung", "story", 1080, 1920, {
      photo: { x: 150, y: 360, w: 780, h: 1200, r: 0, rot: 0 },
      curtainW: 230, tieY: 1080, floorY: 1620, valanceH: 120,
      marquee: { y: 150, h: 150, w: 860, text: 92 },
      buntingSize: 48, nameSize: 32,
      badgeY: 1650, badgeD: 260,
      pillL: [230, 1800], pillR: [860, 1800], pillSize: 34,
      stars: [[90, 460, 62, -0.2], [990, 620, 54, 0.2], [110, 1700, 80, 0.1], [970, 1690, 80, -0.15], [985, 1100, 40, 0]],
    }),

    /* ===== POST SQUARE 1:1 ===== */
    {
      id: "square-ceria",
      label: "Ceria",
      group: "square",
      w: 1080,
      h: 1080,
      photo: { x: 120, y: 214, w: 840, h: 630, r: 26, rot: 0 },
      back: function (ctx, f) {
        creamBack(ctx, f);
        ctx.fillStyle = "rgba(74,168,232,.16)";
        ctx.beginPath(); ctx.arc(1030, 470, 220, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(249,196,58,.2)";
        ctx.beginPath(); ctx.arc(30, 760, 230, 0, Math.PI * 2); ctx.fill();
        photoCard(ctx, f.photo, 14, 38);
      },
      front: function (ctx, f, opt) {
        var p = f.photo;
        bunting(ctx, -20, f.w + 20, 4, 62, 8);
        drawLogo(ctx, "logo", 52, 84, 200);
        drawBadge(ctx, 960, 136, 150, true);
        coralPill(ctx, "SEMUA PUNYA PANGGUNG", 540, 150, 24);
        tape(ctx, p.x + 36, p.y - 18, 136, 42, -8, "rgba(76,199,154,.85)");
        tape(ctx, p.x + p.w - 172, p.y - 20, 136, 42, 6, "rgba(249,196,58,.9)");
        var nm = (opt.name || "").trim();
        var line = nm ? nm + " siap bersinar di" : "Ayo bersinar bersama di";
        ctx.save();
        ctx.fillStyle = C.navy;
        ctx.textAlign = "center";
        var sz = fit(ctx, line, 700, 32, BODY, 820);
        ctx.font = font(700, sz, BODY);
        ctx.fillText(line, 540, 906);
        ctx.restore();
        rainbowWord(ctx, "WOW DAY!", 540, 1000, 96);
        ctx.fillStyle = C.gold;
        ctx.fillRect(0, 1018, f.w, 6);
        ctx.fillStyle = C.navy;
        ctx.fillRect(0, 1024, f.w, 56);
        ctx.save();
        ctx.fillStyle = C.white;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = font(700, 24, BODY);
        ctx.fillText("Kamis, 10 Desember 2026  ·  Allianz Eco Park, Ancol  ·  @201ful", 540, 1053);
        ctx.restore();
      },
    },
    {
      id: "square-navy",
      label: "Navy Emas",
      group: "square",
      w: 1080,
      h: 1080,
      capH: 110,
      photo: { x: 270, y: 196, w: 540, h: 560, r: 6, rot: -2.5 },
      back: navyBack,
      front: function (ctx, f, opt) {
        drawLogo(ctx, "logoWhite", 56, 50, 200);
        ctx.save();
        ctx.fillStyle = C.gold;
        ctx.font = font(700, 26, BODY);
        ctx.textBaseline = "middle";
        spaced(ctx, "WOW DAY 2026", 1024, 96, 6, "right");
        ctx.restore();
        polaroidCaption(ctx, f);
        ctx.save();
        ctx.textBaseline = "alphabetic";
        var nm = (opt.name || "").trim();
        var lead = (nm ? nm + " dukung" : "Aku dukung") + " ";
        var tail = "WOW DAY!";
        var size = 60;
        ctx.font = font(700, size, DISPLAY);
        var total = ctx.measureText(lead).width + ctx.measureText(tail).width;
        if (total > 960) { size = Math.floor(size * 960 / total); ctx.font = font(700, size, DISPLAY); }
        var lw = ctx.measureText(lead).width;
        var sx = 540 - (lw + ctx.measureText(tail).width) / 2;
        ctx.fillStyle = C.white;
        ctx.fillText(lead, sx, 960);
        ctx.fillStyle = "#F9C43A";
        ctx.fillText(tail, sx + lw, 960);
        ctx.restore();
        creamWaveFooter(ctx, f, 990);
        ctx.save();
        ctx.fillStyle = C.navy;
        ctx.textBaseline = "middle";
        ctx.font = font(700, 24, BODY);
        ctx.fillText("Kamis, 10 Des 2026 · Allianz Eco Park, Ancol", 56, 1046);
        ctx.textAlign = "right";
        ctx.fillStyle = C.gold;
        ctx.fillText("@201ful", 1024, 1046);
        ctx.restore();
      },
    },
    panggungFrame("square-panggung", "Panggung", "square", 1080, 1080, {
      photo: { x: 160, y: 236, w: 760, h: 640, r: 0, rot: 0 },
      curtainW: 200, tieY: 620, floorY: 900, valanceH: 80,
      marquee: { y: 92, h: 116, w: 720, text: 70 },
      buntingSize: 40, nameSize: 26,
      badgeY: 935, badgeD: 190,
      pillL: [215, 1010], pillR: [865, 1010], pillSize: 28,
      stars: [[70, 300, 46, -0.2], [1010, 420, 40, 0.2], [78, 940, 58, 0.1], [1002, 930, 58, -0.15]],
    }),
  ];


  function tape(ctx, x, y, w, h, deg, color) {
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(deg * Math.PI / 180);
    ctx.fillStyle = color;
    ctx.shadowColor = "rgba(0,0,0,.12)"; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2;
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.restore();
  }

  function rotateAround(ctx, p) {
    if (!p.rot) return;
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    ctx.translate(cx, cy);
    ctx.rotate(p.rot * Math.PI / 180);
    ctx.translate(-cx, -cy);
  }

  /* ---------------- State ---------------- */
  var state = {
    frame: FRAMES[0],
    img: null, // HTMLImageElement | HTMLCanvasElement
    zoom: 1,
    ox: 0,
    oy: 0,
    name: "",
    live: false, // camera preview active
    facing: "user",
    stream: null,
  };

  var canvas = document.getElementById("twb-canvas");
  var ctx = canvas.getContext("2d");
  var wrap = document.getElementById("twb-wrap");
  var video = document.getElementById("twb-video");
  var hint = document.getElementById("twb-hint");
  var countEl = document.getElementById("twb-count");
  var flashEl = document.getElementById("twb-flash");
  var statusEl = document.getElementById("twb-status");
  var zoomEl = document.getElementById("twb-zoom");
  var nameEl = document.getElementById("twb-name");
  var fileEl = document.getElementById("twb-file");
  var camBtn = document.getElementById("twb-cam");
  var shootBtn = document.getElementById("twb-shoot");
  var flipBtn = document.getElementById("twb-flip");
  var camCloseBtn = document.getElementById("twb-cam-close");
  var photoActions = document.getElementById("twb-photo-actions");
  var camActions = document.getElementById("twb-cam-actions");
  var dlBtn = document.getElementById("twb-download");
  var shareBtn = document.getElementById("twb-share");
  var blankBtn = document.getElementById("twb-download-blank");
  var framesEl = document.getElementById("twb-frames");

  function setStatus(msg, ok) {
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("is-ok", !!ok);
  }

  /* ---------------- Rendering ---------------- */
  function coverRect(p, sw, sh, zoom, ox, oy) {
    var base = Math.max(p.w / sw, p.h / sh);
    var s = base * zoom;
    var dw = sw * s, dh = sh * s;
    return { x: p.x + (p.w - dw) / 2 + ox, y: p.y + (p.h - dh) / 2 + oy, w: dw, h: dh };
  }

  function clampOffset() {
    if (!state.img) return;
    var p = state.frame.photo;
    var sw = state.img.naturalWidth || state.img.width;
    var sh = state.img.naturalHeight || state.img.height;
    var base = Math.max(p.w / sw, p.h / sh) * state.zoom;
    var mx = Math.max(0, (sw * base - p.w) / 2);
    var my = Math.max(0, (sh * base - p.h) / 2);
    state.ox = Math.max(-mx, Math.min(mx, state.ox));
    state.oy = Math.max(-my, Math.min(my, state.oy));
  }

  function drawPlaceholder(c, p) {
    var g = c.createLinearGradient(p.x, p.y, p.x + p.w, p.y + p.h);
    g.addColorStop(0, "#dfe8f5");
    g.addColorStop(1, "#c9d7ec");
    c.fillStyle = g;
    c.fillRect(p.x, p.y, p.w, p.h);
    var cx = p.x + p.w / 2, cy = p.y + p.h / 2;
    var u = Math.min(p.w, p.h) / 10;
    c.save();
    c.fillStyle = "rgba(10,56,118,.35)";
    rr(c, cx - u * 1.3, cy - u * 1.15, u * 2.6, u * 1.8, u * 0.3); c.fill();
    rr(c, cx - u * 0.5, cy - u * 1.45, u, u * 0.5, u * 0.15); c.fill();
    c.fillStyle = "#dfe8f5";
    c.beginPath(); c.arc(cx, cy - u * 0.25, u * 0.55, 0, Math.PI * 2); c.fill();
    c.fillStyle = "rgba(10,56,118,.55)";
    c.font = font(600, Math.round(u * 0.55), DISPLAY);
    c.textAlign = "center";
    c.textBaseline = "top";
    c.fillText("Fotomu di sini", cx, cy + u * 1.0);
    c.restore();
  }

  function paint(c, frame, opts) {
    var p = frame.photo;
    c.save();
    c.clearRect(0, 0, frame.w, frame.h);
    frame.back(c, frame, opts);
    c.save();
    rotateAround(c, p);
    rr(c, p.x, p.y, p.w, p.h, p.r);
    c.clip();
    var src = opts.src;
    if (opts.blank) {
      // "mentahan": leave the photo slot transparent
      c.clearRect(-frame.w, -frame.h, frame.w * 3, frame.h * 3);
    } else if (src) {
      var sw = opts.sw, sh = opts.sh;
      var r = coverRect(p, sw, sh, opts.zoom || 1, opts.ox || 0, opts.oy || 0);
      if (opts.mirror) {
        c.translate(r.x + r.w, r.y);
        c.scale(-1, 1);
        c.drawImage(src, 0, 0, r.w, r.h);
      } else {
        c.drawImage(src, r.x, r.y, r.w, r.h);
      }
    } else {
      drawPlaceholder(c, p);
    }
    c.restore();
    frame.front(c, frame, opts);
    c.restore();
  }

  function render() {
    var f = state.frame;
    if (canvas.width !== f.w || canvas.height !== f.h) {
      canvas.width = f.w;
      canvas.height = f.h;
    }
    var opts = { name: state.name };
    if (state.live && video.videoWidth) {
      opts.src = video;
      opts.sw = video.videoWidth;
      opts.sh = video.videoHeight;
      opts.mirror = state.facing === "user";
    } else if (state.img) {
      opts.src = state.img;
      opts.sw = state.img.naturalWidth || state.img.width;
      opts.sh = state.img.naturalHeight || state.img.height;
      opts.zoom = state.zoom;
      opts.ox = state.ox;
      opts.oy = state.oy;
    }
    paint(ctx, f, opts);
  }

  var liveRaf = 0;
  function liveLoop() {
    render();
    if (state.live) liveRaf = requestAnimationFrame(liveLoop);
  }

  function sizeStage() {
    var f = state.frame;
    wrap.style.aspectRatio = f.w + " / " + f.h;
    wrap.style.maxWidth = "calc(72vh * " + (f.w / f.h).toFixed(4) + ")";
  }

  /* ---------------- Frame picker ---------------- */
  var GROUPS = [
    { id: "story", title: "Story", note: "9:16 · IG/WA Story" },
    { id: "square", title: "Post Square", note: "1:1 · feed Instagram" },
  ];

  function buildThumbs() {
    framesEl.innerHTML = "";
    GROUPS.forEach(function (g) {
      var head = document.createElement("p");
      head.className = "twb-group-title";
      head.innerHTML = "<strong></strong> <span></span>";
      head.firstChild.textContent = g.title;
      head.lastChild.textContent = g.note;
      var grid = document.createElement("div");
      grid.className = "twb-frames-grid twb-frames-grid--" + g.id;
      grid.setAttribute("role", "group");
      grid.setAttribute("aria-label", "Frame " + g.title);
      FRAMES.filter(function (f) { return f.group === g.id; }).forEach(function (f) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "twb-frame-btn";
        b.setAttribute("aria-pressed", String(f === state.frame));
        b.dataset.id = f.id;
        var tc = document.createElement("canvas");
        var scale = 300 / Math.max(f.w, f.h);
        tc.width = Math.round(f.w * scale);
        tc.height = Math.round(f.h * scale);
        var t = tc.getContext("2d");
        t.scale(scale, scale);
        paint(t, f, { name: "" });
        var span = document.createElement("span");
        span.textContent = f.label;
        b.appendChild(tc);
        b.appendChild(span);
        b.addEventListener("click", function () { selectFrame(f.id); showStage(); });
        grid.appendChild(b);
      });
      framesEl.appendChild(head);
      framesEl.appendChild(grid);
    });
  }

  function selectFrame(id) {
    var f = FRAMES.filter(function (x) { return x.id === id; })[0];
    if (!f) return;
    state.frame = f;
    state.zoom = 1;
    state.ox = 0;
    state.oy = 0;
    zoomEl.value = "1";
    Array.prototype.forEach.call(framesEl.querySelectorAll(".twb-frame-btn"), function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.id === id));
    });
    sizeStage();
    render();
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }

  /* ---------------- Photo input ---------------- */
  function setPhoto(img) {
    state.img = img;
    state.zoom = 1;
    state.ox = 0;
    state.oy = 0;
    zoomEl.value = "1";
    zoomEl.disabled = false;
    dlBtn.disabled = false;
    shareBtn.disabled = false;
    hint.hidden = false;
    setTimeout(function () { hint.hidden = true; }, 4500);
    render();
    showStage();
  }

  /* On narrow screens the preview sits above the controls: bring it into view. */
  function showStage() {
    var stage = document.getElementById("twb-stage");
    var r = stage.getBoundingClientRect();
    if (r.top < 70 || r.bottom > window.innerHeight) {
      var y = window.scrollY + r.top - 84;
      // if the card is taller than the screen, align its bottom (buttons) instead
      if (r.height > window.innerHeight - 100) y = window.scrollY + r.bottom - window.innerHeight + 16;
      window.scrollTo({ top: y, behavior: "smooth" });
    }
  }

  function downscale(src, sw, sh, max, mirror) {
    var s = Math.min(1, max / Math.max(sw, sh));
    var c = document.createElement("canvas");
    c.width = Math.round(sw * s);
    c.height = Math.round(sh * s);
    var x = c.getContext("2d");
    if (mirror) { x.translate(c.width, 0); x.scale(-1, 1); }
    x.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }

  fileEl.addEventListener("change", function () {
    var file = fileEl.files && fileEl.files[0];
    if (!file) return;
    if (!/^image\//.test(file.type)) { setStatus("File harus berupa gambar."); return; }
    stopCamera();
    var url = URL.createObjectURL(file);
    var img = new Image();
    img.onload = function () {
      setPhoto(downscale(img, img.naturalWidth, img.naturalHeight, 2400, false));
      URL.revokeObjectURL(url);
      setStatus("Foto siap. Geser & zoom untuk mengatur posisi.", true);
    };
    img.onerror = function () {
      URL.revokeObjectURL(url);
      setStatus("Foto tidak bisa dibuka. Coba format JPG atau PNG.");
    };
    img.src = url;
    fileEl.value = "";
  });

  /* ---------------- Camera ---------------- */
  function startCamera() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("Browser ini tidak mendukung kamera. Gunakan tombol “Unggah Foto”.");
      fileEl.setAttribute("capture", "user");
      fileEl.click();
      fileEl.removeAttribute("capture");
      return;
    }
    setStatus("Meminta izin kamera…", true);
    stopStream();
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: state.facing, width: { ideal: 1920 }, height: { ideal: 1920 } }, audio: false })
      .then(function (stream) {
        state.stream = stream;
        video.srcObject = stream;
        return video.play();
      })
      .then(function () {
        state.live = true;
        photoActions.hidden = true;
        camActions.hidden = false;
        setStatus("");
        cancelAnimationFrame(liveRaf);
        liveLoop();
        showStage();
      })
      .catch(function (err) {
        stopCamera();
        var denied = err && (err.name === "NotAllowedError" || err.name === "SecurityError");
        setStatus(denied
          ? "Izin kamera ditolak. Izinkan kamera di pengaturan browser, atau pakai “Unggah Foto”."
          : "Kamera tidak bisa dibuka. Pakai tombol “Unggah Foto”.");
      });
  }

  function stopStream() {
    if (state.stream) {
      state.stream.getTracks().forEach(function (t) { t.stop(); });
      state.stream = null;
    }
  }

  function stopCamera() {
    stopStream();
    state.live = false;
    cancelAnimationFrame(liveRaf);
    clearInterval(countTimer);
    countEl.hidden = true;
    shootBtn.disabled = false;
    photoActions.hidden = false;
    camActions.hidden = true;
    render();
  }

  var countTimer = 0;
  function shoot() {
    if (!state.live) return;
    shootBtn.disabled = true;
    var n = 3;
    countEl.textContent = n;
    countEl.hidden = false;
    countTimer = setInterval(function () {
      n -= 1;
      if (n > 0) { countEl.textContent = n; return; }
      clearInterval(countTimer);
      countEl.hidden = true;
      flashEl.classList.remove("is-on");
      void flashEl.offsetWidth;
      flashEl.classList.add("is-on");
      var snap = downscale(video, video.videoWidth, video.videoHeight, 2400, state.facing === "user");
      stopCamera();
      setPhoto(snap);
      setStatus("Cekrek! Geser & zoom bila perlu, lalu unduh.", true);
    }, 1000);
  }

  camBtn.addEventListener("click", startCamera);
  shootBtn.addEventListener("click", shoot);
  camCloseBtn.addEventListener("click", function () { stopCamera(); setStatus(""); });
  flipBtn.addEventListener("click", function () {
    state.facing = state.facing === "user" ? "environment" : "user";
    startCamera();
  });
  window.addEventListener("pagehide", stopStream);

  /* ---------------- Pan & zoom ---------------- */
  var pointers = {};
  var pinch = null;

  function toFrameDelta(dx, dy) {
    var rect = canvas.getBoundingClientRect();
    var k = state.frame.w / rect.width;
    dx *= k; dy *= k;
    var rot = (state.frame.photo.rot || 0) * Math.PI / 180;
    if (rot) {
      var c = Math.cos(-rot), s = Math.sin(-rot);
      return { x: dx * c - dy * s, y: dx * s + dy * c };
    }
    return { x: dx, y: dy };
  }

  function setZoom(z) {
    state.zoom = Math.max(1, Math.min(3, z));
    zoomEl.value = String(state.zoom);
    clampOffset();
    render();
  }

  wrap.addEventListener("pointerdown", function (e) {
    if (!state.img || state.live) return;
    wrap.setPointerCapture(e.pointerId);
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    wrap.classList.add("is-dragging");
    hint.hidden = true;
    var ids = Object.keys(pointers);
    if (ids.length === 2) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: state.zoom };
    }
  });
  wrap.addEventListener("pointermove", function (e) {
    var prev = pointers[e.pointerId];
    if (!prev) return;
    var ids = Object.keys(pointers);
    if (ids.length === 1) {
      var d = toFrameDelta(e.clientX - prev.x, e.clientY - prev.y);
      state.ox += d.x;
      state.oy += d.y;
      clampOffset();
      render();
    }
    pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (ids.length === 2 && pinch) {
      var a = pointers[ids[0]], b = pointers[ids[1]];
      setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d);
    }
  });
  function endPointer(e) {
    delete pointers[e.pointerId];
    if (Object.keys(pointers).length < 2) pinch = null;
    if (!Object.keys(pointers).length) wrap.classList.remove("is-dragging");
  }
  wrap.addEventListener("pointerup", endPointer);
  wrap.addEventListener("pointercancel", endPointer);
  wrap.addEventListener("wheel", function (e) {
    if (!state.img || state.live) return;
    e.preventDefault();
    setZoom(state.zoom * (e.deltaY < 0 ? 1.06 : 1 / 1.06));
  }, { passive: false });
  zoomEl.addEventListener("input", function () { setZoom(parseFloat(zoomEl.value)); });

  nameEl.addEventListener("input", function () {
    state.name = nameEl.value;
    if (!state.live) render();
  });

  /* ---------------- Export ---------------- */
  function exportBlob() {
    return new Promise(function (resolve) {
      render();
      canvas.toBlob(function (blob) { resolve(blob); }, "image/jpeg", 0.92);
    });
  }
  function fileName() { return "twibon-wowday-" + state.frame.id + ".jpg"; }

  dlBtn.addEventListener("click", function () {
    if (!state.img) return;
    exportBlob().then(function (blob) {
      if (!blob) { setStatus("Gagal membuat gambar. Coba lagi."); return; }
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = fileName();
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      setStatus("Tersimpan! Jangan lupa tag @201ful saat membagikan.", true);
      if (window.dataLayer) window.dataLayer.push({ event: "twibon_download", frame: state.frame.id });
    });
  });

  function saveBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
  }

  /* Frame mentahan: PNG transparan di area foto, tanpa perlu foto. */
  blankBtn.addEventListener("click", function () {
    var f = state.frame;
    var c = document.createElement("canvas");
    c.width = f.w;
    c.height = f.h;
    paint(c.getContext("2d"), f, { name: state.name, blank: true });
    c.toBlob(function (blob) {
      if (!blob) { setStatus("Gagal membuat frame. Coba lagi."); return; }
      saveBlob(blob, "frame-wowday-" + f.id + ".png");
      setStatus("Frame kosong tersimpan (PNG transparan). Tempel fotomu di bawahnya di Canva/CapCut/Twibbonize.", true);
      if (window.dataLayer) window.dataLayer.push({ event: "twibon_download_blank", frame: f.id });
    }, "image/png");
  });

  var canShareFiles = false;
  try {
    canShareFiles = !!(navigator.canShare && navigator.canShare({ files: [new File(["x"], "x.jpg", { type: "image/jpeg" })] }));
  } catch (e) {}
  if (canShareFiles) shareBtn.hidden = false;

  shareBtn.addEventListener("click", function () {
    if (!state.img) return;
    exportBlob().then(function (blob) {
      var file = new File([blob], fileName(), { type: "image/jpeg" });
      return navigator.share({
        files: [file],
        title: "Twibon WOW DAY",
        text: "Semua punya panggung! Aku dukung WOW DAY 10 Desember 2026 bersama @201ful.",
      });
    }).then(function () {
      if (window.dataLayer) window.dataLayer.push({ event: "twibon_share", frame: state.frame.id });
    }).catch(function () {});
  });

  /* ---------------- Init ---------------- */
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var loads = [
      "700 60px Fredoka", "600 60px Fredoka",
      "800 30px 'Plus Jakarta Sans'", "700 30px 'Plus Jakarta Sans'", "500 30px 'Plus Jakarta Sans'",
    ].map(function (f) { return document.fonts.load(f).catch(function () {}); });
    return Promise.race([
      Promise.all(loads),
      new Promise(function (r) { setTimeout(r, 2500); }),
    ]);
  }

  var initial = (location.hash || "").replace("#", "");
  if (FRAMES.some(function (f) { return f.id === initial; })) {
    state.frame = FRAMES.filter(function (f) { return f.id === initial; })[0];
  }
  sizeStage();

  Promise.all([
    loadImg("logo", "images/twibon/logo-201ful.png"),
    loadImg("logoWhite", "images/twibon/logo-201ful-putih.png"),
    loadImg("badge", "images/twibon/wowday-badge.webp"),
    fontsReady(),
  ]).then(function () {
    window.TWIBON = { frames: FRAMES, paint: paint };
    buildThumbs();
    selectFrame(state.frame.id);
  });
})();
