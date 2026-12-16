(function (root) {
  'use strict';
  var TICK = 0.05, PD = 2, MARGIN = 0.08, FLOOR = 12.3;
  function heightOf(c, V) {
    var h = 0;
    for (var i = 0; i < c.segs.length; i++) {
      var sh = c.segs[i][0], sw = c.segs[i][1], sv = sh * sw;
      if (V >= sv - 1e-12 && i < c.segs.length - 1) { V -= sv; h += sh; } else return h + V / sw;
    }
    return h;
  }
  function volAt(c, H) {
    var v = 0, h = H;
    for (var i = 0; i < c.segs.length; i++) {
      var sh = c.segs[i][0], sw = c.segs[i][1];
      if (h >= sh && i < c.segs.length - 1) { v += sh * sw; h -= sh; } else return v + h * sw;
    }
    return v;
  }
  function cupX(c, t) { return c.amp ? c.cx + c.amp * Math.sin(2 * Math.PI * t / c.per + c.ph) : c.cx; }
  function prep(L) {
    L.D = L.D || 4; L.fy = L.fy || 1.0;
    L.cups.forEach(function (c) {
      var R = 0, cap = 0, mw = 0;
      c.segs.forEach(function (s) { R += s[0]; cap += s[0] * s[1]; if (s[1] > mw) mw = s[1]; });
      c.R = R; c.cap = cap; c.maxw = mw; c.top = c.segs[c.segs.length - 1][1]; c.leak = c.leak || 0;
      c.y = c.y || FLOOR; c.Vt = volAt(c, c.T);
    });
    var streams = [{ x: L.fx, y0: L.fy, share: 1, delay: L.D, trail: [] }];
    var plates = (L.plates || []).slice().sort(function (a, b) { return a.y - b.y; });
    plates.forEach(function (p) {
      var next = [];
      streams.forEach(function (st) {
        if (st.x >= p.x0 && st.x <= p.x1 && st.y0 < p.y) {
          var trail = st.trail.concat([{ x: st.x, y0: st.y0, y1: p.y }]);
          if (p.type === 'split') {
            next.push({ x: p.x0 - 0.12, y0: p.y, share: st.share / 2, delay: st.delay + PD, trail: trail });
            next.push({ x: p.x1 + 0.12, y0: p.y, share: st.share / 2, delay: st.delay + PD, trail: trail });
          } else {
            var mid = (p.x0 + p.x1) / 2;
            next.push({ x: st.x < mid ? p.x0 - 0.12 : p.x1 + 0.12, y0: p.y, share: st.share, delay: st.delay + PD, trail: trail });
          }
        } else next.push(st);
      });
      streams = next;
    });
    L.streams = streams; L.maxDelay = 0;
    streams.forEach(function (s) { if (s.delay > L.maxDelay) L.maxDelay = s.delay; });
    L.need = L.need || 4;
    return L;
  }
  function catchCup(L, st, t) {
    var best = -1, bt = 1e9;
    for (var i = 0; i < L.cups.length; i++) {
      var c = L.cups[i], top = c.y - c.R;
      if (top < st.y0 + 0.2) continue;
      if (Math.abs(cupX(c, t) - st.x) <= c.top / 2 - MARGIN && top < bt) { bt = top; best = i; }
    }
    return best;
  }
  function startState(L) {
    var h = []; for (var i = 0; i < L.maxDelay + 3; i++) h.push(0);
    return { t: 0, V: L.cups.map(function () { return 0; }), hist: h, run: 0, status: 'playing', reason: null, over: -1,
      crossed: L.cups.map(function () { return false; }), floor: 0, wasted: 0 };
  }
  function heights(L, s) { return L.cups.map(function (c, i) { return heightOf(c, s.V[i]); }); }
  function advance(L, s, hold) {
    if (s.status !== 'playing') return [];
    var ev = [], t = s.t; hold = hold ? 1 : 0;
    s.hist.unshift(hold); if (s.hist.length > 24) s.hist.pop();
    var arr = L.cups.map(function () { return 0; });
    for (var k = 0; k < L.streams.length; k++) {
      var st = L.streams[k];
      if (s.hist[st.delay]) {
        var amt = L.F * st.share, ci = catchCup(L, st, t);
        if (ci >= 0) arr[ci] += amt; else { s.floor += amt; ev.push({ k: 'floor', x: st.x, y: FLOOR + 0.3 }); }
      }
    }
    var ok = true;
    for (var i = 0; i < L.cups.length; i++) {
      var c = L.cups[i];
      if (arr[i] > 0) { s.V[i] += arr[i]; ev.push({ k: 'fill', cup: i }); }
      if (c.leak && s.V[i] > 0) { s.V[i] -= Math.min(s.V[i], c.leak); ev.push({ k: 'leak', cup: i }); }
      var H = heightOf(c, s.V[i]);
      if (H > c.R + 1e-9) { s.status = 'fail'; s.reason = 'over'; s.over = i; ev.push({ k: 'over', cup: i }); }
      var good = H >= c.T - 1e-9 && H <= c.R + 1e-9;
      if (good && !s.crossed[i]) ev.push({ k: 'cross', cup: i });
      s.crossed[i] = good;
      if (!good) ok = false;
    }
    s.t = t + 1;
    if (s.status === 'fail') { ev.push({ k: 'dead' }); return ev; }
    s.run = ok ? s.run + 1 : 0;
    var quiet = true; for (var q = 0; q <= L.maxDelay; q++) if (s.hist[q]) { quiet = false; break; }
    if (s.run >= L.need && quiet) { s.status = 'win'; ev.push({ k: 'win' }); }
    return ev;
  }
  function clone(L, s) { return { t: s.t, V: s.V.slice(), hist: s.hist.slice(0, L.maxDelay + 3), run: s.run, status: s.status, reason: s.reason, over: s.over, crossed: s.crossed.slice(), floor: 0, wasted: 0 }; }
  // 松手后水位会停在哪里（教学提示用）
  function predict(L, s) {
    var c = clone(L, s);
    for (var i = 0; i < L.maxDelay + 2 && c.status === 'playing'; i++) advance(L, c, 0);
    return { h: heights(L, c), status: c.status };
  }
  function score(L, s) {
    var sc = 0;
    for (var i = 0; i < L.cups.length; i++) {
      var c = L.cups[i], H = heightOf(c, s.V[i]), mid = (c.T + c.R) / 2;
      sc += H < c.T ? (c.T - H) * 2 : Math.abs(H - mid) * 0.6;
    }
    return sc;
  }
  function hash(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  // 光束搜索：每 g 个 tick 决定一次「按住/松开」，找到的就是一份能通关的操作序列
  function solve(L, opt) {
    opt = opt || {}; var g = opt.g || 5, beam = opt.beam || 2500, maxB = opt.maxBlocks || Math.ceil(800 / g);
    var start = startState(L), layer = [{ s: start, par: null, bit: 0, n: 0 }], states = 0;
    for (var b = 0; b < maxB; b++) {
      var seen = {}, nxt = [];
      for (var ni = 0; ni < layer.length; ni++) {
        var nd = layer[ni];
        for (var bi = 0; bi < 2; bi++) {
          var bit = bi === 0 ? 1 : 0, c = clone(L, nd.s), used = 0;
          for (var k = 0; k < g; k++) { advance(L, c, bit); used++; if (c.status !== 'playing') break; }
          states++;
          if (c.status === 'win') {
            var blocks = [[bit, used]], cur = nd; while (cur) { if (cur.n) blocks.push([cur.bit, cur.n]); cur = cur.par; }
            blocks.reverse(); var plan = []; blocks.forEach(function (bl) { for (var y = 0; y < bl[1]; y++) plan.push(bl[0]); });
            return { solvable: true, plan: plan, ticks: plan.length, states: states };
          }
          if (c.status !== 'playing') continue;
          var key = c.V.map(function (v) { return Math.round(v * 40); }).join(',') + '|' + c.hist.slice(0, L.maxDelay + 1).join('') + '|' + Math.min(c.run, L.need);
          if (seen[key]) continue; seen[key] = 1;
          nxt.push({ s: c, par: nd, bit: bit, n: used, sc: score(L, c) });
        }
      }
      if (!nxt.length) break;
      nxt.sort(function (a, b2) { return a.sc - b2.sc; });
      if (nxt.length > beam) {
        var keep = nxt.slice(0, Math.floor(beam * 0.6)), rest = nxt.slice(Math.floor(beam * 0.6));
        rest.sort(function (a, b2) { return hash(a.sc + ':' + a.n + ':' + b) - hash(b2.sc + ':' + b2.n + ':' + b); });
        nxt = keep.concat(rest.slice(0, beam - keep.length));
      }
      layer = nxt;
    }
    return { solvable: false, plan: null, ticks: 0, states: states };
  }
  function run(L, plan, maxT) {
    var s = startState(L), ev = [];
    for (var i = 0; i < plan.length && s.status === 'playing'; i++) ev = ev.concat(advance(L, s, plan[i]));
    var extra = 0; while (s.status === 'playing' && extra < (maxT || 30)) { advance(L, s, 0); extra++; }
    return s;
  }
  var API = { TICK: TICK, FLOOR: FLOOR, PD: PD, heightOf: heightOf, volAt: volAt, cupX: cupX, prep: prep, catchCup: catchCup, startState: startState,
    heights: heights, advance: advance, clone: clone, predict: predict, solve: solve, run: run };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FillCore = API;
})(typeof window !== 'undefined' ? window : this);
