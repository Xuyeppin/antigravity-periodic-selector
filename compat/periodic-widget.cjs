// Self-contained main-world UI for Antigravity Periodic Model Selector (v1.5).
// - Periodic Basin HUD in the natural valley (cols 4-11, rows 1-2) for instant side-by-side comparison
// - Scientific atomic mass & electron configuration badges in the Element Spotlight plaque
// - Integrated 2-tier Spotlight + Gliding Circular White Thumb Slider:
//   - Element-matched colors with seamless flowing gradient at the highest effort tier
//   - Smooth spring expand/collapse from the model selector button, dark/light toggle, keyboard ← → nudge
//   - Zero-flicker in-place DOM updates & stays open until clicking outside
module.exports = function installAgPeriodicSelector() {
  if (window.__agPeriodicInstalled) return;
  if (!document.documentElement) {
    document.addEventListener('DOMContentLoaded', installAgPeriodicSelector, { once: true });
    return;
  }
  if (!window.__agPeriodicElementsFactory) return;

  window.__agPeriodicInstalled = true;
  const E = window.__agPeriodicElementsFactory();

  const HOST_ID = 'ag-periodic-selector-host';
  const HIDE_STYLE_ID = 'ag-periodic-hide-native-menus';
  const WIDGET_VERSION = 'v1.5';
  const GITHUB_RELEASES_URL = 'https://github.com/Xuyeppin/antigravity-periodic-selector/releases/latest';

  const CATEGORY_TINT = {
    nonmetal:   '#60A5FA',
    noble:      '#A78BFA',
    alkali:     '#F87171',
    alkaline:   '#FBBF24',
    metalloid:  '#2DD4BF',
    halogen:    '#38BDF8',
    transition: '#94A3B8',
    post:       '#34D399',
    lanthanide: '#F472B6',
    actinide:   '#FB7185',
  };

  // Authentic 118-element IUPAC atomic weights & ground-state electron configurations are provided directly on E.BY_NUMBER.get(z).mass / .shell.

  // Blue for below-High effort tiers; Blue-Purple gradient for High and above!
  const EFFORT_PALETTE = {
    none: {
      color: '#64748B', bg: '#64748B', glow: 'rgba(100, 116, 139, 0.28)',
      zh: '关闭', en: 'Off',
      zhHint: '直接输出，不进行额外思维链推演', enHint: 'Direct response without extended thinking',
    },
    minimal: {
      color: '#4F7DF3', bg: '#4F7DF3', glow: 'rgba(79, 125, 243, 0.35)',
      zh: '极简', en: 'Min',
      zhHint: '超低延迟，适合简单指令与快速补全', enHint: 'Ultra-low latency for quick completions',
    },
    low: {
      color: '#4F7DF3', bg: '#4F7DF3', glow: 'rgba(79, 125, 243, 0.38)',
      zh: '低', en: 'Low',
      zhHint: '轻快响应，适合日常问答与快速代码修改', enHint: 'Fast response for everyday Q&A and edits',
    },
    medium: {
      color: '#4F7DF3', bg: '#4F7DF3', glow: 'rgba(79, 125, 243, 0.42)',
      zh: '中', en: 'Med',
      zhHint: '均衡推理深度与生成速度，推荐日常主力使用', enHint: 'Balanced reasoning depth and velocity',
    },
    high: {
      color: '#6D5DFB',
      bg: 'linear-gradient(90deg, #4F7DF3 0%, #7C4DFF 100%)',
      glow: 'rgba(124, 77, 255, 0.45)',
      zh: '高', en: 'High',
      zhHint: '深度多步推演，适合复杂编码、调试与逻辑分析', enHint: 'Deep multi-step reasoning for complex coding',
    },
    xhigh: {
      color: '#8B5CF6',
      bg: 'linear-gradient(90deg, #4F7DF3 0%, #7C3AED 52%, #A855F7 100%)',
      glow: 'rgba(139, 92, 246, 0.50)',
      zh: '极高', en: 'XHigh',
      zhHint: '高强度长程思考，适合跨文件重构与架构设计', enHint: 'Intensive long-horizon reasoning & architecture',
    },
    extra: {
      color: '#8B5CF6',
      bg: 'linear-gradient(90deg, #4F7DF3 0%, #7C3AED 52%, #A855F7 100%)',
      glow: 'rgba(139, 92, 246, 0.50)',
      zh: '极高', en: 'Extra',
      zhHint: '高强度长程思考，适合跨文件重构与架构设计', enHint: 'Intensive long-horizon reasoning & architecture',
    },
    max: {
      color: '#9333EA',
      bg: 'linear-gradient(90deg, #4F7DF3 0%, #7C3AED 45%, #C026D3 100%)',
      glow: 'rgba(147, 51, 234, 0.54)',
      zh: '最高', en: 'Max',
      zhHint: '最大思考预算，面向高难度算法与科研级推演', enHint: 'Maximum thinking budget for frontier problems',
    },
  };
  const FALLBACK_COLORS = ['#4F7DF3', '#4F7DF3', '#7C4DFF', '#8B5CF6', '#9333EA'];

  const localGet = (k, fallback) => {
    try { const v = localStorage.getItem(k); return v === null ? fallback : v; } catch { return fallback; }
  };
  const localSet = (k, v) => {
    try { localStorage.setItem(k, String(v)); } catch {}
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  function loadEffortMap() {
    try {
      const raw = localGet('ag-periodic-effort-map', '');
      if (!raw) return new Map();
      const obj = JSON.parse(raw);
      return new Map(Object.entries(obj || {}));
    } catch {
      return new Map();
    }
  }

  function saveEffortMap(map) {
    try {
      const obj = {};
      for (const [k, v] of map.entries()) {
        if (k && v) obj[k] = v;
      }
      localSet('ag-periodic-effort-map', JSON.stringify(obj));
    } catch {}
  }

  function loadOrchConfig() {
    try {
      const raw = localGet('ag-periodic-orch-config', '');
      if (!raw) return null;
      const obj = JSON.parse(raw);
      if (obj && obj.configured && (obj.plannerValue != null || obj.plannerLabel) && (obj.executorValue != null || obj.executorLabel)) {
        return obj;
      }
      return null;
    } catch {
      return null;
    }
  }

  function saveOrchConfig(cfg) {
    try {
      if (!cfg) {
        localStorage.removeItem('ag-periodic-orch-config');
      } else {
        localSet('ag-periodic-orch-config', JSON.stringify(cfg));
      }
    } catch {}
  }

  let state = {
    open: false,
    closing: false,
    closeTimer: null,
    busy: false,
    lang: localGet('ag-periodic-lang', 'zh'),
    themeMode: localGet('ag-periodic-theme', 'auto'), // 'auto' | 'light' | 'dark'
    fullTable: localGet('ag-periodic-full', '0') === '1',
    models: [],
    effortsByBase: new Map(),
    lastEffortByBase: loadEffortMap(),
    orchPlanners: [],
    orchExecutors: [],
    orchDefaultPlanner: null,
    orchConfig: loadOrchConfig(),
    orchStep: 'idle', // 'idle' | 'planner' | 'executor' | 'done'
    orchDraftPlanner: null,
    orchDraftExecutor: null,
    selectedElementNum: null,
    selectedModelBase: null,
    hoveredElementNum: null,
    hoveredOtherBase: null,
    activeTrigger: null,
    currentLabel: '',
    bypassUntil: 0,
    selectionSeq: 0,
    openSessionId: 0,
    applyDebounceTimer: null,
    pendingDebounceJob: null,
    pendingApply: null,
    optimisticEffort: null,
    nativeOpTail: Promise.resolve(),
  };

  function normBaseKey(modelBase) {
    return E.cleanLabel(modelBase || '').toLowerCase();
  }

  function rememberModelEffort(modelBase, effortKey, elementNum = null) {
    if (!effortKey) return;
    const parsedEl = elementNum || E.parseModelInfo(modelBase || '').element?.number || null;
    const k1 = normBaseKey(modelBase);
    if (k1) state.lastEffortByBase.set(k1, effortKey);
    if (parsedEl) state.lastEffortByBase.set(`el:${parsedEl}`, effortKey);
    saveEffortMap(state.lastEffortByBase);

    if (modelBase && state.effortsByBase.has(modelBase)) {
      const prev = state.effortsByBase.get(modelBase) || [];
      if (prev.some(o => o.key === effortKey)) {
        state.effortsByBase.set(modelBase, prev.map(o => ({ ...o, checked: o.key === effortKey })));
      }
    }
    for (const m of state.models) {
      if ((k1 && m.modelBase.toLowerCase() === k1) || (parsedEl && m.element?.number === parsedEl)) {
        m.effort = effortKey;
      }
    }
  }

  function getRememberedEffort(modelBase, elementNum = null) {
    const parsedEl = elementNum || E.parseModelInfo(modelBase || '').element?.number || null;
    if (parsedEl && state.lastEffortByBase.has(`el:${parsedEl}`)) {
      return state.lastEffortByBase.get(`el:${parsedEl}`);
    }
    const k1 = normBaseKey(modelBase);
    if (k1 && state.lastEffortByBase.has(k1)) {
      return state.lastEffortByBase.get(k1);
    }
    return null;
  }

  function extractOrchestratorCore(label) {
    const clean = E.cleanLabel(label || '');
    const m = clean.match(/^Orchestrator\s*\(([^)]+)\)\s*$/i);
    return m ? m[1].trim() : null;
  }

  function extractStepKey(label) {
    const orchCore = extractOrchestratorCore(label);
    if (orchCore) return `orch:${orchCore.toLowerCase()}`;
    return E.extractEffort(label);
  }

  function stripEffortSuffix(label) {
    const clean = E.cleanLabel(label || '');
    if (extractOrchestratorCore(clean)) return 'Orchestrator';
    if (!E.extractEffort(clean)) return clean;
    return clean
      .replace(/\s*\((Minimal|Min|Low|Medium|Med|High|XHigh|Extra\s*High|Extra|Max|极简|低|中|高|极高|超高|最高)\)\s*$/i, '')
      .replace(/\s+(Minimal|Low|Medium|High|XHigh|Extra\s*High|Extra|Max|极简|低|中|高|极高|超高|最高)(?:\s+(?:新|NEW|BETA|默认|DEFAULT))?\s*$/i, '')
      .trim() || clean;
  }

  function rememberEffortFromLabel(label) {
    if (!label) return;
    const stepKey = extractStepKey(label);
    if (!stepKey) return;
    const info = E.parseModelInfo(label);
    if (info.element) {
      const matched = state.models.find(m => m.element?.number === info.element.number);
      rememberModelEffort(matched ? matched.modelBase : stripEffortSuffix(label), stepKey, info.element.number);
    } else {
      const base = stripEffortSuffix(label);
      const baseLow = base.toLowerCase();
      const fullLow = E.cleanLabel(label).toLowerCase();
      const matched = state.models.find(m => m.modelBase.toLowerCase() === baseLow)
        || state.models.find(m => fullLow.startsWith(m.modelBase.toLowerCase() + ' '));
      rememberModelEffort(matched ? matched.modelBase : base, stepKey, null);
    }
  }

  function isUserSelectionPending() {
    return Boolean(state.applyDebounceTimer || state.pendingApply || state.busy);
  }

  function cancelPendingDebounce() {
    if (state.applyDebounceTimer) {
      clearTimeout(state.applyDebounceTimer);
      state.applyDebounceTimer = null;
    }
    state.pendingDebounceJob = null;
  }

  function serializeNativeOp(fn) {
    const run = state.nativeOpTail.then(fn, fn);
    state.nativeOpTail = run.then(() => undefined, () => undefined);
    return run;
  }

  const I18N = {
    zh: {
      title: 'Gemini 元素周期表',
      subtitle: '单击切换模型 · 双击即选即关 · 滑钮或 ← → 调档 · Alt+M 快捷呼出',
      compact: '4 周期',
      full: '全表 118',
      themeDark: '🌙 深色',
      themeLight: '☀️ 浅色',
      nativeList: '原生列表 ↗',
      basinTitle: 'GEMINI 4 元素矩阵',
      otherGoogle: '其他 Gemini / 编排模型',
      otherNonGoogle: '其他模型',
      effortTitle: '思考程度',
      orchModeBadge: '⚡ 编排模式',
      orchStep1Title: '步骤 1/2 · 选择编排模型（领导）与思考程度',
      orchStep2Title: '步骤 2/2 · 选择实际执行模型与思考程度',
      orchNextBtn: '实际执行模型选择 →',
      orchBackBtn: '← 上一步',
      orchFinishBtn: '✓ 选择完毕',
      orchCancelBtn: '取消',
      orchResetBtn: '↻ 重置编排模型',
      orchLeaderRole: '★ 编排模型 · 领导',
      orchExecutorRole: '⚙ 实际执行模型',
      orchPipLeader: '主',
      orchPipExecutor: '执',
      orchPipBoth: '主·执',
      orchPickedLeader: '领导',
      currentBadge: '当前使用',
      availableBadge: '可用',
      disabledBadge: '当前不可用',
      unavailableBadge: '暂未上线',
      noModels: '未识别到元素模型，点击右上角「原生列表」查看完整菜单。',
      tip: '双击元素即选即关 · ↑↓/Tab 切模型 · ← → 调档 · Enter 确认 · Alt+M 开关',
      updateIdle: '↻ 一键更新',
      updateChecking: '↻ 检查中...',
      updateUpdating: '↻ 更新中...',
      updateAvailable: '⬇ 更新至',
      updateLatest: '✓ 已是最新',
      updateDone: '✓ 已更新至',
      updateFailed: '⚠ 更新失败',
      updateNoSidecar: '请先通过插件安装启动以启用一键更新',
      updateTooltip: '点击从 GitHub 检查并一键更新（按住 Shift 点击强制覆盖同步）',
    },
    en: {
      title: 'Gemini Periodic Table',
      subtitle: 'Click to switch · Double-click to pick & close · ← → effort · Alt+M toggle',
      compact: '4 Periods',
      full: 'All 118',
      themeDark: '🌙 Dark',
      themeLight: '☀️ Light',
      nativeList: 'Native List ↗',
      basinTitle: 'GEMINI 4 ELEMENT MATRIX',
      otherGoogle: 'Other Gemini / Orchestrator Models',
      otherNonGoogle: 'Other Models',
      effortTitle: 'Thinking Effort',
      orchModeBadge: '⚡ Orchestrator Mode',
      orchStep1Title: 'Step 1/2 · Choose Planner (Leader) & Thinking Effort',
      orchStep2Title: 'Step 2/2 · Choose Executor Model & Thinking Effort',
      orchNextBtn: 'Select Executor →',
      orchBackBtn: '← Back',
      orchFinishBtn: '✓ Done',
      orchCancelBtn: 'Cancel',
      orchResetBtn: '↻ Reset Orchestrator',
      orchLeaderRole: '★ Planner · Leader',
      orchExecutorRole: '⚙ Executor Model',
      orchPipLeader: 'L',
      orchPipExecutor: 'E',
      orchPipBoth: 'L+E',
      orchPickedLeader: 'Leader',
      currentBadge: 'Active',
      availableBadge: 'Available',
      disabledBadge: 'Unavailable',
      unavailableBadge: 'Not Released',
      noModels: 'No element models detected. Click "Native List" to view the full menu.',
      tip: 'Double-click to pick & close · ↑↓/Tab cycle · ← → nudge · Enter confirm · Alt+M',
      updateIdle: '↻ Update',
      updateChecking: '↻ Checking...',
      updateUpdating: '↻ Updating...',
      updateAvailable: '⬇ Update to',
      updateLatest: '✓ Up to date',
      updateDone: '✓ Updated to',
      updateFailed: '⚠ Failed',
      updateNoSidecar: 'Plugin sidecar required for one-click update',
      updateTooltip: 'Click to check & update from GitHub (Shift+click to force sync)',
    },
  };
  const t = key => (I18N[state.lang] || I18N.zh)[key] || key;

  const hostPending = new Map();
  let hostReqSeq = 0;
  window.__agPeriodicHostReply = reply => {
    if (!reply || !reply.id) return;
    const item = hostPending.get(reply.id);
    if (!item) return;
    hostPending.delete(reply.id);
    clearTimeout(item.timer);
    item.resolve(reply);
  };

  function callHostAction(action, extra = {}, timeoutMs = 25000) {
    if (typeof window.__agPeriodicHostAction !== 'function') {
      return Promise.resolve({ ok: false, noSidecar: true, error: t('updateNoSidecar') });
    }
    return new Promise(resolve => {
      const id = `req_${++hostReqSeq}_${Date.now()}`;
      const timer = setTimeout(() => {
        hostPending.delete(id);
        resolve({ ok: false, error: 'Timeout' });
      }, timeoutMs);
      hostPending.set(id, { resolve, timer });
      try {
        window.__agPeriodicHostAction(JSON.stringify({ id, action, ...extra }));
      } catch (err) {
        clearTimeout(timer);
        hostPending.delete(id);
        resolve({ ok: false, error: err?.message || 'Host call failed' });
      }
    });
  }

  let updateResetTimer = null;
  const postUpdateInfo = window.__agPeriodicPostUpdate || null;
  if (postUpdateInfo) {
    try { delete window.__agPeriodicPostUpdate; } catch {}
  }
  const updateState = postUpdateInfo
    ? { status: 'updated', latestTag: postUpdateInfo.tag || WIDGET_VERSION, error: '' }
    : { status: 'idle', latestTag: '', error: '' };

  function getUpdateButtonView() {
    const st = updateState.status;
    if (st === 'checking') return { text: t('updateChecking'), cls: 'is-busy', disabled: true, title: t('updateTooltip') };
    if (st === 'updating') return { text: t('updateUpdating'), cls: 'is-busy', disabled: true, title: t('updateTooltip') };
    if (st === 'available') return { text: `${t('updateAvailable')} ${updateState.latestTag}`, cls: 'has-update', disabled: false, title: t('updateTooltip') };
    if (st === 'latest') return { text: t('updateLatest'), cls: 'is-ok', disabled: false, title: t('updateTooltip') };
    if (st === 'updated') return { text: `${t('updateDone')} ${updateState.latestTag || WIDGET_VERSION}`, cls: 'is-ok', disabled: false, title: t('updateTooltip') };
    if (st === 'error') return { text: t('updateFailed'), cls: 'is-err', disabled: false, title: updateState.error || t('updateTooltip') };
    return { text: t('updateIdle'), cls: '', disabled: false, title: t('updateTooltip') };
  }

  function refreshUpdateButton() {
    const btn = shadowRoot?.querySelector('[data-action="update-plugin"]');
    if (!btn) return;
    const view = getUpdateButtonView();
    btn.textContent = view.text;
    btn.disabled = view.disabled;
    btn.title = view.title;
    btn.className = `update-btn ${view.cls}`.trim();
  }

  function scheduleUpdateReset(delayMs = 3600) {
    if (updateResetTimer) clearTimeout(updateResetTimer);
    updateResetTimer = setTimeout(() => {
      updateResetTimer = null;
      if (updateState.status === 'latest' || updateState.status === 'updated' || updateState.status === 'error') {
        updateState.status = 'idle';
        updateState.error = '';
        refreshUpdateButton();
      }
    }, delayMs);
  }

  if (updateState.status === 'updated') {
    scheduleUpdateReset(5000);
  }

  async function checkUpdateInBackground() {
    if (updateState.status !== 'idle') return;
    if (typeof window.__agPeriodicHostAction !== 'function') return;
    const lastCheck = Number(localGet('ag-periodic-last-update-check', '0'));
    if (Date.now() - lastCheck < 30 * 60 * 1000) return;
    localSet('ag-periodic-last-update-check', String(Date.now()));
    const res = await callHostAction('check-update', {}, 12000);
    if (res?.ok && res.hasUpdate && updateState.status === 'idle') {
      updateState.status = 'available';
      updateState.latestTag = res.latestTag || '';
      refreshUpdateButton();
    }
  }

  async function handleOneClickUpdate(force = false) {
    if (updateState.status === 'checking' || updateState.status === 'updating') return;
    if (updateResetTimer) { clearTimeout(updateResetTimer); updateResetTimer = null; }
    if (typeof window.__agPeriodicHostAction !== 'function') {
      updateState.status = 'error';
      updateState.error = t('updateNoSidecar');
      refreshUpdateButton();
      scheduleUpdateReset(4000);
      try { window.open(GITHUB_RELEASES_URL, '_blank', 'noopener'); } catch {}
      return;
    }
    updateState.status = updateState.status === 'available' || force ? 'updating' : 'checking';
    updateState.error = '';
    refreshUpdateButton();

    const res = await callHostAction('apply-update', { force }, 30000);
    if (res?.ok && res.updated) {
      updateState.status = 'updated';
      updateState.latestTag = res.tag || WIDGET_VERSION;
      localSet('ag-periodic-last-update-check', String(Date.now()));
      refreshUpdateButton();
      scheduleUpdateReset(5000);
    } else if (res?.ok && res.alreadyLatest) {
      updateState.status = 'latest';
      updateState.latestTag = res.latestTag || WIDGET_VERSION;
      localSet('ag-periodic-last-update-check', String(Date.now()));
      refreshUpdateButton();
      scheduleUpdateReset(3500);
    } else {
      updateState.status = 'error';
      updateState.error = res?.error || 'GitHub unreachable';
      refreshUpdateButton();
      scheduleUpdateReset(4500);
    }
  }

  function isDarkTheme() {
    if (state.themeMode === 'dark') return true;
    if (state.themeMode === 'light') return false;
    const html = document.documentElement;
    // Respect Obsidian Prism theme attribute if present (works seamlessly standalone when absent)
    const prismTheme = html.getAttribute('data-ag-cs-theme');
    if (prismTheme === 'dark') return true;
    if (prismTheme === 'light') return false;
    if (html.classList.contains('dark') || html.dataset.theme === 'dark') return true;
    if (html.classList.contains('light') || html.dataset.theme === 'light') return false;
    const cs = getComputedStyle(html);
    if (cs.colorScheme === 'light') return false;
    if (cs.colorScheme === 'dark') return true;
    const varBg = cs.getPropertyValue('--background').trim();
    if (/^#([fF]{3}|[fF]{6}|f8|f9|fa|fb|fc|fd|fe)/i.test(varBg)) return false;
    if (/^#(0|1|2)[0-9a-f]{2,5}$/i.test(varBg)) return true;
    const fg = getComputedStyle(document.body || html).color;
    const mf = fg && fg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (mf) {
      const fgLum = (0.299 * Number(mf[1]) + 0.587 * Number(mf[2]) + 0.114 * Number(mf[3])) / 255;
      return fgLum > 0.5;
    }
    return false;
  }

  function detectSurfacePreset(dark) {
    const html = document.documentElement;
    if (!html.hasAttribute('data-ag-cs-style')) return 'default';
    const pal = (html.getAttribute('data-ag-cs-palette') || '').toLowerCase();
    const lightPreset = (html.getAttribute('data-ag-cs-light-preset') || '').toLowerCase();
    if (!pal || pal === 'host') return 'default';
    if (dark) {
      if (pal === 'warm' || pal === 'claude') return 'prism-warm-dark';
      if (pal === 'obsidian') return 'prism-obsidian-dark';
      return 'default';
    }
    if (pal === 'warm' || pal === 'claude' || lightPreset === 'alabaster') return 'prism-warm-light';
    if (pal === 'obsidian') return 'prism-cool-light';
    return 'default';
  }

  function hasBox(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= 4 && rect.height >= 4;
  }

  function findModelTriggers() {
    const primary = Array.from(document.querySelectorAll('[data-testid="model-selector-trigger"]')).filter(hasBox);
    if (primary.length) return primary;
    return Array.from(document.querySelectorAll(
      'button[role="combobox"][aria-haspopup], button[aria-label^="Select model"], button[aria-label*="模型"]'
    )).filter(el => hasBox(el) && !el.closest('#' + HOST_ID));
  }

  function getTriggerModelText(trigger) {
    if (!trigger) return '';
    // Strip Obsidian Prism decorative glyph / keycap spans if present; standalone uses direct innerText
    if (trigger.querySelector?.('.ag-cs-model-glyph, .ag-pp-mini-keycap')) {
      const clone = trigger.cloneNode(true);
      for (const deco of clone.querySelectorAll('.ag-cs-model-glyph, .ag-pp-mini-keycap')) deco.remove();
      const stripped = E.cleanLabel(clone.textContent || '');
      if (stripped) return stripped;
    }
    const rawInner = E.cleanLabel(trigger.innerText || '');
    if (rawInner && (E.isGoogleModel(rawInner) || isLikelyAiModelLabel(rawInner))) return rawInner;
    return E.cleanLabel(trigger.textContent || trigger.getAttribute('aria-label') || rawInner || '');
  }

  function setNativeMenusHidden(hidden) {
    let style = document.getElementById(HIDE_STYLE_ID);
    if (hidden) {
      if (!style) {
        style = document.createElement('style');
        style.id = HIDE_STYLE_ID;
        style.textContent = `
          [role="menu"], [data-testid="model-selector-panel"], [data-ag-cs-model-overlay="1"] {
            opacity: 0 !important;
            pointer-events: none !important;
            transition: none !important;
            transition-duration: 0s !important;
            animation: none !important;
            animation-duration: 0s !important;
          }
        `;
        document.head.appendChild(style);
      }
    } else if (style) {
      style.remove();
    }
  }

  function isMenuNodeOpen(menuEl, requireBox = true) {
    if (!menuEl || !menuEl.isConnected) return false;
    if (requireBox && !hasBox(menuEl)) return false;
    if (menuEl.hasAttribute('data-closed') || menuEl.hasAttribute('data-ending-style')) return false;
    if (menuEl.hasAttribute('data-base-ui-focusable') && !menuEl.hasAttribute('data-open')) return false;
    return true;
  }

  function findLiveNativePanel() {
    const panels = document.querySelectorAll('[data-testid="model-selector-panel"]');
    for (const panel of panels) {
      if (!panel.isConnected || !hasBox(panel)) continue;
      const parentMenu = panel.closest('[role="menu"]');
      if (parentMenu && !isMenuNodeOpen(parentMenu, true)) continue;
      return panel;
    }
    return null;
  }

  function hasAnyNativeMenuNode() {
    return Boolean(document.querySelector('[data-testid="model-selector-panel"], [role="menu"]'));
  }

  function findLiveNestedMenu(item = null) {
    const nestedMenus = document.querySelectorAll('[role="menu"][data-nested]');
    for (const nested of nestedMenus) {
      // Do not require non-zero bounding box: Obsidian Prism hides [data-nested] with display:none
      // while keeping all live Base UI effort radio nodes mounted and clickable.
      if (!isMenuNodeOpen(nested, false)) continue;
      if (nested.querySelectorAll('[data-testid="model-selector-effort-option"]').length < 1) continue;
      if (item && item.id) {
        const labelledBy = nested.getAttribute('aria-labelledby');
        if (labelledBy && labelledBy !== item.id) continue;
      }
      return nested;
    }
    return null;
  }

  function dispatchInternalKey(target, init) {
    const ev = new KeyboardEvent('keydown', init);
    ev.__agInternal = true;
    target.dispatchEvent(ev);
  }

  function closeNativeMenuIfOpen() {
    if (findLiveNativePanel() || document.querySelector('[role="menu"][data-open]')) {
      dispatchInternalKey(document, { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true });
    }
  }

  async function closeNativeMenuAndWait(maxWaitMs = 220) {
    for (let escAttempt = 0; escAttempt < 2; escAttempt++) {
      if (!findLiveNativePanel() && !document.querySelector('[role="menu"][data-open]')) break;
      dispatchInternalKey(document, { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true });
      const deadline = Date.now() + Math.min(120, maxWaitMs);
      while (Date.now() < deadline) {
        await sleep(20);
        if (!findLiveNativePanel() && !document.querySelector('[role="menu"][data-open]')) break;
      }
    }
    // Wait briefly if a dying Base UI portal (data-closed/data-ending-style) is still finishing unmount
    const cleanupDeadline = Date.now() + Math.min(120, maxWaitMs);
    while (Date.now() < cleanupDeadline && hasAnyNativeMenuNode() && !findLiveNativePanel()) {
      await sleep(20);
    }
  }

  function getLiveTrigger() {
    if (state.activeTrigger && state.activeTrigger.isConnected && hasBox(state.activeTrigger)) {
      return state.activeTrigger;
    }
    const found = findModelTriggers()[0] || null;
    if (found) state.activeTrigger = found;
    return found;
  }

  async function ensureNativePanelOpen(waitFirst = false) {
    let panel = findLiveNativePanel();
    if (panel) return panel;
    if (waitFirst) {
      for (let i = 0; i < 10; i++) {
        await sleep(20);
        panel = findLiveNativePanel();
        if (panel) return panel;
      }
    }
    // Wait briefly if a closing Base UI portal is mid-unmount so trig.click() opens cleanly
    for (let i = 0; i < 6 && hasAnyNativeMenuNode() && !findLiveNativePanel(); i++) {
      await sleep(20);
    }
    panel = findLiveNativePanel();
    if (panel) return panel;

    const trig = getLiveTrigger();
    if (!trig) return null;
    state.bypassUntil = Date.now() + 500;
    trig.click();
    for (let i = 0; i < 16; i++) {
      await sleep(25);
      panel = findLiveNativePanel();
      if (panel) return panel;
    }
    return null;
  }

  // Direct React Fiber access on the model selector trigger:
  // Reads all modelOptions + selectedModel + Orchestrator planner/executor lists in <0.1ms
  // WITHOUT ever mounting/opening Antigravity's heavy native DOM menu (0ms jank, 0 race conditions!).
  function readFiberModelContext(trigger) {
    const el = trigger || getLiveTrigger();
    if (!el) return null;
    try {
      const fk = Object.keys(el).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
      if (!fk) return null;
      let f = el[fk];
      for (let i = 0; f && i < 90; i++, f = f.return) {
        const p = f.memoizedProps;
        if (!p || typeof p !== 'object') continue;
        const cand = (typeof p.setSelectedModel === 'function' && Array.isArray(p.modelOptions))
          ? p
          : (p.value && typeof p.value === 'object' && typeof p.value.setSelectedModel === 'function' && Array.isArray(p.value.modelOptions) ? p.value : null);
        if (cand) {
          return {
            selectedModel: cand.selectedModel || null,
            setSelectedModel: cand.setSelectedModel,
            refreshModels: typeof cand.refreshModels === 'function' ? cand.refreshModels : null,
            modelOptions: cand.modelOptions,
            customModels: Array.isArray(cand.customModels) ? cand.customModels : [],
            locked: Boolean(cand.locked),
            orchestratorPick: cand.orchestratorPick || null,
            orchestratorPlanners: Array.isArray(cand.orchestratorPlanners) ? cand.orchestratorPlanners : [],
            orchestratorExecutors: Array.isArray(cand.orchestratorExecutors) ? cand.orchestratorExecutors : [],
            orchestratorDefaultPlanner: cand.orchestratorDefaultPlanner || null,
          };
        }
      }
    } catch {}
    return null;
  }

  function readPrefStore(trigger) {
    const el = trigger || getLiveTrigger();
    if (!el) return null;
    try {
      const fk = Object.keys(el).find(k => k.startsWith('__reactFiber$') || k.startsWith('__reactInternalInstance$'));
      if (!fk) return null;
      let f = el[fk];
      for (let i = 0; f && i < 360; i++, f = f.return) {
        const v = f.memoizedProps?.value;
        if (v && typeof v === 'object' && typeof v.getState === 'function') {
          try {
            const st = v.getState();
            if (st && typeof st.setPrefValues === 'function') return st;
          } catch {}
        }
      }
    } catch {}
    return null;
  }

  function isOrchestratorOption(opt) {
    if (!opt) return false;
    const mid = String(opt.modelId || '');
    if (mid === 'gemini-pro-coordinator' || mid === 'gemini-pro-orchestrator' || mid.startsWith('gemini-pro-orchestrator-')) {
      return true;
    }
    const clean = E.cleanLabel(opt.label || '');
    return Boolean(extractOrchestratorCore(clean)) || /^orchestrator$/i.test(clean);
  }

  function isOrchestratorLabel(label) {
    const clean = E.cleanLabel(label || '');
    return Boolean(extractOrchestratorCore(clean)) || /^orchestrator(\b|$)/i.test(clean);
  }

  function normalizeOrchOpt(opt) {
    if (!opt || typeof opt.label !== 'string') return null;
    const cleanLbl = E.cleanLabel(opt.label);
    if (!cleanLbl) return null;
    const eff = E.extractEffort(cleanLbl) || null;
    const modelBase = eff ? stripEffortSuffix(cleanLbl) : cleanLbl;
    const parsed = E.parseModelInfo(modelBase);
    return {
      value: opt.value ?? null,
      label: cleanLbl,
      modelId: opt.modelId || '',
      modelBase,
      effort: eff,
      elementNum: parsed.element?.number || null,
      disabled: Boolean(opt.disabled),
    };
  }

  function resolveOrchOption(pool, targetValue, targetLabel, fallbackPreferBase = null) {
    const usable = (pool || []).filter(o => o && !o.disabled);
    if (!usable.length) return null;
    if (targetValue != null && targetValue !== 0) {
      const byVal = usable.find(o => o.value === targetValue);
      if (byVal) return byVal;
    }
    if (targetLabel) {
      const low = E.cleanLabel(targetLabel).toLowerCase();
      const byLbl = usable.find(o => o.label.toLowerCase() === low);
      if (byLbl) return byLbl;
      const baseLow = stripEffortSuffix(targetLabel).toLowerCase();
      const byBase = usable.find(o => o.modelBase.toLowerCase() === baseLow);
      if (byBase) return byBase;
    }
    if (fallbackPreferBase) {
      const prefLow = fallbackPreferBase.toLowerCase();
      const byPref = usable.find(o => o.modelBase.toLowerCase().includes(prefLow) && o.effort === 'medium')
        || usable.find(o => o.modelBase.toLowerCase().includes(prefLow));
      if (byPref) return byPref;
    }
    return usable.find(o => o.effort === 'high') || usable.find(o => o.effort === 'medium') || usable[0];
  }

  function pickOrchOptionForBase(pool, matchElNum, matchBase, preferredEffort = null) {
    const usable = (pool || []).filter(o => o && !o.disabled);
    const cands = usable.filter(o => (
      matchElNum ? o.elementNum === matchElNum : o.modelBase.toLowerCase() === String(matchBase || '').toLowerCase()
    ));
    if (!cands.length) return null;
    if (preferredEffort) {
      const exact = cands.find(o => o.effort === preferredEffort);
      if (exact) return exact;
    }
    const remembered = getRememberedEffort(cands[0].modelBase, cands[0].elementNum);
    if (remembered) {
      const rem = cands.find(o => o.effort === remembered);
      if (rem) return rem;
    }
    return cands.find(o => o.effort === 'high') || cands.find(o => o.effort === 'medium') || cands[0];
  }

  function isEligibleInOrchPool(pool, elNum, modelBase) {
    return (pool || []).some(o => !o.disabled && (
      elNum ? o.elementNum === elNum : o.modelBase.toLowerCase() === String(modelBase || '').toLowerCase()
    ));
  }

  function commitOrchestratorPair(plannerOpt, executorOpt) {
    if (!plannerOpt || !executorOpt) return false;
    const cfg = {
      configured: true,
      plannerValue: plannerOpt.value ?? null,
      plannerLabel: plannerOpt.label,
      executorValue: executorOpt.value ?? null,
      executorLabel: executorOpt.label,
    };
    state.orchConfig = cfg;
    state.orchDraftPlanner = plannerOpt;
    state.orchDraftExecutor = executorOpt;
    saveOrchConfig(cfg);

    const trig = getLiveTrigger();
    const prefStore = readPrefStore(trig);
    if (prefStore && plannerOpt.value != null && executorOpt.value != null) {
      try {
        prefStore.setPrefValues({
          orchestratorModel: plannerOpt.value,
          orchestratorExecutorModel: executorOpt.value,
        });
      } catch {}
    }

    const ctx = readFiberModelContext(trig);
    if (ctx && !ctx.locked) {
      try {
        if (typeof ctx.orchestratorPick?.select === 'function') {
          ctx.orchestratorPick.select(prefStore ? 0 : (plannerOpt.value ?? 0));
        }
      } catch {}
      const allRaw = [...ctx.modelOptions, ...(ctx.customModels || [])].filter(o => o && typeof o.label === 'string' && !o.disabled);
      const orchOpt = allRaw.find(isOrchestratorOption);
      if (orchOpt) {
        try { ctx.setSelectedModel(orchOpt); } catch {}
        state.currentLabel = E.cleanLabel(orchOpt.label);
      }
    }
    state.selectedElementNum = null;
    state.selectedModelBase = 'Orchestrator';
    state.orchStep = 'done';
    return true;
  }

  function syncModelsFromFiber(fiberCtx) {
    if (!fiberCtx || !Array.isArray(fiberCtx.modelOptions)) return false;
    const allRaw = [...fiberCtx.modelOptions, ...(fiberCtx.customModels || [])].filter(o => o && typeof o.label === 'string');
    if (!allRaw.length) return false;

    const rawPlanners = (fiberCtx.orchestratorPlanners || []).map(normalizeOrchOpt).filter(Boolean);
    const rawExecutors = (fiberCtx.orchestratorExecutors || []).map(normalizeOrchOpt).filter(Boolean);
    const nonOrchRaw = allRaw.filter(o => !isOrchestratorOption(o)).map(normalizeOrchOpt).filter(Boolean);
    state.orchPlanners = rawPlanners.length ? rawPlanners : nonOrchRaw;
    state.orchExecutors = rawExecutors.length ? rawExecutors : nonOrchRaw;
    state.orchDefaultPlanner = normalizeOrchOpt(fiberCtx.orchestratorDefaultPlanner);

    const buckets = new Map();
    const order = [];
    for (const opt of allRaw) {
      const cleanLbl = E.cleanLabel(opt.label);
      if (!cleanLbl) continue;
      const isOrch = isOrchestratorOption(opt);
      const eff = isOrch ? null : E.extractEffort(cleanLbl);
      const baseCand = isOrch ? 'Orchestrator' : (eff ? stripEffortSuffix(cleanLbl) : cleanLbl);
      const key = baseCand.toLowerCase();
      if (!buckets.has(key)) {
        buckets.set(key, { baseCand, items: [] });
        order.push(key);
      }
      buckets.get(key).items.push({ opt, cleanLbl, eff, isOrch });
    }

    const activeLabel = E.cleanLabel(fiberCtx.selectedModel?.label || '');
    if (activeLabel) {
      state.currentLabel = activeLabel;
    }

    const rankOf = k => {
      const idx = E.EFFORT_ORDER.indexOf(k);
      return idx >= 0 ? idx : 99;
    };

    const nextModels = [];
    for (const key of order) {
      const { baseCand, items } = buckets.get(key);
      const isOrchBucket = items.some(x => Boolean(x.isOrch));

      if (isOrchBucket) {
        const disabled = items.every(x => Boolean(x.opt.disabled));
        nextModels.push({
          ...E.parseModelInfo('Orchestrator'),
          label: 'Orchestrator',
          modelBase: 'Orchestrator',
          rawText: 'Orchestrator',
          description: '',
          effort: null,
          disabled,
          hasEffortGroup: false,
          isOrchestratorGroup: true,
        });
        continue;
      }

      const distinctEfforts = new Set(items.map(x => x.eff).filter(Boolean));
      const hasEffortGroup = items.length >= 2 && distinctEfforts.size >= 2;

      if (hasEffortGroup) {
        const sorted = [...items].sort((a, b) => rankOf(a.eff) - rankOf(b.eff));
        const parsed = E.parseModelInfo(baseCand);
        const disabled = sorted.every(x => Boolean(x.opt.disabled));
        const activeMatch = sorted.find(x => x.cleanLbl === activeLabel);
        const remembered = getRememberedEffort(baseCand, parsed.element?.number || null);
        const curEffort = activeMatch?.eff || remembered || sorted.find(x => x.eff === 'medium')?.eff || sorted[0]?.eff || null;

        state.effortsByBase.set(
          baseCand,
          sorted.map(x => ({
            key: x.eff,
            label: EFFORT_PALETTE[x.eff]?.en || x.eff,
            checked: x.eff === curEffort,
          })),
        );

        nextModels.push({
          ...parsed,
          label: baseCand,
          modelBase: baseCand,
          rawText: baseCand,
          description: '',
          effort: curEffort,
          disabled,
          hasEffortGroup: true,
        });
      } else {
        for (const x of items) {
          const parsed = E.parseModelInfo(x.cleanLbl);
          nextModels.push({
            ...parsed,
            label: x.cleanLbl,
            modelBase: x.cleanLbl,
            rawText: x.cleanLbl,
            description: '',
            effort: x.eff || parsed.effort,
            disabled: Boolean(x.opt.disabled),
            hasEffortGroup: false,
          });
        }
      }
    }

    if (!nextModels.length) return false;
    state.models = nextModels;
    rememberEffortFromLabel(state.currentLabel);
    return true;
  }

  function tryCommitViaFiber(modelInfo, desiredEffortKey = null) {
    if (!modelInfo || modelInfo.disabled) return null;
    const ctx = readFiberModelContext(getLiveTrigger());
    if (!ctx || ctx.locked) return null;
    const allRaw = [...ctx.modelOptions, ...(ctx.customModels || [])].filter(o => o && typeof o.label === 'string' && !o.disabled);
    if (!allRaw.length) return null;

    if (modelInfo.isOrchestratorGroup) {
      const chosenOpt = allRaw.find(isOrchestratorOption);
      if (!chosenOpt) return null;
      const curSelected = E.cleanLabel(ctx.selectedModel?.label || '');
      const nextLabel = E.cleanLabel(chosenOpt.label);
      if (curSelected !== nextLabel) {
        ctx.setSelectedModel(chosenOpt);
      }
      state.currentLabel = nextLabel;
      return { ok: true, label: nextLabel, effortKey: null };
    }

    const targetBase = modelInfo.modelBase.toLowerCase();
    let candidates = allRaw.filter(o => {
      const clean = E.cleanLabel(o.label);
      if (clean.toLowerCase() === targetBase) return true;
      return stripEffortSuffix(clean).toLowerCase() === targetBase;
    });
    if (!candidates.length && modelInfo.element) {
      candidates = allRaw.filter(o => E.parseModelInfo(o.label).element?.number === modelInfo.element.number);
    }
    if (!candidates.length) return null;

    let chosenOpt = null;
    let chosenEffort = null;
    if (modelInfo.hasEffortGroup) {
      const effKey = desiredEffortKey
        || getRememberedEffort(modelInfo.modelBase, modelInfo.element?.number || null)
        || modelInfo.effort
        || 'medium';
      chosenOpt = candidates.find(o => E.extractEffort(o.label) === effKey)
        || candidates.find(o => E.extractEffort(o.label) === 'medium')
        || candidates[0];
      chosenEffort = E.extractEffort(chosenOpt.label) || effKey;
    } else {
      chosenOpt = candidates[0];
      chosenEffort = E.extractEffort(chosenOpt.label) || null;
    }

    if (!chosenOpt) return null;
    const curSelected = E.cleanLabel(ctx.selectedModel?.label || '');
    const nextLabel = E.cleanLabel(chosenOpt.label);
    if (curSelected !== nextLabel) {
      ctx.setSelectedModel(chosenOpt);
    }
    state.currentLabel = nextLabel;
    if (chosenEffort) {
      rememberModelEffort(modelInfo.modelBase, chosenEffort, modelInfo.element?.number || null);
    }
    return { ok: true, label: nextLabel, effortKey: chosenEffort };
  }

  function isUnavailableModelText(raw) {
    return /(不可用|unavailable|coming\s+soon)/i.test(String(raw || ''));
  }

  function isLikelyAiModelLabel(label) {
    return E.isGoogleModel(label)
      || /\b(orchestrator|claude|anthropic|opus|sonnet|haiku|gpt|openai|o1|o3|o4|codex|deepseek|llama|mistral|qwen|grok)\b/i.test(label);
  }

  function parsePanelModels(panel) {
    if (!panel) return [];
    const items = Array.from(panel.querySelectorAll('[role="menuitem"]'));
    const out = [];
    const seen = new Set();
    for (const item of items) {
      const rawText = E.cleanLabel(item.innerText || item.textContent || '');
      if (!rawText || /查看使用额度|view\s+usage/i.test(rawText)) continue;
      const groupSpan = item.querySelector('[data-testid="model-selector-effort-group"]');
      const modelBase = groupSpan
        ? E.cleanLabel(groupSpan.getAttribute('data-model-base') || groupSpan.innerText || '')
        : rawText.replace(/\s+(NEW|BETA|新|默认|重要提示|不可用|Unavailable).*$/i, '').trim();
      if (!modelBase || seen.has(modelBase.toLowerCase())) continue;
      seen.add(modelBase.toLowerCase());
      const disabled = item.hasAttribute('data-disabled')
        || item.getAttribute('aria-disabled') === 'true'
        || isUnavailableModelText(rawText);
      const hasEffortGroup = Boolean(groupSpan);
      const curEffort = E.extractEffort(rawText);
      const parsed = E.parseModelInfo(modelBase);
      const remembered = getRememberedEffort(modelBase, parsed.element?.number || null);
      out.push({
        ...parsed,
        label: modelBase,
        modelBase,
        rawText,
        effort: remembered || curEffort || parsed.effort,
        disabled,
        hasEffortGroup,
      });
    }
    return out;
  }

  function findMenuItemByBase(panel, modelBase) {
    if (!panel || !modelBase) return null;
    const norm = modelBase.toLowerCase();
    for (const span of panel.querySelectorAll('[data-testid="model-selector-effort-group"]')) {
      const base = E.cleanLabel(span.getAttribute('data-model-base') || span.innerText || '').toLowerCase();
      if (base === norm) return span.closest('[role="menuitem"]');
    }
    for (const item of panel.querySelectorAll('[role="menuitem"]')) {
      const txt = E.cleanLabel(item.innerText || '').toLowerCase();
      if (txt.startsWith(norm)) return item;
    }
    return null;
  }

  function matchesAppliedTarget(label, modelInfo, chosenKey = null) {
    if (!label || !modelInfo) return false;
    const parsed = E.parseModelInfo(label);
    const modelMatches = modelInfo.element
      ? parsed.element?.number === modelInfo.element.number
      : label.toLowerCase().includes(modelInfo.modelBase.toLowerCase());
    if (!modelMatches) return false;
    if (chosenKey) {
      const actualEffort = E.extractEffort(label);
      return actualEffort === chosenKey;
    }
    return true;
  }

  function triggerSubmenuOpen(item) {
    if (!item || !item.isConnected) return;
    try { item.focus({ preventScroll: true }); } catch { try { item.focus(); } catch {} }
    try {
      item.dispatchEvent(new PointerEvent('pointerenter', { bubbles: true, pointerType: 'mouse' }));
      item.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType: 'mouse' }));
    } catch {}
    dispatchInternalKey(item, { key: 'ArrowRight', code: 'ArrowRight', keyCode: 39, bubbles: true, cancelable: true });
  }

  async function readSubmenuEfforts(modelBase, existingPanel = null, shouldAbort = null) {
    const panel = (existingPanel && existingPanel.isConnected && findLiveNativePanel() === existingPanel)
      ? existingPanel
      : await ensureNativePanelOpen();
    if (!panel || shouldAbort?.()) return [];
    const item = findMenuItemByBase(panel, modelBase);
    if (!item || item.getAttribute('aria-haspopup') !== 'menu') return [];

    // Fast path: submenu for this exact item is already open and live
    let nested = findLiveNestedMenu(item);
    if (!nested) {
      // If a different item's nested submenu is currently open (e.g. auto-opened by Obsidian Prism),
      // close ONLY that nested submenu so target item is no longer data-base-ui-inert.
      const otherNested = findLiveNestedMenu(null);
      if (otherNested) {
        dispatchInternalKey(otherNested, { key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37, bubbles: true, cancelable: true });
        await sleep(30);
        if (shouldAbort?.()) return [];
        if (findLiveNestedMenu(null) || item.hasAttribute('data-base-ui-inert')) {
          dispatchInternalKey(document, { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true, cancelable: true });
          await sleep(40);
          if (shouldAbort?.()) return [];
        }
      }
      // If Escape also closed parent panel, re-open parent panel cleanly
      let activeItem = item;
      if (!activeItem.isConnected || !findLiveNativePanel()) {
        const reopened = await ensureNativePanelOpen();
        if (!reopened || shouldAbort?.()) return [];
        activeItem = findMenuItemByBase(reopened, modelBase);
        if (!activeItem) return [];
      }

      // Let focus settle 1 frame on X11/Chromium before firing ArrowRight so Base UI tracks activeIndex
      try { activeItem.focus({ preventScroll: true }); } catch { try { activeItem.focus(); } catch {} }
      await sleep(20);
      if (shouldAbort?.()) return [];
      triggerSubmenuOpen(activeItem);

      for (let i = 0; i < 16; i++) {
        await sleep(25);
        if (shouldAbort?.()) return [];
        nested = findLiveNestedMenu(activeItem);
        if (nested) break;
        if (i === 5 || i === 10) {
          try { activeItem.focus({ preventScroll: true }); } catch {}
          await sleep(16);
          if (shouldAbort?.()) return [];
          triggerSubmenuOpen(activeItem);
        }
      }
    }
    if (!nested) return [];

    const options = [];
    for (const optSpan of nested.querySelectorAll('[data-testid="model-selector-effort-option"]')) {
      const key = (optSpan.getAttribute('data-effort') || '').toLowerCase() || E.extractEffort(optSpan.innerText);
      const radio = optSpan.closest('[role="menuitemradio"], [role="menuitem"]');
      const checked = radio ? (radio.getAttribute('aria-checked') === 'true' || radio.hasAttribute('data-checked')) : false;
      const label = E.cleanLabel(optSpan.innerText || optSpan.textContent || key);
      if (key) options.push({ key, label, checked, radio });
    }
    if (options.length) {
      const remembered = getRememberedEffort(modelBase);
      const nativeChecked = options.find(o => o.checked)?.key || null;
      if (!remembered && nativeChecked) {
        rememberModelEffort(modelBase, nativeChecked);
      }
      const effectiveChecked = (remembered && options.some(o => o.key === remembered))
        ? remembered
        : nativeChecked;
      state.effortsByBase.set(
        modelBase,
        options.map(({ key, label, checked }) => ({
          key,
          label,
          checked: effectiveChecked ? key === effectiveChecked : checked,
        })),
      );
    }
    return options;
  }

  let activeDrainPromise = null;

  function getOrchRoleFlags(elNum, modelBase) {
    const step = state.orchStep;
    if (step === 'idle') {
      return { isLeader: false, isExecutor: false, eligible: true, inOrchMode: false };
    }
    const baseLow = String(modelBase || '').toLowerCase();
    const matchesOpt = opt => {
      if (!opt) return false;
      if (elNum) return opt.elementNum === elNum;
      return Boolean(baseLow && opt.modelBase.toLowerCase() === baseLow);
    };
    const isLeader = matchesOpt(state.orchDraftPlanner);
    const isExecutor = (step === 'executor' || step === 'done') && matchesOpt(state.orchDraftExecutor);
    let eligible = true;
    if (step === 'planner') {
      eligible = isEligibleInOrchPool(state.orchPlanners, elNum, modelBase);
    } else if (step === 'executor') {
      eligible = isEligibleInOrchPool(state.orchExecutors, elNum, modelBase);
    }
    return { isLeader, isExecutor, eligible, inOrchMode: true };
  }

  function syncOrchRolePip(el, isLeader, isExecutor) {
    let pip = el.querySelector('.orch-role-pip');
    if (!isLeader && !isExecutor) {
      if (pip) pip.remove();
      return;
    }
    if (!pip) {
      pip = document.createElement('span');
      el.appendChild(pip);
    }
    if (isLeader && isExecutor) {
      pip.className = 'orch-role-pip pip-both';
      pip.textContent = t('orchPipBoth');
    } else if (isLeader) {
      pip.className = 'orch-role-pip pip-leader';
      pip.textContent = t('orchPipLeader');
    } else {
      pip.className = 'orch-role-pip pip-executor';
      pip.textContent = t('orchPipExecutor');
    }
  }

  function refreshActiveBadgesOnly() {
    if (!shadowRoot || !state.open) return;
    const { otherGoogle, nonGoogle } = groupedModels();
    const curParsed = E.parseModelInfo(state.currentLabel);
    const activeNum = curParsed.element ? curParsed.element.number : null;
    const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
    const curFull = E.cleanLabel(state.currentLabel).toLowerCase();
    const inOrch = state.orchStep !== 'idle';
    const inWizard = state.orchStep === 'planner' || state.orchStep === 'executor';

    for (const cell of shadowRoot.querySelectorAll('.cell')) {
      const num = Number(cell.dataset.num);
      const isAvail = cell.classList.contains('available');
      const role = getOrchRoleFlags(num, null);
      cell.classList.toggle('active', !inOrch && num === activeNum);
      cell.classList.toggle('selected', !inOrch && num === state.selectedElementNum);
      cell.classList.toggle('orch-leader', role.isLeader);
      cell.classList.toggle('orch-executor', role.isExecutor);
      cell.classList.toggle('orch-pickable', inWizard && isAvail && role.eligible);
      cell.classList.toggle('orch-ineligible', inWizard && isAvail && !role.eligible && !role.isLeader);
      syncOrchRolePip(cell, role.isLeader, role.isExecutor);
    }
    for (const chip of shadowRoot.querySelectorAll('.basin-chip')) {
      const num = Number(chip.dataset.basinNum);
      const role = getOrchRoleFlags(num, null);
      chip.classList.toggle('active', !inOrch && num === activeNum);
      chip.classList.toggle('orch-leader', role.isLeader);
      chip.classList.toggle('orch-executor', role.isExecutor);
      chip.classList.toggle('orch-ineligible', inWizard && !role.eligible && !role.isLeader);
      syncOrchRolePip(chip, role.isLeader, role.isExecutor);
    }
    for (const btn of shadowRoot.querySelectorAll('[data-legacy-idx]')) {
      const m = otherGoogle[Number(btn.dataset.legacyIdx)];
      const mb = m ? m.modelBase.toLowerCase() : '';
      const isOrchBtn = Boolean(m?.isOrchestratorGroup);
      const role = isOrchBtn ? { isLeader: false, isExecutor: false, eligible: true } : getOrchRoleFlags(null, m?.modelBase);
      btn.classList.toggle('active', isOrchBtn
        ? (state.orchStep === 'done' || (state.orchStep === 'idle' && isOrchestratorLabel(state.currentLabel)))
        : (!inOrch && Boolean(m && (curBase === mb || curFull === mb || curFull.startsWith(mb + ' ')))));
      btn.classList.toggle('selected', isOrchBtn ? inOrch : (!inOrch && Boolean(m && state.selectedModelBase === m.modelBase)));
      btn.classList.toggle('orch-leader', role.isLeader);
      btn.classList.toggle('orch-executor', role.isExecutor);
      btn.classList.toggle('orch-ineligible', !isOrchBtn && inWizard && !role.eligible && !role.isLeader);
      if (!isOrchBtn) syncOrchRolePip(btn, role.isLeader, role.isExecutor);
    }
    for (const btn of shadowRoot.querySelectorAll('[data-nongoogle-idx]')) {
      const m = nonGoogle[Number(btn.dataset.nongoogleIdx)];
      const mb = m ? m.modelBase.toLowerCase() : '';
      const role = getOrchRoleFlags(null, m?.modelBase);
      btn.classList.toggle('active', !inOrch && Boolean(m && (curBase === mb || curFull === mb || curFull.startsWith(mb + ' '))));
      btn.classList.toggle('selected', !inOrch && Boolean(m && state.selectedModelBase === m.modelBase));
      btn.classList.toggle('orch-leader', role.isLeader);
      btn.classList.toggle('orch-executor', role.isExecutor);
      btn.classList.toggle('orch-ineligible', inWizard && !role.eligible && !role.isLeader);
      syncOrchRolePip(btn, role.isLeader, role.isExecutor);
    }
  }

  function scheduleEffortApply(modelInfo, targetEffortKey) {
    if (!modelInfo || modelInfo.disabled) return;
    const seq = ++state.selectionSeq;
    cancelPendingDebounce();
    state.pendingApply = null;
    if (targetEffortKey) {
      rememberModelEffort(modelInfo.modelBase, targetEffortKey, modelInfo.element?.number || null);
    }
    state.optimisticEffort = { modelBase: modelInfo.modelBase, key: targetEffortKey, seq };
    state.pendingDebounceJob = { modelInfo, targetEffortKey, seq };

    // Fast path: 45ms micro-coalesce then direct synchronous React fiber commit!
    // Never touches the slider DOM on completion, so rapid clicking/dragging NEVER jumps or stutters!
    state.applyDebounceTimer = setTimeout(() => {
      const job = state.pendingDebounceJob;
      state.applyDebounceTimer = null;
      state.pendingDebounceJob = null;
      if (!job || job.seq !== state.selectionSeq) return;
      const direct = tryCommitViaFiber(job.modelInfo, job.targetEffortKey);
      if (direct) {
        if (state.optimisticEffort && state.optimisticEffort.seq <= job.seq) {
          state.optimisticEffort = null;
        }
        refreshActiveBadgesOnly();
        return;
      }
      void enqueueApply(job.modelInfo, job.targetEffortKey, job.seq);
    }, 45);
  }

  function enqueueApply(modelInfo, targetEffortKey = null, explicitSeq = null) {
    if (!modelInfo) return Promise.resolve();
    if (modelInfo.disabled) {
      if (state.open && !isUserSelectionPending()) syncActiveStatesInPlace();
      return Promise.resolve();
    }
    const seq = explicitSeq ?? ++state.selectionSeq;
    if (explicitSeq === null) {
      cancelPendingDebounce();
      if (targetEffortKey) {
        state.optimisticEffort = { modelBase: modelInfo.modelBase, key: targetEffortKey, seq };
      } else {
        state.optimisticEffort = null;
      }
    }
    // Instant direct React fiber path (0ms menu mount, 0ms polling!)
    const direct = tryCommitViaFiber(modelInfo, targetEffortKey);
    if (direct) {
      if (state.optimisticEffort && state.optimisticEffort.seq <= seq) {
        state.optimisticEffort = null;
      }
      if (state.open && !state.applyDebounceTimer) {
        refreshActiveBadgesOnly();
      }
      return Promise.resolve();
    }
    // Fallback to hidden DOM menu automation only if fiber props are unavailable
    state.pendingApply = { modelInfo, targetEffortKey, seq };
    if (!state.busy) {
      state.busy = true;
      activeDrainPromise = drainApplyQueue();
    }
    return activeDrainPromise || Promise.resolve();
  }

  function drainApplyQueue() {
    return serializeNativeOp(async () => {
      let lastProcessedSeq = 0;
      try {
        while (state.pendingApply) {
          const job = state.pendingApply;
          state.pendingApply = null;
          lastProcessedSeq = Math.max(lastProcessedSeq, job.seq);
          if (job.seq !== state.selectionSeq) continue;

          const isSuperseded = () => job.seq !== state.selectionSeq;
          setNativeMenusHidden(true);

          const initialTrig = getLiveTrigger();
          const initialLabel = initialTrig ? getTriggerModelText(initialTrig) : state.currentLabel;
          const desiredEffortKey = job.targetEffortKey
            || (job.modelInfo.hasEffortGroup
              ? (getRememberedEffort(job.modelInfo.modelBase, job.modelInfo.element?.number || null) || job.modelInfo.effort || null)
              : null);
          const alreadyActive = Boolean(
            initialLabel
            && matchesAppliedTarget(initialLabel, job.modelInfo, desiredEffortKey)
            && (!job.modelInfo.hasEffortGroup || state.effortsByBase.has(job.modelInfo.modelBase)),
          );
          if (alreadyActive) {
            state.currentLabel = initialLabel;
            rememberEffortFromLabel(initialLabel);
            if (desiredEffortKey) {
              rememberModelEffort(job.modelInfo.modelBase, desiredEffortKey, job.modelInfo.element?.number || null);
            }
            continue;
          }

          let confirmed = false;
          for (let attempt = 0; attempt < 2 && !confirmed && !isSuperseded(); attempt++) {
            if (attempt > 0) {
              await closeNativeMenuAndWait(200);
              await sleep(40);
              if (isSuperseded()) break;
            }

            const panel = await ensureNativePanelOpen();
            if (!panel || isSuperseded()) continue;

            const trig = getLiveTrigger();
            const beforeLabel = trig ? getTriggerModelText(trig) : state.currentLabel;

            if (job.modelInfo.hasEffortGroup) {
              const options = await readSubmenuEfforts(job.modelInfo.modelBase, panel, isSuperseded);
              if (isSuperseded()) break;
              if (!options.length) continue;

              let chosen = (desiredEffortKey && options.find(o => o.key === desiredEffortKey))
                || options.find(o => o.checked)
                || options.find(o => o.key === 'medium')
                || options[0];
              if (!chosen) chosen = options[0];
              if (!chosen?.radio) continue;

              if (attempt > 0) {
                try { chosen.radio.focus({ preventScroll: true }); } catch {}
                await sleep(16);
              }
              chosen.radio.click();

              // Poll trigger text up to 500ms so slow Linux X11 / React updates are never read stale
              let confirmedLabel = '';
              for (let poll = 0; poll < 20; poll++) {
                await sleep(25);
                if (isSuperseded()) break;
                const latest = trig ? getTriggerModelText(trig) : '';
                if (latest && matchesAppliedTarget(latest, job.modelInfo, chosen.key)) {
                  confirmedLabel = latest;
                  break;
                }
              }

              if (isSuperseded()) break;
              if (confirmedLabel) {
                state.effortsByBase.set(
                  job.modelInfo.modelBase,
                  options.map(o => ({ key: o.key, label: o.label, checked: o.key === chosen.key })),
                );
                rememberModelEffort(job.modelInfo.modelBase, chosen.key, job.modelInfo.element?.number || null);
                state.currentLabel = confirmedLabel;
                confirmed = true;
              } else if (attempt === 1) {
                const fallbackLatest = trig ? getTriggerModelText(trig) : '';
                if (fallbackLatest && fallbackLatest !== beforeLabel) {
                  state.currentLabel = fallbackLatest;
                  rememberEffortFromLabel(fallbackLatest);
                }
              }
            } else {
              const item = findMenuItemByBase(panel, job.modelInfo.modelBase);
              if (!item) continue;
              item.click();

              let confirmedLabel = '';
              for (let poll = 0; poll < 20; poll++) {
                await sleep(25);
                if (isSuperseded()) break;
                const latest = trig ? getTriggerModelText(trig) : '';
                if (latest && (matchesAppliedTarget(latest, job.modelInfo, null) || latest !== beforeLabel)) {
                  confirmedLabel = latest;
                  break;
                }
              }
              if (isSuperseded()) break;
              if (confirmedLabel) {
                state.currentLabel = confirmedLabel;
                confirmed = true;
              } else if (attempt === 1) {
                const fallbackLatest = trig ? getTriggerModelText(trig) : '';
                if (fallbackLatest) state.currentLabel = fallbackLatest;
              }
            }
          }

          if (!state.pendingApply && findLiveNativePanel()) {
            await closeNativeMenuAndWait(180);
          }
        }
      } finally {
        if (state.optimisticEffort && state.optimisticEffort.seq <= lastProcessedSeq && !state.pendingApply && !state.applyDebounceTimer) {
          state.optimisticEffort = null;
        }
        state.busy = false;
        activeDrainPromise = null;
        if (state.pendingApply) {
          state.busy = true;
          activeDrainPromise = drainApplyQueue();
        } else {
          if (!state.open && !state.closing && !state.applyDebounceTimer) {
            setNativeMenusHidden(false);
          }
          if (state.open && !isUserSelectionPending()) {
            syncActiveStatesInPlace();
          }
        }
      }
    });
  }

  function applyModelAndEffort(modelInfo, targetEffortKey = null, explicitSeq = null) {
    return enqueueApply(modelInfo, targetEffortKey, explicitSeq);
  }

  function groupedModels() {
    const byAtomic = new Map();
    const otherGoogle = [];
    const nonGoogle = [];
    for (const m of state.models) {
      if (m.isGoogle) {
        if (m.element) {
          const list = byAtomic.get(m.element.number) || [];
          list.push(m);
          byAtomic.set(m.element.number, list);
        } else if (!m.disabled) {
          otherGoogle.push(m);
        }
      } else if (/^orchestrator\b/i.test(m.label) && !m.disabled) {
        otherGoogle.push(m);
      } else if (isLikelyAiModelLabel(m.label) && !m.disabled) {
        nonGoogle.push(m);
      }
    }
    return { byAtomic, otherGoogle, nonGoogle };
  }

  function getBrandMeta(modelBase) {
    const s = String(modelBase || '');
    if (/claude|anthropic|opus|sonnet|haiku/i.test(s)) {
      return { sym: 'Cl', accent: '#E07A5F', zhTag: 'Anthropic 模型', enTag: 'Anthropic Model' };
    }
    if (/orchestrator/i.test(s)) {
      return { sym: 'Or', accent: '#8B5CF6', zhTag: '智能编排模型', enTag: 'Orchestrator' };
    }
    if (/gpt|openai|o1|o3|o4|codex/i.test(s)) {
      return { sym: 'OA', accent: '#10B981', zhTag: 'OpenAI 模型', enTag: 'OpenAI Model' };
    }
    return { sym: 'AI', accent: '#4F7DF3', zhTag: 'AI 模型', enTag: 'AI Model' };
  }

  function getElementOrBrandAccent(elNum, modelBase, customAccent = null) {
    if (customAccent) return customAccent;
    if (elNum) {
      const elInfo = E.BY_NUMBER.get(elNum);
      return E.GEMINI_ELEMENT_META[elNum]?.accent || CATEGORY_TINT[elInfo?.category] || '#4F7DF3';
    }
    return getBrandMeta(modelBase).accent || '#4F7DF3';
  }

  function getMaxGradientForModel(elNum, accent) {
    const maxGradientByElement = {
      1:  'linear-gradient(90deg, #38BDF8 0%, #6366F1 25%, #C084FC 50%, #6366F1 75%, #38BDF8 100%)',
      6:  'linear-gradient(90deg, #60A5FA 0%, #8B5CF6 25%, #F472B6 50%, #8B5CF6 75%, #60A5FA 100%)',
      10: 'linear-gradient(90deg, #4F7DF3 0%, #8B5CF6 25%, #EC4899 50%, #8B5CF6 75%, #4F7DF3 100%)',
      18: 'linear-gradient(90deg, #F472B6 0%, #A855F7 25%, #38BDF8 50%, #A855F7 75%, #F472B6 100%)',
    };
    return (elNum && maxGradientByElement[elNum])
      || `linear-gradient(90deg, ${accent} 0%, #8B5CF6 25%, #EC4899 50%, #8B5CF6 75%, ${accent} 100%)`;
  }

  function computeEffortStyle(key, idx, total, elAccent, elGrad) {
    const isHighest = idx === total - 1 && total > 1;
    if (key === 'minimal' || key === 'low') {
      const c = `color-mix(in srgb, ${elAccent} 68%, #ffffff)`;
      return { color: c, grad: elGrad, gradOpacity: 0, glow: `color-mix(in srgb, ${elAccent} 34%, transparent)` };
    }
    if (isHighest) {
      return { color: elAccent, grad: elGrad, gradOpacity: 1, glow: `color-mix(in srgb, ${elAccent} 55%, transparent)` };
    }
    if (key === 'high') {
      return { color: elAccent, grad: elGrad, gradOpacity: 0.45, glow: `color-mix(in srgb, ${elAccent} 48%, transparent)` };
    }
    return { color: elAccent, grad: elGrad, gradOpacity: 0, glow: `color-mix(in srgb, ${elAccent} 42%, transparent)` };
  }

  function getOrchDraftEffortSteps(pool, draft, onSelectOpt) {
    if (!draft) return [];
    const usable = (pool || []).filter(o => o && !o.disabled && o.modelBase.toLowerCase() === draft.modelBase.toLowerCase());
    if (usable.length < 2) return [];
    const rankOf = k => {
      const idx = E.EFFORT_ORDER.indexOf(k);
      return idx >= 0 ? idx : 99;
    };
    const sorted = [...usable].sort((a, b) => rankOf(a.effort) - rankOf(b.effort));
    const elAccent = getElementOrBrandAccent(draft.elementNum, draft.modelBase);
    const elGrad = getMaxGradientForModel(draft.elementNum, elAccent);
    const total = sorted.length;
    return sorted.map((opt, idx) => {
      const k = opt.effort || 'medium';
      const pal = EFFORT_PALETTE[k] || { zh: k, en: k };
      const st = computeEffortStyle(k, idx, total, elAccent, elGrad);
      return {
        key: k,
        shortLabel: state.lang === 'zh' ? (pal.zh || k) : (pal.en || k),
        color: st.color,
        grad: st.grad,
        gradOpacity: st.gradOpacity,
        glow: st.glow,
        active: (draft.value != null && opt.value === draft.value) || opt.effort === draft.effort,
        apply: () => onSelectOpt(opt),
      };
    });
  }

  function getEffortStepsForModel(primary, customAccent = null) {
    if (!primary || !primary.hasEffortGroup || primary.disabled || primary.isOrchestratorGroup) return [];
    const num = primary.element?.number || null;
    const remembered = getRememberedEffort(primary.modelBase, num);
    let cached = state.effortsByBase.get(primary.modelBase) || [];
    if (cached.length < 2) {
      const defaultKeys = num === 10 ? ['low', 'medium', 'high', 'xhigh'] : ['low', 'medium', 'high'];
      const fallbackKey = remembered || primary.effort || 'medium';
      cached = defaultKeys.map(k => ({
        key: k,
        label: EFFORT_PALETTE[k]?.zh || k,
        checked: fallbackKey === k,
      }));
    }
    const elAccent = getElementOrBrandAccent(num, primary.modelBase, customAccent);
    const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
    const isActiveModel = num
      ? E.parseModelInfo(state.currentLabel).element?.number === num
      : curBase === primary.modelBase.toLowerCase();
    const opt = state.optimisticEffort;
    const hasOptimistic = Boolean(opt && opt.modelBase === primary.modelBase && opt.seq === state.selectionSeq && isUserSelectionPending());
    const curEffort = hasOptimistic
      ? opt.key
      : (isActiveModel
          ? (E.extractEffort(state.currentLabel) || remembered || primary.effort)
          : (remembered || primary.effort));
    const effectiveEffort = (curEffort && cached.some(c => c.key === curEffort))
      ? curEffort
      : (cached.find(c => c.checked)?.key || cached.find(c => c.key === 'medium')?.key || cached[0]?.key);

    const elGrad = getMaxGradientForModel(num, elAccent);
    const total = cached.length;

    return cached.map((c, idx) => {
      const pal = EFFORT_PALETTE[c.key] || { zh: c.label, en: c.label };
      const st = computeEffortStyle(c.key, idx, total, elAccent, elGrad);
      return {
        key: c.key,
        model: primary,
        shortLabel: state.lang === 'zh' ? (pal.zh || c.label) : (pal.en || c.label),
        color: st.color,
        grad: st.grad,
        gradOpacity: st.gradOpacity,
        glow: st.glow,
        active: effectiveEffort ? c.key === effectiveEffort : Boolean(c.checked),
        apply: () => scheduleEffortApply(primary, c.key),
      };
    });
  }

  function getEffortStepsForElement(num, byAtomic) {
    const models = byAtomic.get(num) || [];
    return getEffortStepsForModel(models[0] || null);
  }

  let hostEl = null;
  let shadowRoot = null;

  function ensureHost() {
    if (hostEl && hostEl.isConnected) return;
    hostEl = document.createElement('div');
    hostEl.id = HOST_ID;
    hostEl.setAttribute('data-prism-ignore', '1');
    hostEl.style.cssText = 'position:fixed;inset:0;z-index:2147483640;pointer-events:none;visibility:visible;';
    document.body.appendChild(hostEl);
    shadowRoot = hostEl.attachShadow({ mode: 'open' });
  }

  function closePeriodic(openNativeAfter = false, immediate = false) {
    if (state.closeTimer) {
      clearTimeout(state.closeTimer);
      state.closeTimer = null;
    }
    state.openSessionId++;
    if (state.applyDebounceTimer) {
      const pendingJob = state.pendingDebounceJob;
      cancelPendingDebounce();
      if (!openNativeAfter && pendingJob && pendingJob.seq === state.selectionSeq) {
        void enqueueApply(pendingJob.modelInfo, pendingJob.targetEffortKey, pendingJob.seq);
      }
    }
    state.open = false;
    state.orchStep = 'idle';
    state.selectedElementNum = null;
    state.selectedModelBase = null;
    state.hoveredElementNum = null;
    state.hoveredOtherBase = null;
    cachedHoverRects = null;
    stopResizeTracking();
    if (!state.busy && !state.pendingApply) {
      closeNativeMenuIfOpen();
    }

    const finishClose = () => {
      state.closing = false;
      if (!openNativeAfter && !state.busy && !state.pendingApply && !state.applyDebounceTimer) {
        closeNativeMenuIfOpen();
      }
      if (openNativeAfter || (!state.busy && !state.pendingApply && !state.applyDebounceTimer)) {
        setNativeMenusHidden(false);
      }
      if (shadowRoot) shadowRoot.innerHTML = '';
      if (openNativeAfter) {
        state.bypassUntil = Date.now() + 2000;
        const trig = getLiveTrigger();
        if (trig) {
          setTimeout(() => { try { trig.click(); } catch {} }, 30);
        }
      }
    };

    const pop = shadowRoot?.querySelector('.popover');
    if (!immediate && !openNativeAfter && pop) {
      state.closing = true;
      pop.classList.remove('is-open', 'no-anim');
      pop.classList.add('closing');
      state.closeTimer = setTimeout(finishClose, 175);
    } else {
      finishClose();
    }
  }

  function styles(dark, preset = 'default') {
    const palettes = {
      'prism-obsidian-dark': {
        bg: 'linear-gradient(165deg, rgba(19, 20, 25, 0.965) 0%, rgba(11, 12, 16, 0.985) 100%)',
        cardBg: 'rgba(28, 29, 36, 0.78)',
        border: 'rgba(220, 230, 255, 0.12)',
        borderSoft: 'rgba(220, 230, 255, 0.065)',
        fg: '#F4F7FF',
        muted: '#94A3B8',
        dim: 'rgba(148, 163, 184, 0.42)',
        shadow: '0 28px 72px rgba(0, 0, 0, 0.74), inset 0 1px 0 rgba(235, 243, 255, 0.10)',
      },
      'prism-warm-dark': {
        bg: 'linear-gradient(165deg, rgba(25, 23, 20, 0.965) 0%, rgba(16, 15, 13, 0.985) 100%)',
        cardBg: 'rgba(36, 33, 29, 0.78)',
        border: 'rgba(245, 235, 220, 0.13)',
        borderSoft: 'rgba(245, 235, 220, 0.07)',
        fg: '#F6F1EA',
        muted: '#ADA397',
        dim: 'rgba(173, 163, 151, 0.44)',
        shadow: '0 28px 72px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 244, 230, 0.085)',
      },
      'prism-cool-light': {
        bg: 'linear-gradient(165deg, rgba(252, 253, 255, 0.98) 0%, rgba(241, 246, 255, 0.99) 100%)',
        cardBg: 'rgba(238, 243, 250, 0.88)',
        border: 'rgba(15, 23, 42, 0.105)',
        borderSoft: 'rgba(15, 23, 42, 0.065)',
        fg: '#0F172A',
        muted: '#475569',
        dim: 'rgba(71, 85, 105, 0.46)',
        shadow: '0 24px 64px rgba(15, 23, 42, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.94)',
      },
      'prism-warm-light': {
        bg: 'linear-gradient(165deg, rgba(253, 251, 247, 0.985) 0%, rgba(245, 242, 234, 0.99) 100%)',
        cardBg: 'rgba(236, 231, 220, 0.74)',
        border: 'rgba(42, 32, 20, 0.12)',
        borderSoft: 'rgba(42, 32, 20, 0.075)',
        fg: '#1F1A14',
        muted: '#6B5F52',
        dim: 'rgba(107, 95, 82, 0.48)',
        shadow: '0 24px 64px rgba(42, 32, 20, 0.14), inset 0 1px 0 rgba(255, 253, 248, 0.94)',
      },
    };
    const p = palettes[preset] || null;
    const bg = p ? p.bg : (dark
      ? 'linear-gradient(165deg, rgba(15, 18, 29, 0.96) 0%, rgba(10, 12, 20, 0.98) 100%)'
      : 'linear-gradient(165deg, rgba(255, 255, 255, 0.98) 0%, rgba(244, 247, 254, 0.99) 100%)');
    const cardBg = p ? p.cardBg : (dark ? 'rgba(26, 31, 48, 0.72)' : 'rgba(241, 245, 253, 0.86)');
    const border = p ? p.border : (dark ? 'rgba(148, 163, 184, 0.18)' : 'rgba(15, 23, 42, 0.11)');
    const borderSoft = p ? p.borderSoft : (dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(15, 23, 42, 0.07)');
    const fg = p ? p.fg : (dark ? '#F4F7FF' : '#0F172A');
    const muted = p ? p.muted : (dark ? '#94A3B8' : '#475569');
    const dim = p ? p.dim : (dark ? 'rgba(148, 163, 184, 0.42)' : 'rgba(71, 85, 105, 0.46)');
    const shadow = p ? p.shadow : (dark
      ? '0 28px 72px rgba(0, 0, 0, 0.68), 0 0 0 1px rgba(255,255,255,0.06) inset'
      : '0 24px 64px rgba(15, 23, 42, 0.16), 0 0 0 1px rgba(255,255,255,0.88) inset');

    return `
      * { box-sizing: border-box; font-family: system-ui, -apple-system, "Segoe UI", Roboto, "PingFang SC", "Microsoft YaHei", sans-serif; }
      .backdrop {
        position: fixed; inset: 0; pointer-events: auto; background: transparent;
      }
      .popover {
        position: fixed; pointer-events: auto;
        container-type: inline-size;
        width: min(796px, calc(100vw - 24px));
        max-width: calc(100vw - 16px);
        max-height: calc(100vh - 24px);
        overflow-y: auto;
        overflow-x: hidden;
        background: ${bg}; color: ${fg};
        border: 1px solid ${border};
        border-radius: 18px;
        box-shadow: ${shadow};
        backdrop-filter: blur(12px) saturate(135%);
        padding: 15px 17px 13px;
        transform-origin: var(--origin-x, 120px) var(--origin-y, 100%);
        opacity: 0;
        transform: translate3d(0, 8px, 0) scale(0.92);
        transition:
          transform 220ms cubic-bezier(0.2, 1, 0.3, 1),
          opacity 160ms ease-out;
        will-change: transform, opacity;
      }
      .popover.is-open {
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
      .popover.no-anim {
        transition: none !important;
        opacity: 1;
        transform: translate3d(0, 0, 0) scale(1);
      }
      .popover.closing {
        pointer-events: none;
        opacity: 0;
        transform: translate3d(0, 6px, 0) scale(0.94);
        transition:
          transform 165ms cubic-bezier(0.32, 0, 0.2, 1),
          opacity 145ms ease-in;
      }
      .popover::before {
        content: ''; position: absolute; inset: 0; border-radius: 18px; pointer-events: none;
        background: radial-gradient(560px 170px at 16% 0%, color-mix(in srgb, var(--aura, #4F7DF3) ${dark ? '17%' : '11%'}, transparent), transparent 74%);
        transition: background 220ms ease;
      }
      .header {
        position: relative; z-index: 1;
        display: flex; align-items: center; justify-content: space-between; gap: 10px;
        margin-bottom: 11px; flex-wrap: wrap;
      }
      .title-wrap { display: flex; align-items: center; gap: 10px; min-width: 0; }
      .title { font-size: 13.5px; font-weight: 750; letter-spacing: 0.01em; }
      .subtitle { font-size: 11px; color: ${muted}; margin-top: 1px; }
      .actions { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .seg {
        display: inline-flex; padding: 2px; border-radius: 9px;
        background: ${cardBg}; border: 1px solid ${border};
      }
      .seg-btn {
        border: none; background: transparent; color: ${muted};
        border-radius: 7px; padding: 3px 8px; font-size: 11px; font-weight: 600;
        cursor: pointer; transition: all 120ms ease;
      }
      .seg-btn.active {
        background: ${dark ? 'rgba(255,255,255,0.12)' : '#ffffff'};
        color: ${fg};
        box-shadow: 0 1px 4px rgba(0,0,0,0.18);
      }
      .btn {
        border: 1px solid ${border}; background: ${cardBg}; color: ${fg};
        border-radius: 9px; padding: 4.5px 10px; font-size: 11px; font-weight: 600;
        cursor: pointer; transition: all 120ms ease; white-space: nowrap;
      }
      .btn:hover { border-color: #4F7DF3; background: ${dark ? 'rgba(79,125,243,0.14)' : 'rgba(79,125,243,0.09)'}; }

      .grid {
        position: relative; z-index: 1;
        display: grid; grid-template-columns: repeat(18, minmax(0, 1fr));
        gap: 3.5px; margin-bottom: 12px;
      }
      /* Basin HUD in the natural Periodic Table valley (cols 4-11, rows 1-2) */
      .basin-hud {
        grid-column: 4 / 12;
        grid-row: 1 / 3;
        display: flex; flex-direction: column; justify-content: center; gap: 5px;
        padding: 6px 10px; border-radius: 10px;
        background: ${dark ? 'rgba(22, 27, 42, 0.52)' : 'rgba(241, 245, 253, 0.65)'};
        border: 1px dashed ${border};
      }
      .basin-label {
        font-size: 8.5px; font-weight: 750; letter-spacing: 0.08em; color: ${muted};
        display: flex; align-items: center; justify-content: space-between;
      }
      .basin-chips {
        display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 5px;
      }
      .basin-chip {
        position: relative;
        display: flex; align-items: center; justify-content: space-between; gap: 4px;
        padding: 4px 7px; border-radius: 7px; cursor: pointer;
        border: 1px solid color-mix(in srgb, var(--el-accent, #4F7DF3) 42%, ${border});
        background: color-mix(in srgb, var(--el-accent, #4F7DF3) ${dark ? '14%' : '10%'}, ${dark ? 'rgba(15,18,28,0.7)' : '#ffffff'});
        color: ${fg}; font-size: 10.5px; font-weight: 700;
        transition: transform 110ms ease, border-color 110ms ease, box-shadow 110ms ease, opacity 120ms ease;
      }
      .basin-chip:hover {
        transform: translateY(-1px);
        border-color: var(--el-accent, #4F7DF3);
      }
      .basin-chip.active {
        border-color: #34D399;
        box-shadow: 0 0 0 1.5px rgba(52, 211, 153, 0.35);
      }
      .basin-chip.orch-leader {
        border: 1.5px solid var(--el-accent, #F59E0B);
        background: color-mix(in srgb, var(--el-accent, #F59E0B) ${dark ? '30%' : '20%'}, ${dark ? 'rgba(15,18,28,0.85)' : '#ffffff'});
        box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--el-accent, #F59E0B) 40%, transparent),
                    0 5px 16px color-mix(in srgb, var(--el-accent, #F59E0B) 38%, transparent);
        transform: translateY(-1px) scale(1.03);
        z-index: 3;
      }
      .basin-chip.orch-executor {
        border: 1.25px solid color-mix(in srgb, var(--el-accent, #38BDF8) 72%, ${border});
        box-shadow: 0 0 0 1.25px color-mix(in srgb, var(--el-accent, #38BDF8) 20%, transparent);
      }
      .basin-chip.orch-leader.orch-executor {
        border: 1.5px solid var(--el-accent, #F59E0B);
        box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--el-accent, #F59E0B) 40%, transparent),
                    0 5px 16px color-mix(in srgb, var(--el-accent, #F59E0B) 38%, transparent);
      }
      .basin-chip.orch-ineligible { opacity: 0.34; cursor: not-allowed; }
      .basin-chip.disabled-model { opacity: 0.62; border-style: dashed; }
      .bc-sym { font-weight: 850; font-size: 11.5px; }
      .bc-name { font-size: 9.5px; color: ${muted}; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      .cell {
        position: relative; aspect-ratio: 1 / 1.1; min-height: 37px;
        border-radius: 7px; overflow: hidden;
        border: 1px solid color-mix(in srgb, var(--cat-tint, #94A3B8) ${dark ? '14%' : '18%'}, transparent);
        background: color-mix(in srgb, var(--cat-tint, #94A3B8) ${dark ? '5%' : '6%'}, ${dark ? 'rgba(255,255,255,0.015)' : 'rgba(15,23,42,0.015)'});
        color: ${dim};
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        padding: 2px 1px 3px; cursor: default; user-select: none;
        transition: transform 130ms cubic-bezier(0.2, 0.9, 0.25, 1), border-color 130ms ease, box-shadow 130ms ease, background 130ms ease, opacity 120ms ease;
      }
      .cell.ghost:hover {
        border-color: color-mix(in srgb, var(--cat-tint, #94A3B8) 38%, transparent);
        color: ${muted};
      }
      .cell.available {
        cursor: pointer; color: ${fg};
        background: linear-gradient(155deg,
          color-mix(in srgb, var(--el-accent, #60A5FA) ${dark ? '30%' : '20%'}, ${dark ? '#171C2E' : '#FFFFFF'}) 0%,
          color-mix(in srgb, var(--el-accent, #60A5FA) ${dark ? '14%' : '9%'}, ${dark ? '#121625' : '#F6F9FF'}) 100%);
        border: 1px solid color-mix(in srgb, var(--el-accent, #60A5FA) 68%, transparent);
        box-shadow: 0 2px 10px color-mix(in srgb, var(--el-accent, #60A5FA) ${dark ? '22%' : '14%'}, transparent),
                    0 1px 0 rgba(255,255,255,${dark ? '0.16' : '0.7'}) inset;
      }
      .cell.available.disabled-model { opacity: 0.72; border-style: dashed; }
      .cell.available:hover {
        transform: translateY(-2px) scale(1.07); z-index: 3;
        border-color: var(--el-accent, #60A5FA);
        box-shadow: 0 6px 18px color-mix(in srgb, var(--el-accent, #60A5FA) 38%, transparent),
                    0 1px 0 rgba(255,255,255,0.22) inset;
      }
      .cell.selected {
        transform: translateY(-1px) scale(1.08); z-index: 4;
        border: 1.5px solid var(--el-accent, #60A5FA);
        box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--el-accent, #60A5FA) 38%, transparent),
                    0 8px 22px color-mix(in srgb, var(--el-accent, #60A5FA) 42%, transparent);
      }
      /* Orchestrator Dual Highlight: Leader is noticeably brighter & more elevated than Executor */
      .cell.orch-executor {
        transform: scale(1.02); z-index: 3;
        border: 1.25px solid color-mix(in srgb, var(--el-accent, #38BDF8) 72%, transparent);
        background: linear-gradient(155deg,
          color-mix(in srgb, var(--el-accent, #38BDF8) ${dark ? '26%' : '18%'}, ${dark ? '#171C2E' : '#FFFFFF'}) 0%,
          color-mix(in srgb, var(--el-accent, #38BDF8) ${dark ? '12%' : '8%'}, ${dark ? '#121625' : '#F6F9FF'}) 100%);
        box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--el-accent, #38BDF8) 22%, transparent),
                    0 3px 10px color-mix(in srgb, var(--el-accent, #38BDF8) 22%, transparent);
      }
      .cell.orch-leader {
        transform: translateY(-2px) scale(1.10); z-index: 6;
        border: 2px solid var(--el-accent, #F59E0B);
        background: linear-gradient(155deg,
          color-mix(in srgb, var(--el-accent, #F59E0B) ${dark ? '46%' : '30%'}, ${dark ? '#1B2138' : '#FFFFFF'}) 0%,
          color-mix(in srgb, var(--el-accent, #F59E0B) ${dark ? '24%' : '16%'}, ${dark ? '#14192C' : '#F4F8FF'}) 100%);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--el-accent, #F59E0B) 46%, transparent),
                    0 10px 26px color-mix(in srgb, var(--el-accent, #F59E0B) 54%, transparent),
                    0 0 12px color-mix(in srgb, var(--el-accent, #F59E0B) 34%, transparent) inset;
      }
      .cell.orch-ineligible {
        opacity: 0.34 !important;
        cursor: not-allowed !important;
        transform: none !important;
        box-shadow: none !important;
      }
      .orch-role-pip {
        position: absolute; top: 2px; right: 2px;
        font-size: 7.5px; font-weight: 850; line-height: 1;
        padding: 1.5px 3.5px; border-radius: 4px;
        pointer-events: none; z-index: 2; letter-spacing: 0;
      }
      .orch-role-pip.pip-leader,
      .orch-role-pip.pip-both {
        background: linear-gradient(135deg, #F59E0B, #FBBF24);
        color: #1A1305;
        box-shadow: 0 1px 6px rgba(245, 158, 11, 0.65);
      }
      .orch-role-pip.pip-executor {
        background: ${dark ? 'rgba(56, 189, 248, 0.24)' : 'rgba(14, 165, 233, 0.16)'};
        color: ${dark ? '#7DD3FC' : '#0369A1'};
        border: 1px solid ${dark ? 'rgba(56, 189, 248, 0.42)' : 'rgba(14, 165, 233, 0.34)'};
      }
      .basin-chip .orch-role-pip,
      .strip-pill .orch-role-pip {
        position: static; margin-left: 2px; font-size: 8.5px; padding: 1px 4.5px; border-radius: 99px;
      }
      .cell.active::after {
        content: ''; position: absolute; top: 3.5px; right: 3.5px;
        width: 5.5px; height: 5.5px; border-radius: 99px;
        background: #34D399;
        box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.25), 0 0 8px #34D399;
      }
      .cell .num { position: absolute; top: 2px; left: 3.5px; font-size: 7.5px; line-height: 1; opacity: 0.72; font-weight: 700; font-variant-numeric: tabular-nums; }
      .cell .sym { font-size: 13.5px; font-weight: 800; line-height: 1.05; margin-top: 3px; letter-spacing: -0.02em; }
      .cell .name { font-size: 7.5px; line-height: 1.1; opacity: 0.84; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

      /* Integrated Element Spotlight + Effort Slider Card */
      .spotlight {
        position: relative; z-index: 1;
        display: flex; flex-direction: column; gap: 9px;
        padding: 11px 14px; border-radius: 14px;
        background: ${cardBg};
        border: 1px solid ${border};
        box-shadow: 0 1px 0 rgba(255,255,255,${dark ? '0.06' : '0.85'}) inset;
        margin-bottom: 8px;
      }
      .spot-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap; }
      .spot-left { display: flex; align-items: center; gap: 12px; min-width: 0; flex: 1; }
      .spot-tile {
        position: relative;
        width: 46px; height: 46px; border-radius: 11px; flex-shrink: 0;
        display: flex; flex-direction: column; align-items: center; justify-content: center;
        border: 1.5px solid var(--el-accent, ${border});
        background: linear-gradient(150deg,
          color-mix(in srgb, var(--el-accent, #60A5FA) ${dark ? '28%' : '18%'}, transparent),
          color-mix(in srgb, var(--el-accent, #60A5FA) ${dark ? '10%' : '6%'}, transparent));
        box-shadow: 0 4px 14px color-mix(in srgb, var(--el-accent, #60A5FA) 22%, transparent);
      }
      .spot-tile .t-num { position: absolute; top: 3px; left: 4.5px; font-size: 8px; opacity: 0.78; line-height: 1; font-weight: 750; font-variant-numeric: tabular-nums; }
      .spot-tile .t-sym { font-size: 17px; font-weight: 850; line-height: 1.05; margin-top: 2px; }
      .spot-tile .t-mass { font-size: 7px; opacity: 0.68; line-height: 1; margin-top: 1px; font-variant-numeric: tabular-nums; }
      .spot-text { min-width: 0; flex: 1; }
      .spot-title { font-size: 13px; font-weight: 750; display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
      .tag {
        font-size: 10px; font-weight: 650; padding: 1.5px 7.5px; border-radius: 99px;
        background: color-mix(in srgb, var(--el-accent, #60A5FA) 22%, transparent); color: ${fg};
      }
      .tag-shell {
        font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
        font-size: 9.5px; font-weight: 600; padding: 1px 6.5px; border-radius: 6px;
        background: ${dark ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)'};
        color: ${muted};
      }
      .tag-active { background: rgba(52, 211, 153, 0.22); color: ${dark ? '#6EE7B7' : '#047857'}; }
      .tag-disabled { background: rgba(239, 68, 68, 0.18); color: ${dark ? '#FCA5A5' : '#B91C1C'}; }

      /* Orchestrator Wizard Top Bar (single-box mode during Step 1 & Step 2) */
      .orch-wizard-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
        padding-bottom: 8px; border-bottom: 1px solid ${borderSoft};
      }
      .orch-step-info {
        display: flex; align-items: center; gap: 7px; flex-wrap: wrap; min-width: 0;
      }
      .orch-step-badge {
        font-size: 11px; font-weight: 750; padding: 2.5px 9px; border-radius: 99px;
        background: rgba(139, 92, 246, ${dark ? '0.22' : '0.13'});
        color: ${dark ? '#DDD6FE' : '#6D28D9'};
        border: 1px solid rgba(139, 92, 246, 0.36);
      }
      .orch-picked-chip {
        font-size: 10px; font-weight: 700; padding: 2px 8px; border-radius: 99px;
        background: rgba(245, 158, 11, ${dark ? '0.18' : '0.13'});
        color: ${dark ? '#FCD34D' : '#B45309'};
        border: 1px solid rgba(245, 158, 11, 0.36);
      }
      .orch-wizard-actions {
        display: flex; align-items: center; gap: 6px; flex-shrink: 0;
      }
      .orch-btn {
        border: 1px solid ${border}; background: ${dark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.85)'};
        color: ${fg}; border-radius: 8px; padding: 4px 10px; font-size: 11px; font-weight: 700;
        cursor: pointer; transition: all 120ms ease; white-space: nowrap;
      }
      .orch-btn:hover { border-color: #8B5CF6; transform: translateY(-0.5px); }
      .orch-btn-primary {
        border: none;
        background: linear-gradient(135deg, #4F7DF3, #7C3AED);
        color: #ffffff;
        box-shadow: 0 3px 12px rgba(124, 58, 237, 0.38);
      }
      .orch-btn-primary:hover {
        filter: brightness(1.08);
        box-shadow: 0 4px 16px rgba(124, 58, 237, 0.5);
      }
      .orch-btn-done {
        border: none;
        background: linear-gradient(135deg, #10B981, #059669);
        color: #ffffff;
        box-shadow: 0 3px 12px rgba(16, 185, 129, 0.38);
      }
      .orch-btn-done:hover {
        filter: brightness(1.08);
        box-shadow: 0 4px 16px rgba(16, 185, 129, 0.5);
      }

      /* Orchestrator Dual-Split View (2 side-by-side boxes: Leader Planner | Executor) */
      .orch-split-bar {
        display: flex; align-items: center; justify-content: space-between; gap: 8px; flex-wrap: wrap;
      }
      .orch-split-grid {
        display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px;
      }
      .orch-card {
        display: flex; flex-direction: column; gap: 8px;
        padding: 10px 12px; border-radius: 11px; min-width: 0;
        background: ${dark ? 'rgba(12, 15, 24, 0.62)' : 'rgba(255, 255, 255, 0.88)'};
        transition: border-color 180ms ease, box-shadow 180ms ease;
      }
      .orch-card-leader {
        border: 1.5px solid color-mix(in srgb, var(--el-accent, #F59E0B) 72%, ${border});
        box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--el-accent, #F59E0B) 22%, transparent),
                    0 6px 18px color-mix(in srgb, var(--el-accent, #F59E0B) 16%, transparent);
      }
      .orch-card-executor {
        border: 1px solid color-mix(in srgb, var(--el-accent, #38BDF8) 42%, ${border});
        box-shadow: 0 2px 10px rgba(0, 0, 0, ${dark ? '0.18' : '0.05'});
      }
      .orch-card-head {
        display: flex; align-items: center; justify-content: space-between; gap: 6px;
      }
      .orch-role-tag {
        font-size: 10px; font-weight: 800; padding: 2px 8px; border-radius: 99px; white-space: nowrap;
      }
      .orch-role-tag.is-leader {
        background: linear-gradient(135deg, rgba(245, 158, 11, ${dark ? '0.28' : '0.20'}), rgba(251, 191, 36, ${dark ? '0.16' : '0.12'}));
        color: ${dark ? '#FCD34D' : '#B45309'};
        border: 1px solid rgba(245, 158, 11, 0.45);
      }
      .orch-role-tag.is-executor {
        background: ${dark ? 'rgba(56, 189, 248, 0.14)' : 'rgba(14, 165, 233, 0.10)'};
        color: ${dark ? '#7DD3FC' : '#0369A1'};
        border: 1px solid ${dark ? 'rgba(56, 189, 248, 0.30)' : 'rgba(14, 165, 233, 0.24)'};
      }
      .orch-card-body {
        display: flex; align-items: center; gap: 10px; min-width: 0;
      }
      .orch-card-body .spot-tile { width: 40px; height: 40px; border-radius: 10px; }
      .orch-card-body .spot-tile .t-sym { font-size: 15px; }
      .orch-card-body .spot-tile .t-mass { display: none; }
      .orch-card-meta { min-width: 0; flex: 1; display: flex; flex-direction: column; gap: 4px; }
      .orch-card-name {
        font-size: 12.5px; font-weight: 750; color: ${fg};
        overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      }
      .orch-card-effort {
        display: flex; align-items: center; gap: 6px; font-size: 10.5px; color: ${muted}; font-weight: 650;
      }

      /* Animated Pill Track with Inner Step Dots + Gliding Pure White Circular Thumb */
      .effort-dock {
        --track-empty: ${dark ? 'rgba(148, 163, 184, 0.22)' : '#E5E7EB'};
        display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap;
        padding: 9px 14px; border-radius: 11px;
        background: ${dark ? 'rgba(12, 15, 24, 0.65)' : 'rgba(255, 255, 255, 0.90)'};
        border: 1px solid color-mix(in srgb, var(--eff-color, #4F7DF3) 40%, ${border});
        box-shadow: 0 2px 14px color-mix(in srgb, var(--eff-color, #4F7DF3) 10%, transparent);
        transition: border-color 220ms ease, box-shadow 220ms ease;
      }
      .ef-left-wrap { display: flex; flex-direction: column; gap: 2px; min-width: 0; flex: 1; }
      .ef-label-col { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .ef-label { font-size: 11.5px; font-weight: 750; color: ${fg}; }
      @keyframes agEffortFlow {
        0%   { background-position: 200% 50%; }
        100% { background-position: 0% 50%; }
      }
      .ef-badge {
        position: relative; overflow: hidden;
        font-size: 10.5px; font-weight: 750; padding: 2px 10px; border-radius: 99px;
        color: #fff; background-color: var(--eff-color, #4F7DF3);
        box-shadow: 0 2px 8px var(--eff-glow, rgba(79, 125, 243, 0.35));
        transition: background-color 240ms ease, box-shadow 240ms ease;
      }
      .ef-badge::before {
        content: ''; position: absolute; inset: 0; border-radius: 99px;
        background-image: var(--eff-grad, none);
        background-size: 200% 100%;
        animation: agEffortFlow 2.2s linear infinite;
        opacity: var(--eff-grad-opacity, 0);
        transition: opacity 240ms ease;
        pointer-events: none;
      }
      .ef-badge > span { position: relative; z-index: 1; }
      .ef-hint { font-size: 10.5px; color: ${muted}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .ef-slider-col { width: 236px; max-width: 100%; flex: 0 1 236px; display: flex; flex-direction: column; gap: 5px; user-select: none; }
      .ef-track-wrap {
        position: relative; width: 100%; height: 24px;
        display: flex; align-items: center; cursor: pointer; touch-action: none;
      }
      .ef-track-bg {
        position: relative; width: 100%; height: 20px; border-radius: 999px;
        background: var(--track-empty); overflow: hidden;
      }
      .ef-track-fill {
        position: absolute; left: 0; top: 0; bottom: 0;
        width: calc(12px + (100% - 24px) * var(--eff-ratio, 0.5));
        background-color: var(--eff-color, #4F7DF3);
        border-radius: 999px 0 0 999px;
        overflow: hidden;
        transition: width 185ms cubic-bezier(0.2, 1, 0.32, 1), background-color 200ms ease;
        will-change: width;
      }
      .ef-track-fill::after {
        content: ''; position: absolute; inset: 0;
        background-image: var(--eff-grad, none);
        background-size: 200% 100%;
        animation: agEffortFlow 2s linear infinite;
        opacity: var(--eff-grad-opacity, 0);
        transition: opacity 200ms ease;
        pointer-events: none;
      }
      .effort-dock.dragging .ef-track-fill {
        transition: background-color 140ms ease;
      }
      .ef-dots {
        position: absolute; left: 12px; right: 12px; top: 50%; transform: translateY(-50%);
        display: flex; justify-content: space-between; align-items: center;
        pointer-events: none; z-index: 2;
      }
      .ef-dot {
        width: 4.5px; height: 4.5px; border-radius: 50%;
        background: ${dark ? 'rgba(148, 163, 184, 0.55)' : 'rgba(148, 163, 184, 0.78)'};
        transition: background 150ms ease, opacity 150ms ease;
      }
      .ef-dot.filled { background: rgba(255, 255, 255, 0.68); }
      .ef-dot.current { opacity: 0; }
      .ef-thumb {
        position: absolute; top: 50%;
        left: calc(12px + (100% - 24px) * var(--eff-ratio, 0.5));
        width: 24px; height: 24px; border-radius: 50%;
        transform: translate3d(-50%, -50%, 0);
        background: #ffffff;
        border: 1px solid rgba(15, 23, 42, 0.1);
        box-shadow: 0 1px 5px rgba(0, 0, 0, 0.22), 0 0 1px rgba(0, 0, 0, 0.12);
        z-index: 3; pointer-events: none;
        transition: left 185ms cubic-bezier(0.2, 1, 0.32, 1), transform 120ms ease, box-shadow 150ms ease;
        will-change: left, transform;
      }
      .ef-track-wrap:hover .ef-thumb {
        transform: translate3d(-50%, -50%, 0) scale(1.06);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
      }
      .effort-dock.dragging .ef-thumb {
        transition: transform 100ms ease, box-shadow 120ms ease;
        transform: translate3d(-50%, -50%, 0) scale(0.98);
      }
      .ef-ticks { display: flex; justify-content: space-between; gap: 2px; padding: 0 2px; }
      .ef-tick {
        border: none; background: transparent; color: ${muted};
        font-size: 10.5px; font-weight: 650; padding: 2px 6px; border-radius: 6px;
        cursor: pointer; transition: all 140ms ease;
      }
      .ef-tick:hover { color: ${fg}; background: ${borderSoft}; }
      .ef-tick.active {
        color: var(--eff-color, #4F7DF3);
        font-weight: 800;
        background: color-mix(in srgb, var(--eff-color, #4F7DF3) 14%, transparent);
      }

      .strip-section {
        position: relative; z-index: 1;
        display: flex; align-items: center; gap: 6px; flex-wrap: wrap;
        padding-top: 7px; border-top: 1px solid ${borderSoft}; margin-top: 5px;
      }
      .strip-title { font-size: 11px; color: ${muted}; font-weight: 650; }
      .strip-pill {
        border: 1px solid ${border}; background: ${cardBg}; color: ${fg};
        border-radius: 8px; padding: 3.5px 10px; font-size: 11px; font-weight: 600;
        cursor: pointer; transition: all 110ms ease;
        display: inline-flex; align-items: center; gap: 6px;
      }
      .strip-pill:hover { border-color: #4F7DF3; transform: translateY(-1px); }
      .strip-pill.selected { border-color: #60A5FA; box-shadow: 0 0 0 1.5px rgba(96, 165, 250, 0.28); }
      .strip-pill.active { border-color: #34D399; background: rgba(52, 211, 153, 0.16); }
      .strip-pill.orch-executor {
        border-color: rgba(56, 189, 248, 0.65);
        background: rgba(56, 189, 248, ${dark ? '0.12' : '0.09'});
        box-shadow: 0 0 0 1px rgba(56, 189, 248, 0.20);
      }
      .strip-pill.orch-leader {
        border: 1.5px solid #F59E0B;
        background: linear-gradient(135deg, rgba(245, 158, 11, ${dark ? '0.26' : '0.18'}), rgba(251, 191, 36, ${dark ? '0.14' : '0.10'}));
        box-shadow: 0 0 0 2.5px rgba(245, 158, 11, 0.36), 0 4px 16px rgba(245, 158, 11, 0.34);
        transform: translateY(-1px) scale(1.03);
        font-weight: 750;
      }
      .strip-pill.orch-ineligible { opacity: 0.34; cursor: not-allowed; transform: none !important; }
      .footer {
        position: relative; z-index: 1;
        display: flex; align-items: center; justify-content: space-between; gap: 10px; flex-wrap: wrap;
        font-size: 10.5px; color: ${muted}; margin-top: 8px;
      }
      .footer-tip { min-width: 0; flex: 1; }
      .footer-right { display: inline-flex; align-items: center; gap: 7px; flex-shrink: 0; }
      .ver-tag { font-variant-numeric: tabular-nums; opacity: 0.85; font-weight: 600; }
      .update-btn {
        border: 1px solid ${border}; background: ${cardBg}; color: ${muted};
        border-radius: 99px; padding: 2px 9px; font-size: 10px; font-weight: 650;
        cursor: pointer; transition: all 140ms ease; white-space: nowrap;
        display: inline-flex; align-items: center; gap: 4px;
      }
      .update-btn:hover:not(:disabled) {
        color: ${fg}; border-color: #4F7DF3;
        background: ${dark ? 'rgba(79,125,243,0.16)' : 'rgba(79,125,243,0.09)'};
      }
      .update-btn:disabled { opacity: 0.7; cursor: wait; }
      .update-btn.has-update {
        color: ${dark ? '#6EE7B7' : '#047857'};
        border-color: rgba(52, 211, 153, 0.55);
        background: rgba(52, 211, 153, ${dark ? '0.16' : '0.13'});
        box-shadow: 0 0 10px rgba(52, 211, 153, 0.22);
      }
      .update-btn.is-ok {
        color: ${dark ? '#6EE7B7' : '#047857'};
        border-color: rgba(52, 211, 153, 0.45);
      }
      .update-btn.is-err {
        color: ${dark ? '#FCA5A5' : '#B91C1C'};
        border-color: rgba(239, 68, 68, 0.45);
      }
      .empty-msg { padding: 10px; text-align: center; font-size: 12px; color: ${muted}; }

      /* Responsive width scaling when Antigravity window or sidebars narrow the chat pane */
      .popover[data-compact-w="1"] { padding: 12px 13px 10px; }
      .popover[data-compact-w="2"] { padding: 10px 10px 9px; border-radius: 14px; }
      @container (max-width: 700px) {
        .header { margin-bottom: 8px; gap: 8px; }
        .grid { gap: 2.5px; margin-bottom: 9px; }
        .cell { min-height: 31px; border-radius: 6px; }
        .cell .num { font-size: 6.5px; left: 2.5px; top: 1.5px; }
        .cell .sym { font-size: 11.5px; margin-top: 2px; }
        .cell .name { font-size: 6.5px; }
        .basin-hud { padding: 4px 7px; gap: 3px; }
        .basin-chip { padding: 3px 5px; font-size: 9.5px; }
        .bc-sym { font-size: 10.5px; }
        .bc-name { display: none; }
        .spotlight { padding: 10px 11px; gap: 8px; }
        .spot-tile { width: 44px; height: 44px; }
        .spot-tile .t-sym { font-size: 16px; }
        .effort-dock { padding: 8px 11px; gap: 10px; }
        .ef-slider-col { width: 204px; flex: 0 1 204px; }
      }
      @container (max-width: 540px) {
        .header { margin-bottom: 7px; }
        .subtitle { display: none; }
        .grid { gap: 2px; margin-bottom: 8px; }
        .cell { min-height: 26px; border-radius: 5px; padding: 1px; }
        .cell .num { display: none; }
        .cell .sym { font-size: 10px; margin-top: 0; }
        .cell .name { display: none; }
        .cell.active::after { width: 4px; height: 4px; top: 2px; right: 2px; }
        .basin-hud { padding: 3px 5px; }
        .basin-label { font-size: 7.5px; }
        .basin-chips { gap: 3px; }
        .basin-chip { padding: 2px 3px; justify-content: center; }
        .bc-sym { font-size: 9.5px; }
        .spot-tile { width: 38px; height: 38px; border-radius: 9px; }
        .spot-tile .t-num, .spot-tile .t-mass { display: none; }
        .spot-tile .t-sym { font-size: 14px; margin-top: 0; }
        .spot-title { font-size: 12px; }
        .orch-split-grid { grid-template-columns: 1fr; gap: 7px; }
        .effort-dock { padding: 7px 10px; gap: 8px; }
        .ef-slider-col { width: 100%; flex: 1 1 100%; }
      }

      /* Responsive vertical tightening when Antigravity window height shrinks */
      .popover[data-compact-h="1"] { padding: 11px 14px 9px; }
      .popover[data-compact-h="1"] .header { margin-bottom: 7px; }
      .popover[data-compact-h="1"] .grid { gap: 2.5px; margin-bottom: 8px; }
      .popover[data-compact-h="1"] .cell { min-height: 30px; }
      .popover[data-compact-h="1"] .cell .sym { font-size: 12px; }
      .popover[data-compact-h="1"] .spotlight { padding: 9px 11px; gap: 7px; margin-bottom: 6px; }
      .popover[data-compact-h="1"] .spot-tile { width: 42px; height: 42px; }
      .popover[data-compact-h="1"] .effort-dock { padding: 7px 11px; }

      .popover[data-compact-h="2"] { padding: 9px 12px 8px; }
      .popover[data-compact-h="2"] .header { margin-bottom: 5px; }
      .popover[data-compact-h="2"] .subtitle { display: none; }
      .popover[data-compact-h="2"] .grid { gap: 2px; margin-bottom: 6px; }
      .popover[data-compact-h="2"] .cell { min-height: 25px; }
      .popover[data-compact-h="2"] .cell .sym { font-size: 10.5px; margin-top: 1px; }
      .popover[data-compact-h="2"] .cell .name { display: none; }
      .popover[data-compact-h="2"] .spotlight { padding: 8px 10px; gap: 6px; margin-bottom: 5px; }
      .popover[data-compact-h="2"] .spot-tile { width: 38px; height: 38px; }
      .popover[data-compact-h="2"] .effort-dock { padding: 6px 10px; }
      .popover[data-compact-h="2"] .footer { margin-top: 5px; }
    `;
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getAvailableHorizontalBounds(trigger) {
    const vw = window.innerWidth;
    const margin = vw < 480 ? 8 : 12;
    let safeLeft = margin;
    let safeRight = vw - margin;

    const trigRect = trigger && trigger.isConnected && hasBox(trigger) ? trigger.getBoundingClientRect() : null;
    const trigCenterX = trigRect ? (trigRect.left + trigRect.width / 2) : (vw / 2);

    // 1. Respect native Electron WebContentsView / browser-hole overlays (they render above all DOM z-index)
    const holes = document.querySelectorAll('[data-browser-hole="true"], [data-wcv-proxy="true"], [data-has-browser-hole="true"], webview');
    for (const h of holes) {
      if (!h.isConnected) continue;
      const r = h.getBoundingClientRect();
      if (r.width < 40 || r.height < 40) continue;
      if (trigCenterX <= r.left + 8) {
        safeRight = Math.min(safeRight, Math.floor(r.left) - 8);
      } else if (trigCenterX >= r.right - 8) {
        safeLeft = Math.max(safeLeft, Math.ceil(r.right) + 8);
      }
    }

    // 2. Respect the chat pane bounds (adapts automatically to both right browser pane AND HTML sidebars)
    let paneLeft = safeLeft;
    let paneRight = safeRight;
    const chatPane = trigger?.closest?.('[data-testid="conversation-view"], [data-testid="overview-panel-host"]');
    if (chatPane && chatPane.isConnected && hasBox(chatPane)) {
      const pr = chatPane.getBoundingClientRect();
      if (pr.width >= 240) {
        paneLeft = Math.max(safeLeft, Math.ceil(pr.left) + 8);
        paneRight = Math.min(safeRight, Math.floor(pr.right) - 8);
      }
    }

    // Prefer fitting completely inside the chat column; if chat column becomes very narrow (<480px),
    // borrow available HTML space to the left while strictly respecting native browser-hole boundaries.
    const paneSpan = Math.max(0, paneRight - paneLeft);
    let minLeft = paneLeft;
    let maxRight = paneRight;
    if (paneSpan < 480 && (paneRight - safeLeft) > paneSpan) {
      minLeft = Math.max(safeLeft, paneRight - 480);
    }
    if (maxRight - minLeft < 260) {
      minLeft = safeLeft;
      maxRight = Math.max(safeLeft + 260, safeRight);
    }
    return { vw, margin, minLeft, maxRight };
  }

  function positionPopover(popoverEl, trigger) {
    if (!popoverEl) return;
    const vh = window.innerHeight;
    const { vw, margin, minLeft, maxRight } = getAvailableHorizontalBounds(trigger);
    const availableW = Math.max(260, maxRight - minLeft);
    const targetWidth = Math.max(260, Math.min(796, availableW));
    popoverEl.style.width = targetWidth + 'px';
    popoverEl.dataset.compactW = targetWidth <= 540 ? '2' : (targetWidth <= 700 ? '1' : '0');

    const pw = targetWidth;
    const rect = trigger && trigger.isConnected && hasBox(trigger) ? trigger.getBoundingClientRect() : null;

    if (!rect) {
      const vx = Math.max(minLeft, Math.round(minLeft + (availableW - pw) / 2));
      const availableH = Math.max(120, vh - margin * 2);
      popoverEl.style.left = vx + 'px';
      popoverEl.style.bottom = margin + 'px';
      popoverEl.style.top = 'auto';
      popoverEl.style.maxHeight = availableH + 'px';
      popoverEl.dataset.compactH = availableH < 430 ? '2' : (availableH < 520 ? '1' : '0');
      popoverEl.style.setProperty('--origin-x', `${Math.round(pw / 2)}px`);
      popoverEl.style.setProperty('--origin-y', '100%');
      return;
    }

    const vx = Math.max(minLeft, Math.min(maxRight - pw, Math.round(rect.left)));
    popoverEl.style.left = vx + 'px';
    const originX = Math.max(24, Math.min(pw - 24, Math.round((rect.left + rect.width / 2) - vx)));

    const spaceAbove = Math.max(0, Math.round(rect.top - margin - 8));
    const spaceBelow = Math.max(0, Math.round(vh - rect.bottom - margin - 8));
    let availableH = Math.max(120, vh - margin * 2);

    if (spaceAbove >= spaceBelow && spaceAbove >= 200) {
      // Anchor bottom edge 8px above the model selector trigger so it NEVER gets cut off at the bottom!
      const bottomOffset = Math.max(margin, Math.round(vh - rect.top + 8));
      availableH = Math.max(120, Math.min(vh - margin * 2, spaceAbove));
      popoverEl.style.bottom = bottomOffset + 'px';
      popoverEl.style.top = 'auto';
      popoverEl.style.maxHeight = availableH + 'px';
      popoverEl.style.setProperty('--origin-x', `${originX}px`);
      popoverEl.style.setProperty('--origin-y', '100%');
    } else if (spaceBelow >= 200) {
      const topOffset = Math.max(margin, Math.round(rect.bottom + 8));
      availableH = Math.max(120, Math.min(vh - margin * 2, spaceBelow));
      popoverEl.style.top = topOffset + 'px';
      popoverEl.style.bottom = 'auto';
      popoverEl.style.maxHeight = availableH + 'px';
      popoverEl.style.setProperty('--origin-x', `${originX}px`);
      popoverEl.style.setProperty('--origin-y', '0%');
    } else {
      // Very short window: pin cleanly inside viewport bounds so nothing clips off-screen
      availableH = Math.max(120, vh - margin * 2);
      popoverEl.style.top = margin + 'px';
      popoverEl.style.bottom = 'auto';
      popoverEl.style.maxHeight = availableH + 'px';
      popoverEl.style.setProperty('--origin-x', `${originX}px`);
      popoverEl.style.setProperty('--origin-y', '50%');
    }

    popoverEl.dataset.compactH = availableH < 430 ? '2' : (availableH < 520 ? '1' : '0');
  }

  let resizeRaf = 0;
  let resizeObserver = null;
  let resizeListenersActive = false;
  let cachedHoverRects = null;

  function rebuildHoverRectCache() {
    if (!shadowRoot || !state.open) {
      cachedHoverRects = null;
      return null;
    }
    const nodes = shadowRoot.querySelectorAll('.cell, .basin-chip');
    const out = [];
    for (const el of nodes) {
      const num = Number(el.dataset.num || el.dataset.basinNum);
      if (!num) continue;
      const r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) continue;
      out.push({
        num,
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        cx: (r.left + r.right) * 0.5,
        cy: (r.top + r.bottom) * 0.5,
      });
    }
    cachedHoverRects = out;
    return out;
  }

  function scheduleReposition() {
    if (!state.open || state.closing) return;
    cachedHoverRects = null;
    if (resizeRaf) cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      if (!state.open || state.closing) return;
      const pop = shadowRoot?.querySelector('.popover');
      if (pop) {
        positionPopover(pop, getLiveTrigger());
        rebuildHoverRectCache();
      }
    });
  }

  function startResizeTracking() {
    if (!resizeListenersActive) {
      resizeListenersActive = true;
      window.addEventListener('resize', scheduleReposition, { passive: true });
      try { window.visualViewport?.addEventListener('resize', scheduleReposition, { passive: true }); } catch {}
    }
    if (typeof ResizeObserver === 'function') {
      try {
        resizeObserver?.disconnect();
        resizeObserver = new ResizeObserver(scheduleReposition);
        const targets = new Set();
        if (document.documentElement) targets.add(document.documentElement);
        const trig = getLiveTrigger();
        if (trig) {
          const chatPane = trig.closest('[data-testid="conversation-view"], [data-testid="overview-panel-host"]');
          const inputBox = trig.closest('[data-testid="agent-input-box"]');
          if (chatPane) targets.add(chatPane);
          if (inputBox) targets.add(inputBox);
          if (trig.parentElement) targets.add(trig.parentElement);
        }
        for (const h of document.querySelectorAll('[data-browser-hole="true"], [data-wcv-proxy="true"]')) {
          if (h.isConnected) targets.add(h);
        }
        for (const el of targets) resizeObserver.observe(el);
      } catch {}
    }
  }

  function stopResizeTracking() {
    if (resizeRaf) {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = 0;
    }
    if (resizeListenersActive) {
      resizeListenersActive = false;
      window.removeEventListener('resize', scheduleReposition);
      try { window.visualViewport?.removeEventListener('resize', scheduleReposition); } catch {}
    }
    try { resizeObserver?.disconnect(); } catch {}
    resizeObserver = null;
  }

  function syncActiveStatesInPlace() {
    if (!shadowRoot || !state.open) return;
    const pop = shadowRoot.querySelector('.popover');
    if (!pop) {
      render();
      return;
    }
    refreshActiveBadgesOnly();
    const { byAtomic } = groupedModels();
    const curParsed = E.parseModelInfo(state.currentLabel);
    const activeNum = curParsed.element ? curParsed.element.number : null;
    updateSpotlight(byAtomic, activeNum);
  }

  function findActiveNonElementModel(otherGoogle, nonGoogle) {
    const allOther = [...otherGoogle, ...nonGoogle];
    if (state.selectedModelBase) {
      const bySel = allOther.find(m => m.modelBase === state.selectedModelBase);
      if (bySel) return bySel;
    }
    const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
    const curFull = E.cleanLabel(state.currentLabel).toLowerCase();
    return allOther.find(m => {
      const mb = m.modelBase.toLowerCase();
      return curBase === mb || curFull === mb || curFull.startsWith(mb + ' ');
    }) || null;
  }

  function seedOrchDrafts(useRememberedFirst = true) {
    const prefStore = readPrefStore(getLiveTrigger());
    const prefPlannerVal = prefStore?.getPrefValue?.('orchestratorModel') ?? null;
    const prefExecutorVal = prefStore?.getPrefValue?.('orchestratorExecutorModel') ?? null;
    const cfg = useRememberedFirst ? state.orchConfig : null;
    state.orchDraftPlanner = resolveOrchOption(
      state.orchPlanners,
      cfg?.plannerValue ?? prefPlannerVal,
      cfg?.plannerLabel ?? state.orchDefaultPlanner?.label ?? null,
      'carbon',
    );
    state.orchDraftExecutor = resolveOrchOption(
      state.orchExecutors,
      cfg?.executorValue ?? prefExecutorVal,
      cfg?.executorLabel ?? null,
      'hydrogen',
    );
  }

  function formatEffortBadgeHtml(opt, pool) {
    if (!opt || !opt.effort) {
      return `<span class="tag">${escapeHtml(state.lang === 'zh' ? '默认' : 'Default')}</span>`;
    }
    const matching = (pool || []).filter(o => o && !o.disabled && o.modelBase.toLowerCase() === opt.modelBase.toLowerCase());
    const rankOf = k => {
      const i = E.EFFORT_ORDER.indexOf(k);
      return i >= 0 ? i : 99;
    };
    const sorted = [...matching].sort((a, b) => rankOf(a.effort) - rankOf(b.effort));
    const idx = Math.max(0, sorted.findIndex(o => o.effort === opt.effort));
    const total = Math.max(1, sorted.length);
    const accent = getElementOrBrandAccent(opt.elementNum, opt.modelBase);
    const grad = getMaxGradientForModel(opt.elementNum, accent);
    const st = computeEffortStyle(opt.effort, idx, total, accent, grad);
    const pal = EFFORT_PALETTE[opt.effort] || { zh: opt.effort, en: opt.effort };
    const text = state.lang === 'zh' ? (pal.zh || opt.effort) : (pal.en || opt.effort);
    return `<span class="ef-badge" style="--eff-color:${st.color};--eff-grad:${st.grad};--eff-grad-opacity:${st.gradOpacity};--eff-glow:${st.glow};"><span>${escapeHtml(text)}</span></span>`;
  }

  function buildOrchTileHtml(opt) {
    if (!opt) return `<div class="spot-tile"><span class="t-sym">?</span></div>`;
    if (opt.elementNum) {
      const el = E.BY_NUMBER.get(opt.elementNum);
      if (el) {
        const accent = getElementOrBrandAccent(el.number, opt.modelBase);
        const massText = el.mass || (el.number * 2.02).toFixed(2);
        return `
          <div class="spot-tile" style="--el-accent:${accent};">
            <span class="t-num">${el.number}</span>
            <span class="t-sym">${el.symbol}</span>
            <span class="t-mass">${escapeHtml(massText)}</span>
          </div>
        `;
      }
    }
    const bm = getBrandMeta(opt.modelBase);
    return `
      <div class="spot-tile" style="--el-accent:${bm.accent};">
        <span class="t-sym">${escapeHtml(bm.sym)}</span>
      </div>
    `;
  }

  function formatShortOrchPick(opt) {
    if (!opt) return '—';
    const effPal = opt.effort ? EFFORT_PALETTE[opt.effort] : null;
    const effTxt = effPal ? (state.lang === 'zh' ? effPal.zh : effPal.en) : '';
    if (opt.elementNum) {
      const el = E.BY_NUMBER.get(opt.elementNum);
      if (el) {
        const nm = state.lang === 'zh' ? `${el.symbol} ${el.zh}` : el.name;
        return effTxt ? `${nm} · ${effTxt}` : nm;
      }
    }
    return effTxt ? `${opt.modelBase} · ${effTxt}` : opt.modelBase;
  }

  function buildOrchSplitCardHtml(opt, pool, isLeader) {
    const accent = opt ? getElementOrBrandAccent(opt.elementNum, opt.modelBase) : '#8B5CF6';
    const el = opt?.elementNum ? E.BY_NUMBER.get(opt.elementNum) : null;
    const title = el
      ? `${opt.modelBase} (${el.zh})`
      : (opt?.modelBase || '—');
    const roleCls = isLeader ? 'is-leader' : 'is-executor';
    const cardCls = isLeader ? 'orch-card-leader' : 'orch-card-executor';
    const roleText = isLeader ? t('orchLeaderRole') : t('orchExecutorRole');
    return `
      <div class="orch-card ${cardCls}" data-orch-pane="${isLeader ? 'leader' : 'executor'}" style="--el-accent:${accent};">
        <div class="orch-card-head">
          <span class="orch-role-tag ${roleCls}">${escapeHtml(roleText)}</span>
        </div>
        <div class="orch-card-body">
          ${buildOrchTileHtml(opt)}
          <div class="orch-card-meta">
            <div class="orch-card-name" title="${escapeHtml(title)}">${escapeHtml(title)}</div>
            <div class="orch-card-effort">
              <span>${escapeHtml(t('effortTitle'))}</span>
              ${formatEffortBadgeHtml(opt, pool)}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function updateSpotlight(byAtomic, activeNum) {
    const spot = shadowRoot?.querySelector('.spotlight');
    const pop = shadowRoot?.querySelector('.popover');
    if (!spot) return;

    // 1) Orchestrator Split Dual-Card Mode (when both Planner & Executor are selected & confirmed)
    if (state.orchStep === 'done') {
      const leaderOpt = state.orchDraftPlanner || resolveOrchOption(state.orchPlanners, state.orchConfig?.plannerValue, state.orchConfig?.plannerLabel, 'carbon');
      const execOpt = state.orchDraftExecutor || resolveOrchOption(state.orchExecutors, state.orchConfig?.executorValue, state.orchConfig?.executorLabel, 'hydrogen');
      state.orchDraftPlanner = leaderOpt;
      state.orchDraftExecutor = execOpt;
      const leaderAccent = leaderOpt ? getElementOrBrandAccent(leaderOpt.elementNum, leaderOpt.modelBase) : '#8B5CF6';
      if (pop) pop.style.setProperty('--aura', leaderAccent);
      spot.classList.add('orch-split');
      spot.dataset.stepCountKey = `orch-split:${state.lang}`;
      spot.innerHTML = `
        <div class="orch-split-bar">
          <span class="orch-step-badge">${escapeHtml(t('orchModeBadge'))}</span>
          <button type="button" class="orch-btn" data-action="orch-reset">${escapeHtml(t('orchResetBtn'))}</button>
        </div>
        <div class="orch-split-grid">
          ${buildOrchSplitCardHtml(leaderOpt, state.orchPlanners, true)}
          ${buildOrchSplitCardHtml(execOpt, state.orchExecutors, false)}
        </div>
      `;
      return;
    }

    spot.classList.remove('orch-split');

    let wizardBarHtml = '';
    let topHtml = '';
    let auraColor = '#60A5FA';
    let sliderTitle = t('effortTitle');
    let sliderId = '0';
    let steps = [];

    // 2) Orchestrator 2-Step Wizard Mode (SINGLE unified box during Step 1 & Step 2)
    if (state.orchStep === 'planner' || state.orchStep === 'executor') {
      const isStep1 = state.orchStep === 'planner';
      const pool = isStep1 ? state.orchPlanners : state.orchExecutors;
      let draft = isStep1 ? state.orchDraftPlanner : state.orchDraftExecutor;
      if (!draft) {
        seedOrchDrafts(false);
        draft = isStep1 ? state.orchDraftPlanner : state.orchDraftExecutor;
      }
      const accent = draft ? getElementOrBrandAccent(draft.elementNum, draft.modelBase) : '#8B5CF6';
      auraColor = accent;
      const el = draft?.elementNum ? E.BY_NUMBER.get(draft.elementNum) : null;
      const bm = draft ? getBrandMeta(draft.modelBase) : getBrandMeta('Orchestrator');
      const displayTitle = el
        ? `${draft.modelBase} (${el.zh})`
        : (draft?.modelBase || 'Orchestrator');
      const shellOrBrandTag = el
        ? `<span class="tag-shell">${escapeHtml(el.shell || `#${el.number}`)}</span>`
        : `<span class="tag" style="--el-accent:${bm.accent};">${escapeHtml(state.lang === 'zh' ? bm.zhTag : bm.enTag)}</span>`;

      wizardBarHtml = isStep1
        ? `
          <div class="orch-wizard-bar">
            <div class="orch-step-info">
              <span class="orch-step-badge">${escapeHtml(t('orchStep1Title'))}</span>
            </div>
            <div class="orch-wizard-actions">
              <button type="button" class="orch-btn" data-action="orch-cancel">${escapeHtml(t('orchCancelBtn'))}</button>
              <button type="button" class="orch-btn orch-btn-primary" data-action="orch-next-executor">${escapeHtml(t('orchNextBtn'))}</button>
            </div>
          </div>
        `
        : `
          <div class="orch-wizard-bar">
            <div class="orch-step-info">
              <span class="orch-step-badge">${escapeHtml(t('orchStep2Title'))}</span>
              <span class="orch-picked-chip">${escapeHtml(t('orchPickedLeader'))}: ${escapeHtml(formatShortOrchPick(state.orchDraftPlanner))}</span>
            </div>
            <div class="orch-wizard-actions">
              <button type="button" class="orch-btn" data-action="orch-back-planner">${escapeHtml(t('orchBackBtn'))}</button>
              <button type="button" class="orch-btn orch-btn-done" data-action="orch-finish">${escapeHtml(t('orchFinishBtn'))}</button>
            </div>
          </div>
        `;

      topHtml = `
        <div class="spot-left">
          ${buildOrchTileHtml(draft)}
          <div class="spot-text">
            <div class="spot-title">
              <span>${escapeHtml(displayTitle)}</span>
              ${shellOrBrandTag}
              <span class="orch-role-tag ${isStep1 ? 'is-leader' : 'is-executor'}">${escapeHtml(isStep1 ? t('orchLeaderRole') : t('orchExecutorRole'))}</span>
            </div>
          </div>
        </div>
      `;

      sliderTitle = draft
        ? (el ? `${el.symbol} (${el.zh}) · ${t('effortTitle')}` : `${draft.modelBase} · ${t('effortTitle')}`)
        : t('effortTitle');
      sliderId = `orch-${state.orchStep}:${draft?.modelBase || 'none'}`;
      steps = getOrchDraftEffortSteps(pool, draft, chosenOpt => {
        if (isStep1) state.orchDraftPlanner = chosenOpt;
        else state.orchDraftExecutor = chosenOpt;
      });
    } else {
      // 3) Standard Single-Model Spotlight Mode (no quota, no verbose text description)
      const { otherGoogle, nonGoogle } = groupedModels();
      const allOther = [...otherGoogle, ...nonGoogle];
      const activeOther = (!state.selectedElementNum && !activeNum)
        ? findActiveNonElementModel(otherGoogle, nonGoogle)
        : (state.selectedModelBase ? findActiveNonElementModel(otherGoogle, nonGoogle) : null);
      const hoveredOther = state.hoveredOtherBase
        ? (allOther.find(m => m.modelBase === state.hoveredOtherBase) || null)
        : null;

      let sliderModel = null;
      const previewOther = !state.hoveredElementNum
        ? (hoveredOther || (!state.selectedElementNum ? activeOther : null))
        : null;

      if (previewOther) {
        const bm = getBrandMeta(previewOther.modelBase);
        auraColor = bm.accent;
        const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
        const curFull = E.cleanLabel(state.currentLabel).toLowerCase();
        const mb = previewOther.modelBase.toLowerCase();
        const isCur = previewOther.isOrchestratorGroup
          ? isOrchestratorLabel(state.currentLabel)
          : (curBase === mb || curFull === mb || curFull.startsWith(mb + ' '));
        const displayName = previewOther.isOrchestratorGroup ? `⚡ ${previewOther.label}` : previewOther.label;
        topHtml = `
          <div class="spot-left">
            <div class="spot-tile" style="--el-accent:${bm.accent};">
              <span class="t-sym">${escapeHtml(bm.sym)}</span>
            </div>
            <div class="spot-text">
              <div class="spot-title">
                <span>${escapeHtml(displayName)}</span>
                <span class="tag" style="--el-accent:${bm.accent};">${escapeHtml(state.lang === 'zh' ? bm.zhTag : bm.enTag)}</span>
                ${previewOther.disabled ? `<span class="tag tag-disabled">${escapeHtml(t('disabledBadge'))}</span>` : ''}
                ${isCur ? `<span class="tag tag-active">${escapeHtml(t('currentBadge'))}</span>` : ''}
              </div>
            </div>
          </div>
        `;
      } else {
        const focusNum = state.hoveredElementNum || state.selectedElementNum || activeNum || (byAtomic.size ? byAtomic.keys().next().value : 10);
        const focusEl = E.BY_NUMBER.get(focusNum) || E.BY_NUMBER.get(10);
        const focusModels = byAtomic.get(focusEl.number) || [];
        const focusPrimary = focusModels[0] || null;
        const isDisabledModel = Boolean(focusPrimary?.disabled);
        const focusMeta = E.GEMINI_ELEMENT_META[focusEl.number];
        const focusAccent = focusMeta?.accent || CATEGORY_TINT[focusEl.category] || '#60A5FA';
        auraColor = focusAccent;
        const massText = focusEl.mass || (focusEl.number * 2.02).toFixed(2);
        const shellText = focusEl.shell || `#${focusEl.number} · P${focusEl.period} G${focusEl.group}`;
        const focusTag = focusModels.length
          ? (focusMeta ? (state.lang === 'zh' ? focusMeta.zhTag : focusMeta.enTag) : t('availableBadge'))
          : t('unavailableBadge');

        topHtml = `
          <div class="spot-left">
            <div class="spot-tile" style="--el-accent:${focusAccent};">
              <span class="t-num">${focusEl.number}</span>
              <span class="t-sym">${focusEl.symbol}</span>
              <span class="t-mass">${escapeHtml(massText)}</span>
            </div>
            <div class="spot-text">
              <div class="spot-title">
                <span>${escapeHtml(focusEl.name)} (${escapeHtml(focusEl.zh)})</span>
                <span class="tag-shell">${escapeHtml(shellText)}</span>
                <span class="tag" style="--el-accent:${focusAccent};">${escapeHtml(focusTag)}</span>
                ${isDisabledModel ? `<span class="tag tag-disabled">${escapeHtml(t('disabledBadge'))}</span>` : ''}
                ${focusEl.number === activeNum ? `<span class="tag tag-active">${escapeHtml(t('currentBadge'))}</span>` : ''}
              </div>
            </div>
          </div>
        `;
      }

      if (activeOther && !state.selectedElementNum) {
        sliderModel = activeOther;
        sliderTitle = `${activeOther.label} · ${t('effortTitle')}`;
        sliderId = `m:${activeOther.modelBase}`;
      } else {
        const fallbackFocusNum = state.hoveredElementNum || (byAtomic.size ? byAtomic.keys().next().value : 10);
        const sliderNum = state.selectedElementNum || activeNum || fallbackFocusNum;
        const sliderElInfo = sliderNum ? E.BY_NUMBER.get(sliderNum) : null;
        sliderModel = sliderNum ? (byAtomic.get(sliderNum)?.[0] || null) : null;
        sliderTitle = sliderElInfo ? `${sliderElInfo.symbol} (${sliderElInfo.zh}) · ${t('effortTitle')}` : t('effortTitle');
        sliderId = `el:${sliderNum || 0}`;
      }

      steps = sliderModel ? getEffortStepsForModel(sliderModel) : [];
    }

    if (pop) pop.style.setProperty('--aura', auraColor);

    const existingWizard = spot.querySelector('.orch-wizard-bar');
    const existingTop = spot.querySelector('.spot-top');
    const existingDock = spot.querySelector('.effort-dock');
    const stepCountKey = `${state.orchStep}:${steps.length}:${state.lang}`;
    const wizardMatches = Boolean(wizardBarHtml) === Boolean(existingWizard);
    if (wizardMatches && existingTop && !existingDock && spot.dataset.stepCountKey === stepCountKey && steps.length < 2) {
      if (existingWizard) existingWizard.outerHTML = wizardBarHtml;
      existingTop.innerHTML = topHtml;
      return;
    }
    if (wizardMatches && existingTop && existingDock && spot.dataset.stepCountKey === stepCountKey && steps.length >= 2) {
      if (existingWizard) existingWizard.outerHTML = wizardBarHtml;
      existingTop.innerHTML = topHtml;
      let activeIdx = steps.findIndex(s => s.active);
      if (activeIdx < 0) activeIdx = Math.floor(steps.length / 2);
      const labelEl = existingDock.querySelector('.ef-label');
      if (labelEl) labelEl.textContent = sliderTitle;
      const prevSliderId = existingDock.dataset.sliderId || '';
      const switchedTarget = Boolean(sliderId && sliderId !== prevSliderId);
      existingDock.dataset.sliderId = sliderId;
      existingDock.__updateSteps?.(steps, activeIdx, switchedTarget);
      return;
    }

    spot.dataset.stepCountKey = stepCountKey;
    let dockHtml = '';
    if (steps.length >= 2) {
      let activeIdx = steps.findIndex(s => s.active);
      if (activeIdx < 0) activeIdx = Math.floor(steps.length / 2);
      const cur = steps[activeIdx];
      const ratio = (activeIdx / (steps.length - 1)).toFixed(4);
      dockHtml = `
        <div class="effort-dock" data-slider-id="${escapeHtml(sliderId)}" style="--eff-color:${cur.color};--eff-grad:${cur.grad};--eff-grad-opacity:${cur.gradOpacity};--eff-glow:${cur.glow};--eff-ratio:${ratio};">
          <div class="ef-left-wrap">
            <div class="ef-label-col">
              <span class="ef-label">${escapeHtml(sliderTitle)}</span>
              <span class="ef-badge"><span class="ef-badge-text">${escapeHtml(cur.shortLabel)}</span></span>
            </div>
          </div>
          <div class="ef-slider-col">
            <div class="ef-track-wrap" role="slider" aria-valuemin="0" aria-valuemax="${steps.length - 1}" aria-valuenow="${activeIdx}">
              <div class="ef-track-bg">
                <div class="ef-track-fill"></div>
              </div>
              <div class="ef-dots">
                ${steps.map((_, idx) => `<span class="ef-dot ${idx < activeIdx ? 'filled' : ''} ${idx === activeIdx ? 'current' : ''}"></span>`).join('')}
              </div>
              <div class="ef-thumb"></div>
            </div>
            <div class="ef-ticks">
              ${steps.map((s, idx) => `<button type="button" class="ef-tick ${idx === activeIdx ? 'active' : ''}" data-step-idx="${idx}">${escapeHtml(s.shortLabel)}</button>`).join('')}
            </div>
          </div>
        </div>
      `;
    }

    spot.innerHTML = `
      ${wizardBarHtml}
      <div class="spot-top">${topHtml}</div>
      ${dockHtml}
    `;

    if (steps.length >= 2) {
      const dock = spot.querySelector('.effort-dock');
      const trackWrap = spot.querySelector('.ef-track-wrap');
      const badgeText = spot.querySelector('.ef-badge-text');
      const ticks = Array.from(spot.querySelectorAll('.ef-tick'));
      const dots = Array.from(spot.querySelectorAll('.ef-dot'));
      let liveSteps = steps;
      let currentIdx = steps.findIndex(s => s.active);
      if (currentIdx < 0) currentIdx = Math.floor(steps.length / 2);

      const previewStep = (idx, customRatio = null) => {
        const s = liveSteps[idx];
        if (!s || !dock) return;
        currentIdx = idx;
        const ratio = customRatio !== null ? customRatio : (idx / (liveSteps.length - 1));
        dock.style.setProperty('--eff-color', s.color);
        dock.style.setProperty('--eff-grad', s.grad);
        dock.style.setProperty('--eff-grad-opacity', String(s.gradOpacity));
        dock.style.setProperty('--eff-glow', s.glow);
        dock.style.setProperty('--eff-ratio', ratio.toFixed(4));
        if (badgeText) badgeText.textContent = s.shortLabel;
        ticks.forEach((b, i) => b.classList.toggle('active', i === idx));
        dots.forEach((d, i) => {
          d.classList.toggle('filled', i < idx);
          d.classList.toggle('current', i === idx);
        });
        trackWrap?.setAttribute('aria-valuenow', String(idx));
      };

      const scheduleApply = step => {
        if (!step) return;
        step.apply();
      };

      dock.__updateSteps = (newSteps, newIdx, forceSync = false) => {
        liveSteps = newSteps;
        ticks.forEach((b, i) => {
          if (newSteps[i]) b.textContent = newSteps[i].shortLabel;
        });
        if (!dock.classList.contains('dragging') && (forceSync || !isUserSelectionPending())) {
          previewStep(newIdx);
        }
      };

      dock.__nudge = delta => {
        const next = Math.max(0, Math.min(liveSteps.length - 1, currentIdx + delta));
        if (next === currentIdx) return;
        previewStep(next);
        scheduleApply(liveSteps[next]);
      };

      const ratioFromPointer = clientX => {
        const rect = trackWrap.getBoundingClientRect();
        const usable = Math.max(1, rect.width - 24);
        return Math.max(0, Math.min(1, (clientX - (rect.left + 12)) / usable));
      };

      let dragging = false;
      trackWrap?.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        state.selectionSeq++;
        cancelPendingDebounce();
        state.pendingApply = null;
        dragging = true;
        try { trackWrap.setPointerCapture(ev.pointerId); } catch {}
        const r = ratioFromPointer(ev.clientX);
        const nearest = Math.round(r * (liveSteps.length - 1));
        previewStep(nearest);
      });
      trackWrap?.addEventListener('pointermove', ev => {
        if (!dragging) return;
        dock.classList.add('dragging');
        const r = ratioFromPointer(ev.clientX);
        const nearest = Math.round(r * (liveSteps.length - 1));
        previewStep(nearest, r);
      });
      const finishDrag = ev => {
        if (!dragging) return;
        dragging = false;
        dock.classList.remove('dragging');
        try { trackWrap.releasePointerCapture(ev.pointerId); } catch {}
        const r = ratioFromPointer(ev.clientX);
        const nearest = Math.round(r * (liveSteps.length - 1));
        previewStep(nearest);
        scheduleApply(liveSteps[nearest]);
      };
      trackWrap?.addEventListener('pointerup', finishDrag);
      trackWrap?.addEventListener('pointercancel', finishDrag);
      trackWrap?.addEventListener('lostpointercapture', finishDrag);

      ticks.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          previewStep(idx);
          scheduleApply(liveSteps[idx]);
        });
      });
    }
  }

  function render(skipAnim = false) {
    ensureHost();
    if (!state.open) {
      shadowRoot.innerHTML = '';
      return;
    }

    const dark = isDarkTheme();
    const surfacePreset = detectSurfacePreset(dark);
    const { byAtomic, otherGoogle, nonGoogle } = groupedModels();
    const curParsed = E.parseModelInfo(state.currentLabel);
    const activeNum = curParsed.element ? curParsed.element.number : null;

    const maxPeriod = state.fullTable ? 10 : 4;
    const visibleElements = E.ELEMENTS.filter(el => el.period <= maxPeriod || byAtomic.has(el.number));

    // Basin HUD chips for the Gemini 4 element family inside the Periodic Table valley
    const basinEntries = Array.from(byAtomic.entries()).sort((a, b) => a[0] - b[0]);
    const basinHtml = basinEntries.length ? `
      <div class="basin-hud">
        <div class="basin-label">
          <span>⚛ ${escapeHtml(t('basinTitle'))}</span>
          <span>${basinEntries.length} ELEMENTS</span>
        </div>
        <div class="basin-chips">
          ${basinEntries.map(([num, list]) => {
            const el = E.BY_NUMBER.get(num);
            if (!el) return '';
            const meta = E.GEMINI_ELEMENT_META[num];
            const accent = meta?.accent || '#4F7DF3';
            const isDisabled = Boolean(list[0]?.disabled);
            const isActive = state.orchStep === 'idle' && num === activeNum;
            const tagText = meta ? (state.lang === 'zh' ? meta.zhTag : meta.enTag) : el.name;
            return `<button type="button" class="basin-chip ${isActive ? 'active' : ''} ${isDisabled ? 'disabled-model' : ''}" data-basin-num="${num}" style="--el-accent:${accent};">
              <span class="bc-sym">${el.number} ${el.symbol}</span>
              <span class="bc-name">${escapeHtml(tagText)}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    ` : '';

    const cellsHtml = visibleElements.map(el => {
      const models = byAtomic.get(el.number);
      const available = Boolean(models && models.length);
      const isDisabled = Boolean(models?.[0]?.disabled);
      const isActive = state.orchStep === 'idle' && el.number === activeNum;
      const isSelected = state.orchStep === 'idle' && el.number === state.selectedElementNum;
      const meta = E.GEMINI_ELEMENT_META[el.number];
      const catTint = CATEGORY_TINT[el.category] || '#94A3B8';
      const accent = meta?.accent || catTint;
      const cls = [
        'cell',
        available ? 'available' : 'ghost',
        isDisabled ? 'disabled-model' : '',
        isActive ? 'active' : '',
        isSelected ? 'selected' : '',
      ].filter(Boolean).join(' ');
      const shortName = state.lang === 'zh' ? el.zh : el.name;
      return `<div class="${cls}" data-num="${el.number}" style="grid-column:${el.group};grid-row:${el.period};--el-accent:${accent};--cat-tint:${catTint};" title="${escapeHtml(`${el.number} ${el.symbol} · ${el.name} (${el.zh})`)}">
        <span class="num">${el.number}</span>
        <span class="sym">${el.symbol}</span>
        <span class="name">${escapeHtml(shortName)}</span>
      </div>`;
    }).join('');

    const curBaseNorm = stripEffortSuffix(state.currentLabel).toLowerCase();
    const curFullNorm = E.cleanLabel(state.currentLabel).toLowerCase();
    const isModelActive = m => {
      if (m.isOrchestratorGroup) return isOrchestratorLabel(state.currentLabel);
      const mb = m.modelBase.toLowerCase();
      return curBaseNorm === mb || curFullNorm === mb || curFullNorm.startsWith(mb + ' ');
    };

    const legacyHtml = otherGoogle.length ? `
      <div class="strip-section" data-strip="legacy">
        <span class="strip-title">${escapeHtml(t('otherGoogle'))}:</span>
        ${otherGoogle.map((m, i) => {
          const isCur = isModelActive(m);
          const lbl = m.isOrchestratorGroup ? `⚡ ${m.label}` : m.label;
          return `<button class="strip-pill ${isCur ? 'active' : ''}" data-legacy-idx="${i}"><span>${escapeHtml(lbl)}</span></button>`;
        }).join('')}
      </div>
    ` : '';

    const nonGoogleHtml = nonGoogle.length ? `
      <div class="strip-section" data-strip="nongoogle">
        <span class="strip-title">${escapeHtml(t('otherNonGoogle'))}:</span>
        ${nonGoogle.map((m, i) => {
          const isCur = isModelActive(m);
          return `<button class="strip-pill ${isCur ? 'active' : ''}" data-nongoogle-idx="${i}"><span>${escapeHtml(m.label)}</span></button>`;
        }).join('')}
      </div>
    ` : '';

    shadowRoot.innerHTML = `
      <style>${styles(dark, surfacePreset)}</style>
      <div class="backdrop" data-action="close"></div>
      <div class="popover ${skipAnim ? 'is-open no-anim' : ''}" role="dialog" aria-label="${escapeHtml(t('title'))}">
        <div class="header">
          <div class="title-wrap">
            <div>
              <div class="title">${escapeHtml(t('title'))}</div>
              <div class="subtitle">${escapeHtml(t('subtitle'))}</div>
            </div>
          </div>
          <div class="actions">
            <div class="seg">
              <button class="seg-btn ${!state.fullTable ? 'active' : ''}" data-table="compact">${escapeHtml(t('compact'))}</button>
              <button class="seg-btn ${state.fullTable ? 'active' : ''}" data-table="full">${escapeHtml(t('full'))}</button>
            </div>
            <button class="btn" data-action="toggle-theme">${escapeHtml(dark ? t('themeLight') : t('themeDark'))}</button>
            <button class="btn" data-action="toggle-lang">${state.lang === 'zh' ? 'EN' : '中文'}</button>
            <button class="btn" data-action="show-native">${escapeHtml(t('nativeList'))}</button>
          </div>
        </div>

        <div class="grid">${basinHtml}${cellsHtml}</div>
        <div class="spotlight"></div>
        ${(!byAtomic.size && !otherGoogle.length) ? `<div class="empty-msg">${escapeHtml(t('noModels'))}</div>` : ''}
        ${legacyHtml}
        ${nonGoogleHtml}
        <div class="footer">
          <span class="footer-tip">${escapeHtml(t('tip'))}</span>
          <div class="footer-right">
            <span class="ver-tag">${WIDGET_VERSION}</span>
            ${(() => {
              const uv = getUpdateButtonView();
              return `<button type="button" class="update-btn ${uv.cls}" data-action="update-plugin" ${uv.disabled ? 'disabled' : ''} title="${escapeHtml(uv.title)}">${escapeHtml(uv.text)}</button>`;
            })()}
          </div>
        </div>
      </div>
    `;

    updateSpotlight(byAtomic, activeNum);
    refreshActiveBadgesOnly();
    const popoverEl = shadowRoot.querySelector('.popover');
    positionPopover(popoverEl, getLiveTrigger());
    startResizeTracking();
    cachedHoverRects = null;
    let openAnimDoneAt = 0;
    if (!skipAnim && popoverEl) {
      openAnimDoneAt = performance.now() + 235;
      // Force initial layout at scale(0.92) before transitioning to .is-open on next frame
      void popoverEl.offsetHeight;
      requestAnimationFrame(() => {
        popoverEl.classList.add('is-open');
      });
      const sess = state.openSessionId;
      setTimeout(() => {
        if (state.open && !state.closing && state.openSessionId === sess) {
          rebuildHoverRectCache();
        }
      }, 240);
    } else {
      rebuildHoverRectCache();
    }
    popoverEl?.addEventListener('scroll', () => { cachedHoverRects = null; }, { passive: true });

    shadowRoot.querySelector('[data-action="close"]')?.addEventListener('click', () => closePeriodic(false));
    shadowRoot.querySelector('[data-action="show-native"]')?.addEventListener('click', () => closePeriodic(true));
    shadowRoot.querySelector('[data-action="update-plugin"]')?.addEventListener('click', ev => {
      void handleOneClickUpdate(Boolean(ev.shiftKey));
    });
    setTimeout(() => { if (state.open) void checkUpdateInBackground(); }, 450);
    shadowRoot.querySelector('[data-table="compact"]')?.addEventListener('click', () => {
      if (!state.fullTable) return;
      state.fullTable = false;
      localSet('ag-periodic-full', '0');
      render(true);
    });
    shadowRoot.querySelector('[data-table="full"]')?.addEventListener('click', () => {
      if (state.fullTable) return;
      state.fullTable = true;
      localSet('ag-periodic-full', '1');
      render(true);
    });
    shadowRoot.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
      const next = isDarkTheme() ? 'light' : 'dark';
      state.themeMode = next;
      localSet('ag-periodic-theme', next);
      render(true);
    });
    shadowRoot.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
      state.lang = state.lang === 'zh' ? 'en' : 'zh';
      localSet('ag-periodic-lang', state.lang);
      render(true);
    });

    const enterOrchestratorMode = (forceWizard = false) => {
      if (!forceWizard && (state.orchStep === 'planner' || state.orchStep === 'executor')) {
        return false;
      }
      state.hoveredElementNum = null;
      state.hoveredOtherBase = null;
      cancelPendingDebounce();

      if (!forceWizard && state.orchConfig?.configured) {
        seedOrchDrafts(true);
        if (state.orchDraftPlanner && state.orchDraftExecutor) {
          commitOrchestratorPair(state.orchDraftPlanner, state.orchDraftExecutor);
          refreshActiveBadgesOnly();
          updateSpotlight(byAtomic, null);
          return true;
        }
      }

      seedOrchDrafts(Boolean(state.orchConfig?.configured));
      state.orchStep = 'planner';
      state.selectedElementNum = null;
      state.selectedModelBase = 'Orchestrator';
      refreshActiveBadgesOnly();
      updateSpotlight(byAtomic, null);
      return false;
    };

    const selectElementNum = async num => {
      const cellModels = byAtomic.get(num);
      if (!cellModels || !cellModels.length) return false;
      const primary = cellModels[0];

      if (state.orchStep === 'planner' || state.orchStep === 'executor') {
        const isStep1 = state.orchStep === 'planner';
        const pool = isStep1 ? state.orchPlanners : state.orchExecutors;
        const curDraft = isStep1 ? state.orchDraftPlanner : state.orchDraftExecutor;
        const pickedOpt = pickOrchOptionForBase(pool, num, primary.modelBase, curDraft?.elementNum === num ? curDraft.effort : null);
        if (!pickedOpt) return false;
        if (isStep1) state.orchDraftPlanner = pickedOpt;
        else state.orchDraftExecutor = pickedOpt;
        refreshActiveBadgesOnly();
        updateSpotlight(byAtomic, null);
        return false;
      }

      state.orchStep = 'idle';
      state.selectedElementNum = num;
      state.selectedModelBase = null;
      state.hoveredElementNum = null;
      state.hoveredOtherBase = null;
      const seq = ++state.selectionSeq;
      cancelPendingDebounce();
      if (primary.disabled) {
        state.optimisticEffort = null;
        syncActiveStatesInPlace();
        return false;
      }
      const desiredEffort = primary.hasEffortGroup
        ? (getRememberedEffort(primary.modelBase, num) || primary.effort || null)
        : null;
      state.optimisticEffort = desiredEffort
        ? { modelBase: primary.modelBase, key: desiredEffort, seq }
        : null;
      await applyModelAndEffort(primary, desiredEffort, seq);
      const curA = E.parseModelInfo(state.currentLabel).element?.number || null;
      refreshActiveBadgesOnly();
      updateSpotlight(byAtomic, curA);
      return true;
    };

    const selectOtherModel = async (picked, explicitStepKey = null) => {
      if (!picked) return false;
      if (picked.isOrchestratorGroup) {
        return enterOrchestratorMode(false);
      }

      if (state.orchStep === 'planner' || state.orchStep === 'executor') {
        const isStep1 = state.orchStep === 'planner';
        const pool = isStep1 ? state.orchPlanners : state.orchExecutors;
        const curDraft = isStep1 ? state.orchDraftPlanner : state.orchDraftExecutor;
        const pickedOpt = pickOrchOptionForBase(
          pool,
          null,
          picked.modelBase,
          curDraft?.modelBase?.toLowerCase() === picked.modelBase.toLowerCase() ? curDraft.effort : null,
        );
        if (!pickedOpt) return false;
        if (isStep1) state.orchDraftPlanner = pickedOpt;
        else state.orchDraftExecutor = pickedOpt;
        refreshActiveBadgesOnly();
        updateSpotlight(byAtomic, null);
        return false;
      }

      state.orchStep = 'idle';
      state.selectedElementNum = null;
      state.selectedModelBase = picked.modelBase;
      state.hoveredElementNum = null;
      state.hoveredOtherBase = null;
      const seq = ++state.selectionSeq;
      cancelPendingDebounce();
      if (picked.disabled) {
        state.optimisticEffort = null;
        syncActiveStatesInPlace();
        return false;
      }
      const desiredEffort = explicitStepKey
        || (picked.hasEffortGroup
          ? (getRememberedEffort(picked.modelBase, null) || picked.effort || null)
          : null);
      state.optimisticEffort = desiredEffort
        ? { modelBase: picked.modelBase, key: desiredEffort, seq }
        : null;
      await applyModelAndEffort(picked, desiredEffort, seq);
      const curA = E.parseModelInfo(state.currentLabel).element?.number || null;
      refreshActiveBadgesOnly();
      updateSpotlight(byAtomic, curA);
      return true;
    };

    const setHoveredElement = num => {
      if (state.orchStep !== 'idle') return;
      if (state.hoveredElementNum === num && (!num || !state.hoveredOtherBase)) return;
      state.hoveredElementNum = num;
      if (num) state.hoveredOtherBase = null;
      const curA = E.parseModelInfo(state.currentLabel).element?.number || null;
      updateSpotlight(byAtomic, curA);
    };

    const setHoveredOther = modelBase => {
      if (state.orchStep !== 'idle') return;
      if (state.hoveredOtherBase === modelBase) return;
      state.hoveredOtherBase = modelBase;
      if (modelBase) state.hoveredElementNum = null;
      const curA = E.parseModelInfo(state.currentLabel).element?.number || null;
      updateSpotlight(byAtomic, curA);
    };

    // Delegated click handler on Spotlight for Orchestrator wizard & reset controls
    const spotEl = shadowRoot.querySelector('.spotlight');
    spotEl?.addEventListener('click', ev => {
      const btn = ev.target?.closest?.('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      if (action === 'orch-next-executor') {
        ev.preventDefault();
        if (!state.orchDraftPlanner) seedOrchDrafts(false);
        state.orchStep = 'executor';
        refreshActiveBadgesOnly();
        updateSpotlight(byAtomic, null);
        return;
      }
      if (action === 'orch-back-planner') {
        ev.preventDefault();
        state.orchStep = 'planner';
        refreshActiveBadgesOnly();
        updateSpotlight(byAtomic, null);
        return;
      }
      if (action === 'orch-finish') {
        ev.preventDefault();
        if (!state.orchDraftPlanner || !state.orchDraftExecutor) seedOrchDrafts(false);
        if (state.orchDraftPlanner && state.orchDraftExecutor) {
          commitOrchestratorPair(state.orchDraftPlanner, state.orchDraftExecutor);
        }
        refreshActiveBadgesOnly();
        updateSpotlight(byAtomic, null);
        return;
      }
      if (action === 'orch-reset') {
        ev.preventDefault();
        enterOrchestratorMode(true);
        return;
      }
      if (action === 'orch-cancel') {
        ev.preventDefault();
        if (state.orchConfig?.configured && isOrchestratorLabel(state.currentLabel)) {
          seedOrchDrafts(true);
          state.orchStep = 'done';
          refreshActiveBadgesOnly();
          updateSpotlight(byAtomic, null);
        } else {
          state.orchStep = 'idle';
          const curP = E.parseModelInfo(state.currentLabel);
          if (curP.element) {
            state.selectedElementNum = curP.element.number;
            state.selectedModelBase = null;
          } else {
            state.selectedElementNum = null;
            const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
            const curFull = E.cleanLabel(state.currentLabel).toLowerCase();
            const matched = state.models.find(m => m.modelBase.toLowerCase() === curBase)
              || state.models.find(m => curFull.startsWith(m.modelBase.toLowerCase() + ' '));
            state.selectedModelBase = matched ? matched.modelBase : null;
          }
          refreshActiveBadgesOnly();
          updateSpotlight(byAtomic, curP.element?.number || null);
        }
      }
    });

    // Expose keyboard model-cycling helper on popoverEl
    if (popoverEl) {
      popoverEl.__cycleModel = (delta, directIndex = null) => {
        if (state.orchStep === 'planner' || state.orchStep === 'executor') return;
        const targets = [
          ...basinEntries.filter(([, list]) => list[0] && !list[0].disabled).map(([num]) => ({ kind: 'el', num })),
          ...otherGoogle.filter(m => !m.disabled).map(m => ({ kind: 'other', m })),
          ...nonGoogle.filter(m => !m.disabled).map(m => ({ kind: 'other', m })),
        ];
        if (!targets.length) return;
        if (directIndex !== null) {
          const hit = targets[directIndex];
          if (!hit) return;
          if (hit.kind === 'el') void selectElementNum(hit.num);
          else void selectOtherModel(hit.m);
          return;
        }
        const curA = E.parseModelInfo(state.currentLabel).element?.number || null;
        const curB = stripEffortSuffix(state.currentLabel).toLowerCase();
        let curIdx = targets.findIndex(tItem => (
          tItem.kind === 'el'
            ? (state.selectedElementNum ? tItem.num === state.selectedElementNum : tItem.num === curA)
            : (state.selectedModelBase ? tItem.m.modelBase === state.selectedModelBase : tItem.m.modelBase.toLowerCase() === curB)
        ));
        if (curIdx < 0) curIdx = 0;
        const nextIdx = (curIdx + delta + targets.length) % targets.length;
        const nextItem = targets[nextIdx];
        if (nextItem.kind === 'el') void selectElementNum(nextItem.num);
        else void selectOtherModel(nextItem.m);
      };
    }

    const gridEl = shadowRoot.querySelector('.grid');
    const getHoverRects = () => {
      if (performance.now() < openAnimDoneAt) {
        return rebuildHoverRectCache() || [];
      }
      return cachedHoverRects || rebuildHoverRectCache() || [];
    };

    // Split ONLY the narrow gap between adjacent elements (horizontal, vertical & inner corners) 50/50;
    // any open blank area (valley, basin padding, lanthanide blank slot, bottom-left corner) returns to the active model.
    gridEl?.addEventListener('mousemove', ev => {
      if (state.orchStep !== 'idle') return;
      const direct = ev.target?.closest?.('.cell, .basin-chip');
      if (direct) {
        const directNum = Number(direct.dataset.num || direct.dataset.basinNum);
        if (directNum) setHoveredElement(directNum);
        return;
      }
      const x = ev.clientX;
      const y = ev.clientY;
      const MAX_GAP_X = 9;  // covers 3.5px cell gaps & 5px basin-chip gaps + hover scale
      const MAX_GAP_Y = 11; // covers 3.5px row gaps & 7.01px row7-to-row9 lanthanide gap + translateY(-2px)
      const ALIGN_TOL = 1.5; // absorbs subpixel / scale(1.08) edge offset between vertically/horizontally aligned neighbors
      let hasLeft = false;
      let hasRight = false;
      let hasTop = false;
      let hasBottom = false;
      let hasTL = false;
      let hasTR = false;
      let hasBL = false;
      let hasBR = false;
      let bestNum = null;
      let bestDistSq = MAX_GAP_Y * MAX_GAP_Y + MAX_GAP_X * MAX_GAP_X;

      const rects = getHoverRects();
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        const dx = x < r.left ? r.left - x : (x > r.right ? x - r.right : 0);
        const dy = y < r.top ? r.top - y : (y > r.bottom ? y - r.bottom : 0);

        // Inside cell/chip bounding rect (e.g. border-radius rounded corner): keep that element!
        if (dx === 0 && dy === 0) {
          setHoveredElement(r.num);
          return;
        }
        if (dx > MAX_GAP_X || dy > MAX_GAP_Y) continue;

        if (dy <= ALIGN_TOL) {
          if (r.cx < x) hasLeft = true;
          if (r.cx > x) hasRight = true;
        }
        if (dx <= ALIGN_TOL) {
          if (r.cy < y) hasTop = true;
          if (r.cy > y) hasBottom = true;
        }
        if (r.cx < x && r.cy < y) hasTL = true;
        if (r.cx > x && r.cy < y) hasTR = true;
        if (r.cx < x && r.cy > y) hasBL = true;
        if (r.cx > x && r.cy > y) hasBR = true;

        const d2 = dx * dx + dy * dy;
        if (d2 < bestDistSq) {
          bestDistSq = d2;
          bestNum = r.num;
        }
      }

      const inBridge = (hasLeft && hasRight)
        || (hasTop && hasBottom)
        || (hasTL && hasBR)
        || (hasTR && hasBL);

      if (inBridge && bestNum !== null) {
        setHoveredElement(bestNum);
      } else {
        setHoveredElement(null);
      }
    }, { passive: true });

    gridEl?.addEventListener('mouseleave', () => {
      setHoveredElement(null);
    });

    for (const chip of shadowRoot.querySelectorAll('.basin-chip')) {
      const num = Number(chip.dataset.basinNum);
      chip.addEventListener('mouseenter', () => setHoveredElement(num));
      chip.addEventListener('click', () => void selectElementNum(num));
      chip.addEventListener('dblclick', () => {
        void selectElementNum(num).then(committed => {
          if (committed && state.open && !byAtomic.get(num)?.[0]?.disabled) closePeriodic(false);
        });
      });
    }

    for (const cell of shadowRoot.querySelectorAll('.cell')) {
      const num = Number(cell.dataset.num);
      cell.addEventListener('mouseenter', () => setHoveredElement(num));
      cell.addEventListener('click', () => void selectElementNum(num));
      if (cell.classList.contains('available')) {
        cell.addEventListener('dblclick', () => {
          void selectElementNum(num).then(committed => {
            if (committed && state.open && !byAtomic.get(num)?.[0]?.disabled) closePeriodic(false);
          });
        });
      }
    }

    for (const strip of shadowRoot.querySelectorAll('.strip-section')) {
      strip.addEventListener('mouseleave', () => setHoveredOther(null));
    }

    for (const btn of shadowRoot.querySelectorAll('[data-legacy-idx]')) {
      const picked = otherGoogle[Number(btn.dataset.legacyIdx)];
      btn.addEventListener('mouseenter', () => { if (picked) setHoveredOther(picked.modelBase); });
      btn.addEventListener('click', () => { void selectOtherModel(picked); });
      btn.addEventListener('dblclick', () => {
        void selectOtherModel(picked).then(committed => {
          if (committed && state.open && picked && !picked.disabled) closePeriodic(false);
        });
      });
    }
    for (const btn of shadowRoot.querySelectorAll('[data-nongoogle-idx]')) {
      const picked = nonGoogle[Number(btn.dataset.nongoogleIdx)];
      btn.addEventListener('mouseenter', () => { if (picked) setHoveredOther(picked.modelBase); });
      btn.addEventListener('click', () => { void selectOtherModel(picked); });
      btn.addEventListener('dblclick', () => {
        void selectOtherModel(picked).then(committed => {
          if (committed && state.open && picked && !picked.disabled) closePeriodic(false);
        });
      });
    }
  }

  function findHitModelTrigger(event) {
    if (Date.now() < state.bypassUntil) return null;
    if (hostEl && (event.target === hostEl || hostEl.contains(event.target))) return null;
    const triggers = findModelTriggers();
    return triggers.find(tr => tr === event.target || tr.contains(event.target)) || null;
  }

  // Intercept pointer/mouse press & release in capture phase at window root:
  // When direct React fiber access is available, block Base UI / theme scripts from mounting the heavy native menu at all (0ms open!).
  function onWindowPointerOrMouseCapture(event) {
    const hit = findHitModelTrigger(event);
    if (!hit) return;
    if (readFiberModelContext(hit)) {
      event.stopPropagation();
      event.stopImmediatePropagation();
      return;
    }
    if (event.type === 'pointerdown' || event.type === 'mousedown') {
      setNativeMenusHidden(true);
    }
  }

  function openPeriodicFromTrigger(hit) {
    if (!hit) return false;
    const fiberCtx = readFiberModelContext(hit);
    if (fiberCtx) {
      if (state.closeTimer) {
        clearTimeout(state.closeTimer);
        state.closeTimer = null;
        state.closing = false;
      }
      state.activeTrigger = hit;
      syncModelsFromFiber(fiberCtx);
      state.orchConfig = loadOrchConfig();
      const curParsed = E.parseModelInfo(state.currentLabel);
      if (isOrchestratorLabel(state.currentLabel)) {
        state.selectedElementNum = null;
        state.selectedModelBase = 'Orchestrator';
        if (state.orchConfig?.configured) {
          seedOrchDrafts(true);
          state.orchStep = 'done';
        } else {
          seedOrchDrafts(false);
          state.orchStep = 'planner';
        }
      } else if (curParsed.element) {
        state.orchStep = 'idle';
        state.selectedElementNum = curParsed.element.number;
        state.selectedModelBase = null;
      } else {
        state.orchStep = 'idle';
        state.selectedElementNum = null;
        const curBase = stripEffortSuffix(state.currentLabel).toLowerCase();
        const curFull = E.cleanLabel(state.currentLabel).toLowerCase();
        const matched = state.models.find(m => m.modelBase.toLowerCase() === curBase)
          || state.models.find(m => curFull.startsWith(m.modelBase.toLowerCase() + ' '));
        state.selectedModelBase = matched ? matched.modelBase : null;
      }
      state.openSessionId++;
      state.open = true;
      render(false);
      return true;
    }
    return false;
  }

  function onDocumentClickCapture(event) {
    const hit = findHitModelTrigger(event);
    if (!hit) return;

    if (readFiberModelContext(hit)) {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();

      if (state.open) {
        closePeriodic(false);
        return;
      }
      openPeriodicFromTrigger(hit);
      return;
    }

    // Fallback path if React fiber props are ever unavailable on a future client build
    if (state.open) {
      closePeriodic(false);
      return;
    }

    if (state.closeTimer) {
      clearTimeout(state.closeTimer);
      state.closeTimer = null;
      state.closing = false;
    }

    const label = getTriggerModelText(hit);
    state.activeTrigger = hit;
    state.currentLabel = label;
    rememberEffortFromLabel(state.currentLabel);
    const curParsed = E.parseModelInfo(state.currentLabel);
    state.selectedElementNum = curParsed.element ? curParsed.element.number : null;
    state.selectedModelBase = curParsed.element ? null : stripEffortSuffix(state.currentLabel);
    const openSessionId = ++state.openSessionId;
    const openSeq = state.selectionSeq;
    setNativeMenusHidden(true);

    const hadCachedModels = state.models.length > 0;
    if (hadCachedModels) {
      state.open = true;
      render(false);
    }

    void serializeNativeOp(async () => {
      if (state.openSessionId !== openSessionId) return;
      const panel = await ensureNativePanelOpen(true);
      if (!panel) {
        if (!hadCachedModels && !state.open) setNativeMenusHidden(false);
        return;
      }
      if (state.openSessionId !== openSessionId) return;

      state.models = parsePanelModels(panel);
      if (!hadCachedModels) {
        state.open = true;
        render(false);
      } else if (state.open && state.selectionSeq === openSeq && !isUserSelectionPending()) {
        syncActiveStatesInPlace();
      }

      const stillUntouched = () => (
        state.open
        && state.openSessionId === openSessionId
        && state.selectionSeq === openSeq
        && !state.pendingApply
        && !state.applyDebounceTimer
      );

      const { byAtomic } = groupedModels();
      const activeList = state.selectedElementNum ? (byAtomic.get(state.selectedElementNum) || []) : [];
      const activeModel = activeList[0];
      const needsEffortProbe = Boolean(
        stillUntouched()
        && activeModel?.hasEffortGroup
        && !activeModel?.disabled
        && (!state.effortsByBase.has(activeModel.modelBase) || !E.extractEffort(state.currentLabel)),
      );

      if (needsEffortProbe) {
        await readSubmenuEfforts(activeModel.modelBase, panel, () => !stillUntouched());
      }
      if (state.openSessionId === openSessionId && state.selectionSeq === openSeq && !state.pendingApply) {
        await closeNativeMenuAndWait(180);
      }
      if (stillUntouched() && !state.busy) {
        syncActiveStatesInPlace();
      }
    });
  }

  function onKeyDown(event) {
    if (event.__agInternal) return;

    // Global shortcut Alt+M: toggle Periodic Table open/closed from anywhere (including chat input box)
    if (event.altKey && !event.ctrlKey && !event.metaKey && (event.code === 'KeyM' || String(event.key).toLowerCase() === 'm')) {
      const trig = getLiveTrigger();
      if (!trig) return;
      event.preventDefault();
      event.stopPropagation();
      if (state.open) {
        closePeriodic(false);
      } else if (!openPeriodicFromTrigger(trig)) {
        try { trig.click(); } catch {}
      }
      return;
    }

    if (!state.open) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      closePeriodic(false);
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      event.stopPropagation();
      if (state.orchStep === 'planner') {
        shadowRoot?.querySelector('[data-action="orch-next-executor"]')?.click();
      } else if (state.orchStep === 'executor') {
        shadowRoot?.querySelector('[data-action="orch-finish"]')?.click();
      } else {
        closePeriodic(false);
      }
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const dock = shadowRoot?.querySelector('.effort-dock');
      if (dock?.__nudge) {
        event.preventDefault();
        event.stopPropagation();
        dock.__nudge(event.key === 'ArrowRight' ? 1 : -1);
      }
      return;
    }
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Tab') {
      const pop = shadowRoot?.querySelector('.popover');
      if (pop?.__cycleModel) {
        event.preventDefault();
        event.stopPropagation();
        const dir = (event.key === 'ArrowUp' || (event.key === 'Tab' && event.shiftKey)) ? -1 : 1;
        pop.__cycleModel(dir);
      }
      return;
    }
    if (!event.altKey && !event.ctrlKey && !event.metaKey && /^[1-9]$/.test(event.key)) {
      const pop = shadowRoot?.querySelector('.popover');
      if (pop?.__cycleModel) {
        event.preventDefault();
        event.stopPropagation();
        pop.__cycleModel(0, Number(event.key) - 1);
      }
    }
  }

  window.addEventListener('pointerdown', onWindowPointerOrMouseCapture, true);
  window.addEventListener('mousedown', onWindowPointerOrMouseCapture, true);
  window.addEventListener('pointerup', onWindowPointerOrMouseCapture, true);
  window.addEventListener('mouseup', onWindowPointerOrMouseCapture, true);
  window.addEventListener('click', onDocumentClickCapture, true);
  window.addEventListener('keydown', onKeyDown, true);

  window.__agPeriodicDispose = () => {
    if (state.closeTimer) clearTimeout(state.closeTimer);
    if (updateResetTimer) clearTimeout(updateResetTimer);
    for (const item of hostPending.values()) clearTimeout(item.timer);
    hostPending.clear();
    stopResizeTracking();
    cachedHoverRects = null;
    cancelPendingDebounce();
    state.pendingApply = null;
    state.openSessionId++;
    setNativeMenusHidden(false);
    state.open = false;
    window.removeEventListener('pointerdown', onWindowPointerOrMouseCapture, true);
    window.removeEventListener('mousedown', onWindowPointerOrMouseCapture, true);
    window.removeEventListener('pointerup', onWindowPointerOrMouseCapture, true);
    window.removeEventListener('mouseup', onWindowPointerOrMouseCapture, true);
    window.removeEventListener('click', onDocumentClickCapture, true);
    window.removeEventListener('keydown', onKeyDown, true);
    hostEl?.remove();
    delete window.__agPeriodicInstalled;
    delete window.__agPeriodicDispose;
  };
};
