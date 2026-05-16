/* Main Cargo Load Planner App */

const { useState, useEffect, useMemo, useRef, useCallback } = React;

// ============================================================
// Authentication
// ============================================================
const AUTH_KEY = 'clp_auth_v1';
const VALID_USER = 'digitech';
const VALID_PASS = 'admindigitech';

function LoginPage({ onLogin }) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      if (username.trim() === VALID_USER && password === VALID_PASS) {
        try { localStorage.setItem(AUTH_KEY, '1'); } catch {}
        onLogin();
      } else {
        setError('Incorrect username or password. Please try again.');
        setLoading(false);
      }
    }, 480);
  }

  return (
    <div className="login-root">
      <div className="login-bg-grid" />
      <div className="login-bg-glow" />
      <div className="login-card">
        <div className="login-logo">
          <div className="login-brand-mark">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M11 2L19 6.5V15.5L11 20L3 15.5V6.5L11 2Z" stroke="rgba(255,255,255,0.85)" strokeWidth="1.2" fill="none"/>
              <path d="M11 2L11 11M19 6.5L11 11M3 6.5L11 11" stroke="rgba(255,255,255,0.4)" strokeWidth="1.2"/>
              <rect x="7" y="12" width="4" height="3" rx="0.5" fill="oklch(0.58 0.15 38)" opacity="0.9"/>
            </svg>
          </div>
          <div>
            <div className="login-brand-name">Cargo Load Planner</div>
            <div className="login-brand-sub">Enterprise logistics platform</div>
          </div>
        </div>

        <h1 className="login-h">Sign in</h1>
        <p className="login-sub">Enter your credentials to access the workspace.</p>

        {error && (
          <div className="login-error">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="8" cy="8" r="6.5"/>
              <path d="M8 5v3.5M8 11v.5"/>
            </svg>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="on">
          <div className="login-field">
            <label className="login-label">Username</label>
            <input
              className={"login-input" + (error ? " error" : "")}
              type="text"
              name="username"
              autoComplete="username"
              placeholder="Enter your username"
              value={username}
              onChange={e => { setUsername(e.target.value); setError(''); }}
              required
              disabled={loading}
            />
          </div>
          <div className="login-field">
            <label className="login-label">Password</label>
            <input
              className={"login-input" + (error ? " error" : "")}
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(''); }}
              required
              disabled={loading}
            />
          </div>
          <button className="login-btn" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="login-footer">
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="7" width="10" height="8" rx="1.5"/>
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2"/>
          </svg>
          Secure access · Acme Logistics
        </div>
      </div>
    </div>
  );
}
const { TopBar, LeftPane, CenterPane, RightPane, ShareModal, ImportModal, Toasts, useToasts } = window;

// ---------- presets ----------
const CARGO_SPACES = [
  { id: 'cont20', cat: 'Container', name: "20' Dry", L: 590, W: 235, H: 239, maxWeight: 28200, axles: null },
  { id: 'cont40', cat: 'Container', name: "40' Dry", L: 1203, W: 235, H: 239, maxWeight: 26680, axles: null },
  { id: 'cont40hc', cat: 'Container', name: "40' High Cube", L: 1203, W: 235, H: 269, maxWeight: 26580, axles: null },
  { id: 'cont45hc', cat: 'Container', name: "45' High Cube", L: 1355, W: 235, H: 269, maxWeight: 27600, axles: null },

  { id: 'semi2', cat: 'Semitrailer', name: 'Semi (2 axles)', L: 1362, W: 248, H: 270, maxWeight: 24000, axles: { front: 200, rear: 1200, kingpin: 100 } },
  { id: 'semi3', cat: 'Semitrailer', name: 'Semi (3 axles)', L: 1362, W: 248, H: 271, maxWeight: 24000, axles: { front: 200, rear: 1200, kingpin: 100 } },
  { id: 'flat3', cat: 'Flatbed', name: 'Flatbed (3 axles)', L: 1362, W: 247, H: 270, maxWeight: 25000, axles: { front: 200, rear: 1200, kingpin: 100 } },

  { id: 'rigid2', cat: 'Box truck', name: 'Box truck (2 axles)', L: 720, W: 247, H: 270, maxWeight: 12000, axles: { front: 80, rear: 600 } },
  { id: 'rigid3', cat: 'Box truck', name: 'Box truck (3 axles)', L: 840, W: 248, H: 270, maxWeight: 18000, axles: { front: 80, rear: 700 } },

  { id: 'van', cat: 'Van', name: 'Cargo van', L: 320, W: 175, H: 180, maxWeight: 1200, axles: { front: 50, rear: 280 } },

  { id: 'euro', cat: 'Pallet', name: 'Euro pallet (EUR1)', L: 120, W: 80, H: 220, maxWeight: 1500 },
  { id: 'iso', cat: 'Pallet', name: 'Industrial pallet', L: 120, W: 100, H: 220, maxWeight: 1500 },
];

window.CARGO_SPACES_PRESETS = CARGO_SPACES;

