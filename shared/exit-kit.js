/* 全站退出：按钮 + Esc。优先退出全屏 / 弹窗 / 预览，再离开子页面；顶层无法关标签时显示已退出状态。 */
(function () {
  if (window.__EXIT_KIT__) return;

  const START_ID = /^(startScreen|startCard|start|splash|intro)$/i;
  const IGNORE_ID = /^(loading|errorBox|noWebgl|previewEmpty|toast|hint|hoverLabel|loadPct)$/i;
  const POPUP_SEL = [
    '.overlay',
    '[role="dialog"]',
    'dialog[open]',
    '#inspect',
    '#photoBar',
    '#levels',
    '#win',
    '#lose',
    '#winPanel',
    '#losePanel',
    '#book',
    '#menu',
    '#pause',
    '#overlay',
    '#endScreen',
    '#exitPreviewModal',
  ].join(',');

  const CLOSE_SEL = [
    '#inspectClose',
    '#bookClose',
    '#btnPhotoExit',
    '#ovResume',
    '#ovClose',
    '#exitPreviewClose',
    '[data-close]',
    '.close',
    'button[aria-label*="关闭"]',
    'button[aria-label*="返回"]',
  ].join(',');

  const state = {
    handler: null,
    startScreens: new WeakSet(),
    toastTimer: 0,
    leaving: false,
    exited: false,
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.from((root || document).querySelectorAll(sel)); }

  function isVisible(el) {
    if (!el || el.hidden) return false;
    if (el.classList && el.classList.contains('hidden')) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  }

  function toast(msg) {
    let t = $('#exitKitToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'exitKitToast';
      t.className = 'exit-kit-toast';
      t.setAttribute('role', 'status');
      t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    syncUiParent();
    clearTimeout(state.toastTimer);
    state.toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  function markStartScreens() {
    $all(POPUP_SEL).forEach((el) => {
      if (START_ID.test(el.id || '') || (isVisible(el) && /开始/.test(el.textContent || '') && /overlay|start/i.test((el.className || '') + (el.id || '')))) {
        state.startScreens.add(el);
      }
    });
  }

  function isStartScreen(el) {
    if (!el) return false;
    if (START_ID.test(el.id || '')) return true;
    if (state.startScreens.has(el)) return true;
    return false;
  }

  function visiblePopups() {
    const seen = new Set();
    const out = [];
    $all(POPUP_SEL).forEach((el) => {
      if (seen.has(el) || !isVisible(el) || isStartScreen(el)) return;
      if (IGNORE_ID.test(el.id || '') || (el.classList && el.classList.contains('loading'))) return;
      seen.add(el);
      out.push(el);
    });
    return out;
  }

  function clickIfVisible(el) {
    if (el && isVisible(el)) { el.click(); return true; }
    return false;
  }

  function closePopup(el) {
    if (!el) return false;
    const local = el.querySelector(CLOSE_SEL);
    if (clickIfVisible(local)) return true;
    const named = $all('button', el).find((b) => isVisible(b) && /继续|关闭|返回|取消|退出拍照|Resume|Close|Continue/i.test(b.textContent || ''));
    if (named) { named.click(); return true; }
    el.classList.add('hidden');
    el.hidden = true;
    el.dispatchEvent(new CustomEvent('exit-kit:closed', { bubbles: true }));
    return true;
  }

  function fullscreenElement() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.msFullscreenElement || $('.exit-kit-fs-fallback');
  }

  function exitFullscreen() {
    const fallback = $('.exit-kit-fs-fallback');
    if (fallback) {
      fallback.classList.remove('exit-kit-fs-fallback');
      document.body.classList.remove('exit-kit-fs-active');
      document.dispatchEvent(new Event('fullscreenchange'));
      return true;
    }
    const fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
    if ((document.fullscreenElement || document.webkitFullscreenElement) && fn) {
      try { fn.call(document); } catch (e) { /* ignore */ }
      setTimeout(syncUiParent, 0);
      return true;
    }
    return false;
  }

  function enterFullscreen(el) {
    const target = el || document.documentElement;
    const req = target.requestFullscreen || target.webkitRequestFullscreen || target.msRequestFullscreen;
    if (req) {
      try {
        const p = req.call(target);
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            target.classList.add('exit-kit-fs-fallback');
            document.body.classList.add('exit-kit-fs-active');
            document.dispatchEvent(new Event('fullscreenchange'));
          });
        }
        return;
      } catch (e) { /* fallback below */ }
    }
    target.classList.add('exit-kit-fs-fallback');
    document.body.classList.add('exit-kit-fs-active');
    document.dispatchEvent(new Event('fullscreenchange'));
  }

  function pathInfo() {
    const path = location.pathname.replace(/\\/g, '/');
    const inDemo = /\/demo\/[^/]+\/?/.test(path) || /\/demo\/[^/]+\/index\.html$/.test(path);
    const inGame = /\/ad-games\/[^/]+\/?/.test(path) && !/\/ad-games\/?$/.test(path) && !/\/ad-games\/index\.html$/.test(path);
    const gamesHub = /\/ad-games\/?$/.test(path) || /\/ad-games\/index\.html$/.test(path);
    const hub = /\/hub\/?$/.test(path) || /\/hub\/index\.html$/.test(path);
    const root = /\/$/.test(path) || /\/index\.html$/.test(path) && !inDemo && !inGame && !gamesHub && !hub;
    return { inDemo, inGame, gamesHub, hub, root, topLevel: hub || root };
  }

  function parentUrl() {
    const info = pathInfo();
    if (info.inDemo) return new URL('../../hub/', location.href).href;
    if (info.inGame) return new URL('../index.html', location.href).href;
    if (info.gamesHub) return new URL('../hub/', location.href).href;
    return null;
  }

  function showExited() {
    state.exited = true;
    document.body.classList.add('exit-kit-locked');
    let box = $('#exitKitExited');
    if (!box) {
      box = document.createElement('div');
      box.id = 'exitKitExited';
      box.className = 'exit-kit-exited';
      box.innerHTML = '<div class="exit-kit-exited-card"><h1>已退出</h1><p>当前页面已退出。浏览器未能关闭此标签页，你可以重新进入。</p><button type="button" class="exit-kit-reenter" id="exitKitReenter">重新进入</button></div>';
      document.body.appendChild(box);
      box.querySelector('#exitKitReenter').addEventListener('click', reenter);
    }
    box.hidden = false;
    const btn = $('#exitKitBtn');
    if (btn) btn.hidden = true;
    toast('已退出');
    const re = $('#exitKitReenter');
    if (re) re.focus();
  }

  function reenter() {
    state.exited = false;
    document.body.classList.remove('exit-kit-locked');
    const box = $('#exitKitExited');
    if (box) box.hidden = true;
    const btn = $('#exitKitBtn');
    if (btn) btn.hidden = false;
    toast('已重新进入');
    if (btn) btn.focus();
  }

  function leavePage() {
    const dest = parentUrl();
    if (dest) {
      toast('正在退出…');
      state.leaving = true;
      setTimeout(() => { location.href = dest; }, 180);
      return true;
    }
    toast('正在退出…');
    try { window.close(); } catch (e) { /* ignore */ }
    setTimeout(() => {
      if (!window.closed) showExited();
    }, 120);
    return true;
  }

  function handleExit(fromKey) {
    if (state.exited || state.leaving) return;

    if (fullscreenElement()) {
      exitFullscreen();
      toast('已退出全屏');
      return;
    }

    if (state.handler && typeof state.handler.onExit === 'function') {
      const handled = state.handler.onExit({ fromKey: !!fromKey, toast });
      if (handled) return;
    }

    const photo = $('#photoBar');
    if (photo && isVisible(photo)) {
      if (!clickIfVisible($('#btnPhotoExit'))) closePopup(photo);
      toast('已退出拍照');
      return;
    }

    const inspect = $('#inspect');
    if (inspect && isVisible(inspect)) {
      if (!clickIfVisible($('#inspectClose'))) closePopup(inspect);
      toast('已关闭预览');
      return;
    }

    const pops = visiblePopups();
    if (pops.length) {
      closePopup(pops[pops.length - 1]);
      toast('已关闭弹窗');
      return;
    }

    leavePage();
  }

  function uiParent() {
    return document.fullscreenElement || document.webkitFullscreenElement || document.body;
  }

  function syncUiParent() {
    const parent = uiParent();
    ['exitKitBtn', 'exitKitToast', 'exitKitExited'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.parentElement !== parent) parent.appendChild(el);
    });
  }

  function ensureUi() {
    if ($('#exitKitBtn')) { syncUiParent(); return; }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'exitKitBtn';
    btn.className = 'exit-kit-btn';
    btn.setAttribute('aria-label', '退出');
    btn.title = '退出（Esc）';
    btn.innerHTML = '<span class="exit-kit-x" aria-hidden="true">✕</span><span>退出</span>';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      handleExit(false);
    });
    document.body.appendChild(btn);
    document.body.classList.add('exit-kit-ready');
    syncUiParent();
  }

  function onKey(e) {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    if (state.exited) { reenter(); return; }
    handleExit(true);
  }

  function boot() {
    ensureUi();
    markStartScreens();
    setTimeout(markStartScreens, 400);
  }

  window.addEventListener('keydown', onKey, true);
  document.addEventListener('fullscreenchange', syncUiParent);
  document.addEventListener('webkitfullscreenchange', syncUiParent);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();

  window.__EXIT_KIT__ = {
    register(handler) { state.handler = handler || null; },
    exit: handleExit,
    toast,
    enterFullscreen,
    exitFullscreen,
    isFullscreen: () => !!fullscreenElement(),
    reenter,
    showExited,
  };
})();
