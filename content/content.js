/* DiffPixel — Content Script v1.3
 * • Overlay layer rendering
 * • Floating control panel (Shadow DOM, fully isolated)
 * • Cross-tab sync via chrome.storage.local
 * • Light / Dark theme
 */
(() => {
  'use strict';

  const INSTANCE_KEY = '__DIFFPIXEL_CONTENT_ACTIVE__';
  if (window[INSTANCE_KEY]) {
    window[INSTANCE_KEY].lastDuplicateAt = Date.now();
    return;
  }
  window[INSTANCE_KEY] = { startedAt: Date.now(), lastDuplicateAt: 0 };

  const I18N = {
    en: {
      sectionLayers: 'Layers', sectionControls: 'CONTROLS', addLayerTitle: 'Add layer - click, drop, or paste image from clipboard',
      emptyState: 'You can also drop an image here', labelOpacity: 'Opacity', labelPosition: 'Position', labelX: 'X', labelY: 'Y',
      labelScale: 'Scale', labelLayerName: 'Name', labelBlend: 'Blend', blendNormal: 'Normal', blendDifference: 'Difference',
      blendMultiply: 'Multiply', blendScreen: 'Screen', blendOverlay: 'Overlay', blendHardLight: 'Hard Light',
      blendExclusion: 'Exclusion', blendInvert: 'Invert', btnLock: 'Lock', btnRemove: 'Remove',
      btnReset: 'Reset', btnCenter: 'Center', btnFitW: 'Fit width', btnGrid: 'Grid', btnAddLayer: 'Add image', btnPasteLayer: 'Paste from clipboard',
      btnClearAll: 'Clear all', btnApplyBlendAll: 'Apply to all',
      clearAllTitle: 'Remove all layers', applyBlendAllTitle: 'Apply current blend mode to all layers',
      clearAllConfirm: 'Remove all DiffPixel layers on this site?',
      hideAllLayers: 'Hide all', showAllLayers: 'Show all',
      hideAllLayersTitle: 'Hide all layers', showAllLayersTitle: 'Show all layers',
      btnScaleHalf: 'Scale 0.5x', btnScaleDouble: 'Scale 2x',
      visShow: 'Show layer', visHide: 'Hide layer', dropHint: 'Drop image to add layer',
      layerDefault: 'Layer', layerNamePlaceholder: 'Layer name',
      clipboardLayerName: 'Clipboard image',
      themeLight: 'Switch to light theme', themeDark: 'Switch to dark theme', themeNowLight: 'Theme: Light', themeNowDark: 'Theme: Dark',
      toggleOverlay: 'Enable / disable overlay', overlayLabel: 'Overlay', languageTitle: 'Language', languageAuto: 'Lang: Auto',
      languageEnglish: 'Lang: EN', languageJapanese: 'Lang: JA', helpLabel: 'Manual', helpTitle: 'Open user manual',
      collapsePanel: 'Collapse panel', expandPanel: 'Expand panel',
      moveLayerUp: 'Move layer up', moveLayerDown: 'Move layer down',
      xDecrementTitle: 'X -1px (Arrow Left)/ X -10px (Shift + Arrow Left)', xIncrementTitle: 'X +1px (Arrow Right)/ X +10px (Shift + Arrow Right)',
      yDecrementTitle: 'Y -1px (Arrow Up)/ Y -10px (Shift + Arrow Up)', yIncrementTitle: 'Y +1px (Arrow Down)/ Y +10px (Shift + Arrow Down)',
      scaleDecreaseTitle: 'Scale -0.1 (Alt + -)', scaleIncreaseTitle: 'Scale +0.1 (Alt + ;)',
      scaleHalfTitle: 'Halve the current scale (Alt + , sets it to 0.50x)', scaleDoubleTitle: 'Double the current scale (Alt + . sets it to 2.00x)',
      gridTitle: 'Grid (Alt + G)', gridSizeLabel: 'Grid size',
      btnResetTitle: 'Reset (Alt + 0)', btnCenterTitle: 'Center (Alt + C)', btnFitWTitle: 'Fit Width (Alt + W)',
      shortcutMove: 'Move 1px: Arrow keys; 10px: Shift + Arrow keys',
      shortcutLayerSwitch: 'Switch layer: Alt + Shift + J / K',
      shortcutBlend: 'Blend: Alt + B + ; / Alt + B + -',
      shortcutAlpha: 'Opacity: Alt + A + ; / Alt + A + -',
      shortcutScaleNudge: 'Scale +0.1 / -0.1: Alt + ; / Alt + -',
    },
    ja: {
      sectionLayers: 'レイヤー', sectionControls: '調整', addLayerTitle: 'レイヤーを追加 - クリック、ドロップ、またはクリップボードから貼り付け',
      emptyState: '画像をここにドロップしても追加できます', labelOpacity: '不透明度', labelPosition: '位置', labelX: 'X', labelY: 'Y',
      labelScale: 'スケール', labelLayerName: '名前', labelBlend: '合成', blendNormal: '通常', blendDifference: '差の絶対値',
      blendMultiply: '乗算', blendScreen: 'スクリーン', blendOverlay: 'オーバーレイ', blendHardLight: 'ハードライト',
      blendExclusion: '除外', blendInvert: '反転', btnLock: '固定', btnRemove: '削除',
      btnReset: 'リセット', btnCenter: '中央', btnFitW: '幅に合わせる', btnGrid: 'グリッド',
      btnAddLayer: '画像を追加', btnPasteLayer: 'クリップボードから貼り付け',
      btnClearAll: '全削除', btnApplyBlendAll: 'すべてに適用',
      clearAllTitle: 'すべてのレイヤーを削除', applyBlendAllTitle: '現在の合成をすべてのレイヤーに適用',
      clearAllConfirm: 'このサイトのDiffPixelレイヤーをすべて削除しますか？',
      hideAllLayers: 'すべて非表示', showAllLayers: 'すべて表示',
      hideAllLayersTitle: 'すべてのレイヤーを非表示', showAllLayersTitle: 'すべてのレイヤーを表示',
      btnScaleHalf: '0.5倍', btnScaleDouble: '2倍',
      visShow: 'レイヤーを表示', visHide: 'レイヤーを非表示', dropHint: '画像をドロップして追加',
      layerDefault: 'レイヤー', layerNamePlaceholder: 'レイヤー名',
      clipboardLayerName: 'クリップボード画像',
      themeLight: 'ライトテーマに切り替え', themeDark: 'ダークテーマに切り替え', themeNowLight: 'テーマ: ライト', themeNowDark: 'テーマ: ダーク',
      toggleOverlay: 'オーバーレイを有効 / 無効にする', overlayLabel: 'オーバーレイ', languageTitle: '表示言語',
      languageAuto: '言語: 自動', languageEnglish: '言語: EN', languageJapanese: '言語: JA', helpLabel: '使い方', helpTitle: '操作方法マニュアルを開く',
      collapsePanel: 'パネルを折りたたむ', expandPanel: 'パネルを展開する',
      moveLayerUp: 'レイヤーを上に移動', moveLayerDown: 'レイヤーを下に移動',
      xDecrementTitle: 'X -1px（←）/ X -10px（Shift + ←）', xIncrementTitle: 'X +1px（→）/ X +10px（Shift + →）',
      yDecrementTitle: 'Y -1px（↑）/ Y -10px（Shift + ↑）', yIncrementTitle: 'Y +1px（↓）/ Y +10px（Shift + ↓）',
      scaleDecreaseTitle: 'スケール -0.1 (Alt + -)', scaleIncreaseTitle: 'スケール +0.1 (Alt + ;)',
      scaleHalfTitle: '今のスケールを0.5倍にする (Alt + , は0.50xに設定)', scaleDoubleTitle: '今のスケールを2倍にする (Alt + . は2.00xに設定)',
      gridTitle: 'グリッド (Alt + G)', gridSizeLabel: 'グリッドサイズ',
      btnResetTitle: 'リセット (Alt + 0)', btnCenterTitle: '中央寄せ (Alt + C)', btnFitWTitle: '幅に合わせる (Alt + W)',
      shortcutMove: '1px移動: 矢印キー / 10px移動: Shift + 矢印キー',
      shortcutLayerSwitch: 'レイヤー切替: Alt + Shift + J / K',
      shortcutBlend: '合成: Alt + B + ; / Alt + B + -',
      shortcutAlpha: '不透明度: Alt + A + ; / Alt + A + -',
      shortcutScaleNudge: 'スケール +0.1 / -0.1: Alt + ; / Alt + -',
    },
  };
  const LANG_VALUES = new Set(['auto', 'en', 'ja']);
  let langMode = 'auto';
  let activeLang = 'en';
  let extensionContextInvalid = false;

  function normalizeLang(value) { return LANG_VALUES.has(value) ? value : 'auto'; }
  function isExtensionContextInvalidError(error) {
    return /Extension context invalidated/i.test(error?.message || String(error || ''));
  }
  function getRuntimeId() {
    if (extensionContextInvalid) return '';
    try {
      return typeof chrome !== 'undefined' ? chrome.runtime?.id ?? '' : '';
    } catch (error) {
      if (isExtensionContextInvalidError(error)) extensionContextInvalid = true;
      return '';
    }
  }
  function canUseExtensionApi() {
    if (!getRuntimeId()) return false;
    try {
      return typeof chrome !== 'undefined' && !!chrome.storage?.local;
    } catch (error) {
      if (isExtensionContextInvalidError(error)) extensionContextInvalid = true;
      return false;
    }
  }
  async function safeStorageGet(keys, fallback = {}) {
    if (!canUseExtensionApi()) return fallback;
    try {
      return await chrome.storage.local.get(keys);
    } catch (error) {
      if (isExtensionContextInvalidError(error)) {
        extensionContextInvalid = true;
        return fallback;
      }
      throw error;
    }
  }
  async function safeStorageSet(value) {
    if (!canUseExtensionApi()) return false;
    try {
      await chrome.storage.local.set(value);
      return true;
    } catch (error) {
      if (isExtensionContextInvalidError(error)) {
        extensionContextInvalid = true;
        return false;
      }
      throw error;
    }
  }
  function queueStorageSet(value) {
    safeStorageSet(value).catch(error => {
      if (!isExtensionContextInvalidError(error)) console.warn('[DiffPixel] Failed to save setting', error);
    });
  }
  function browserLang() {
    let uiLang = '';
    try { uiLang = chrome.i18n.getUILanguage?.() || ''; } catch {}
    const lang = uiLang || navigator.language || 'en';
    return lang.toLowerCase().startsWith('ja') ? 'ja' : 'en';
  }
  function updateActiveLang() {
    activeLang = langMode === 'auto' ? browserLang() : langMode;
  }
  const t = key => {
    const msg = I18N[activeLang]?.[key];
    if (msg) return msg;
    const enMsg = I18N.en?.[key];
    if (enMsg) return enMsg;
    try { return chrome.i18n.getMessage(key) || key; } catch { return key; }
  };
  const storagePrefix = (() => {
    try {
      const u = new URL(location.href);
      return `dp_${u.hostname || u.protocol.replace(':', '')}`;
    } catch {
      return 'dp_page';
    }
  })();
  const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
  const SCALE_MIN = 0.05;
  const SCALE_MAX = 20;
  const SCALE_DECIMALS = 4;
  const SCALE_DISPLAY_DECIMALS = 2;
  const SCALE_PRECISION = 10 ** SCALE_DECIMALS;
  const SCALE_STEP = 0.1;
  const SCALE_STEP_COARSE = 0.01;
  const SCALE_STEP_FINE = 0.001;
  const MANUAL_URL = 'https://diffpixel.ritastella.com/manual.html';
  const BASE_STYLE_ID = 'dp-base-style';
  const IMAGE_EXT_BY_MIME = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif', 'image/bmp': 'bmp' };
  const isEditablePasteTarget = event => {
    const path = event.composedPath?.() ?? [event.target];
    return path.some(node => {
      if (!(node instanceof Element)) return false;
      if (node.isContentEditable) return true;
      if (node.matches?.('input, textarea, select')) return true;
      return !!node.closest?.('[contenteditable="true"], [contenteditable="plaintext-only"]');
    });
  };
  const BASE_CSS = `
    html > #dp-root {
      position: fixed !important;
      top: 0 !important;
      left: 0 !important;
      width: 0 !important;
      height: 0 !important;
      z-index: 2147483645 !important;
      pointer-events: none !important;
      overflow: visible !important;
      isolation: auto !important;
    }
    html > #dp-root .dp-layer {
      position: absolute !important;
      top: 0 !important;
      left: 0 !important;
      width: max-content !important;
      height: max-content !important;
      z-index: 2147483645 !important;
      transform-origin: top left !important;
      will-change: auto !important;
      pointer-events: auto;
      touch-action: none !important;
      isolation: auto !important;
      backface-visibility: hidden !important;
    }
    html > #dp-root .dp-layer img {
      display: block !important;
      max-width: none !important;
      max-height: none !important;
      mix-blend-mode: normal !important;
      user-select: none !important;
      -webkit-user-drag: none !important;
    }
    /* The browser's default canvas (white, or #121212 in a dark color-scheme) is not part of
       the blend backdrop, so difference sees transparency where the page sets no background.
       Multiplying white and then screening black fills only the transparent part with that
       color and leaves painted pixels as they are. */
    @media (forced-colors: none) {
      html > #dp-root .dp-canvas::before,
      html > #dp-root .dp-canvas::after {
        all: unset !important;
        content: '' !important;
        position: fixed !important;
        inset: 0 !important;
        z-index: 2147483645 !important;
        pointer-events: none !important;
      }
      html > #dp-root .dp-canvas::before {
        background: light-dark(#fff, rgb(255 255 255 / calc(18 / 255))) !important;
        mix-blend-mode: multiply !important;
      }
      html > #dp-root .dp-canvas::after {
        background: light-dark(transparent, #000) !important;
        mix-blend-mode: screen !important;
      }
    }
    html > #dp-grid {
      position: fixed !important;
      inset: 0 !important;
      z-index: 2147483646 !important;
      display: none;
      pointer-events: none !important;
      background-repeat: repeat !important;
    }
  `;

  /* ── Storage keys ────────────────────────── */
  const K = {
    STATE:     `${storagePrefix}_state`,
    IMAGES:    `${storagePrefix}_images`,
    THEME:     'dp_theme',
    LANG:      'dp_lang',
    PANEL_POS: 'dp_panel_pos',
    PANEL_VISIBLE: `${storagePrefix}_panel_visible`,
  };

  /* ── Security helpers ───────────────────── */
  const BLEND_ORDER   = ['normal','invert','difference','multiply','screen','overlay','hard-light','exclusion'];
  const VALID_BLEND   = new Set(BLEND_ORDER);
  const VALID_COLOR_RE = /^rgba?\(\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?\s*,\s*\d{1,3}(?:\.\d+)?(?:\s*,\s*[\d.]+)?\s*\)$/;
  const VALID_ID_RE   = /^dp-[a-zA-Z0-9]+$/;

  function genId() {
    const arr = new Uint8Array(6);
    crypto.getRandomValues(arr);
    return 'dp-' + Array.from(arr, b => b.toString(36).padStart(2, '0')).join('').slice(0, 9);
  }

  const STATE_WRITER_ID = `${Date.now().toString(36)}-${genId()}`;

  function normalizeScale(value, fallback = 1) {
    const n = Number(value);
    const base = Number.isFinite(n) ? n : fallback;
    const clamped = Math.min(SCALE_MAX, Math.max(SCALE_MIN, base));
    return Math.round(clamped * SCALE_PRECISION) / SCALE_PRECISION;
  }

  function formatScale(value) {
    const normalized = normalizeScale(value);
    const fixed = normalized.toFixed(SCALE_DECIMALS);
    const trimmed = fixed.replace(/0+$/, '').replace(/\.$/, '');
    const decimals = trimmed.includes('.') ? trimmed.split('.')[1].length : 0;
    return decimals <= SCALE_DISPLAY_DECIMALS
      ? normalized.toFixed(SCALE_DISPLAY_DECIMALS)
      : trimmed;
  }

  function scaleStepFromEvent(e) {
    if (e?.altKey) return SCALE_STEP_FINE;
    if (e?.shiftKey) return SCALE_STEP_COARSE;
    return SCALE_STEP;
  }

  function extensionAsset(path) {
    try {
      return chrome.runtime.getURL(path);
    } catch {
      return '';
    }
  }

  const icon = paths => `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  const ICONS = {
    up:     icon('<path d="m4 10 4-4 4 4"/>'),
    down:   icon('<path d="m4 6 4 4 4-4"/>'),
    left:   icon('<path d="m10 4-4 4 4 4"/>'),
    right:  icon('<path d="m6 4 4 4-4 4"/>'),
    plus:   icon('<path d="M8 3v10M3 8h10"/>'),
    minus:  icon('<path d="M3 8h10"/>'),
    remove: icon('<path d="m4 4 8 8M12 4l-8 8"/>'),
    locked:   icon('<rect x="3" y="7" width="10" height="7" rx="1.5" fill="currentColor"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/>'),
    unlocked: icon('<rect x="3" y="7" width="10" height="7" rx="1.5"/><path d="M5 7V5a3 3 0 0 1 5.8-1"/>'),
    shown:  icon('<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8Z"/><circle cx="8" cy="8" r="2"/>'),
    hidden: icon('<path d="M1.5 8S4 3.5 8 3.5 14.5 8 14.5 8 12 12.5 8 12.5 1.5 8 1.5 8ZM2.5 13.5l11-11"/>'),
    grid:   icon('<path d="M2 6h12M2 10h12M6 2v12M10 2v12"/>'),
  };

  function sanitizeMeta(m) {
    const blendMode = m.invert === true && (!m.blendMode || m.blendMode === 'normal')
      ? 'invert'
      : (VALID_BLEND.has(m.blendMode) ? m.blendMode : 'normal');
    return {
      id:        (typeof m.id === 'string' && VALID_ID_RE.test(m.id)) ? m.id : genId(),
      name:      typeof m.name === 'string' ? m.name.slice(0, 32) : t('layerDefault'),
      opacity:   typeof m.opacity === 'number' ? Math.min(1, Math.max(0, m.opacity)) : 0.5,
      x:         typeof m.x === 'number' ? Math.trunc(m.x) : 0,
      y:         typeof m.y === 'number' ? Math.trunc(m.y) : 0,
      scale:     typeof m.scale === 'number' ? normalizeScale(m.scale) : 1,
      blendMode,
      visible:   typeof m.visible === 'boolean' ? m.visible : true,
      invert:    false,
      locked:    typeof m.locked === 'boolean' ? m.locked : false,
    };
  }

  function sanitizeGrid(g) {
    if (!g || typeof g !== 'object') return {};
    return {
      enabled: typeof g.enabled === 'boolean' ? g.enabled : gridConfig.enabled,
      size:    typeof g.size === 'number' ? Math.min(128, Math.max(2, Math.trunc(g.size))) : gridConfig.size,
      color:   (typeof g.color === 'string' && VALID_COLOR_RE.test(g.color)) ? g.color : gridConfig.color,
    };
  }

  /* ── Module-level state ──────────────────── */
  let globalEnabled = false;
  let activeLayerId = null;
  let gridConfig    = { enabled: false, size: 8, color: 'rgba(0,212,255,0.25)' };
  let layerDefaults = { opacity: 0.5, blendMode: 'normal' };
  let currentTheme  = 'dark';
  let layerMeta     = [];          // ordered metadata (no imageData)
  const imageData   = new Map();   // layerId → data URL
  const layerDOM    = new Map();   // layerId → Layer instance
  let containerEl   = null;
  let gridEl        = null;
  let panel         = null;
  let creatingPanelPromise = null;
  let panelVisiblePref = false;
  let activeShortcutMode = null;
  let _saveTimer = null;
  let _saveSeq = 0;
  let _stateVersionSeq = 0;
  let latestStateVersion = null;
  let pendingStateVersion = null;
  let _writeQueue = Promise.resolve();

  function normalizeStateVersion(version) {
    if (!version || typeof version !== 'object') return null;
    const at = Number(version.at);
    const seq = Number(version.seq);
    const writer = typeof version.writer === 'string' ? version.writer : '';
    if (!Number.isFinite(at) || !Number.isFinite(seq) || !writer) return null;
    return { at, seq, writer };
  }

  function compareStateVersions(left, right) {
    const a = normalizeStateVersion(left);
    const b = normalizeStateVersion(right);
    if (!a && !b) return 0;
    if (!a) return -1;
    if (!b) return 1;
    if (a.at !== b.at) return a.at - b.at;
    if (a.writer === b.writer) return a.seq - b.seq;
    return a.writer.localeCompare(b.writer);
  }

  function latestKnownStateVersion() {
    return compareStateVersions(pendingStateVersion, latestStateVersion) > 0
      ? pendingStateVersion
      : latestStateVersion;
  }

  function nextStateVersion() {
    const version = { at: Date.now(), seq: ++_stateVersionSeq, writer: STATE_WRITER_ID };
    pendingStateVersion = version;
    return version;
  }

  function snapshotState(version) {
    const imgs = {};
    layerMeta.forEach(meta => {
      const data = imageData.get(meta.id);
      if (data) imgs[meta.id] = data;
    });
    return {
      [K.STATE]: {
        enabled: globalEnabled,
        activeLayerId,
        grid: { ...gridConfig },
        layerDefaults: { ...layerDefaults },
        layers: layerMeta.map(meta => ({ ...meta })),
        version: { ...version },
      },
      [K.IMAGES]: imgs,
    };
  }

  function normalizeTheme(theme) {
    if (theme === true) return 'light';
    return String(theme).toLowerCase() === 'light' ? 'light' : 'dark';
  }

  function preferredTheme() {
    return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  }

  /* ── Layer (manages one overlay element) ─── */
  class Layer {
    constructor(id) {
      this.id   = id;
      this.el   = null;
      this.img  = null;
      this.canvas = null;
      this._raf = null;
    }

    mount(parent, meta) {
      this.el = document.createElement('div');
      this.el.className = 'dp-layer';
      this.img = document.createElement('img');
      this.img.src = imageData.get(this.id) ?? '';
      this.img.draggable = false;
      this.el.appendChild(this.img);
      this.canvas = document.createElement('div');
      this.canvas.className = 'dp-canvas';
      this.applyStyle(meta);
      this.bindDrag();
      this.appendTo(parent);
    }

    appendTo(parent) {
      parent.append(this.canvas, this.el);
    }

    updateImage() {
      if (this.img) this.img.src = imageData.get(this.id) ?? '';
    }

    applyStyle(meta) {
      if (!this.el || !meta) return;
      const blendMode = VALID_BLEND.has(meta.blendMode) ? meta.blendMode : 'normal';
      const cssBlendMode = blendMode === 'invert' ? 'normal' : blendMode;
      this.el.style.display      = (meta.visible && globalEnabled && isDiffPixelVisible()) ? 'block' : 'none';
      this.el.style.zIndex       = '2147483645';
      this.el.style.opacity      = '1';
      this.el.style.transform    = `translate(${meta.x}px, ${meta.y}px) scale(${meta.scale})`;
      this.el.style.mixBlendMode = cssBlendMode;
      // content.css sets pointer-events with !important, so a plain inline value would lose to it
      this.el.style.setProperty('pointer-events', meta.locked ? 'none' : 'auto', 'important');
      this.canvas.style.display  = (cssBlendMode === 'difference' && this.el.style.display !== 'none') ? 'contents' : 'none';
      this.el.style.filter       = 'none';
      if (this.img) {
        this.img.style.opacity = String(meta.opacity);
        this.img.style.setProperty('mix-blend-mode', 'normal', 'important');
        this.img.style.filter = (blendMode === 'invert' || meta.invert) ? 'invert(1)' : 'none';
      }
    }

    bindDrag() {
      let sx, sy, ox, oy, pending = false;
      this._dragCleanup = null;

      const onMove = e => {
        if (pending) return;
        pending = true;
        this._raf = requestAnimationFrame(() => {
          const m = getMeta(this.id);
          if (m) {
            m.x = ox + e.clientX - sx;
            m.y = oy + e.clientY - sy;
            this.el.style.transform = `translate(${m.x}px, ${m.y}px) scale(${m.scale})`;
          }
          pending = false;
        });
      };

      const onUp = () => {
        this.el.classList.remove('dp-dragging');
        document.removeEventListener('pointermove', onMove, { capture: true });
        document.removeEventListener('pointerup',   onUp,   { capture: true });
        this._dragCleanup = null;
        panel?.renderControls();
        panel?.renderLayers();
        debounceSave();
      };

      this.el.addEventListener('pointerdown', e => {
        const m = getMeta(this.id);
        if (!m || m.locked || e.button !== 0) return;
        e.preventDefault(); e.stopPropagation();
        sx = e.clientX; sy = e.clientY; ox = m.x; oy = m.y;
        this.el.classList.add('dp-dragging');
        this._dragCleanup = () => {
          document.removeEventListener('pointermove', onMove, { capture: true });
          document.removeEventListener('pointerup',   onUp,   { capture: true });
        };
        document.addEventListener('pointermove', onMove, { capture: true, passive: true });
        document.addEventListener('pointerup',   onUp,   { capture: true });
      });
    }

    destroy() { cancelAnimationFrame(this._raf); this._dragCleanup?.(); this.canvas?.remove(); this.el?.remove(); }
  }

  /* ── Meta helpers ────────────────────────── */
  const getMeta       = id => layerMeta.find(m => m.id === id);
  const getActiveMeta = ()  => getMeta(activeLayerId);

  function moveLayerInStack(id, delta) {
    const from = layerMeta.findIndex(meta => meta.id === id);
    if (from < 0) return false;
    const to = Math.min(layerMeta.length - 1, Math.max(0, from + delta));
    if (to === from) return false;
    const [meta] = layerMeta.splice(from, 1);
    layerMeta.splice(to, 0, meta);
    return true;
  }

  function selectLayerByOffset(delta) {
    if (!layerMeta.length) return false;
    const current = layerMeta.findIndex(meta => meta.id === activeLayerId);
    const start = current >= 0 ? current : 0;
    const next = (start + delta + layerMeta.length) % layerMeta.length;
    activeLayerId = layerMeta[next].id;
    panel?.renderLayers();
    panel?.renderControls();
    debounceSave();
    return true;
  }
  /* ── DOM setup ───────────────────────────── */
  function ensureBaseStyles() {
    let styleEl = document.getElementById(BASE_STYLE_ID);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = BASE_STYLE_ID;
      document.documentElement.appendChild(styleEl);
    }
    if (styleEl.textContent !== BASE_CSS) styleEl.textContent = BASE_CSS;
  }

  function ensureDOM() {
    ensureBaseStyles();
    containerEl = document.getElementById('dp-root') ?? (() => {
      const el = document.createElement('div'); el.id = 'dp-root';
      document.documentElement.appendChild(el); return el;
    })();
    gridEl = document.getElementById('dp-grid') ?? (() => {
      const el = document.createElement('div'); el.id = 'dp-grid';
      document.documentElement.appendChild(el); return el;
    })();
  }

  function destroyOverlayDOM() {
    layerDOM.forEach(layer => layer.destroy());
    layerDOM.clear();
    (containerEl ?? document.getElementById('dp-root'))?.remove();
    (gridEl ?? document.getElementById('dp-grid'))?.remove();
    document.getElementById(BASE_STYLE_ID)?.remove();
    containerEl = null;
    gridEl = null;
  }

  /* ── Overlay management ──────────────────── */
  function refreshLayers() {
    if (!containerEl) return;
    /* Remove stale */
    layerDOM.forEach((layer, id) => {
      if (!getMeta(id)) { layer.destroy(); layerDOM.delete(id); }
    });
    /* Add/update */
    layerMeta.forEach(meta => {
      if (!layerDOM.has(meta.id)) {
        const l = new Layer(meta.id);
        layerDOM.set(meta.id, l);
        l.mount(containerEl, meta);
      } else {
        layerDOM.get(meta.id).applyStyle(meta);
      }
    });
    /* Sync image src */
    layerDOM.forEach(l => l.updateImage());
    if (containerEl) {
      layerMeta.forEach(meta => {
        const layer = layerDOM.get(meta.id);
        if (layer?.el) layer.appendTo(containerEl);
      });
    }
  }

  function scaleNudgeFromKey(event) {
    if (!event.altKey) return 0;
    if (event.key === '-' || event.code === 'Minus') return -SCALE_STEP;
    if (event.key === ';' || event.key === '+' || event.key === '=' || event.code === 'Semicolon' || event.code === 'Equal') return SCALE_STEP;
    return 0;
  }

  function scalePresetFromKey(event) {
    if (!event.altKey) return 0;
    if (event.key === ',' || event.code === 'Comma') return 0.5;
    if (event.key === '.' || event.code === 'Period') return 2;
    return 0;
  }

  function arrowDelta(event) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') return -1;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') return 1;
    return 0;
  }

  function updateShortcutMode(event) {
    if (!event.altKey) return;
    const key = event.key.toLowerCase();
    if (key === 'b') {
      activeShortcutMode = 'blend';
      event.preventDefault();
      event.stopPropagation();
    } else if (key === 'a') {
      activeShortcutMode = 'alpha';
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function releaseShortcutMode(event) {
    const key = event.key.toLowerCase();
    if (key === 'alt' || key === 'b' || key === 'a') activeShortcutMode = null;
  }

  function handleLayerShortcut(event) {
    if (event.altKey && event.shiftKey && !event.ctrlKey && !event.metaKey) {
      const key = event.key.toLowerCase();
      if (key === 'j' || key === 'k') {
        event.preventDefault();
        event.stopPropagation();
        return selectLayerByOffset(key === 'j' ? 1 : -1);
      }
    }

    if (!globalEnabled || !activeLayerId) return false;
    const meta = getActiveMeta();
    if (!meta) return false;

    updateShortcutMode(event);

    /* Handle opacity with Alt + A + ; / Alt + A + - */
    if (event.altKey && activeShortcutMode === 'alpha') {
      const key = event.key;
      const isPlus = key === ';' || key === '+' || key === '=' || event.code === 'Semicolon' || event.code === 'Equal';
      const isMinus = key === '-' || event.code === 'Minus';
      if (isPlus || isMinus) {
        event.preventDefault();
        event.stopPropagation();
        const step = event.shiftKey ? 0.1 : 0.01;
        const delta = isPlus ? step : -step;
        meta.opacity = Math.min(1, Math.max(0, meta.opacity + delta));
        layerDefaults.opacity = meta.opacity;
        layerDOM.get(meta.id)?.applyStyle(meta);
        panel?.renderControls(); panel?.renderLayers(); debounceSave();
        return true;
      } else if (key.toLowerCase() === 'a') {
        return true;
      }
      return false;
    }

    /* Handle blend mode with Alt + B + ; / Alt + B + - */
    if (event.altKey && activeShortcutMode === 'blend') {
      const key = event.key;
      const isNext = key === ';' || key === '+' || key === '=' || event.code === 'Semicolon' || event.code === 'Equal';
      const isPrev = key === '-' || event.code === 'Minus';
      if (isNext || isPrev) {
        event.preventDefault();
        event.stopPropagation();
        const delta = isNext ? 1 : -1;
        const currentIndex = Math.max(0, BLEND_ORDER.indexOf(meta.blendMode));
        meta.blendMode = BLEND_ORDER[(currentIndex + delta + BLEND_ORDER.length) % BLEND_ORDER.length];
        meta.invert = false;
        layerDefaults.blendMode = meta.blendMode;
        layerDOM.get(meta.id)?.applyStyle(meta);
        panel?.renderControls(); panel?.renderLayers(); debounceSave();
        return true;
      } else if (key.toLowerCase() === 'b') {
        return true;
      }
      return false;
    }

    if (activeShortcutMode && event.altKey) {
      const key = event.key.toLowerCase();
      return key === 'a' || key === 'b';
    }

    const scaleDelta = scaleNudgeFromKey(event);
    if (scaleDelta) {
      event.preventDefault();
      event.stopPropagation();
      meta.scale = normalizeScale(meta.scale + scaleDelta, meta.scale);
      layerDOM.get(meta.id)?.applyStyle(meta);
      panel?.renderControls(); panel?.renderLayers(); debounceSave();
      return true;
    }

    if (event.altKey && event.key.toLowerCase() === 'g') {
      event.preventDefault();
      event.stopPropagation();
      gridConfig.enabled = !gridConfig.enabled;
      applyGrid(gridConfig); panel?.renderGrid(); debounceSave();
      return true;
    }
    if (event.altKey && event.key.toLowerCase() === 'h') {
      event.preventDefault();
      event.stopPropagation();
      meta.visible = !meta.visible;
      layerDOM.get(meta.id)?.applyStyle(meta); panel?.renderLayers(); debounceSave();
      return true;
    }
    if (event.altKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      event.stopPropagation();
      meta.locked = !meta.locked;
      layerDOM.get(meta.id)?.applyStyle(meta); panel?.renderControls(); panel?.renderLayers(); debounceSave();
      return true;
    }
    if (event.altKey && (event.key === '[' || event.key === ']')) {
      event.preventDefault();
      event.stopPropagation();
      meta.scale = normalizeScale(meta.scale * (event.key === '[' ? 0.5 : 2), meta.scale);
      layerDOM.get(meta.id)?.applyStyle(meta); panel?.renderControls(); panel?.renderLayers(); debounceSave();
      return true;
    }
    return false;
  }

  function setEnabled(v) {
    globalEnabled = v;
    layerMeta.forEach(m => layerDOM.get(m.id)?.applyStyle(m));
  }

  function isDiffPixelVisible() {
    return panel ? panel._visible : panelVisiblePref;
  }

  function refreshOverlayVisibility() {
    layerMeta.forEach(m => layerDOM.get(m.id)?.applyStyle(m));
    applyGrid(gridConfig);
  }

  function setPanelVisiblePreference(visible) {
    panelVisiblePref = !!visible;
    queueStorageSet({ [K.PANEL_VISIBLE]: panelVisiblePref });
  }

  function destroyLayer(id) {
    layerDOM.get(id)?.destroy();
    layerDOM.delete(id);
    imageData.delete(id);
  }

  function removeLayerById(id) {
    const idx = layerMeta.findIndex(meta => meta.id === id);
    if (idx < 0) return false;
    layerMeta.splice(idx, 1);
    destroyLayer(id);
    if (activeLayerId === id) activeLayerId = layerMeta[Math.max(0, idx - 1)]?.id ?? null;
    refreshLayers();
    return true;
  }

  function removeAllLayers() {
    layerDOM.forEach(layer => layer.destroy());
    layerDOM.clear();
    imageData.clear();
    layerMeta = [];
    activeLayerId = null;
    if (containerEl) containerEl.innerHTML = '';
    refreshLayers();
  }

  function setAllLayerBlendModes(blendMode) {
    if (!VALID_BLEND.has(blendMode)) return false;
    layerDefaults.blendMode = blendMode;
    layerMeta.forEach(meta => {
      meta.blendMode = blendMode;
      meta.invert = false;
      layerDOM.get(meta.id)?.applyStyle(meta);
    });
    return true;
  }

  function areAllLayersVisible() {
    return layerMeta.length > 0 && layerMeta.every(meta => meta.visible);
  }

  function setAllLayerVisibility(visible) {
    if (!layerMeta.length) return false;
    layerMeta.forEach(meta => {
      meta.visible = !!visible;
      layerDOM.get(meta.id)?.applyStyle(meta);
    });
    return true;
  }

  function applyGrid(cfg) {
    Object.assign(gridConfig, sanitizeGrid(cfg));
    if (!gridEl) return;
    if (gridConfig.enabled && isDiffPixelVisible()) {
      const s = gridConfig.size, c = gridConfig.color;
      gridEl.style.setProperty('display', 'block', 'important');
      gridEl.style.backgroundImage =
        `linear-gradient(${c} 1px,transparent 1px),linear-gradient(90deg,${c} 1px,transparent 1px)`;
      gridEl.style.backgroundSize = `${s}px ${s}px`;
    } else { gridEl.style.setProperty('display', 'none', 'important'); }
  }

  /* ── Storage: save ───────────────────────── */
  function debounceSave(immediate = false) {
    const seq = ++_saveSeq;
    nextStateVersion();
    clearTimeout(_saveTimer);
    _saveTimer = setTimeout(() => {
      saveToStorage(seq).catch(error => {
        if (!isExtensionContextInvalidError(error)) console.warn('[DiffPixel] Failed to save state', error);
      });
    }, immediate ? 0 : 280);
  }

  async function saveToStorage(seq = _saveSeq) {
    if (seq !== _saveSeq) return;
    const version = pendingStateVersion ?? nextStateVersion();
    const payload = snapshotState(version);
    latestStateVersion = version;
    if (pendingStateVersion === version) pendingStateVersion = null;
    _writeQueue = _writeQueue
      .catch(() => {})
      .then(async () => {
        if (seq !== _saveSeq) return;
        await safeStorageSet(payload);
      });
    await _writeQueue;
  }

  /* ── Storage: load ───────────────────────── */
  async function loadFromStorage() {
    const res = await safeStorageGet([K.STATE, K.IMAGES, K.THEME, K.LANG, K.PANEL_POS, K.PANEL_VISIBLE]);
    langMode = normalizeLang(res[K.LANG]);
    updateActiveLang();
    currentTheme = normalizeTheme(res[K.THEME] ?? preferredTheme());
    panelVisiblePref = res[K.PANEL_VISIBLE] === true;
    if (res[K.IMAGES]) Object.entries(res[K.IMAGES]).forEach(([id, d]) => imageData.set(id, d));
    if (res[K.STATE]) {
      const s = res[K.STATE];
      globalEnabled = s.enabled ?? false;
      activeLayerId = s.activeLayerId ?? null;
      latestStateVersion = normalizeStateVersion(s.version);
      pendingStateVersion = null;
      if (s.grid) Object.assign(gridConfig, sanitizeGrid(s.grid));
      if (s.layerDefaults && typeof s.layerDefaults === 'object') {
        layerDefaults.opacity = typeof s.layerDefaults.opacity === 'number' ? Math.min(1, Math.max(0, s.layerDefaults.opacity)) : layerDefaults.opacity;
        layerDefaults.blendMode = VALID_BLEND.has(s.layerDefaults.blendMode) ? s.layerDefaults.blendMode : layerDefaults.blendMode;
      }
      layerMeta = (s.layers ?? []).filter(m => m && typeof m.id === 'string').map(sanitizeMeta);
    }
    return res[K.PANEL_POS] ?? null;
  }

  /* ── Utility helpers ───────────────────── */
  function getFullState() {
    return {
      enabled: globalEnabled, activeLayerId, grid: gridConfig, layerDefaults,
      layers: layerMeta.map(m => ({ ...m, imageData: imageData.get(m.id) ?? '' })),
    };
  }

  /* ─────────────────────────────────────────────
     PANEL CSS — embedded in shadow root
  ──────────────────────────────────────────────── */
  const PANEL_WIDTH = 376;
  const PANEL_EDGE_GAP = 18;

  const PANEL_HEADER_HEIGHT = 46;
  const PANEL_CSS = `
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    :host { all: initial; }

    .dp-p {
      /* Page rules such as * { letter-spacing } reach the host and would be inherited from there */
      all: initial; display: block; box-sizing: border-box;
      --bg: #14171f; --surf: #232835; --line: #78829b; --tx: #ffffff;
      --acc: #7db0ff; --acc-fg: #0a1020; --hover: #323a4c; --dng: #ff8a9c;
      color-scheme: dark;

      position: fixed; width: min(${PANEL_WIDTH}px, calc(100vw - 16px));
      background: var(--bg); color: var(--tx);
      border: 1px solid var(--line); border-radius: 6px;
      font: 400 13px/1.4 -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Hiragino Sans', 'Yu Gothic UI', Meiryo, sans-serif;
      font-variant-numeric: tabular-nums;
      z-index: 2147483647; overflow: hidden; user-select: none;
    }
    .dp-p[data-theme="light"] {
      --bg: #f2f3f8; --surf: #ffffff; --line: #7d859c; --tx: #14171f;
      --acc: #0055cc; --acc-fg: #ffffff; --hover: #dfe6f5; --dng: #c4213f;
      color-scheme: light;
    }
    button, input, select { font: inherit; color: inherit; }
    svg { display: block; flex: none; }
    [hidden] { display: none !important; }
    :focus-visible { outline: 2px solid var(--tx); outline-offset: 2px; }

    /* Header */
    .dp-header {
      display: flex; align-items: center; gap: 8px; height: 44px; padding: 0 8px 0 12px;
      background: var(--surf); border-bottom: 1px solid var(--line);
      cursor: grab; touch-action: none;
    }
    .dp-header:active { cursor: grabbing; }
    .dp-logo { display: flex; align-items: center; gap: 8px; margin-right: auto; pointer-events: none; }
    .dp-logo-img, .dp-logo-fallback { width: 20px; height: 20px; display: block; }
    .dp-logo-tx { font-size: 14px; font-weight: 700; white-space: nowrap; }
    .dp-p.collapsed .dp-header { height: 44px; border-bottom: 0; }
    .dp-p.collapsed .dp-body { display: none; }
    .dp-p.collapsed .dp-chev { transform: rotate(180deg); }

    /* Overlay switch */
    .dp-tog { display: flex; align-items: center; min-height: 32px; cursor: pointer; position: relative; }
    .dp-tog input, .dp-add input { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
    .dp-track { width: 40px; height: 24px; padding: 3px; border: 1px solid var(--line); border-radius: 12px; background: var(--bg); }
    .dp-thumb { display: block; width: 16px; height: 16px; border-radius: 50%; background: var(--line); transition: transform .12s; }
    .dp-tog input:checked + .dp-track { background: var(--acc); border-color: var(--acc); }
    .dp-tog input:checked + .dp-track .dp-thumb { background: var(--acc-fg); transform: translateX(16px); }
    .dp-tog input:focus-visible + .dp-track { outline: 2px solid var(--tx); outline-offset: 2px; }

    /* Body */
    .dp-body { max-height: min(616px, calc(100vh - 74px)); overflow: hidden auto; scrollbar-width: thin; }
    .dp-sec { display: grid; gap: 8px; padding: 12px; border-bottom: 1px solid var(--line); }

    /* Buttons */
    .dp-btn {
      display: inline-flex; align-items: center; justify-content: center; gap: 6px;
      min-width: 32px; height: 32px; padding: 0 10px;
      border: 1px solid var(--line); border-radius: 4px; background: var(--surf);
      font-weight: 600; white-space: nowrap; cursor: pointer; transition: background-color .12s;
    }
    .dp-btn:hover { background: var(--hover); }
    .dp-btn:active { transform: translateY(1px); }
    .dp-btn.on, .dp-btn.main { background: var(--acc); border-color: var(--acc); color: var(--acc-fg); }
    .dp-btn.sq { width: 32px; padding: 0; flex: none; }
    .dp-btn.plain { border-color: transparent; background: none; }
    .dp-btn.plain:hover { background: var(--hover); }
    .dp-btn.danger { color: var(--dng); }

    /* Layers */
    .dp-shead { display: flex; align-items: center; gap: 4px; min-height: 32px; }
    .dp-slabel { margin-right: auto; font-weight: 700; white-space: nowrap; }
    .dp-ll { display: grid; gap: 4px; }
    .dp-li {
      display: flex; align-items: center; gap: 8px; height: 48px; padding: 0 4px; min-width: 0;
      border: 1px solid var(--line); border-radius: 4px; background: var(--surf); cursor: pointer;
    }
    .dp-li:hover { background: var(--hover); }
    .dp-li.active { background: var(--acc); border-color: var(--acc); color: var(--acc-fg); }
    .dp-li.hid .dp-th, .dp-li.hid .dp-linfo { opacity: .7; }
    .dp-reorder { display: grid; flex: none; }
    .dp-orderbtn, .dp-layer-actions button {
      display: grid; place-items: center; border: 0; border-radius: 4px; background: none; cursor: pointer;
    }
    .dp-orderbtn { width: 24px; height: 22px; }
    .dp-orderbtn:disabled { opacity: .4; cursor: default; }
    .dp-layer-actions { display: flex; flex: none; }
    .dp-layer-actions button { width: 30px; height: 32px; }
    .dp-orderbtn:not(:disabled):hover, .dp-layer-actions button:hover { background: rgb(127 140 170 / .35); }
    .dp-li.active :focus-visible { outline-color: var(--acc-fg); outline-offset: -2px; }
    .dp-th { width: 36px; height: 28px; flex: none; overflow: hidden; border: 1px solid var(--line); border-radius: 2px; background: #ffffff; }
    .dp-th img { width: 100%; height: 100%; object-fit: cover; display: block; }
    .dp-linfo { flex: 1; min-width: 0; }
    .dp-lname, .dp-lmeta { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .dp-lname { font-weight: 700; }
    .dp-empty { padding: 20px 12px; border: 1px dashed var(--line); border-radius: 4px; text-align: center; }
    .dp-adds { display: flex; flex-wrap: wrap; gap: 8px; }
    .dp-adds > :last-child { flex: 1 1 auto; }

    /* Controls */
    #dp-ctrl { display: none; }
    .dp-row { display: grid; grid-template-columns: 56px minmax(0, 1fr); gap: 8px; align-items: center; }
    .dp-row > div { display: flex; align-items: center; gap: 4px; min-width: 0; }
    .dp-cl { font-weight: 600; white-space: nowrap; }
    .dp-nw {
      display: flex; align-items: center; flex: 1; min-width: 0; height: 32px; padding: 0 8px;
      border: 1px solid var(--line); border-radius: 4px; background: var(--surf); white-space: nowrap;
    }
    .dp-nw:focus-within { outline: 2px solid var(--tx); outline-offset: 1px; }
    .dp-num { width: 100%; min-width: 0; border: 0; background: none; outline: none; text-align: right; -moz-appearance: textfield; appearance: textfield; }
    .dp-num::-webkit-inner-spin-button, .dp-num::-webkit-outer-spin-button { -webkit-appearance: none; }
    .dp-ni { text-align: left; user-select: text; }
    .dp-unit { padding-left: 3px; }
    .dp-sel { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 1px solid var(--line); border-radius: 4px; background: var(--surf); font-weight: 600; cursor: pointer; }
    .dp-sel option { background: var(--surf); color: var(--tx); }
    /* Orange on black is what a drifted blue leaves behind, so it is reserved for Difference */
    .dp-blend-row.is-diff .dp-sel { background: #000000; border-color: #ffaa33; color: #ffaa33; }
    .dp-sl { --v: 50%; -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: 32px; background: none; cursor: pointer; }
    .dp-sl::-webkit-slider-runnable-track { height: 4px; border-radius: 2px; background: linear-gradient(90deg, var(--acc) var(--v), var(--line) var(--v)); }
    .dp-sl::-webkit-slider-thumb { -webkit-appearance: none; width: 18px; height: 18px; margin-top: -7px; border: 2px solid var(--surf); border-radius: 50%; background: var(--acc); }
    .dp-row > .dp-axes { flex-wrap: wrap; gap: 4px 6px; }
    .dp-axis { display: flex; align-items: center; gap: 2px; flex: 1 1 130px; min-width: 0; }
    .dp-axis b { width: 10px; }
    .dp-axis .dp-btn { width: 28px; min-width: 28px; }
    .dp-axis .dp-nw { padding: 0 4px; }
    .dp-qa { display: grid; grid-template-columns: repeat(3, 1fr); gap: 4px; }
    .dp-trow { display: grid; grid-template-columns: 1fr 84px; gap: 8px; }
    .dp-onum-w { flex: 0 0 68px; }

    /* Footer */
    .dp-foot { display: flex; align-items: center; gap: 4px; padding: 6px 8px; background: var(--surf); }
    .dp-foot .dp-sel { flex: none; width: 112px; border-color: transparent; font-weight: 400; }
    .dp-foot .dp-sel:hover { background: var(--hover); }
    .dp-foot .dp-btn { font-weight: 400; }
    .dp-help { margin-left: auto; }

    /* Drop zone overlay (inside panel) */
    .dp-dropzone {
      display: none; position: absolute; inset: 0; z-index: 20; pointer-events: none;
      align-items: center; justify-content: center; flex-direction: column; gap: 8px;
      background: var(--bg); border: 2px dashed var(--acc); border-radius: 5px; font-weight: 700;
    }
    .dp-dropzone.active { display: flex; }

    @media (max-width: 360px) {
      .dp-row > .dp-scale { flex-wrap: wrap; }
      .dp-scale .dp-nw { flex-basis: 84px; }
      .dp-foot { flex-wrap: wrap; }
    }
    @media (prefers-reduced-motion: reduce) {
      * { transition: none !important; }
    }
  `;

  /* ── Panel HTML ──────────────────────────── */
  function buildPanelHTML(collapsed = false) {
    const moveShortcutTitle = t('shortcutMove');
    const layerSwitchTitle = t('shortcutLayerSwitch');
    const blendShortcutTitle = t('shortcutBlend');
    const alphaShortcutTitle = t('shortcutAlpha');
    const scaleNudgeTitle = t('shortcutScaleNudge');
    const collapseTitle = t(collapsed ? 'expandPanel' : 'collapsePanel');
    const scaleDownTitle = t('scaleDecreaseTitle');
    const scaleUpTitle = t('scaleIncreaseTitle');
    const scaleHalfTitle = t('scaleHalfTitle');
    const scaleDoubleTitle = t('scaleDoubleTitle');
    const gridTitle = t('gridTitle');
    const xLeftTitle = t('xDecrementTitle');
    const xRightTitle = t('xIncrementTitle');
    const yUpTitle = t('yDecrementTitle');
    const yDownTitle = t('yIncrementTitle');
    const allVisibilityTitle = t(areAllLayersVisible() ? 'hideAllLayersTitle' : 'showAllLayersTitle');
    const logoURL = extensionAsset('icons/icon32.png');
    const logoFallback = `<svg class="dp-logo-fallback" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" rx="2" fill="var(--acc)" stroke="#04121a" stroke-width="1.3"/>
      <rect x="12" y="1" width="9" height="9" rx="2" fill="#0b6f86" stroke="#04121a" stroke-width="1.3"/>
      <rect x="1" y="12" width="9" height="9" rx="2" fill="#087089" stroke="#04121a" stroke-width="1.3"/>
      <rect x="12" y="12" width="9" height="9" rx="2" fill="var(--acc)" stroke="#04121a" stroke-width="1.3"/>
      <path d="M3.6 3.4h3.8M14.6 3.4h3.8M3.6 14.4h3.8M14.6 14.4h3.8" stroke="#5feeff" stroke-width="1" stroke-linecap="round" opacity=".85"/>
    </svg>`;
    const logoMark = logoURL
      ? `<img class="dp-logo-img" src="${logoURL}" width="20" height="20" alt="" aria-hidden="true">`
      : logoFallback;

    return `<div class="dp-p" id="dpp" data-theme="${currentTheme}" role="region" aria-label="DiffPixel">
      <!-- Header -->
      <div class="dp-header" id="dp-drag">
        <div class="dp-logo">${logoMark}<span class="dp-logo-tx">DiffPixel</span></div>
        <label class="dp-tog" title="${t('toggleOverlay')}"><input type="checkbox" id="dp-en" aria-label="${t('toggleOverlay')}"/><span class="dp-track"><span class="dp-thumb"></span></span></label>
        <button type="button" class="dp-btn sq plain" id="dp-col" title="${collapseTitle}" aria-label="${collapseTitle}"><span class="dp-chev">${ICONS.up}</span></button>
      </div>
      <!-- Drop zone overlay -->
      <div class="dp-dropzone" id="dp-dropzone">
        <svg width="24" height="24" viewBox="0 0 36 36" fill="none" aria-hidden="true"><path d="M18 6v16M11 14l7-9 7 9" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 28h24" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
        <span>${t('dropHint')}</span>
      </div>
      <!-- Body -->
      <div class="dp-body">
        <!-- Layers -->
        <div class="dp-sec">
          <div class="dp-shead">
            <span class="dp-slabel">${t('sectionLayers')}</span>
            <button type="button" class="dp-btn plain" id="dp-vis-all" title="${allVisibilityTitle}" aria-label="${allVisibilityTitle}"><span id="dp-vis-all-label">${t(areAllLayersVisible() ? 'hideAllLayers' : 'showAllLayers')}</span></button>
            <button type="button" class="dp-btn plain danger" id="dp-clear-all" title="${t('clearAllTitle')}">${t('btnClearAll')}</button>
          </div>
          <div class="dp-ll" id="dp-ll" role="listbox" aria-label="${t('sectionLayers')}" title="${layerSwitchTitle}">
            <p class="dp-empty" id="dp-empty">${t('emptyState')}</p>
          </div>
          <div class="dp-adds">
            <label class="dp-btn dp-add" id="dp-add" role="button" tabindex="0" title="${t('addLayerTitle')}">
              ${ICONS.plus}<span>${t('btnAddLayer')}</span>
              <input type="file" id="dp-file" accept="image/*" multiple tabindex="-1" aria-label="${t('addLayerTitle')}"/>
            </label>
            <button type="button" class="dp-btn" id="dp-paste">${t('btnPasteLayer')}</button>
          </div>
        </div>
        <!-- Controls -->
        <div class="dp-sec" id="dp-ctrl">
          <div class="dp-row">
            <span class="dp-cl">${t('labelLayerName')}</span>
            <div><div class="dp-nw"><input type="text" id="dp-lname" class="dp-num dp-ni" placeholder="${t('layerNamePlaceholder')}" maxlength="32" aria-label="${t('labelLayerName')}"/></div></div>
          </div>
          <div class="dp-row dp-blend-row" id="dp-blend-row">
            <span class="dp-cl">${t('labelBlend')}</span>
            <div>
              <select id="dp-blend" class="dp-sel" title="${blendShortcutTitle}" aria-label="${t('labelBlend')}">
              <option value="normal">${t('blendNormal')}</option>
              <option value="invert">${t('blendInvert')}</option>
              <option value="difference">${t('blendDifference')}</option>
              <option value="multiply">${t('blendMultiply')}</option>
              <option value="screen">${t('blendScreen')}</option>
              <option value="overlay">${t('blendOverlay')}</option>
              <option value="hard-light">${t('blendHardLight')}</option>
              <option value="exclusion">${t('blendExclusion')}</option>
              </select>
              <button type="button" class="dp-btn" id="dp-blend-all" title="${t('applyBlendAllTitle')}">${t('btnApplyBlendAll')}</button>
            </div>
          </div>
          <div class="dp-row">
            <span class="dp-cl">${t('labelOpacity')}</span>
            <div>
              <input type="range" id="dp-osl" class="dp-sl" min="0" max="100" step="1" value="50" title="${alphaShortcutTitle}" aria-label="${t('labelOpacity')}"/>
              <div class="dp-nw dp-onum-w"><input type="number" id="dp-onum" class="dp-num" min="0" max="100" value="50" title="${alphaShortcutTitle}" aria-label="${t('labelOpacity')}"/><span class="dp-unit">%</span></div>
            </div>
          </div>
          <div class="dp-row">
            <span class="dp-cl">${t('labelPosition')}</span>
            <div class="dp-axes">
              <div class="dp-axis">
                <b>${t('labelX')}</b>
                <button type="button" class="dp-btn sq dp-sb" data-f="x" data-d="-1" title="${xLeftTitle}" aria-label="${t('labelX')} -1">${ICONS.left}</button>
                <div class="dp-nw"><input type="number" id="dp-xi" class="dp-num" value="0" step="1" title="${moveShortcutTitle}" aria-label="${t('labelX')}"/><span class="dp-unit">px</span></div>
                <button type="button" class="dp-btn sq dp-sb" data-f="x" data-d="1" title="${xRightTitle}" aria-label="${t('labelX')} +1">${ICONS.right}</button>
              </div>
              <div class="dp-axis">
                <b>${t('labelY')}</b>
                <button type="button" class="dp-btn sq dp-sb" data-f="y" data-d="-1" title="${yUpTitle}" aria-label="${t('labelY')} -1">${ICONS.up}</button>
                <div class="dp-nw"><input type="number" id="dp-yi" class="dp-num" value="0" step="1" title="${moveShortcutTitle}" aria-label="${t('labelY')}"/><span class="dp-unit">px</span></div>
                <button type="button" class="dp-btn sq dp-sb" data-f="y" data-d="1" title="${yDownTitle}" aria-label="${t('labelY')} +1">${ICONS.down}</button>
              </div>
            </div>
          </div>
          <div class="dp-row">
            <span class="dp-cl">${t('labelScale')}</span>
            <div class="dp-scale">
              <button type="button" class="dp-btn sq dp-sb" data-f="scale" data-d="-1" title="${scaleDownTitle}" aria-label="${t('labelScale')} -0.1">${ICONS.minus}</button>
              <div class="dp-nw"><input type="text" id="dp-si" class="dp-num" value="1.00" inputmode="decimal" autocomplete="off" title="${moveShortcutTitle}; ${scaleNudgeTitle}" aria-label="${t('labelScale')}"/><span class="dp-unit">x</span></div>
              <button type="button" class="dp-btn sq dp-sb" data-f="scale" data-d="1" title="${scaleUpTitle}" aria-label="${t('labelScale')} +0.1">${ICONS.plus}</button>
              <button type="button" class="dp-btn" id="dp-half" title="${scaleHalfTitle}" aria-label="${t('btnScaleHalf')}">0.5x</button>
              <button type="button" class="dp-btn" id="dp-double" title="${scaleDoubleTitle}" aria-label="${t('btnScaleDouble')}">2x</button>
            </div>
          </div>
          <div class="dp-qa">
            <button type="button" class="dp-btn" id="dp-reset" title="${t('btnResetTitle')}">${t('btnReset')}</button>
            <button type="button" class="dp-btn" id="dp-center" title="${t('btnCenterTitle')}">${t('btnCenter')}</button>
            <button type="button" class="dp-btn" id="dp-fitw" title="${t('btnFitWTitle')}">${t('btnFitW')}</button>
          </div>
        </div>
        <!-- Tools -->
        <div class="dp-sec dp-trow">
          <button type="button" class="dp-btn" id="dp-grid" title="${gridTitle}" aria-pressed="false">${ICONS.grid}<span>${t('btnGrid')}</span></button>
          <div class="dp-nw"><input type="number" id="dp-gnum" class="dp-num" min="2" max="128" step="1" value="8" aria-label="${t('gridSizeLabel')}"/><span class="dp-unit">px</span></div>
        </div>
        <!-- Settings -->
        <div class="dp-foot">
          <select class="dp-sel" id="dp-lang" title="${t('languageTitle')}" aria-label="${t('languageTitle')}">
            <option value="auto" ${langMode === 'auto' ? 'selected' : ''}>${t('languageAuto')}</option>
            <option value="en" ${langMode === 'en' ? 'selected' : ''}>${t('languageEnglish')}</option>
            <option value="ja" ${langMode === 'ja' ? 'selected' : ''}>${t('languageJapanese')}</option>
          </select>
          <button type="button" class="dp-btn plain" id="dp-theme"></button>
          <button type="button" class="dp-btn plain dp-help" id="dp-help" title="${t('helpTitle')}">${t('helpLabel')}</button>
        </div>
      </div>
    </div>`;
  }

  /* ── DiffPixelPanel ──────────────────────── */
  class DiffPixelPanel {
    constructor() {
      this.host = null; this.shadow = null; this.root = null;
      this._px = 0; this._py = 0; this._dragging = false;
      this._ox = 0; this._oy = 0; this._collapsed = false;
      this._dragCleanup = null;
      this._visible = true;
      this._onPaste = e => this._handlePaste(e);
      this._onResize = () => this._setPos(this._px, this._py);
    }

    show(persist = true) {
      this._visible = true;
      if (persist) setPanelVisiblePreference(true);
      else panelVisiblePref = true;
      ensureDOM();
      if (!this.host || !this.host.isConnected) {
        this.mount({ x: this._px, y: this._py });
      } else {
        this.host.style.display = '';
      }
      refreshLayers();
      applyGrid(gridConfig);
      setEnabled(globalEnabled);
      this.renderAll();
    }

    hide(persist = true) {
      this._visible = false;
      if (persist) setPanelVisiblePreference(false);
      else panelVisiblePref = false;
      this.destroy();
      destroyOverlayDOM();
    }

    toggle() {
      this._visible ? this.hide(true) : this.show(true);
      return this._visible;
    }

    mount(savedPos) {
      this.host = document.createElement('div');
      this.host.id = 'dp-panel-host';
      Object.assign(this.host.style, { position:'fixed', top:'0', left:'0', zIndex:'2147483647', pointerEvents:'none', overflow:'visible' });
      document.documentElement.appendChild(this.host);

      this.shadow = this.host.attachShadow({ mode: 'open' });
      const styleEl = document.createElement('style');
      styleEl.textContent = PANEL_CSS;
      this.shadow.appendChild(styleEl);
      const wrapper = document.createElement('div');
      wrapper.innerHTML = buildPanelHTML(this._collapsed);
      this.shadow.appendChild(wrapper.firstElementChild);
      this.root = this.shadow.getElementById('dpp');
      this.root.style.pointerEvents = 'auto';

      this.applyTheme(currentTheme);

      const defX = Math.max(0, window.innerWidth - PANEL_WIDTH - PANEL_EDGE_GAP), defY = 20;
      this._px = savedPos?.x ?? defX;
      this._py = savedPos?.y ?? defY;
      this._setPos(this._px, this._py);

      this._bindEvents();
      document.addEventListener('paste', this._onPaste, { capture: true });
      window.addEventListener('resize', this._onResize, { passive: true });
      this.renderAll();
    }

    _setPos(x, y) {
      const panelWidth = this.root?.getBoundingClientRect().width || Math.min(PANEL_WIDTH, Math.max(0, window.innerWidth - 16));
      this._px = Math.min(Math.max(0, x), Math.max(0, window.innerWidth - panelWidth));
      this._py = Math.min(Math.max(0, y), window.innerHeight - PANEL_HEADER_HEIGHT);
      this.root.style.left = `${this._px}px`;
      this.root.style.top  = `${this._py}px`;
    }

    applyTheme(theme) {
      currentTheme = normalizeTheme(theme);
      this.root?.setAttribute('data-theme', currentTheme);
      const btn = this.shadow?.getElementById('dp-theme');
      if (btn) {
        btn.title = t(currentTheme === 'light' ? 'themeDark' : 'themeLight');
        btn.textContent = t(currentTheme === 'light' ? 'themeNowLight' : 'themeNowDark');
      }
    }

    refreshLanguage() {
      if (!this.root) return;
      const wrapper = document.createElement('div');
      wrapper.innerHTML = buildPanelHTML(this._collapsed);
      const nextRoot = wrapper.firstElementChild;
      nextRoot.style.pointerEvents = 'auto';
      nextRoot.style.left = this.root.style.left;
      nextRoot.style.top = this.root.style.top;
      nextRoot.classList.toggle('collapsed', this._collapsed);
      this.root.replaceWith(nextRoot);
      this.root = nextRoot;
      this.applyTheme(currentTheme);
      this._bindEvents();
      this.renderAll();
    }

    /* ── Render ── */
    renderAll() {
      if (!this.shadow) return;
      this.renderEnable(); this.renderLayers(); this.renderControls(); this.renderGrid();
    }

    renderEnable() {
      if (!this.shadow) return;
      const cb = this.shadow.getElementById('dp-en');
      if (cb) cb.checked = globalEnabled;
    }

    renderLayers() {
      if (!this.shadow) return;
      const list  = this.shadow.getElementById('dp-ll');
      const empty = this.shadow.getElementById('dp-empty');
      if (!list || !empty) return;
      list.querySelectorAll('.dp-li').forEach(el => el.remove());
      empty.style.display = layerMeta.length === 0 ? '' : 'none';
      empty.setAttribute('aria-hidden', String(layerMeta.length !== 0));
      const hasLayers = layerMeta.length > 0;
      const allVisible = areAllLayersVisible();
      const visibilityAll = this.shadow.getElementById('dp-vis-all');
      const visibilityLabel = this.shadow.getElementById('dp-vis-all-label');
      const visibilityTitle = t(allVisible ? 'hideAllLayersTitle' : 'showAllLayersTitle');
      if (visibilityAll) {
        visibilityAll.hidden = !hasLayers;
        visibilityAll.title = visibilityTitle;
        visibilityAll.setAttribute('aria-label', visibilityTitle);
      }
      if (visibilityLabel) visibilityLabel.textContent = t(allVisible ? 'hideAllLayers' : 'showAllLayers');
      const clearAll = this.shadow.getElementById('dp-clear-all');
      if (clearAll) clearAll.hidden = !hasLayers;
      this.shadow.getElementById('dp-add')?.classList.toggle('main', !hasLayers);

      layerMeta.forEach((meta, index) => {
        const item = document.createElement('div');
        item.className = 'dp-li' + (meta.id === activeLayerId ? ' active' : '') + (meta.visible ? '' : ' hid');
        item.dataset.id = meta.id;
        item.tabIndex = 0;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', String(meta.id === activeLayerId));
        item.setAttribute('aria-label', `${meta.name}, ${Math.round(meta.opacity * 100)}%, ${meta.x}px ${meta.y}px, x${formatScale(meta.scale)}`);

        const th = document.createElement('div'); th.className = 'dp-th';
        const img = imageData.get(meta.id);
        if (img) {
          const i = document.createElement('img');
          i.src = img;
          i.alt = '';
          i.setAttribute('aria-hidden', 'true');
          th.appendChild(i);
        }

        const info = document.createElement('div'); info.className = 'dp-linfo';
        const nameDiv = document.createElement('div'); nameDiv.className = 'dp-lname';
        nameDiv.textContent = meta.name;
        const metaDiv = document.createElement('div'); metaDiv.className = 'dp-lmeta';
        metaDiv.textContent = [`${Math.round(meta.opacity * 100)}%`, `X ${meta.x}`, `Y ${meta.y}`, `${formatScale(meta.scale)}x`].join('\u2002');
        info.appendChild(nameDiv); info.appendChild(metaDiv);

        const reorder = document.createElement('div');
        reorder.className = 'dp-reorder';

        const moveUp = document.createElement('button');
        moveUp.type = 'button';
        moveUp.className = 'dp-orderbtn';
        moveUp.title = t('moveLayerUp');
        moveUp.setAttribute('aria-label', `${t('moveLayerUp')}: ${meta.name}`);
        moveUp.disabled = index === 0;
        moveUp.innerHTML = ICONS.up;
        moveUp.addEventListener('click', e => {
          e.stopPropagation();
          if (moveLayerInStack(meta.id, -1)) {
            activeLayerId = meta.id;
            refreshLayers(); this.renderLayers(); debounceSave();
          }
        });

        const moveDown = document.createElement('button');
        moveDown.type = 'button';
        moveDown.className = 'dp-orderbtn';
        moveDown.title = t('moveLayerDown');
        moveDown.setAttribute('aria-label', `${t('moveLayerDown')}: ${meta.name}`);
        moveDown.disabled = index === layerMeta.length - 1;
        moveDown.innerHTML = ICONS.down;
        moveDown.addEventListener('click', e => {
          e.stopPropagation();
          if (moveLayerInStack(meta.id, 1)) {
            activeLayerId = meta.id;
            refreshLayers(); this.renderLayers(); debounceSave();
          }
        });

        reorder.appendChild(moveUp);
        reorder.appendChild(moveDown);

        const vis = document.createElement('button');
        vis.type = 'button';
        vis.className = 'dp-visbtn';
        vis.title = `${t(meta.visible ? 'visHide' : 'visShow')} (Alt + H)`;
        vis.setAttribute('aria-label', t(meta.visible ? 'visHide' : 'visShow'));
        vis.setAttribute('aria-pressed', String(!!meta.visible));
        vis.innerHTML = meta.visible ? ICONS.shown : ICONS.hidden;
        vis.addEventListener('click', e => {
          e.stopPropagation();
          meta.visible = !meta.visible;
          layerDOM.get(meta.id)?.applyStyle(meta);
          this.renderLayers(); debounceSave();
        });

        const lock = document.createElement('button');
        lock.type = 'button';
        lock.className = 'dp-list-lock';
        lock.title = `${t('btnLock')} (Alt + L)`;
        lock.setAttribute('aria-label', `${t('btnLock')}: ${meta.name}`);
        lock.setAttribute('aria-pressed', String(!!meta.locked));
        lock.innerHTML = meta.locked ? ICONS.locked : ICONS.unlocked;
        lock.addEventListener('click', e => {
          e.stopPropagation();
          meta.locked = !meta.locked;
          layerDOM.get(meta.id)?.applyStyle(meta);
          this.renderLayers(); this.renderControls(); debounceSave();
        });

        const del = document.createElement('button');
        del.type = 'button';
        del.className = 'dp-list-del';
        del.title = t('btnRemove');
        del.setAttribute('aria-label', `${t('btnRemove')}: ${meta.name}`);
        del.innerHTML = ICONS.remove;
        del.addEventListener('click', e => {
          e.stopPropagation();
          this._removeLayer(meta.id);
        });

        const actions = document.createElement('div');
        actions.className = 'dp-layer-actions';
        actions.appendChild(lock);
        actions.appendChild(vis);
        actions.appendChild(del);

        item.appendChild(reorder); item.appendChild(th); item.appendChild(info); item.appendChild(actions);
        item.addEventListener('click', () => {
          activeLayerId = meta.id; this.renderLayers(); this.renderControls(); debounceSave();
        });
        item.addEventListener('keydown', e => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          activeLayerId = meta.id; this.renderLayers(); this.renderControls(); debounceSave();
        });
        list.appendChild(item);
      });
    }

    renderControls() {
      if (!this.shadow) return;
      const meta = getActiveMeta();
      const ctrl = this.shadow.getElementById('dp-ctrl');
      if (!ctrl) return;
      if (!meta) { ctrl.style.display = 'none'; return; }
      ctrl.style.display = 'grid';
      const g = id => this.shadow.getElementById(id);
      const ni = g('dp-lname'); if (ni && ni !== this.shadow.activeElement) ni.value = meta.name;
      const v = Math.round(meta.opacity * 100);
      const os = g('dp-osl'); if (os) { os.value = v; os.style.setProperty('--v', `${v}%`); }
      const on = g('dp-onum'); if (on) on.value = v;
      const xi = g('dp-xi'); if (xi) xi.value = meta.x;
      const yi = g('dp-yi'); if (yi) yi.value = meta.y;
      const si = g('dp-si'); if (si && si !== this.shadow.activeElement) si.value = formatScale(meta.scale);
      const bl = g('dp-blend'); if (bl) bl.value = meta.blendMode;
      g('dp-blend-row')?.classList.toggle('is-diff', meta.blendMode === 'difference');
    }

    renderGrid() {
      if (!this.shadow) return;
      const btn  = this.shadow.getElementById('dp-grid');
      const inp  = this.shadow.getElementById('dp-gnum');
      btn?.classList.toggle('on', gridConfig.enabled);
      btn?.setAttribute('aria-pressed', String(!!gridConfig.enabled));
      if (inp)  inp.value = gridConfig.size;
    }

    _removeLayer(id) {
      if (!removeLayerById(id)) return;
      this.renderAll(); debounceSave(true);
    }

    _nudgeActiveLayer(event) {
      const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      if (!arrowKeys.includes(event.key)) return false;
      const meta = getActiveMeta();
      if (!meta || meta.locked) return false;
      const step = event.shiftKey ? 10 : 1;
      if (event.key === 'ArrowLeft')  meta.x -= step;
      if (event.key === 'ArrowRight') meta.x += step;
      if (event.key === 'ArrowUp')    meta.y -= step;
      if (event.key === 'ArrowDown')  meta.y += step;
      event.preventDefault();
      event.stopPropagation();
      layerDOM.get(meta.id)?.applyStyle(meta);
      this.renderControls(); this.renderLayers(); debounceSave();
      return true;
    }

    /* ── Events ── */
    _bindEvents() {
      const g = id => this.shadow.getElementById(id);

      /* Panel drag */
      g('dp-drag')?.addEventListener('pointerdown', e => {
        if (e.target.closest('button,label,input,select')) return;
        e.preventDefault();
        this._dragging = true;
        this._ox = e.clientX - this._px;
        this._oy = e.clientY - this._py;
        const onMove = e => { if (this._dragging) this._setPos(e.clientX - this._ox, e.clientY - this._oy); };
        const onUp   = () => {
          this._dragCleanup?.();
          queueStorageSet({ [K.PANEL_POS]: { x: this._px, y: this._py } });
        };
        this._dragCleanup = () => {
          this._dragging = false;
          document.removeEventListener('pointermove', onMove, { capture: true });
          document.removeEventListener('pointerup',   onUp,   { capture: true });
          this._dragCleanup = null;
        };
        document.addEventListener('pointermove', onMove, { capture: true, passive: true });
        document.addEventListener('pointerup',   onUp,   { capture: true });
      });

      /* Collapse */
      const colBtn = g('dp-col');
      colBtn?.addEventListener('click', () => {
        this._collapsed = !this._collapsed;
        this.root.classList.toggle('collapsed', this._collapsed);
        const nextTitle = t(this._collapsed ? 'expandPanel' : 'collapsePanel');
        colBtn.title = nextTitle;
        colBtn.setAttribute('aria-label', nextTitle);
      });

      /* Drop zone on the panel itself */
      const dropZone = g('dp-dropzone');
      let _dropCounter = 0;
      this.root.addEventListener('dragenter', e => {
        if (e.dataTransfer?.types && [...e.dataTransfer.types].includes('Files')) {
          _dropCounter++; dropZone?.classList.add('active');
        }
      });
      this.root.addEventListener('dragleave', () => {
        _dropCounter = Math.max(0, _dropCounter - 1);
        if (_dropCounter === 0) dropZone?.classList.remove('active');
      });
      this.root.addEventListener('dragover', e => { e.preventDefault(); e.stopPropagation(); });
      this.root.addEventListener('drop', e => {
        e.preventDefault(); e.stopPropagation();
        _dropCounter = 0; dropZone?.classList.remove('active');
        const files = [...(e.dataTransfer.files ?? [])].filter(f => f.type.startsWith('image/'));
        if (files.length) this._addLayers(files);
      });

      /* Language */
      g('dp-lang')?.addEventListener('change', e => {
        langMode = normalizeLang(e.target.value);
        updateActiveLang();
        queueStorageSet({ [K.LANG]: langMode });
        this.refreshLanguage();
      });

      /* Help */
      g('dp-help')?.addEventListener('click', () => {
        const manualLang = activeLang === 'ja' ? 'ja' : 'en';
        window.open(`${MANUAL_URL}#${manualLang}`, '_blank', 'noopener,noreferrer');
      });

      /* Theme */
      g('dp-theme')?.addEventListener('click', () => {
        const next = currentTheme === 'dark' ? 'light' : 'dark';
        this.applyTheme(next);
        queueStorageSet({ [K.THEME]: next });
        if (canUseExtensionApi()) {
          try { chrome.runtime.sendMessage({ type: 'THEME_CHANGED', theme: next }); } catch {}
        }
      });

      /* Enable */
      g('dp-en')?.addEventListener('change', e => { setEnabled(e.target.checked); debounceSave(); });

      /* File upload (multiple) */
      g('dp-add')?.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        g('dp-file')?.click();
      });
      g('dp-file')?.addEventListener('change', e => {
        const files = [...(e.target.files ?? [])].filter(f => f.type.startsWith('image/'));
        if (files.length) this._addLayers(files);
        e.target.value = '';
      });
      g('dp-paste')?.addEventListener('click', () => {
        this._pasteFromClipboard().catch(error => {
          if (!isExtensionContextInvalidError(error)) console.warn('[DiffPixel] Failed to paste image from clipboard', error);
        });
      });
      g('dp-vis-all')?.addEventListener('click', () => {
        const nextVisible = !areAllLayersVisible();
        if (!setAllLayerVisibility(nextVisible)) return;
        this.renderLayers();
        debounceSave(true);
      });
      g('dp-clear-all')?.addEventListener('click', () => {
        if (!layerMeta.length) return;
        if (!window.confirm(t('clearAllConfirm'))) return;
        removeAllLayers();
        this.renderAll();
        debounceSave(true);
      });

      this.root.addEventListener('keydown', e => {
        if (handleLayerShortcut(e)) return;
        const path = e.composedPath?.() ?? [];
        if (path.some(node => node instanceof Element && node.matches?.('input, textarea, select'))) return;
        this._nudgeActiveLayer(e);
      }, { capture: true });

      /* Opacity */
      const arrowKeys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
      const blurAndNudgeOnArrow = el => {
        el?.addEventListener('keydown', e => {
          if (!arrowKeys.includes(e.key)) return;
          e.preventDefault();
          e.stopPropagation();
          e.target.blur();
          this._nudgeActiveLayer(e);
        });
      };

      g('dp-osl')?.addEventListener('input', e => {
        const meta = getActiveMeta(); if (!meta) return;
        const v = +e.target.value; meta.opacity = v / 100;
        layerDefaults.opacity = meta.opacity;
        const on = g('dp-onum'); if (on) on.value = v;
        e.target.style.setProperty('--v', `${v}%`);
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderLayers(); debounceSave();
      });
      g('dp-onum')?.addEventListener('input', e => {
        const meta = getActiveMeta(); if (!meta) return;
        const v = Math.min(100, Math.max(0, +e.target.value || 0)); meta.opacity = v / 100;
        layerDefaults.opacity = meta.opacity;
        const os = g('dp-osl'); if (os) { os.value = v; os.style.setProperty('--v', `${v}%`); }
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderLayers(); debounceSave();
      });
      blurAndNudgeOnArrow(g('dp-osl'));
      blurAndNudgeOnArrow(g('dp-onum'));

      /* X / Y / Scale inputs */
      const bindNum = (id, field, parse = parseInt) => {
        g(id)?.addEventListener('input', e => {
          const meta = getActiveMeta(); if (!meta) return;
          let v = parse(e.target.value, 10);
          if (field === 'scale') v = normalizeScale(v, meta.scale);
          else v = v || 0;
          meta[field] = v;
          layerDOM.get(meta.id)?.applyStyle(meta); this.renderLayers(); debounceSave();
        });
      };
      bindNum('dp-xi', 'x');
      bindNum('dp-yi', 'y');
      bindNum('dp-si', 'scale', parseFloat);
      blurAndNudgeOnArrow(g('dp-xi'));
      blurAndNudgeOnArrow(g('dp-yi'));
      blurAndNudgeOnArrow(g('dp-si'));

      g('dp-si')?.addEventListener('blur', e => {
        const meta = getActiveMeta(); if (!meta) return;
        e.target.value = formatScale(meta.scale);
      });

      /* Step buttons */
      this.shadow.querySelectorAll('.dp-sb[data-f]').forEach(btn => {
        btn.addEventListener('click', e => {
          const meta = getActiveMeta(); if (!meta) return;
          const f = btn.dataset.f, d = +btn.dataset.d;
          if (f === 'x')     meta.x += d;
          else if (f === 'y') meta.y += d;
          else if (f === 'scale') meta.scale = normalizeScale(meta.scale + d * scaleStepFromEvent(e), meta.scale);
          layerDOM.get(meta.id)?.applyStyle(meta);
          this.renderControls(); this.renderLayers(); debounceSave();
        });
      });

      /* Quick actions */
      const doReset = () => {
        const meta = getActiveMeta(); if (!meta) return;
        meta.x = 0; meta.y = 0; meta.scale = 1;
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderControls(); this.renderLayers(); debounceSave();
      };
      const doCenter = () => {
        const meta = getActiveMeta(), layer = meta ? layerDOM.get(meta.id) : null; if (!meta || !layer) return;
        meta.x = Math.round((window.innerWidth  - (layer.img?.naturalWidth  ?? 0) * meta.scale) / 2);
        meta.y = Math.round((window.innerHeight - (layer.img?.naturalHeight ?? 0) * meta.scale) / 2);
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderControls(); this.renderLayers(); debounceSave();
      };
      const doFitW = () => {
        const meta = getActiveMeta(), layer = meta ? layerDOM.get(meta.id) : null; if (!meta || !layer) return;
        const nw = layer.img?.naturalWidth; if (!nw) return;
        meta.scale = normalizeScale(window.innerWidth / nw, meta.scale); meta.x = 0;
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderControls(); this.renderLayers(); debounceSave();
      };
      g('dp-reset')?.addEventListener('click', doReset);
      g('dp-center')?.addEventListener('click', doCenter);
      g('dp-fitw')?.addEventListener('click', doFitW);
      this._quickActionHanders = { reset: doReset, center: doCenter, fitw: doFitW };
      const multiplyScale = multiplier => {
        const meta = getActiveMeta(); if (!meta) return;
        meta.scale = normalizeScale(meta.scale * multiplier, meta.scale);
        layerDOM.get(meta.id)?.applyStyle(meta); this.renderControls(); this.renderLayers(); debounceSave();
      };
      g('dp-half')?.addEventListener('click', () => multiplyScale(0.5));
      g('dp-double')?.addEventListener('click', () => multiplyScale(2));

      /* Layer name */
      g('dp-lname')?.addEventListener('input', e => {
        const meta = getActiveMeta(); if (!meta) return;
        meta.name = e.target.value;
        clearTimeout(this._nt);
        this._nt = setTimeout(() => { this.renderLayers(); debounceSave(); }, 400);
      });

      /* Blend */
      const blendSelect = g('dp-blend');
      blendSelect?.addEventListener('keydown', e => {
        if (!arrowKeys.includes(e.key)) return;
        e.preventDefault();
        e.stopPropagation();
        e.target.blur();
        this._nudgeActiveLayer(e);
      });
      blendSelect?.addEventListener('change', e => {
        const meta = getActiveMeta(); if (!meta) return;
        meta.blendMode = e.target.value;
        meta.invert = false;
        layerDefaults.blendMode = meta.blendMode;
        g('dp-blend-row')?.classList.toggle('is-diff', meta.blendMode === 'difference');
        layerDOM.get(meta.id)?.applyStyle(meta); debounceSave();
        e.target.blur();
      });
      g('dp-blend-all')?.addEventListener('click', () => {
        const meta = getActiveMeta(); if (!meta) return;
        if (!setAllLayerBlendModes(meta.blendMode)) return;
        this.renderControls(); this.renderLayers(); debounceSave(true);
      });

      /* Grid */
      g('dp-grid')?.addEventListener('click', () => {
        gridConfig.enabled = !gridConfig.enabled; applyGrid(gridConfig); this.renderGrid(); debounceSave();
      });
      g('dp-gnum')?.addEventListener('input', e => {
        gridConfig.size = Math.min(128, Math.max(2, +e.target.value || 8));
        applyGrid(gridConfig); debounceSave();
      });
    }

    /* ── Add layers from one or more files ── */
    _clipboardImageFiles(event) {
      const clipboard = event.clipboardData;
      if (!clipboard) return [];
      const items = [...(clipboard.items ?? [])];
      const sourceFiles = items.length
        ? items.filter(item => item.kind === 'file' && item.type.startsWith('image/')).map(item => item.getAsFile()).filter(Boolean)
        : [...(clipboard.files ?? [])].filter(file => file.type.startsWith('image/'));

      return sourceFiles.map((file, index) => {
        const ext = IMAGE_EXT_BY_MIME[file.type] ?? 'png';
        const stamp = new Date().toISOString().replace('T', ' ').replace(/\.\d+Z$/, '').replace(/:/g, '.');
        const name = `${t('clipboardLayerName')} ${stamp}${index ? ` ${index + 1}` : ''}.${ext}`;
        try {
          return new File([file], name, { type: file.type, lastModified: file.lastModified || Date.now() });
        } catch {
          return file;
        }
      });
    }

    _handlePaste(event) {
      if (!this._visible || event.defaultPrevented || isEditablePasteTarget(event)) return;
      const files = this._clipboardImageFiles(event).filter(file => file.size <= MAX_IMAGE_BYTES);
      if (!files.length) return;
      event.preventDefault();
      event.stopPropagation();
      this._addLayers(files);
    }

    async _pasteFromClipboard() {
      if (!navigator.clipboard?.read) return;
      const items = await navigator.clipboard.read();
      const files = [];
      for (const item of items) {
        const type = item.types.find(type => type.startsWith('image/'));
        if (!type) continue;
        const blob = await item.getType(type);
        if (blob.size > MAX_IMAGE_BYTES) continue;
        const ext = IMAGE_EXT_BY_MIME[type] ?? 'png';
        const stamp = new Date().toISOString().replace('T', ' ').replace(/\.\d+Z$/, '').replace(/:/g, '.');
        const name = `${t('clipboardLayerName')} ${stamp}.${ext}`;
        try {
          files.push(new File([blob], name, { type, lastModified: Date.now() }));
        } catch {
          files.push(blob);
        }
      }
      if (files.length) this._addLayers(files);
    }

    _addLayers(files) {
      [...files].forEach(file => {
        if (!file.type.startsWith('image/') || file.size > MAX_IMAGE_BYTES) return;
        const reader = new FileReader();
        reader.onload = e => {
          const data = e.target.result;
          const id   = genId();
          const sourceName = typeof file.name === 'string' ? file.name : t('clipboardLayerName');
          const name = (sourceName.replace(/\.[^.]+$/, '') || t('layerDefault')).slice(0, 32);
          const meta = { id, name, opacity: layerDefaults.opacity, x: 0, y: 0, scale: 1, blendMode: layerDefaults.blendMode, visible: true, invert: false, locked: false };
          imageData.set(id, data);
          layerMeta.push(meta);
          activeLayerId = id;
          setEnabled(true);
          if (containerEl) {
            const l = new Layer(id); layerDOM.set(id, l); l.mount(containerEl, meta);
          }
          this.renderAll(); debounceSave(true);
        };
        reader.readAsDataURL(file);
      });
    }

    destroy() {
      this._dragCleanup?.();
      document.removeEventListener('paste', this._onPaste, { capture: true });
      window.removeEventListener('resize', this._onResize);
      this.host?.remove();
      this.host = null;
      this.shadow = null;
      this.root = null;
      this._quickActionHanders = null;
    }
  }

  /* ── Panel: on-demand creation ──────────── */
  async function createAndShowPanel(persist = true) {
    if (panel) { panel.show(persist); return; }
    if (!creatingPanelPromise) {
      creatingPanelPromise = (async () => {
        const res = await safeStorageGet(K.PANEL_POS);
        if (!panel) {
          panel = new DiffPixelPanel();
          panel.mount(res[K.PANEL_POS] ?? null);
        }
      })().finally(() => { creatingPanelPromise = null; });
    }
    await creatingPanelPromise;
    panel?.show(persist);
    panel?.renderAll();
    debounceSave();
  }

  /* ── chrome.runtime messages ── */
  if (canUseExtensionApi()) {
    try {
      chrome.runtime.onMessage.addListener((msg, sender, reply) => {
    const runtimeId = getRuntimeId();
    if (!runtimeId || !sender || sender.id !== runtimeId) return;
    switch (msg.type) {
      case 'PING': reply({ ok: true }); break;

      case 'GET_PANEL_STATUS':
        reply({ ok: true, visible: !!panel?._visible, mounted: !!panel?.host?.isConnected, preferred: panelVisiblePref });
        break;

      case 'TOGGLE_PANEL':
        if (!panel) { createAndShowPanel().then(() => reply({ ok: true, visible: true })); return true; }
        reply({ ok: true, visible: panel.toggle() }); break;

      case 'SHOW_PANEL':
        if (!panel) { createAndShowPanel(msg.persist !== false).then(() => reply({ ok: true, visible: true })); return true; }
        panel.show(msg.persist !== false); reply({ ok: true, visible: true }); break;

      case 'HIDE_PANEL':
        panel?.hide(msg.persist !== false); reply({ ok: true, visible: false }); break;

      case 'GET_STATE': reply(getFullState()); break;

      case 'SET_ENABLED':
        setEnabled(msg.enabled); panel?.renderEnable(); debounceSave(); reply({ ok: true }); break;

      case 'ADD_LAYER': {
        const { layer: l } = msg;
        if (!l || typeof l !== 'object' || typeof l.id !== 'string' || !VALID_ID_RE.test(l.id)) {
          reply({ error: 'invalid' }); break;
        }
        if (getMeta(l.id)) {
          reply({ error: 'duplicate' }); break;
        }
        if (typeof l.imageData === 'string' && l.imageData.startsWith('data:image/')) {
          imageData.set(l.id, l.imageData);
        }
        const meta = sanitizeMeta({ opacity: layerDefaults.opacity, blendMode: layerDefaults.blendMode, ...l });
        layerMeta.push(meta); activeLayerId = meta.id;
        setEnabled(true);
        if (containerEl) {
          const ld = new Layer(meta.id); layerDOM.set(meta.id, ld); ld.mount(containerEl, meta);
        }
        panel?.renderAll(); debounceSave(true); reply({ ok: true }); break;
      }

      case 'REMOVE_LAYER':
        removeLayerById(msg.layerId);
        panel?.renderAll(); debounceSave(true); reply({ ok: true }); break;

      case 'REMOVE_ALL_LAYERS':
        removeAllLayers();
        panel?.renderAll(); debounceSave(true); reply({ ok: true }); break;

      case 'SET_ALL_BLEND':
        if (!setAllLayerBlendModes(msg.blendMode)) { reply({ error: 'invalid' }); break; }
        panel?.renderAll(); debounceSave(true); reply({ ok: true }); break;

      case 'UPDATE_LAYER': {
        const meta = getMeta(msg.layerId);
        if (meta && msg.data && typeof msg.data === 'object') {
          const safe = sanitizeMeta({ ...meta, ...msg.data });
          Object.assign(meta, safe);
          layerDOM.get(msg.layerId)?.applyStyle(meta);
          panel?.renderLayers(); panel?.renderControls();
        }
        debounceSave(); reply({ ok: true }); break;
      }

      case 'SET_ACTIVE':
        activeLayerId = msg.layerId; panel?.renderLayers(); panel?.renderControls(); reply({ ok: true }); break;

      case 'SET_GRID':
        applyGrid(msg.grid); panel?.renderGrid(); debounceSave(); reply({ ok: true }); break;

      case 'GET_LAYER_INFO': {
        const l = layerDOM.get(msg.layerId);
        reply(l ? { viewportWidth: window.innerWidth, viewportHeight: window.innerHeight, imageNaturalWidth: l.img?.naturalWidth ?? 0, imageNaturalHeight: l.img?.naturalHeight ?? 0 } : null);
        break;
      }

      case 'LOAD_STATE': {
        const s = msg.state;
        if (!s || typeof s !== 'object') { reply({ error: 'invalid' }); break; }
        globalEnabled = typeof s.enabled === 'boolean' ? s.enabled : false;
        activeLayerId = typeof s.activeLayerId === 'string' ? s.activeLayerId : null;
        if (s.grid && typeof s.grid === 'object') Object.assign(gridConfig, sanitizeGrid(s.grid));
        if (s.layerDefaults && typeof s.layerDefaults === 'object') {
          layerDefaults.opacity = typeof s.layerDefaults.opacity === 'number' ? Math.min(1, Math.max(0, s.layerDefaults.opacity)) : layerDefaults.opacity;
          layerDefaults.blendMode = VALID_BLEND.has(s.layerDefaults.blendMode) ? s.layerDefaults.blendMode : layerDefaults.blendMode;
        }
        layerDOM.forEach(l => l.destroy()); layerDOM.clear(); layerMeta = []; imageData.clear();
        if (containerEl) containerEl.innerHTML = '';
        (s.layers ?? []).filter(l => l && typeof l.id === 'string').forEach(l => {
          if (typeof l.imageData === 'string' && l.imageData.startsWith('data:image/')) {
            imageData.set(l.id, l.imageData);
          }
          const meta = sanitizeMeta(l);
          layerMeta.push(meta);
          if (containerEl) {
            const ld = new Layer(meta.id); layerDOM.set(meta.id, ld); ld.mount(containerEl, meta);
          }
        });
        applyGrid(gridConfig); setEnabled(globalEnabled); panel?.renderAll();
        reply({ ok: true }); break;
      }

      default: reply({ error: 'unknown' });
    }
    return true;
      });
    } catch (error) {
      if (!isExtensionContextInvalidError(error)) throw error;
    }
  }

  /* ── Cross-tab sync via storage.onChanged ── */
  if (canUseExtensionApi()) {
    try {
    chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'local') return;

    let acceptedStateChange = false;
    if (changes[K.STATE]) {
      const s = changes[K.STATE].newValue;
      const incomingVersion = normalizeStateVersion(s?.version);
      const knownVersion = latestKnownStateVersion();
      if (s && typeof s === 'object' && (!knownVersion || compareStateVersions(incomingVersion, knownVersion) > 0)) {
        clearTimeout(_saveTimer);
        _saveSeq++;
        pendingStateVersion = null;
        latestStateVersion = incomingVersion;
        globalEnabled = typeof s.enabled === 'boolean' ? s.enabled : globalEnabled;
        activeLayerId = typeof s.activeLayerId === 'string' ? s.activeLayerId : activeLayerId;
        if (s.grid && typeof s.grid === 'object') Object.assign(gridConfig, sanitizeGrid(s.grid));
        if (s.layerDefaults && typeof s.layerDefaults === 'object') {
          layerDefaults.opacity = typeof s.layerDefaults.opacity === 'number' ? Math.min(1, Math.max(0, s.layerDefaults.opacity)) : layerDefaults.opacity;
          layerDefaults.blendMode = VALID_BLEND.has(s.layerDefaults.blendMode) ? s.layerDefaults.blendMode : layerDefaults.blendMode;
        }

        /* Sync layers: replace metadata and remount only when DiffPixel DOM is active. */
        layerDOM.forEach(layer => layer.destroy());
        layerDOM.clear();
        const newMeta = (s.layers ?? []).filter(m => m && typeof m.id === 'string').map(sanitizeMeta);
        layerMeta = newMeta;
        if (containerEl) newMeta.forEach(meta => {
          const l = new Layer(meta.id); layerDOM.set(meta.id, l); l.mount(containerEl, meta);
        });

        applyGrid(gridConfig); setEnabled(globalEnabled);
        panel?.renderAll();
        acceptedStateChange = true;
      }
    }

    if (changes[K.IMAGES] && (!changes[K.STATE] || acceptedStateChange)) {
      const imgs = changes[K.IMAGES].newValue ?? {};
      imageData.clear();
      Object.entries(imgs).forEach(([id, d]) => imageData.set(id, d));
      layerDOM.forEach(layer => layer.updateImage());
    }

    if (changes[K.THEME]) {
      panel?.applyTheme(changes[K.THEME].newValue);
    }

    if (changes[K.LANG]) {
      langMode = normalizeLang(changes[K.LANG].newValue);
      updateActiveLang();
      panel?.refreshLanguage();
    }

    if (changes[K.PANEL_VISIBLE]) {
      panelVisiblePref = changes[K.PANEL_VISIBLE].newValue === true;
      if (panelVisiblePref) {
        createAndShowPanel(false).then(() => panel?.renderAll());
      } else {
        panel?.hide(false);
      }
    }
      });
    } catch (error) {
      if (!isExtensionContextInvalidError(error)) throw error;
    }
  }

  /* ── Keyboard shortcuts ──────────────────── */
  document.addEventListener('keydown', e => {
    if (!globalEnabled || !activeLayerId || !isDiffPixelVisible()) return;
    const ae = document.activeElement;
    if (ae?.tagName === 'INPUT' || ae?.tagName === 'TEXTAREA' || ae?.isContentEditable) return;
    if (panel?.host?.contains(ae)) return;

    if (handleLayerShortcut(e)) return;

    /* Quick action shortcuts */
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      const key = e.key.toLowerCase();
      if (key === '0') { e.preventDefault(); panel?._quickActionHanders?.reset(); return; }
      if (key === 'c') { e.preventDefault(); panel?._quickActionHanders?.center(); return; }
      if (key === 'w') { e.preventDefault(); panel?._quickActionHanders?.fitw(); return; }

      /* Scale preset shortcuts */
      const scalePreset = scalePresetFromKey(e);
      if (scalePreset) {
        e.preventDefault();
        const meta = getActiveMeta();
        if (meta) {
          meta.scale = scalePreset;
          layerDOM.get(meta.id)?.applyStyle(meta);
          panel?.renderControls(); panel?.renderLayers(); debounceSave();
        }
        return;
      }
    }

    const meta = getActiveMeta();
    if (!meta) return;
    if (meta.locked) return;
    const step = e.shiftKey ? 10 : 1;
    let moved = false;
    if (e.key === 'ArrowLeft')  { meta.x -= step; moved = true; }
    if (e.key === 'ArrowRight') { meta.x += step; moved = true; }
    if (e.key === 'ArrowUp')    { meta.y -= step; moved = true; }
    if (e.key === 'ArrowDown')  { meta.y += step; moved = true; }
    if (moved) {
      e.preventDefault();
      layerDOM.get(meta.id)?.applyStyle(meta);
      panel?.renderControls(); panel?.renderLayers(); debounceSave();
    }
  }, { capture: true });
  document.addEventListener('keyup', releaseShortcutMode, { capture: true });
  window.addEventListener('blur', () => { activeShortcutMode = null; });

  /* ── Init ────────────────────────────────── */
  async function init() {
    document.getElementById('dp-panel-host')?.remove();
    destroyOverlayDOM();
    await loadFromStorage();
    if (panelVisiblePref) await createAndShowPanel(false);
  }

  init();
})();