const COLOR_PALETTE = [
  '#cf5b58', '#d9a040', '#4f8b6e', '#4a7bb5', '#b86d8a',
  '#7c6cb7', '#5e8d8c', '#b97a3e', '#6a8d4a', '#8c5db8',
  '#3f6b8d', '#a45a45',
];

const DEFAULT_GROUPS = [
  { id: 'g1', name: 'Madrid', color: '#cf5b58' },
  { id: 'g2', name: 'Paris', color: '#4f8b6e' },
  { id: 'g3', name: 'Berlin', color: '#4a7bb5' },
];

const DEFAULT_ITEMS = [
  { id: 'i1', sku: 'A', name: 'Microwave WH352', L: 55, W: 66, H: 45, weight: 18, qty: 30, color: '#cf5b58', group: 'g1', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
  { id: 'i2', sku: 'B', name: 'Fridge Alhambra R3', L: 55, W: 55, H: 180, weight: 120, qty: 12, color: '#d9a040', group: 'g1', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: true },
  { id: 'i3', sku: 'C', name: 'Cooker WD102', L: 65, W: 65, H: 86, weight: 28, qty: 20, color: '#4f8b6e', group: 'g2', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
  { id: 'i4', sku: 'D', name: 'Blender WY16', L: 54, W: 32, H: 35, weight: 6, qty: 60, color: '#5e8d8c', group: 'g2', tilt: { rotate: true, tiltX: true, tiltY: true }, noStack: false },
  { id: 'i5', sku: 'E', name: 'Dishwasher 45-LOC', L: 50, W: 65, H: 86, weight: 35, qty: 15, color: '#4a7bb5', group: 'g3', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
  { id: 'i6', sku: 'F', name: 'Set of pods FX78', L: 30, W: 24, H: 35, weight: 5, qty: 50, color: '#b97a3e', group: 'g3', tilt: { rotate: true, tiltX: true, tiltY: true }, noStack: false },
];

const UOM_LEN = { mm: 0.1, cm: 1, m: 100, in: 2.54, yd: 91.44 };
const UOM_WT = { kg: 1, lb: 0.4536 };

const LS_RECENT = 'clp_recent_plans_v1';
const LS_AUTOSAVE = 'clp_autosave_v1';

// ---------- Generate realistic items for a saved plan ----------
function generateItemsForPlan(plan) {
  const lib = window.MOCK_CARGO_LIBRARY || [];
  // deterministic seeded random from plan.id
  let seed = 0;
  for (const c of (plan.id || '')) seed = (seed * 31 + c.charCodeAt(0)) & 0xffff;
  function rand() { seed = (seed * 1664525 + 1013904223) & 0xffff; return (seed >>> 0) / 0xffff; }

  // pick N unique library items
  const n = Math.min(Math.max(plan.items || 3, 2), lib.length);
  const indices = [];
  while (indices.length < n) {
    const i = Math.floor(rand() * lib.length);
    if (!indices.includes(i)) indices.push(i);
  }
  const picked = indices.map(i => lib[i]);

  // group by origin / destination city names
  const cities = [plan.origin.split(',')[0].trim(), plan.dest.split(',')[0].trim()];
  const groups = cities.map((name, i) => ({
    id: 'pg' + (i + 1), name,
    color: COLOR_PALETTE[i % COLOR_PALETTE.length],
  }));

  // assign qty so total weight ≈ plan.weightKg
  const unitWeights = picked.map(it => it.weight || 10);
  const totalUnit = unitWeights.reduce((s, w) => s + w, 0) || 1;
  const targetWeight = plan.weightKg || 5000;

  const items = picked.map((it, idx) => {
    const baseQty = Math.max(1, Math.round((targetWeight / totalUnit / it.weight) * (0.7 + rand() * 0.6)));
    const qty = Math.min(baseQty, it.stock || 999);
    const grp = groups[Math.floor(rand() * groups.length)];
    return {
      id: 'pi_' + plan.id + '_' + idx,
      sku: it.sku, name: it.name,
      L: it.L, W: it.W, H: it.H, weight: it.weight,
      qty,
      color: it.color,
      group: grp.id,
      tilt: { rotate: it.tilt !== 'none', tiltX: it.tilt === 'all', tiltY: it.tilt === 'tiltY' || it.tilt === 'all' },
      noStack: it.noStack,
    };
  });

  const containerId = (window.CARGO_SPACES_PRESETS || []).find(s => s.name === plan.cargoSpace)?.id || 'cont40';
  return { groups, items, planName: plan.code, containerId };
}

// ---------- EditorPage (the 3D planner) ----------
function EditorPage({ onNavigate, plan, preload }) {
  // preload takes priority over autosave (set when coming from Pending/Library pages)
  const initial = useMemo(() => {
    if (preload) return preload;
    try {
      const raw = localStorage.getItem(LS_AUTOSAVE);
      if (raw) return JSON.parse(raw);
    } catch {}
    return null;
  }, []); // intentionally no deps — only read once on mount

  const [planName, setPlanName] = useState(plan ? plan.code : (initial?.planName || 'Loading to Prague'));
  const [groups, setGroups] = useState(initial?.groups || DEFAULT_GROUPS);
  const [items, setItems] = useState(initial?.items || DEFAULT_ITEMS);
  const [containerId, setContainerId] = useState(initial?.containerId || 'cont40');
  const [customContainer, setCustomContainer] = useState(initial?.customContainer || null);
  const [uomLen, setUomLen] = useState(initial?.uomLen || 'cm');
  const [uomWt, setUomWt] = useState(initial?.uomWt || 'kg');

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [editingItem, setEditingItem] = useState(null);
  const [hiddenIds, setHiddenIds] = useState(new Set());
  const [showLabels, setShowLabels] = useState(true);
  const [showCM, setShowCM] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [multiContainer, setMultiContainer] = useState(false);
  const [balancePref, setBalancePref] = useState('center'); // 'front' | 'center' | 'rear'
  const [activeContainerIdx, setActiveContainerIdx] = useState(0);
  const [rightTab, setRightTab] = useState('space');
  const [selectedPlanIdx, setSelectedPlanIdx] = useState(0);
  const [viewMode, setViewMode] = useState('single');
  const [shareOpen, setShareOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [recentPlans, setRecentPlans] = useState(() => {
    try { return JSON.parse(localStorage.getItem(LS_RECENT) || '[]'); } catch { return []; }
  });

  const [isPlaying, setIsPlaying] = useState(false);
  const [visibleStep, setVisibleStep] = useState(null);
  const playRef = useRef(null);
  const [hoverInfo, setHoverInfo] = useState(null);

  const viewerRef = useRef(null);
  const toastBag = useToasts();

  const container = useMemo(() => {
    if (containerId === '_custom' && customContainer) return customContainer;
    return CARGO_SPACES.find(c => c.id === containerId) || CARGO_SPACES[0];
  }, [containerId, customContainer]);

  // Generate plans
  const BALANCE_TARGET = { front: 0.15, center: 0.5, rear: 0.85 };
  const plans = useMemo(() => {
    return window.PACKER.generatePlans(items, container, {
      multiContainer,
      balanceTarget: BALANCE_TARGET[balancePref] ?? 0.5,
    });
  }, [items, container, multiContainer, balancePref]);

  const activePlan = plans[selectedPlanIdx] || plans[0];
  const result = activePlan ? activePlan.result : null;
  const activeContainer = result ? result.containers[activeContainerIdx] || result.containers[0] : null;
  const placements = activeContainer ? activeContainer.placed : [];
  const totalSteps = placements.length;

  // Multi-container frames for "all" view mode
  const frames = useMemo(() => {
    if (!result || result.containers.length <= 1) return null;
    return result.containers.map((c, i) => ({
      container,
      placements: c.placed,
      label: `${container.name} · #${i + 1}  \u2014  ${(c.volFill * 100).toFixed(0)}%`,
      volFill: c.volFill,
    }));
  }, [result, container]);

  // Force back to single mode when no multi-container present
  useEffect(() => {
    if (viewMode === 'all' && (!frames || frames.length <= 1)) {
      setViewMode('single');
    }
  }, [viewMode, frames]);

  // Reset active container idx when out of range
  useEffect(() => {
    if (result && activeContainerIdx >= result.containers.length) setActiveContainerIdx(0);
  }, [result, activeContainerIdx]);

  // Autosave
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(LS_AUTOSAVE, JSON.stringify({
          planName, groups, items, containerId, customContainer, uomLen, uomWt,
        }));
      } catch {}
    }, 400);
    return () => clearTimeout(t);
  }, [planName, groups, items, containerId, customContainer, uomLen, uomWt]);

  // playback loop
  useEffect(() => {
    if (!isPlaying) {
      if (playRef.current) clearInterval(playRef.current);
      return;
    }
    if (visibleStep == null || visibleStep >= totalSteps - 1) setVisibleStep(-1);
    playRef.current = setInterval(() => {
      setVisibleStep(s => {
        const next = (s == null ? 0 : s + 1);
        if (next >= totalSteps - 1) { setIsPlaying(false); return totalSteps - 1; }
        return next;
      });
    }, 220);
    return () => playRef.current && clearInterval(playRef.current);
  }, [isPlaying, totalSteps]);

  function startPlayback() {
    setVisibleStep(-1);
    setTimeout(() => setIsPlaying(true), 50);
  }
  function jumpStep(s) {
    setIsPlaying(false);
    setVisibleStep(Math.max(-1, Math.min(s, totalSteps - 1)));
  }
  function togglePlay() {
    if (isPlaying) setIsPlaying(false);
    else if (visibleStep == null || visibleStep >= totalSteps - 1) startPlayback();
    else setIsPlaying(true);
  }

  // ---- item / group CRUD ----
  function addItem() {
    const id = 'i' + (Date.now());
    const groupId = groups[0]?.id || 'g1';
    const skuLetter = String.fromCharCode(65 + items.length % 26);
    setItems([...items, {
      id, sku: skuLetter, name: 'New item', L: 40, W: 30, H: 25, weight: 5, qty: 10,
      color: COLOR_PALETTE[items.length % COLOR_PALETTE.length],
      group: groupId, tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false,
    }]);
    setEditingItem(id);
    setSelectedItemId(id);
  }
  function updateItem(id, patch) { setItems(items.map(it => it.id === id ? { ...it, ...patch } : it)); }
  function deleteItem(id) {
    setItems(items.filter(it => it.id !== id));
    if (selectedItemId === id) setSelectedItemId(null);
    if (editingItem === id) setEditingItem(null);
  }
  function duplicateItem(id) {
    const it = items.find(i => i.id === id);
    if (!it) return;
    setItems([...items, { ...it, id: 'i' + Date.now(), sku: it.sku + "'" }]);
  }
  function reorderItem(itemId, targetGroupId, insertBeforeItemId) {
    setItems(prev => {
      const item = prev.find(i => i.id === itemId);
      if (!item) return prev;
      const rest = prev.filter(i => i.id !== itemId);
      const updated = { ...item, group: targetGroupId };
      if (!insertBeforeItemId) return [...rest, updated];
      const idx = rest.findIndex(i => i.id === insertBeforeItemId);
      if (idx === -1) return [...rest, updated];
      const next = [...rest];
      next.splice(idx, 0, updated);
      return next;
    });
  }
  function toggleHidden(itemId) {
    const s = new Set(hiddenIds);
    if (s.has(itemId)) s.delete(itemId); else s.add(itemId);
    setHiddenIds(s);
  }
  function addGroup() {
    const id = 'g' + Date.now();
    const usedColors = new Set(groups.map(g => g.color));
    const col = COLOR_PALETTE.find(c => !usedColors.has(c)) || COLOR_PALETTE[0];
    setGroups([...groups, { id, name: 'Group ' + (groups.length + 1), color: col }]);
  }
  function updateGroup(id, patch) { setGroups(groups.map(g => g.id === id ? { ...g, ...patch } : g)); }
  function deleteGroup(id) {
    if (groups.length <= 1) return;
    const remainingId = groups.find(g => g.id !== id).id;
    setItems(items.map(it => it.group === id ? { ...it, group: remainingId } : it));
    setGroups(groups.filter(g => g.id !== id));
  }

  // ---- demo import ----
  function applyDemoImport() {
    setGroups([
      { id: 'g1', name: 'Madrid', color: '#cf5b58' },
      { id: 'g2', name: 'Paris', color: '#d9a040' },
      { id: 'g3', name: 'Berlin', color: '#4f8b6e' },
    ]);
    setItems([
      { id: 'x1', sku: 'A', name: 'Microwave WH352', L: 41, W: 49, H: 40, weight: 9.6, qty: 205, color: '#cf5b58', group: 'g1', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
      { id: 'x2', sku: 'B', name: 'Fridge Alhambra R3', L: 57, W: 58, H: 180, weight: 90.9, qty: 37, color: '#cf5b58', group: 'g1', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: true },
      { id: 'x3', sku: 'C', name: 'Pippe 15A', L: 232, W: 15, H: 15, weight: 24, qty: 124, color: '#cf5b58', group: 'g1', tilt: { rotate: true, tiltX: true, tiltY: false }, noStack: false },
      { id: 'x4', sku: 'D', name: 'Microwave WD102', L: 38, W: 42, H: 37, weight: 8.9, qty: 151, color: '#d9a040', group: 'g2', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
      { id: 'x5', sku: 'E', name: 'Blender WY16', L: 35, W: 36, H: 35, weight: 34, qty: 23, color: '#d9a040', group: 'g2', tilt: { rotate: true, tiltX: true, tiltY: true }, noStack: false },
      { id: 'x6', sku: 'F', name: 'Ceramic cooker 45-LOC', L: 35, W: 36, H: 8, weight: 28.9, qty: 27, color: '#4f8b6e', group: 'g3', tilt: { rotate: true, tiltX: false, tiltY: false }, noStack: false },
      { id: 'x7', sku: 'G', name: 'Set of pods FX78', L: 38, W: 42, H: 37, weight: 32.1, qty: 42, color: '#4f8b6e', group: 'g3', tilt: { rotate: true, tiltX: true, tiltY: true }, noStack: false },
    ]);
    setImportOpen(false);
    toastBag.push('Sample dataset loaded \u2014 7 items, 609 pcs');
  }

  // ---- save / load ----
  function saveCurrent() {
    const id = 'p' + Date.now();
    const data = { planName, groups, items, containerId, customContainer, uomLen, uomWt };
    const entry = { id, name: planName, savedAt: Date.now(), data };
    const next = [entry, ...recentPlans.filter(p => p.name !== planName)].slice(0, 10);
    setRecentPlans(next);
    try { localStorage.setItem(LS_RECENT, JSON.stringify(next)); } catch {}
    toastBag.push(`Saved \u201C${planName}\u201D`);
  }
  function loadPlan(id) {
    const p = recentPlans.find(x => x.id === id);
    if (!p) return;
    const d = p.data;
    setPlanName(d.planName);
    setGroups(d.groups);
    setItems(d.items);
    setContainerId(d.containerId);
    setCustomContainer(d.customContainer);
    setUomLen(d.uomLen);
    setUomWt(d.uomWt);
    toastBag.push(`Loaded \u201C${d.planName}\u201D`);
  }
  function newPlan() {
    setPlanName('Untitled plan');
    setGroups([{ id: 'g1', name: 'Group 1', color: '#cf5b58' }]);
    setItems([]);
    setContainerId('cont40');
    setCustomContainer(null);
    setSelectedItemId(null);
    setEditingItem(null);
    setHiddenIds(new Set());
    setMultiContainer(false);
    setActiveContainerIdx(0);
    toastBag.push('New plan created');
  }

  // ---- CSV export ----
  function exportCsv() {
    if (!result) return;
    const lines = [];
    lines.push(['Container', 'Step', 'SKU', 'Item', 'Group', 'X(cm)', 'Y(cm)', 'Z(cm)', 'Length', 'Width', 'Height', 'Weight(kg)'].join(','));
    for (let ci = 0; ci < result.containers.length; ci++) {
      for (const p of result.containers[ci].placed) {
        const g = groups.find(x => x.id === p.group);
        lines.push([
          ci + 1, p.step + 1, p.sku, JSON.stringify(p.name), g ? g.name : '',
          p.x.toFixed(1), p.y.toFixed(1), p.z.toFixed(1),
          p.dx.toFixed(1), p.dy.toFixed(1), p.dz.toFixed(1),
          p.weight,
        ].join(','));
      }
    }
    const csv = lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${planName.replace(/[^a-z0-9]+/gi, '_')}_load_plan.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toastBag.push(`Exported ${lines.length - 1} placements to CSV`);
  }

  // ---- axle weights ----
  const axleLoads = useMemo(() => {
    if (!container.axles || !activeContainer) return null;
    const { front, rear, kingpin } = container.axles;
    let frontT = 0, rearT = 0, kingT = 0;
    for (const p of activeContainer.placed) {
      const xC = p.x + p.dx / 2;
      const m = p.weight;
      if (kingpin != null) {
        const a = kingpin, b = rear;
        if (b > a) {
          const fRear = m * (xC - a) / (b - a);
          const fKing = m - fRear;
          kingT += fKing; rearT += fRear;
        }
      } else if (rear > front) {
        const fRear = m * (xC - front) / (rear - front);
        const fFront = m - fRear;
        frontT += fFront; rearT += fRear;
      }
    }
    return { front: frontT, rear: rearT, kingpin: kingT };
  }, [activeContainer, container.axles]);

  // ---- warnings ----
  const warnings = useMemo(() => {
    if (!activeContainer) return [];
    const out = [];
    // overweight
    if (activeContainer.weightFill > 1.0) {
      out.push({ severity: 'bad', title: 'Overweight',
        detail: `Load is ${Math.round((activeContainer.weightFill - 1) * 100)}% over the container's max weight.` });
    } else if (activeContainer.weightFill > 0.92) {
      out.push({ severity: 'warn', title: 'Near weight limit',
        detail: `${(activeContainer.weightFill * 100).toFixed(0)}% of max weight used. Consider redistributing.` });
    } else if (activeContainer.weightFill > 0 && activeContainer.weightFill < 0.4 && activeContainer.volFill > 0.7) {
      out.push({ severity: 'warn', title: 'Light high-volume load',
        detail: `Cargo fills volume but uses little weight \u2014 cheaper transport class may apply.` });
    }
    // CoG offset along length
    const offsetX = ((activeContainer.cm.x - container.L / 2) / container.L * 100);
    if (Math.abs(offsetX) > 25) {
      out.push({ severity: 'warn', title: 'Center of mass off-center',
        detail: `${Math.abs(offsetX).toFixed(0)}% toward ${offsetX > 0 ? 'rear' : 'front'}. Recommended < 25%.` });
    }
    const offsetY = ((activeContainer.cm.y - container.W / 2) / container.W * 100);
    if (Math.abs(offsetY) > 12) {
      out.push({ severity: 'warn', title: 'Side imbalance',
        detail: `${Math.abs(offsetY).toFixed(0)}% toward ${offsetY > 0 ? 'right' : 'left'} side.` });
    }
    // heavy on light
    let stacks = 0;
    for (const p of activeContainer.placed) {
      if (p.z < 1) continue;
      const dens = p.weight / Math.max(1, (p.dx * p.dy * p.dz) / 1e6); // kg/m3
      for (const q of activeContainer.placed) {
        if (Math.abs(q.z + q.dz - p.z) > 0.5) continue;
        const ox = Math.max(0, Math.min(p.x + p.dx, q.x + q.dx) - Math.max(p.x, q.x));
        const oy = Math.max(0, Math.min(p.y + p.dy, q.y + q.dy) - Math.max(p.y, q.y));
        if (ox * oy < 1) continue;
        const densBelow = q.weight / Math.max(1, (q.dx * q.dy * q.dz) / 1e6);
        if (dens > densBelow * 1.6) { stacks++; break; }
      }
    }
    if (stacks > 0) {
      out.push({ severity: 'warn', title: 'Heavy on lighter items',
        detail: `${stacks} placement${stacks === 1 ? '' : 's'} where a denser item sits on a less dense one.` });
    }
    if (out.length === 0 && activeContainer.placed.length > 0) {
      out.push({ severity: 'ok', title: 'No issues detected', detail: 'Load is balanced and within limits.' });
    }
    return out;
  }, [activeContainer, container]);

  // ---- keyboard shortcuts ----
  // ref so handler always reads latest state without re-binding
  const kbRef = useRef();
  kbRef.current = {
    saveCurrent, newPlan, togglePlay, jumpStep,
    setShowLabels, setShowCM, setShowGrid,
    setImportOpen, setShortcutsOpen, setShareOpen,
    setIsPlaying, visibleStep, totalSteps,
  };
  useEffect(() => {
    function onKey(e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.isContentEditable)) return;
      const k = kbRef.current;
      const mod = e.metaKey || e.ctrlKey;
      if (mod) {
        if (e.key.toLowerCase() === 's') { e.preventDefault(); k.saveCurrent(); return; }
        if (e.key.toLowerCase() === 'n') { e.preventDefault(); k.newPlan(); return; }
        if (e.key.toLowerCase() === 'p') { e.preventDefault(); window.print(); return; }
        return;
      }
      switch (e.key) {
        case '1': viewerRef.current && viewerRef.current.setCamera('iso'); break;
        case '2': viewerRef.current && viewerRef.current.setCamera('top'); break;
        case '3': viewerRef.current && viewerRef.current.setCamera('side'); break;
        case '4': viewerRef.current && viewerRef.current.setCamera('front'); break;
        case ' ': e.preventDefault(); k.togglePlay(); break;
        case 'ArrowLeft': k.jumpStep((k.visibleStep == null ? k.totalSteps : k.visibleStep) - 1); break;
        case 'ArrowRight': k.jumpStep((k.visibleStep == null ? -1 : k.visibleStep) + 1); break;
        case 'l': case 'L': k.setShowLabels(v => !v); break;
        case 'c': case 'C': k.setShowCM(v => !v); break;
        case 'g': case 'G': k.setShowGrid(v => !v); break;
        case 'i': case 'I': k.setImportOpen(true); break;
        case '?': k.setShortcutsOpen(true); break;
        case 'Escape':
          k.setShareOpen(false); k.setImportOpen(false); k.setShortcutsOpen(false);
          k.setIsPlaying(false);
          break;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <TopBar
        planName={planName} setPlanName={setPlanName}
        container={container}
        onShare={() => setShareOpen(true)}
        onImport={() => setImportOpen(true)}
        onNewPlan={newPlan}
        onSavePlan={saveCurrent}
        onLoadPlan={loadPlan}
        onExportCsv={exportCsv}
        recentPlans={recentPlans}
        viewMode={viewMode} setViewMode={setViewMode}
        multiContainer={multiContainer}
        containerCount={result ? result.containers.length : 1}
        showLabels={showLabels} setShowLabels={setShowLabels}
        showCM={showCM} setShowCM={setShowCM}
        showGrid={showGrid} setShowGrid={setShowGrid}
        showGuide={rightTab === 'guide'} setShowGuide={(b) => setRightTab(b ? 'guide' : 'space')}
        onShortcuts={() => setShortcutsOpen(true)}
        onNavigate={onNavigate}
        plan={plan}
      />

      <div className="main">
        <LeftPane
          groups={groups} items={items}
          selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId}
          editingItem={editingItem} setEditingItem={setEditingItem}
          updateItem={updateItem} deleteItem={deleteItem} duplicateItem={duplicateItem}
          addItem={addItem}
          addGroup={addGroup} updateGroup={updateGroup} deleteGroup={deleteGroup}
          hiddenIds={hiddenIds} toggleHidden={toggleHidden}
          uomLen={uomLen} setUomLen={setUomLen}
          uomWt={uomWt} setUomWt={setUomWt}
          reorderItem={reorderItem}
        />

        <CenterPane
          container={container}
          placements={placements}
          hiddenIds={hiddenIds}
          visibleStep={isPlaying || visibleStep != null ? visibleStep : null}
          showLabels={showLabels} showCM={showCM} showGrid={showGrid}
          cmPoint={activeContainer ? activeContainer.cm : null}
          items={items} groups={groups}
          hoverInfo={hoverInfo} setHoverInfo={setHoverInfo}
          viewerRef={viewerRef}
          activeContainer={activeContainer}
          totalSteps={totalSteps}
          isPlaying={isPlaying} setIsPlaying={setIsPlaying}
          startPlayback={startPlayback}
          jumpStep={jumpStep}
          toggleHidden={toggleHidden}
          showLabelsCtrl={{ value: showLabels, set: setShowLabels }}
          showCMCtrl={{ value: showCM, set: setShowCM }}
          showGridCtrl={{ value: showGrid, set: setShowGrid }}
          resultContainers={result ? result.containers : []}
          activeContainerIdx={activeContainerIdx} setActiveContainerIdx={setActiveContainerIdx}
          viewMode={viewMode}
          frames={frames}
        />

        <RightPane
          tab={rightTab} setTab={setRightTab}
          container={container} containerId={containerId} setContainerId={setContainerId}
          customContainer={customContainer} setCustomContainer={setCustomContainer}
          plans={plans} selectedPlanIdx={selectedPlanIdx} setSelectedPlanIdx={setSelectedPlanIdx}
          activeContainer={activeContainer}
          multiContainer={multiContainer} setMultiContainer={setMultiContainer}
          result={result}
          axleLoads={axleLoads}
          items={items} groups={groups}
          visibleStep={visibleStep} setVisibleStep={setVisibleStep} jumpStep={jumpStep}
          warnings={warnings}
          balancePref={balancePref} setBalancePref={setBalancePref}
        />
      </div>

      {shareOpen && <ShareModal onClose={() => setShareOpen(false)} planName={planName} />}
      {importOpen && <ImportModal
        onClose={() => setImportOpen(false)}
        onApplyDemo={applyDemoImport}
        onApplyImport={(newGroups, newItems) => {
          setGroups(newGroups);
          setItems(newItems);
          setImportOpen(false);
          toastBag.push(`Imported ${newItems.length} items across ${newGroups.length} group${newGroups.length!==1?'s':''}`);
        }}
      />}
      {shortcutsOpen && <ShortcutsModal onClose={() => setShortcutsOpen(false)} />}

      <Toasts toasts={toastBag.toasts} dismiss={toastBag.dismiss} />
    </>
  );
}

// Shortcuts modal
function ShortcutsModal({ onClose }) {
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform);
  const mod = isMac ? '\u2318' : 'Ctrl';
  const groups = [
    { name: 'Navigation', rows: [
      ['Orbit camera', 'drag'],
      ['Pan camera', '\u21E7 + drag · middle / right drag'],
      ['Zoom', 'scroll wheel'],
      ['Fly forward / back', 'W · S'],
      ['Strafe left / right', 'A · D'],
      ['Move up / down', 'E · Q'],
      ['Camera presets', '1 Iso · 2 Top · 3 Side · 4 Front'],
    ] },
    { name: 'Playback', rows: [
      ['Play / pause', 'Space'],
      ['Step forward / back', '→ · \u2190'],
    ] },
    { name: 'View', rows: [
      ['Toggle labels', 'L'],
      ['Toggle center of mass', 'C'],
      ['Toggle floor grid', 'G'],
    ] },
    { name: 'File', rows: [
      ['New plan', `${mod} N`],
      ['Save plan', `${mod} S`],
      ['Import from Excel', 'I'],
      ['Print', `${mod} P`],
      ['Show this dialog', '?'],
      ['Close dialogs', 'Esc'],
    ] },
  ];
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{ width: 540 }}>
        <div className="modal-head">
          <h2>Keyboard shortcuts</h2>
          <p>Click anywhere outside to close.</p>
        </div>
        <div className="modal-body">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
            {groups.map(g => (
              <div key={g.name}>
                <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 8 }}>
                  {g.name}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {g.rows.map(([lbl, kb], i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                      <span style={{ color: 'var(--ink-2)' }}>{lbl}</span>
                      <span style={{
                        fontFamily: 'Geist Mono', fontSize: 10.5, color: 'var(--ink)',
                        background: 'var(--bg-2)', padding: '2px 7px', borderRadius: 5,
                      }}>{kb}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn sm" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<AppRoot />);

// ============================================================
// AppRoot — auth gate
// ============================================================
function AppRoot() {
  const [authed, setAuthed] = useState(() => {
    try { return localStorage.getItem(AUTH_KEY) === '1'; } catch { return false; }
  });

  if (!authed) return <LoginPage onLogin={() => setAuthed(true)} />;
  return <App onSignOut={() => { try { localStorage.removeItem(AUTH_KEY); } catch {} setAuthed(false); }} />;
}

// ============================================================
// App shell with sidebar + page routing
// ============================================================
function App({ onSignOut }) {
  const Sidebar = window.Sidebar;
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [currentPlan, setCurrentPlan] = useState(null);
  const [editorPreload, setEditorPreload] = useState(null);

  function openPlan(p) {
    setCurrentPlan(p);
    // Load this plan's actual items (deterministically generated from plan metadata)
    setEditorPreload(generateItemsForPlan(p));
    setCurrentPage('editor');
  }

  // Convert pending cargo items → editor-format items inside a given group
  function pendingToItems(pendingItems, groupId) {
    const lib = window.MOCK_CARGO_LIBRARY;
    return pendingItems.map((p, idx) => {
      const libItem = lib.find(c => c.sku === p.sku);
      return {
        id: 'pe_' + p.id + '_' + Date.now() + '_' + idx,
        sku: p.sku, name: p.name,
        L: libItem?.L || 50, W: libItem?.W || 50, H: libItem?.H || 50,
        weight: libItem?.weight || 10,
        qty: p.qty,
        color: libItem?.color || COLOR_PALETTE[idx % COLOR_PALETTE.length],
        group: groupId,
        tilt: libItem
          ? { rotate: libItem.tilt !== 'none', tiltX: libItem.tilt === 'all', tiltY: libItem.tilt === 'tiltY' || libItem.tilt === 'all' }
          : { rotate: true, tiltX: false, tiltY: false },
        noStack: libItem?.noStack || false,
        isNew: true,
      };
    });
  }

  // Plan cargo from pending — mode: 'new' | 'template' | 'existing'
  function handlePlanCargo(pendingItems, mode = 'new', templateId, planId) {
    if (mode === 'new') {
      // Group new items by destination city
      const destNames = [...new Set(pendingItems.map(p => p.dest.split(',')[0].trim()))];
      const groups = destNames.map((name, i) => ({
        id: 'g' + (i + 1), name, color: COLOR_PALETTE[i % COLOR_PALETTE.length],
      }));
      const items = pendingItems.map(p => {
        const destName = p.dest.split(',')[0].trim();
        const grp = groups.find(g => g.name === destName) || groups[0];
        return pendingToItems([p], grp.id)[0];
      });
      setEditorPreload({ groups, items, planName: 'Pending cargo — new plan' });

    } else if (mode === 'template') {
      const tmpl = window.MOCK_TEMPLATES.find(t => t.id === templateId) || window.MOCK_TEMPLATES[0];
      const containerId = (window.CARGO_SPACES_PRESETS || []).find(s => s.name === tmpl?.cargoSpace)?.id || 'cont40';
      // Existing template base items
      const baseGroups = DEFAULT_GROUPS.slice(0, 2).map((g, i) => ({ ...g, color: COLOR_PALETTE[i] }));
      const baseItems = DEFAULT_ITEMS.slice(0, Math.min(DEFAULT_ITEMS.length, (tmpl?.items || 3)));
      // New group for the pending cargo — highlighted in accent orange
      const newGroup = { id: 'g_new', name: '⚡ New cargo', color: '#e85d04' };
      const newItems = pendingToItems(pendingItems, 'g_new');
      setEditorPreload({
        groups: [...baseGroups, newGroup],
        items: [...baseItems, ...newItems],
        planName: (tmpl?.name || 'Template') + ' + pending',
        containerId,
      });

    } else if (mode === 'existing') {
      const plan = window.MOCK_PLANS.find(p => p.id === planId);
      if (!plan) { handlePlanCargo(pendingItems, 'new'); return; }
      const planData = generateItemsForPlan(plan);
      // New group highlighted in accent orange
      const newGroup = { id: 'g_new', name: '⚡ New cargo', color: '#e85d04' };
      const newItems = pendingToItems(pendingItems, 'g_new');
      setEditorPreload({
        groups: [...planData.groups, newGroup],
        items: [...planData.items, ...newItems],
        planName: plan.code + ' + new cargo',
        containerId: planData.containerId,
      });
    }
    setCurrentPage('editor');
  }

  // Items already in editor format from CargoLibraryPage — just add a default group
  function handleAddToEditor(libItems) {
    const groups = [{ id: 'g1', name: 'Library items', color: COLOR_PALETTE[0] }];
    const items = libItems.map(it => ({ ...it, group: 'g1' }));
    setEditorPreload({ groups, items, planName: 'Plan from library' });
    setCurrentPage('editor');
  }

  // Load a template into the editor
  function handleLoadTemplate(t) {
    setEditorPreload({
      planName: t.name,
      groups: DEFAULT_GROUPS.slice(0, 2),
      items: DEFAULT_ITEMS.slice(0, Math.min(DEFAULT_ITEMS.length, t.items)),
      containerId: window.CARGO_SPACES_PRESETS.find(s => s.name === t.cargoSpace)?.id || 'cont40',
    });
    setCurrentPage('editor');
  }

  const activeCount = window.MOCK_PLANS.filter(p => ['planning','loaded','in-transit'].includes(p.status)).length;
  const pendingCount = window.MOCK_PENDING_CARGO.length;
  const templateCount = window.MOCK_TEMPLATES.length;

  return (
    <div className="app">
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage}
        activeCount={activeCount} pendingCount={pendingCount} templateCount={templateCount}
        onSignOut={onSignOut} />
      <div className="workspace-area">
        {currentPage === 'dashboard' && <window.DashboardPage onOpenPlan={openPlan} onNavigate={setCurrentPage} />}
        {currentPage === 'plans' && <window.PlansListPage onOpenPlan={openPlan} onNavigate={setCurrentPage} />}
        {currentPage === 'pending' && <window.PendingCargoPage onNavigate={setCurrentPage} onPlanCargo={handlePlanCargo} />}
        {currentPage === 'cargo' && <window.CargoLibraryPage onNavigate={setCurrentPage} onAddToEditor={handleAddToEditor} />}
        {currentPage === 'templates' && <window.TemplatesPage onNavigate={setCurrentPage} onLoadTemplate={handleLoadTemplate} />}
        {currentPage === 'fleet' && <window.FleetPage onNavigate={setCurrentPage} />}
        {currentPage === 'history' && <window.HistoryPage onOpenPlan={openPlan} />}
        {currentPage === 'reports' && <window.ReportsPage />}
        {currentPage === 'team' && <window.TeamPage />}
        {currentPage === 'settings' && <window.SettingsPage />}
        {currentPage === 'editor' && <EditorPage onNavigate={setCurrentPage} plan={currentPlan} preload={editorPreload} />}
      </div>
    </div>
  );
}
