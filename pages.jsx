/* Pages: Dashboard, PlansList, CargoLibrary, Pending, Templates, Fleet, History, Reports, Team, Settings */

const { useState: _puS, useEffect: _puE, useMemo: _puM, useRef: _puR } = React;
const { Ico, StatusBadge, PriorityBadge, PageHeader } = window;

// ── shared helpers ──────────────────────────────────────────
function initials(name) { return (name || '').split(' ').map(s => s[0]).join('').slice(0, 2).toUpperCase(); }
function stringColor(s) {
  const colors = ['#cf5b58','#d9a040','#4f8b6e','#4a7bb5','#b86d8a','#7c6cb7','#5e8d8c','#b97a3e'];
  let h = 0; for (const c of (s||'')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return colors[h % colors.length];
}
function UtilBar({ util }) {
  const pct = (util * 100).toFixed(0);
  const color = util > 0.85 ? 'var(--good)' : util > 0.6 ? 'var(--accent)' : 'var(--warn)';
  return (
    <span style={{ display:'inline-flex', alignItems:'center', gap:6 }}>
      <span style={{ fontSize:12 }}>{pct}%</span>
      <span style={{ width:36, height:4, background:'var(--line)', borderRadius:2, overflow:'hidden', display:'inline-block' }}>
        <span style={{ width:pct+'%', height:'100%', background:color, display:'block' }} />
      </span>
    </span>
  );
}
function Kpi({ label, val, unit, delta }) {
  const up = delta >= 0;
  return (
    <div className="kpi">
      <div className="kpi-label">{label}</div>
      <div className="kpi-val">{val}{unit && <span className="unit"> {unit}</span>}</div>
      {delta != null && (
        <span className={"kpi-delta " + (up ? '' : 'down')}>
          {up ? '↑' : '↓'} {(Math.abs(delta)*100).toFixed(0)}%
        </span>
      )}
    </div>
  );
}

// CSV parser — shared across import modals
function parseCargoCSV(text) {
  const delim = text.split('\n')[0].includes('\t') ? '\t' : text.split('\n')[0].includes(';') ? ';' : ',';
  const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
  if (lines.length < 2) throw new Error('Need header + at least one row');
  const headers = lines[0].split(delim).map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, '_'));
  const COL = {
    group:'group', destination:'group',
    name:'name', description:'name', item_name:'name', item:'name',
    sku:'sku', code:'sku',
    length_cm:'L', length:'L', l:'L',
    width_cm:'W', width:'W', w:'W',
    height_cm:'H', height:'H', h:'H',
    weight_kg:'weight', weight:'weight', wt:'weight', kg:'weight',
    qty:'qty', quantity:'qty', pieces:'qty', pcs:'qty', count:'qty',
    stackable:'stackable', stack:'stackable', can_stack:'stackable',
    rotation:'rotation', rotate:'rotation', tilt:'rotation', allowed_rotation:'rotation',
  };
  const colMap = headers.map(h => COL[h] || null);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const vals = lines[i].split(delim).map(v => v.trim().replace(/^["']|["']$/g, ''));
    const row = {};
    colMap.forEach((field, j) => { if (field) row[field] = vals[j] || ''; });
    if (!row.name) continue;
    rows.push(row);
  }
  // Build groups & items for editor
  const PAL = ['#cf5b58','#d9a040','#4f8b6e','#4a7bb5','#b86d8a','#7c6cb7','#5e8d8c','#b97a3e','#6a8d4a','#8c5db8'];
  const groupNames = [...new Set(rows.map(r => r.group || 'Default'))];
  const groups = groupNames.map((name, i) => ({ id:'ig'+i, name, color:PAL[i%PAL.length] }));
  const items = rows.map((r, i) => {
    const grp = groups.find(g => g.name === (r.group || 'Default'));
    const rot = (r.rotation || 'yaw_only').toLowerCase().replace(/[^a-z_]/g,'');
    return {
      id:'ii'+i+'_'+Date.now(),
      sku: r.sku || String.fromCharCode(65 + i % 26),
      name: r.name,
      L: parseFloat(r.L) || 50,
      W: parseFloat(r.W) || 50,
      H: parseFloat(r.H) || 50,
      weight: parseFloat(r.weight) || 10,
      qty: parseInt(r.qty) || 1,
      color: grp ? grp.color : PAL[i%PAL.length],
      group: grp ? grp.id : 'ig0',
      tilt: {
        rotate: rot !== 'none',
        tiltX: rot === 'all_sides' || rot === 'all',
        tiltY: rot === 'all_sides' || rot === 'all' || rot === 'tilt_y',
      },
      noStack: ['no','false','0','n'].includes((r.stackable||'yes').toLowerCase()),
    };
  });
  return { groups, items };
}

// ============================================================
// Dashboard
// ============================================================
window.DashboardPage = function DashboardPage({ onOpenPlan, onNavigate }) {
  const [chartRange, setChartRange] = _puS('12W');
  const k = window.MOCK_HISTORY_KPIS;
  const allUtil = window.MOCK_UTIL_HISTORY;
  const u = window.MOCK_USER;

  const extUtil = _puM(() => {
    const base = [...allUtil];
    let seed = 42;
    function rand() { seed = (seed * 1664525 + 1013904223) & 0xffffffff; return (seed >>> 0) / 0xffffffff; }
    while (base.length < 52) base.unshift(Math.max(0.55, Math.min(0.94, base[0] + (rand() - 0.5) * 0.07)));
    return base;
  }, []);

  const sliceN = { '12W':12, '3M':13, '6M':26, '1Y':52 }[chartRange] || 12;
  const util = extUtil.slice(-sliceN);
  const utilMax = Math.max(...util);
  const weekStart = 47 - sliceN + 1;
  const weekLabels = util.map((_, i) => 'W' + (((weekStart + i - 1 + 52) % 52) + 1));

  const showEvery = Math.ceil(sliceN / 12);

  return (
    <div className="page">
      <PageHeader
        title={`Good afternoon, ${u.name.split(' ')[0]}`}
        subtitle="Here's what's happening with your loads this week"
        actions={<>
          <button className="btn ghost sm" onClick={() => onNavigate('pending')}>
            <Ico name="box" size={13} /> Pending ({window.MOCK_PENDING_CARGO.length})
          </button>
          <button className="btn primary sm" onClick={() => onNavigate('editor')}>
            <Ico name="add" size={12} /> New plan
          </button>
        </>}
      />
      <div className="page-body">
        <div className="kpi-grid">
          <Kpi label="Containers shipped" val={k.containersShipped} unit="this month" delta={k.containersDelta} />
          <Kpi label="Avg utilization" val={(k.avgUtilization*100).toFixed(1)} unit="%" delta={k.utilizationDelta} />
          <Kpi label="Cost saved" val={'€'+(k.costSaved/1000).toFixed(1)+'k'} delta={k.costDelta} />
          <Kpi label="Total cargo moved" val={(k.totalWeight/1000).toFixed(1)} unit="t" delta={k.weightDelta} />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12, marginTop:12 }}>
          <div className="chart-card">
            <div className="chart-card-head">
              <div>
                <div className="chart-card-title">Weekly utilization</div>
                <div className="chart-card-sub">
                  {{ '12W':'Last 12 weeks','3M':'Last 3 months','6M':'Last 6 months','1Y':'Last year' }[chartRange]} · avg fill rate per shipment
                </div>
              </div>
              <div className="seg">
                {['12W','3M','6M','1Y'].map(r => (
                  <button key={r} className={chartRange===r?'on':''} onClick={() => setChartRange(r)}>{r}</button>
                ))}
              </div>
            </div>
            <div className="chart-bars">
              {util.map((v, i) => (
                <div key={i} className={"chart-bar "+(i<util.length-1?'muted':'')}
                  style={{ height:(v/utilMax*100)+'%' }}
                  title={`${weekLabels[i]}: ${(v*100).toFixed(0)}%`} />
              ))}
            </div>
            <div className="chart-x">
              {util.map((_, i) => (
                <span key={i} style={{ opacity: i%showEvery===0||i===util.length-1 ? 1 : 0 }}>{weekLabels[i]}</span>
              ))}
            </div>
          </div>

          <div className="chart-card">
            <div className="chart-card-head">
              <div><div className="chart-card-title">Top routes</div><div className="chart-card-sub">By shipment count</div></div>
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:2 }}>
              {window.MOCK_TOP_ROUTES.map((r, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:8, fontSize:12 }}>
                  <div style={{ flex:1, color:'var(--ink-2)' }}>{r.route}</div>
                  <div style={{ width:80, height:4, background:'var(--line)', borderRadius:2, overflow:'hidden' }}>
                    <div style={{ width:(r.util*100)+'%', height:'100%', background:'var(--accent)' }} />
                  </div>
                  <div className="mono" style={{ fontSize:11, color:'var(--muted)', width:26, textAlign:'right' }}>{r.count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:12, marginTop:16 }}>
          <div>
            <div className="h-section">
              <span>Recent load plans</span>
              <button className="btn ghost sm" onClick={() => onNavigate('plans')}>See all <Ico name="chevronRight" size={10} /></button>
            </div>
            <div className="tbl-wrap">
              <table className="tbl">
                <thead><tr><th>Plan</th><th>Route</th><th>Status</th><th>Container</th><th style={{textAlign:'right'}}>Utilization</th></tr></thead>
                <tbody>
                  {window.MOCK_PLANS.slice(0,5).map(p => (
                    <tr key={p.id} onClick={() => onOpenPlan(p)}>
                      <td><div className="row-title">{p.code}</div><div className="row-sub">{p.updatedAt}</div></td>
                      <td style={{fontSize:12.5}}>{p.origin} <span style={{color:'var(--muted)'}}>→</span> {p.dest}</td>
                      <td><StatusBadge status={p.status} /></td>
                      <td style={{fontSize:12}}>{p.cargoSpace}</td>
                      <td className="num"><UtilBar util={p.utilization} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div>
            <div className="h-section">
              <span>Pending cargo</span>
              <button className="btn ghost sm" onClick={() => onNavigate('pending')}>All <Ico name="chevronRight" size={10} /></button>
            </div>
            {window.MOCK_PENDING_CARGO.slice(0,4).map(p => (
              <div key={p.id} className="alert-row" onClick={() => onNavigate('pending')}>
                <div style={{ width:26, height:26, borderRadius:7, background:'var(--bg-2)', display:'flex', alignItems:'center', justifyContent:'center', color:'var(--muted)' }}>
                  <Ico name="box" size={12} />
                </div>
                <div className="lbl">
                  <div className="nm">{p.qty}× {p.name}</div>
                  <div className="meta">{p.dest} · due {p.dueBy}</div>
                </div>
                <PriorityBadge priority={p.priority} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PlansListPage
// ============================================================
window.PlansListPage = function PlansListPage({ onOpenPlan, onNavigate }) {
  const [search, setSearch] = _puS('');
  const [statusFilter, setStatusFilter] = _puS('all');
  const [sort, setSort] = _puS('updatedAt');

  const plans = _puM(() => {
    const q = search.toLowerCase().trim();
    let list = window.MOCK_PLANS.filter(p => {
      if (statusFilter === 'mine' && p.owner !== window.MOCK_USER.name) return false;
      if (statusFilter === 'active' && !['planning','loaded','in-transit'].includes(p.status)) return false;
      if (statusFilter === 'delivered' && p.status !== 'delivered') return false;
      if (q && !(p.code.toLowerCase().includes(q)||p.name.toLowerCase().includes(q)||p.origin.toLowerCase().includes(q)||p.dest.toLowerCase().includes(q))) return false;
      return true;
    });
    if (sort === 'utilization') list = [...list].sort((a,b) => b.utilization - a.utilization);
    else if (sort === 'weight') list = [...list].sort((a,b) => b.weightKg - a.weightKg);
    else if (sort === 'items') list = [...list].sort((a,b) => b.items - a.items);
    return list;
  }, [search, statusFilter, sort]);

  function exportCsv() {
    const header = 'Code,Route,Status,Container,Owner,Items,Weight(kg),Utilization';
    const rows = plans.map(p => [p.code,`${p.origin} → ${p.dest}`,p.status,p.cargoSpace,p.owner,p.items,p.weightKg,(p.utilization*100).toFixed(0)+'%'].join(','));
    const csv = [header,...rows].join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'load_plans.csv'; a.click();
  }

  return (
    <div className="page">
      <PageHeader
        title="Load plans"
        subtitle={`${plans.length} of ${window.MOCK_PLANS.length}`}
        actions={<>
          <button className="btn ghost sm" onClick={exportCsv}><Ico name="arrowR" size={13} /> Export CSV</button>
          <button className="btn primary sm" onClick={() => onNavigate('editor')}><Ico name="add" size={12} /> New plan</button>
        </>}
      />
      <div className="page-body wide">
        <div className="filter-bar">
          <div className="search-bar">
            <span className="ico-search"><Ico name="target" size={12} /></span>
            <input className="input" placeholder="Search plans, route, code…" value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="clear" onClick={() => setSearch('')}><Ico name="x" size={10} /></button>}
          </div>
          <div className="seg">
            {[['all','All'],['mine','Mine'],['active','Active'],['delivered','Delivered']].map(([v,l]) => (
              <button key={v} className={statusFilter===v?'on':''} onClick={() => setStatusFilter(v)}>{l}</button>
            ))}
          </div>
          <div style={{flex:1}} />
          <select className="uom-select" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="updatedAt">Recently updated</option>
            <option value="utilization">Utilization ↓</option>
            <option value="weight">Weight ↓</option>
            <option value="items">Items ↓</option>
          </select>
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>Plan</th><th>Route</th><th>Status</th><th>Cargo space</th>
                <th>Owner</th><th style={{textAlign:'right'}}>Items</th>
                <th style={{textAlign:'right'}}>Weight</th><th style={{textAlign:'right'}}>Util.</th><th></th>
              </tr>
            </thead>
            <tbody>
              {plans.length === 0 && (
                <tr><td colSpan="9" style={{textAlign:'center',color:'var(--muted)',padding:28}}>No plans match your filters.</td></tr>
              )}
              {plans.map(p => (
                <tr key={p.id} onClick={() => onOpenPlan(p)}>
                  <td><div className="row-title">{p.code}</div><div className="row-sub">{p.name}</div></td>
                  <td style={{fontSize:12.5}}>{p.origin} <span style={{color:'var(--muted)'}}>→</span> {p.dest}</td>
                  <td><StatusBadge status={p.status} /></td>
                  <td style={{fontSize:12}}>{p.cargoSpace}</td>
                  <td style={{fontSize:12}}>
                    <span style={{display:'inline-flex',alignItems:'center',gap:6}}>
                      <span className="user-avatar" style={{width:18,height:18,fontSize:9,background:stringColor(p.owner)}}>{initials(p.owner)}</span>
                      {p.owner}
                    </span>
                  </td>
                  <td className="num">{p.items}</td>
                  <td className="num">{(p.weightKg/1000).toFixed(1)}t</td>
                  <td className="num"><UtilBar util={p.utilization} /></td>
                  <td style={{textAlign:'right',width:30}}><Ico name="chevronRight" size={11} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// PendingCargoPage
// ============================================================
window.PendingCargoPage = function PendingCargoPage({ onNavigate, onPlanCargo }) {
  const [search, setSearch] = _puS('');
  const [selected, setSelected] = _puS(new Set());
  const [planModalOpen, setPlanModalOpen] = _puS(false);
  const q = search.toLowerCase();
  const items = window.MOCK_PENDING_CARGO.filter(p =>
    !q || p.name.toLowerCase().includes(q) || p.dest.toLowerCase().includes(q) || p.fromOrder.toLowerCase().includes(q)
  );

  function toggle(id) { const s=new Set(selected); s.has(id)?s.delete(id):s.add(id); setSelected(s); }
  function toggleAll(e) { setSelected(e.target.checked ? new Set(items.map(i=>i.id)) : new Set()); }

  const selectedItems = items.filter(i => selected.has(i.id));
  const totalQty = selectedItems.reduce((s,i) => s+i.qty, 0);

  function handlePlanConfirm({ mode, templateId, planId }) {
    if (onPlanCargo) onPlanCargo(selectedItems, mode, templateId, planId);
    else onNavigate('editor');
    setPlanModalOpen(false);
  }

  return (
    <div className="page">
      <PageHeader
        title="Pending cargo"
        subtitle={`${window.MOCK_PENDING_CARGO.length} orders waiting to be assigned`}
        actions={<>
          <button className="btn ghost sm"><Ico name="excel" size={13}/> Import from ERP</button>
          <button
            className={"btn sm "+(selected.size>0?'primary':'')}
            disabled={selected.size===0}
            onClick={() => setPlanModalOpen(true)}
          >
            <Ico name="cube3d" size={12}/>
            {selected.size>0 ? `Plan ${selected.size} items · ${totalQty} pcs` : 'Plan selected'}
          </button>
        </>}
      />
      <div className="page-body wide">
        <div className="filter-bar">
          <div className="search-bar">
            <span className="ico-search"><Ico name="target" size={12}/></span>
            <input className="input" placeholder="Search cargo, destination, order #…" value={search} onChange={e=>setSearch(e.target.value)}/>
            {search && <button className="clear" onClick={()=>setSearch('')}><Ico name="x" size={10}/></button>}
          </div>
          {selected.size>0 && <button className="btn ghost sm" onClick={()=>setSelected(new Set())}>Clear ({selected.size})</button>}
        </div>
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th style={{width:30}}>
                  <input type="checkbox" checked={items.length>0&&selected.size===items.length} onChange={toggleAll}/>
                </th>
                <th>Item</th><th>From order</th><th>Destination</th>
                <th>Due by</th><th>Priority</th><th style={{textAlign:'right'}}>Qty</th><th>Added</th>
              </tr>
            </thead>
            <tbody>
              {items.map(p => (
                <tr key={p.id} onClick={()=>toggle(p.id)} style={{background:selected.has(p.id)?'var(--accent-soft)':''}}>
                  <td><input type="checkbox" checked={selected.has(p.id)} onChange={()=>toggle(p.id)} onClick={e=>e.stopPropagation()}/></td>
                  <td><div className="row-title">{p.name}</div><div className="row-sub">{p.sku}</div></td>
                  <td className="mono" style={{fontSize:11.5}}>{p.fromOrder}</td>
                  <td style={{fontSize:12.5}}>{p.dest}</td>
                  <td style={{fontSize:12.5}}>{p.dueBy}</td>
                  <td><PriorityBadge priority={p.priority}/></td>
                  <td className="num">{p.qty}</td>
                  <td style={{fontSize:11.5,color:'var(--muted)'}}>{p.addedAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {planModalOpen && (
        <PlanSelectionModal
          selectedItems={selectedItems}
          onClose={()=>setPlanModalOpen(false)}
          onConfirm={handlePlanConfirm}
        />
      )}
    </div>
  );
};

// ── Plan Selection Modal ──────────────────────────────────────
function PlanSelectionModal({ selectedItems, onClose, onConfirm }) {
  const [mode, setMode] = _puS('new');
  const [templateId, setTemplateId] = _puS((window.MOCK_TEMPLATES[0]||{}).id||'');
  const [planId, setPlanId] = _puS('');

  const totalQty = selectedItems.reduce((s,i)=>s+i.qty,0);
  const activePlans = window.MOCK_PLANS.filter(p=>['draft','planning'].includes(p.status));

  const canConfirm = mode!=='existing' || planId;

  const opts = [
    { key:'new', letter:'A', label:'New load from scratch',
      desc:'Start a fresh 3D load plan with the selected cargo.' },
    { key:'template', letter:'B', label:'Start from template',
      desc:'Pick a saved template for cargo space & settings, then add selected cargo as a highlighted group.' },
    { key:'existing', letter:'C', label:'Add to existing plan',
      desc:'Merge into a draft or planning-stage plan. New cargo appears as a distinct highlighted group "⚡ New cargo".' },
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{width:540}}>
        <div className="modal-head">
          <h2>Plan this cargo</h2>
          <p><strong>{selectedItems.length}</strong> item type{selectedItems.length!==1?'s':''} · <strong>{totalQty}</strong> pcs selected — choose how to open in the plan editor.</p>
        </div>
        <div className="modal-body" style={{display:'flex',flexDirection:'column',gap:8}}>
          {opts.map(o=>(
            <div key={o.key} className={"combo "+(mode===o.key?'active':'')}
              onClick={()=>setMode(o.key)} style={{cursor:'pointer'}}>
              <div className="combo-head">
                <div style={{
                  width:28,height:28,borderRadius:8,flexShrink:0,
                  background:mode===o.key?'var(--ink)':'var(--bg-2)',
                  display:'flex',alignItems:'center',justifyContent:'center',
                  color:mode===o.key?'#fff':'var(--muted)',fontWeight:700,fontSize:12,
                }}>
                  {o.letter}
                </div>
                <div className="combo-name">{o.label}</div>
                {mode===o.key && <span className="tag best">Selected</span>}
              </div>
              <div style={{fontSize:12,color:'var(--muted)',marginTop:3,paddingLeft:36}}>{o.desc}</div>

              {mode==='template' && o.key==='template' && (
                <div style={{paddingLeft:36,marginTop:8}}>
                  <select className="input" value={templateId} onChange={e=>{e.stopPropagation();setTemplateId(e.target.value);}}>
                    {window.MOCK_TEMPLATES.map(t=>(
                      <option key={t.id} value={t.id}>{t.name} · {t.cargoSpace}</option>
                    ))}
                  </select>
                </div>
              )}
              {mode==='existing' && o.key==='existing' && (
                <div style={{paddingLeft:36,marginTop:8}}>
                  {activePlans.length===0
                    ? <div style={{fontSize:12,color:'var(--bad)'}}>No draft/planning plans available — use option A or B.</div>
                    : <select className="input" value={planId}
                        onChange={e=>{e.stopPropagation();setPlanId(e.target.value);}}>
                        <option value="">— Select a plan —</option>
                        {activePlans.map(p=>(
                          <option key={p.id} value={p.id}>{p.code} · {p.origin} → {p.dest} ({p.cargoSpace})</option>
                        ))}
                      </select>}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="modal-foot">
          <button className="btn ghost sm" onClick={onClose}>Cancel</button>
          <button className="btn primary sm" disabled={!canConfirm}
            onClick={()=>onConfirm({mode,templateId,planId})}>
            <Ico name="cube3d" size={12}/> Open in Plan Editor →
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// CargoLibraryPage  — with multi-select + qty → send to editor
// ============================================================
window.CargoLibraryPage = function CargoLibraryPage({ onNavigate, onAddToEditor }) {
  const [search, setSearch] = _puS('');
  const [cat, setCat] = _puS('All');
  const [selections, setSelections] = _puS({}); // { itemId: qty }
  const [libraryItems, setLibraryItems] = _puS([...window.MOCK_CARGO_LIBRARY]);
  const [newItemOpen, setNewItemOpen] = _puS(false);
  const [importOpen, setImportOpen] = _puS(false);

  const cats = ['All', ...[...new Set(libraryItems.map(i => i.category))]];
  const q = search.toLowerCase();
  const filtered = libraryItems.filter(i =>
    (cat === 'All' || i.category === cat) && (!q || i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q))
  );

  const selectedCount = Object.keys(selections).length;
  const totalPcs = Object.values(selections).reduce((s, v) => s + v, 0);

  function toggleSelect(id, defaultQty) {
    setSelections(prev => {
      const next = {...prev};
      if (next[id] !== undefined) delete next[id];
      else next[id] = defaultQty || 1;
      return next;
    });
  }
  function setQty(id, qty) {
    if (qty <= 0) setSelections(prev => { const n={...prev}; delete n[id]; return n; });
    else setSelections(prev => ({...prev, [id]: qty}));
  }

  function handlePlanSelected() {
    const PAL = ['#cf5b58','#d9a040','#4f8b6e','#4a7bb5','#b86d8a','#7c6cb7','#5e8d8c','#b97a3e'];
    const selItems = libraryItems
      .filter(i => selections[i.id] !== undefined)
      .map((i, idx) => ({
        id: 'lib_'+i.id+'_'+Date.now()+'_'+idx,
        sku: i.sku, name: i.name,
        L: i.L, W: i.W, H: i.H,
        weight: i.weight,
        qty: selections[i.id],
        color: i.color || PAL[idx % PAL.length],
        group: 'g1',
        tilt: {
          rotate: i.tilt !== 'none',
          tiltX: i.tilt === 'all',
          tiltY: i.tilt === 'tiltY' || i.tilt === 'all',
        },
        noStack: i.noStack,
      }));
    if (onAddToEditor) onAddToEditor(selItems);
    else onNavigate('editor');
  }

  function addNewItem(item) {
    const newItem = { ...item, id: 'c'+Date.now() };
    window.MOCK_CARGO_LIBRARY.push(newItem);
    setLibraryItems(prev => [...prev, newItem]);
    setNewItemOpen(false);
  }

  function handleLibraryImport(newItems) {
    for (const it of newItems) window.MOCK_CARGO_LIBRARY.push(it);
    setLibraryItems(prev => [...prev, ...newItems]);
    setImportOpen(false);
  }

  return (
    <div className="page">
      <PageHeader
        title="Cargo library"
        subtitle={`${libraryItems.length} items across ${cats.length-1} categories`}
        actions={<>
          {selectedCount > 0 && (
            <button className="btn primary sm" onClick={handlePlanSelected}>
              <Ico name="cube3d" size={12} /> Plan {selectedCount} items · {totalPcs} pcs
            </button>
          )}
          {selectedCount > 0 && (
            <button className="btn ghost sm" onClick={() => setSelections({})}>Clear selection</button>
          )}
          <button className="btn ghost sm" onClick={() => setImportOpen(true)}>
            <Ico name="excel" size={13} /> Import
          </button>
          <button className="btn primary sm" onClick={() => setNewItemOpen(true)}>
            <Ico name="add" size={12} /> New item
          </button>
        </>}
      />
      <div className="page-body wide">
        <div className="filter-bar">
          <div className="search-bar">
            <span className="ico-search"><Ico name="target" size={12} /></span>
            <input className="input" placeholder="Search items or SKU…" value={search} onChange={e => setSearch(e.target.value)} />
            {search && <button className="clear" onClick={() => setSearch('')}><Ico name="x" size={10} /></button>}
          </div>
          <div className="seg" style={{flexWrap:'wrap'}}>
            {cats.map(c => <button key={c} className={cat===c?'on':''} onClick={() => setCat(c)}>{c}</button>)}
          </div>
        </div>

        {selectedCount > 0 && (
          <div style={{
            background:'var(--accent-soft)', border:'1px solid oklch(0.85 0.06 50)',
            borderRadius:10, padding:'10px 14px', marginBottom:12,
            display:'flex', alignItems:'center', gap:12, fontSize:13,
          }}>
            <Ico name="box" size={14} />
            <strong>{selectedCount} item type{selectedCount>1?'s':''}</strong> selected · {totalPcs} pcs total
            <span style={{color:'var(--muted)'}}>—</span>
            <span style={{color:'var(--accent-ink)'}}>Click "Plan" to open in 3D optimizer</span>
            <div style={{flex:1}}/>
            <button className="btn primary sm" onClick={handlePlanSelected}>
              <Ico name="cube3d" size={12} /> Open in Plan Editor
            </button>
          </div>
        )}

        <div className="card-grid">
          {filtered.map(it => (
            <CargoCard
              key={it.id} item={it}
              selected={selections[it.id] !== undefined}
              selectedQty={selections[it.id] || 0}
              onToggleSelect={(qty) => toggleSelect(it.id, qty)}
              onSetQty={(qty) => setQty(it.id, qty)}
            />
          ))}
          {filtered.length === 0 && (
            <div style={{gridColumn:'1/-1', textAlign:'center', padding:40, color:'var(--muted)'}}>
              No items match your search.
            </div>
          )}
        </div>
      </div>

      {newItemOpen && <NewLibraryItemModal onClose={() => setNewItemOpen(false)} onSave={addNewItem} />}
      {importOpen && <LibraryImportModal onClose={() => setImportOpen(false)} onImport={handleLibraryImport} />}
    </div>
  );
};

function CargoCard({ item, selected, selectedQty, onToggleSelect, onSetQty }) {
  return (
    <div className={"card" + (selected?' active':'')} style={{ cursor:'default', outline: selected ? '2px solid var(--accent)' : 'none' }}>
      <div className="card-head">
        <div style={{display:'flex', alignItems:'center', gap:8}}>
          <input type="checkbox" checked={selected} onChange={() => onToggleSelect(item.stock||1)}
            style={{cursor:'pointer', width:15, height:15, accentColor:'var(--accent)'}} />
          <div className="card-glyph" style={{background:item.color}}><Ico name="box" size={14} /></div>
        </div>
        <div style={{flex:1, minWidth:0}}>
          <div className="card-title" style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{item.name}</div>
          <div className="card-desc">
            <span className="mono" style={{color:'var(--ink-2)',marginRight:8}}>{item.sku}</span>{item.category}
          </div>
        </div>
      </div>
      <div className="card-desc mono" style={{fontSize:11.5}}>{item.L}×{item.W}×{item.H} cm · {item.weight} kg</div>
      <div className="card-meta">
        <div>Stock <div className="v">{item.stock}</div></div>
        <div>Rotation <div className="v">{item.tilt==='all'?'All sides':item.tilt==='rotate'||item.tilt==='yaw_only'?'Yaw only':'None'}</div></div>
        <div>Stack <div className="v">{item.noStack?'No':'Yes'}</div></div>
      </div>
      <div style={{marginTop:8, borderTop:'1px solid var(--line-2)', paddingTop:8}}>
        {selected ? (
          <div style={{display:'flex', alignItems:'center', gap:6}}>
            <span style={{fontSize:11, color:'var(--muted)'}}>Qty:</span>
            <button className="btn ghost icon sm" onClick={() => onSetQty(selectedQty-1)} style={{width:24,height:24,padding:0}}>
              <Ico name="minus" size={10} />
            </button>
            <input type="number" value={selectedQty} min="1"
              style={{width:52,textAlign:'center',padding:'3px 4px',border:'1px solid var(--line)',borderRadius:5,fontSize:12,fontFamily:'Geist Mono'}}
              onChange={e => onSetQty(parseInt(e.target.value)||1)} />
            <button className="btn ghost icon sm" onClick={() => onSetQty(selectedQty+1)} style={{width:24,height:24,padding:0}}>
              <Ico name="add" size={10} />
            </button>
            <button className="btn ghost sm" onClick={() => onToggleSelect(0)} style={{marginLeft:'auto', color:'var(--bad)', fontSize:11}}>
              Remove
            </button>
          </div>
        ) : (
          <button className="btn ghost sm" style={{fontSize:12}} onClick={() => onToggleSelect(item.stock||1)}>
            <Ico name="add" size={11} /> Add to plan
          </button>
        )}
      </div>
    </div>
  );
}

function NewLibraryItemModal({ onClose, onSave }) {
  const [form, setForm] = _puS({
    name:'', sku:'', category:'Appliances',
    L:50, W:50, H:50, weight:10, stock:100,
    noStack:false, tilt:'rotate', color:'#cf5b58',
  });
  const set = (k, v) => setForm(f => ({...f, [k]:v}));
  const cats = ['Appliances','Small appl.','Electronics','Furniture','Parts','Pallets'];
  const PAL = ['#cf5b58','#d9a040','#4f8b6e','#4a7bb5','#b86d8a','#7c6cb7','#5e8d8c','#b97a3e'];

  function handleSave(e) {
    e.preventDefault();
    if (!form.name.trim()) return;
    onSave({ ...form, L:+form.L, W:+form.W, H:+form.H, weight:+form.weight, stock:+form.stock });
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{width:480}}>
        <div className="modal-head"><h2>New cargo item</h2><p>Add a new item to the cargo library.</p></div>
        <form onSubmit={handleSave}>
          <div className="modal-body">
            <div style={{display:'grid',gridTemplateColumns:'1fr auto',gap:8}}>
              <div className="field">
                <label>Item name *</label>
                <input className="input" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Microwave WH352" required autoFocus />
              </div>
              <div className="field">
                <label>SKU</label>
                <input className="input" value={form.sku} onChange={e=>set('sku',e.target.value)} placeholder="WH352" style={{width:90}} />
              </div>
            </div>
            <div className="field">
              <label>Category</label>
              <select className="input" value={form.category} onChange={e=>set('category',e.target.value)}>
                {cats.map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="field">
              <label>Dimensions L × W × H (cm)</label>
              <div className="dim-grid">
                {['L','W','H'].map(k=>(
                  <input key={k} className="input mono" type="number" min="1" value={form[k]} onChange={e=>set(k,e.target.value)} />
                ))}
                <div className="uom-select" style={{pointerEvents:'none',opacity:.6}}>cm</div>
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
              <div className="field"><label>Weight (kg/pc)</label>
                <input className="input mono" type="number" min="0.1" step="0.1" value={form.weight} onChange={e=>set('weight',e.target.value)} />
              </div>
              <div className="field"><label>Stock qty</label>
                <input className="input mono" type="number" min="0" value={form.stock} onChange={e=>set('stock',e.target.value)} />
              </div>
            </div>
            <div className="field"><label>Allowed rotation</label>
              <select className="input" value={form.tilt} onChange={e=>set('tilt',e.target.value)}>
                <option value="none">None — fixed orientation</option>
                <option value="rotate">Yaw only — rotate flat</option>
                <option value="all">All sides — any orientation</option>
              </select>
            </div>
            <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:10}}>
              <window.Toggle on={form.noStack} onChange={v=>set('noStack',v)} label="Do not stack on top" />
            </div>
            <div className="field"><label>Color</label>
              <div style={{display:'flex',gap:5,flexWrap:'wrap'}}>
                {PAL.map(c=>(
                  <button key={c} type="button" onClick={()=>set('color',c)}
                    style={{width:22,height:22,borderRadius:5,background:c,
                      boxShadow:form.color===c?'0 0 0 2.5px var(--ink)':'inset 0 0 0 1px rgba(0,0,0,.1)'}} />
                ))}
              </div>
            </div>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary sm"><Ico name="add" size={12} /> Add to library</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function LibraryImportModal({ onClose, onImport }) {
  const [error, setError] = _puS('');
  const [preview, setPreview] = _puS(null);
  const [rawRows, setRawRows] = _puS(null);
  const inputRef = _puR(null);

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const text = e.target.result;
        const { items } = parseCargoCSV(text);
        // Convert to library format
        const libItems = items.map((it, i) => ({
          id: 'imp_'+i+'_'+Date.now(),
          sku: it.sku, name: it.name, category: 'Imported',
          L: it.L, W: it.W, H: it.H, weight: it.weight,
          stock: it.qty, noStack: it.noStack,
          tilt: it.tilt.tiltX ? 'all' : it.tilt.rotate ? 'rotate' : 'none',
          color: it.color,
        }));
        setRawRows(libItems);
        setPreview(libItems.slice(0,5));
        setError('');
      } catch(err) { setError(err.message); setPreview(null); }
    };
    reader.readAsText(file);
  }

  function handleDrop(e) {
    e.preventDefault();
    handleFile(e.dataTransfer.files[0]);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{width:520}}>
        <div className="modal-head">
          <h2>Import catalog items</h2>
          <p>Upload a CSV file to add items to the cargo library.</p>
        </div>
        <div className="modal-body">
          <div style={{
            border:'2px dashed var(--line)', borderRadius:10,
            padding:'20px 16px', textAlign:'center', color:'var(--muted)',
            background:'var(--panel-2)', cursor:'pointer', marginBottom:12,
          }}
            onDragOver={e=>e.preventDefault()} onDrop={handleDrop}
            onClick={() => inputRef.current && inputRef.current.click()}>
            <Ico name="excel" size={24} />
            <div style={{marginTop:6,fontSize:13,fontWeight:500}}>Drop a CSV file here or click to browse</div>
            <div style={{fontSize:11,marginTop:3}}>Accepts .csv or .tsv</div>
            <input ref={inputRef} type="file" accept=".csv,.tsv,.txt" style={{display:'none'}}
              onChange={e=>handleFile(e.target.files[0])} />
          </div>
          {error && <div className="warn-chip bad" style={{marginBottom:8}}><Ico name="x" size={13}/><div>{error}</div></div>}
          {preview && (
            <div>
              <div style={{fontSize:11,fontWeight:600,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:6}}>
                Preview — {rawRows.length} items
              </div>
              <div className="tbl-wrap" style={{maxHeight:160,overflowY:'auto'}}>
                <table className="tbl" style={{fontSize:11}}>
                  <thead><tr><th>SKU</th><th>Name</th><th>L×W×H cm</th><th>kg</th></tr></thead>
                  <tbody>
                    {preview.map((r,i)=>(
                      <tr key={i}><td className="mono">{r.sku}</td><td>{r.name}</td>
                        <td className="mono">{r.L}×{r.W}×{r.H}</td><td className="num">{r.weight}</td></tr>
                    ))}
                    {rawRows.length > 5 && <tr><td colSpan="4" style={{textAlign:'center',color:'var(--muted)'}}>…and {rawRows.length-5} more</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          <div style={{marginTop:14,padding:12,background:'var(--bg-2)',borderRadius:8,fontSize:11,color:'var(--muted)'}}>
            <strong style={{color:'var(--ink-2)'}}>Expected columns (CSV):</strong><br/>
            <span className="mono" style={{color:'var(--ink)'}}>name, sku, length_cm, width_cm, height_cm, weight_kg, qty, stackable, rotation</span><br/>
            rotation values: <span className="mono">none · yaw_only · all_sides</span> &nbsp;·&nbsp; stackable: <span className="mono">yes · no</span>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn ghost sm" onClick={onClose}>Cancel</button>
          <button className="btn primary sm" disabled={!rawRows} onClick={() => rawRows && onImport(rawRows)}>
            <Ico name="add" size={12} /> Add {rawRows ? rawRows.length : 0} items to library
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// TemplatesPage
// ============================================================
window.TemplatesPage = function TemplatesPage({ onNavigate, onLoadTemplate }) {
  const [confirmId, setConfirmId] = _puS(null);
  const tmpl = window.MOCK_TEMPLATES;

  function useTemplate(t) {
    if (onLoadTemplate) onLoadTemplate(t);
    else onNavigate('editor');
  }

  return (
    <div className="page">
      <PageHeader
        title="Templates"
        subtitle={`${tmpl.length} saved load templates`}
        actions={<button className="btn primary sm"><Ico name="add" size={12} /> New template</button>}
      />
      <div className="page-body wide">
        <div className="card-grid">
          {tmpl.map(t => (
            <div key={t.id} className="card" style={{cursor:'default'}}>
              <div className="card-head">
                <div className="card-glyph" style={{background:t.color}}><Ico name="copy" size={14} /></div>
                <div style={{flex:1}}>
                  <div className="card-title">{t.name}</div>
                  <div className="card-desc">{t.desc}</div>
                </div>
              </div>
              <div className="card-meta">
                <div>Items <div className="v">{t.items}</div></div>
                <div>Pieces <div className="v">{t.qty}</div></div>
                <div>Target util. <div className="v">{(t.utilTarget*100).toFixed(0)}%</div></div>
              </div>
              <div className="card-meta" style={{borderTop:'none',paddingTop:0,marginTop:0}}>
                <div>Space <div className="v" style={{fontSize:10}}>{t.cargoSpace}</div></div>
                <div>Uses <div className="v">{t.uses}</div></div>
                <div>Last used <div className="v" style={{fontSize:10}}>{t.lastUsed}</div></div>
              </div>
              <div className="card-foot" style={{marginTop:6}}>
                {t.tags.map(tag => <span key={tag} className="chip">#{tag}</span>)}
              </div>
              <div style={{marginTop:10,borderTop:'1px solid var(--line-2)',paddingTop:8,display:'flex',gap:6}}>
                <button className="btn primary sm" style={{flex:1,justifyContent:'center'}} onClick={() => useTemplate(t)}>
                  <Ico name="cube3d" size={12} /> Use template
                </button>
                <button className="btn ghost sm"><Ico name="copy" size={11} /></button>
                <button className="btn ghost sm"><Ico name="settings" size={11} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// FleetPage
// ============================================================
window.FleetPage = function FleetPage({ onNavigate }) {
  const groups = {};
  for (const c of window.CARGO_SPACES_PRESETS) {
    if (!groups[c.cat]) groups[c.cat] = [];
    groups[c.cat].push(c);
  }
  return (
    <div className="page">
      <PageHeader
        title="Fleet & cargo spaces"
        subtitle="Available containers, trailers and pallets"
        actions={
          <button className="btn primary sm" onClick={() => onNavigate && onNavigate('editor')}>
            <Ico name="add" size={12} /> Custom space
          </button>
        }
      />
      <div className="page-body wide">
        {Object.entries(groups).map(([cat, list]) => (
          <div key={cat}>
            <div className="h-section"><span>{cat}</span><span className="count">{list.length}</span></div>
            <div className="card-grid">
              {list.map(sp => (
                <div key={sp.id} className="card" style={{cursor:'default'}}>
                  <div className="veh-thumb">{vehSvg(sp.cat)}</div>
                  <div style={{marginTop:6}}>
                    <div className="card-title">{sp.name}</div>
                    <div className="card-desc mono" style={{fontSize:11.5}}>{sp.L} × {sp.W} × {sp.H} cm</div>
                  </div>
                  <div className="card-meta">
                    <div>Volume <div className="v">{((sp.L*sp.W*sp.H)/1e6).toFixed(1)} m³</div></div>
                    <div>Max weight <div className="v">{sp.maxWeight.toLocaleString()} kg</div></div>
                    <div>Axles <div className="v">{sp.axles ? Object.keys(sp.axles).length : '—'}</div></div>
                  </div>
                  <div style={{marginTop:8,borderTop:'1px solid var(--line-2)',paddingTop:8}}>
                    <button className="btn ghost sm" onClick={() => onNavigate && onNavigate('editor')} style={{fontSize:12}}>
                      <Ico name="cube3d" size={11} /> Plan with this space
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

function vehSvg(cat) {
  if (cat==='Container') return (
    <svg viewBox="0 0 180 70" fill="none">
      <rect x="6" y="14" width="168" height="44" rx="2" fill="#3a3733" stroke="#1f1d1a"/>
      <path d="M14 18V54M24 18V54M34 18V54M44 18V54M54 18V54M64 18V54M74 18V54M84 18V54M94 18V54M104 18V54M114 18V54M124 18V54M134 18V54M144 18V54M154 18V54M164 18V54" stroke="#5b5751" strokeWidth="0.5"/>
      <rect x="148" y="20" width="22" height="36" fill="none" stroke="#a8a59b" strokeWidth="0.6"/>
    </svg>
  );
  if (cat==='Semitrailer') return (
    <svg viewBox="0 0 180 70" fill="none">
      <rect x="40" y="10" width="135" height="44" rx="3" fill="#3a3733" stroke="#1f1d1a"/>
      <rect x="4" y="22" width="35" height="22" rx="3" fill="#cf5b58"/>
      <rect x="6" y="26" width="14" height="10" fill="#9aa3b0" rx="1"/>
      <circle cx="18" cy="58" r="6" fill="#1a1a17"/><circle cx="18" cy="58" r="2.5" fill="#5b5751"/>
      <circle cx="60" cy="58" r="6" fill="#1a1a17"/><circle cx="60" cy="58" r="2.5" fill="#5b5751"/>
      <circle cx="140" cy="58" r="6" fill="#1a1a17"/><circle cx="140" cy="58" r="2.5" fill="#5b5751"/>
      <circle cx="158" cy="58" r="6" fill="#1a1a17"/><circle cx="158" cy="58" r="2.5" fill="#5b5751"/>
    </svg>
  );
  if (cat==='Flatbed') return (
    <svg viewBox="0 0 180 70" fill="none">
      <rect x="40" y="34" width="135" height="14" fill="#3a3733" stroke="#1f1d1a"/>
      <rect x="4" y="22" width="35" height="22" rx="3" fill="#4a7bb5"/>
      <rect x="6" y="26" width="14" height="10" fill="#9aa3b0" rx="1"/>
      <circle cx="18" cy="58" r="6" fill="#1a1a17"/><circle cx="18" cy="58" r="2.5" fill="#5b5751"/>
      <circle cx="140" cy="58" r="6" fill="#1a1a17"/><circle cx="140" cy="58" r="2.5" fill="#5b5751"/>
      <circle cx="158" cy="58" r="6" fill="#1a1a17"/><circle cx="158" cy="58" r="2.5" fill="#5b5751"/>
    </svg>
  );
  if (cat==='Box truck'||cat==='Van') return (
    <svg viewBox="0 0 180 70" fill="none">
      <rect x="6" y="14" width="155" height="40" rx="3" fill="#3a3733" stroke="#1f1d1a"/>
      <rect x="118" y="20" width="38" height="28" fill="#9aa3b0" rx="2"/>
      <circle cx="34" cy="58" r="7" fill="#1a1a17"/><circle cx="34" cy="58" r="3" fill="#5b5751"/>
      <circle cx="138" cy="58" r="7" fill="#1a1a17"/><circle cx="138" cy="58" r="3" fill="#5b5751"/>
    </svg>
  );
  if (cat==='Pallet') return (
    <svg viewBox="0 0 180 70" fill="none">
      <g transform="translate(40 10)">
        <rect x="0" y="0" width="100" height="35" fill="#b97a3e" stroke="#7d502a"/>
        <rect x="0" y="35" width="100" height="6" fill="#3a3733"/>
        <path d="M5 41V52M30 41V52M55 41V52M80 41V52" stroke="#3a3733" strokeWidth="3"/>
      </g>
    </svg>
  );
  return <svg viewBox="0 0 180 70"/>;
}

// ============================================================
// HistoryPage
// ============================================================
window.HistoryPage = function HistoryPage({ onOpenPlan }) {
  const delivered = window.MOCK_PLANS.filter(p => p.status === 'delivered');

  function exportCsv() {
    const header = 'Code,Route,Delivered,Container,Owner,Items,Util';
    const rows = delivered.map(p => [p.code,`${p.origin} → ${p.dest}`,p.updatedAt,p.cargoSpace,p.owner,p.items,(p.utilization*100).toFixed(0)+'%'].join(','));
    const csv = [header,...rows].join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='history.csv'; a.click();
  }

  return (
    <div className="page">
      <PageHeader
        title="History"
        subtitle={`${delivered.length} delivered plans`}
        actions={<button className="btn ghost sm" onClick={exportCsv}><Ico name="arrowR" size={13}/> Export CSV</button>}
      />
      <div className="page-body wide">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead>
              <tr><th>Plan</th><th>Route</th><th>Delivered</th><th>Container</th><th>Owner</th><th style={{textAlign:'right'}}>Items</th><th style={{textAlign:'right'}}>Util</th></tr>
            </thead>
            <tbody>
              {delivered.length === 0 && (
                <tr><td colSpan="7" style={{textAlign:'center',color:'var(--muted)',padding:28}}>No delivered plans yet.</td></tr>
              )}
              {delivered.map(p => (
                <tr key={p.id} onClick={() => onOpenPlan(p)}>
                  <td><div className="row-title">{p.code}</div><div className="row-sub">{p.name}</div></td>
                  <td style={{fontSize:12.5}}>{p.origin} <span style={{color:'var(--muted)'}}>→</span> {p.dest}</td>
                  <td style={{fontSize:12}}>{p.updatedAt}</td>
                  <td style={{fontSize:12}}>{p.cargoSpace}</td>
                  <td style={{fontSize:12}}>{p.owner}</td>
                  <td className="num">{p.items}</td>
                  <td className="num"><UtilBar util={p.utilization}/></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// ReportsPage
// ============================================================
window.ReportsPage = function ReportsPage() {
  const util = window.MOCK_UTIL_HISTORY;
  const utilMax = Math.max(...util);
  const spaceMix = [
    {lbl:"40' Dry container",pct:.34,color:'#cf5b58'},
    {lbl:'Semi (3 axles)',pct:.28,color:'#d9a040'},
    {lbl:"20' Dry container",pct:.16,color:'#4f8b6e'},
    {lbl:'Flatbed',pct:.10,color:'#4a7bb5'},
    {lbl:'Box truck',pct:.07,color:'#7c6cb7'},
    {lbl:'Other',pct:.05,color:'#a8a59b'},
  ];
  return (
    <div className="page">
      <PageHeader title="Reports" subtitle="Performance, utilization & cost analytics"
        actions={<button className="btn ghost sm"><Ico name="arrowR" size={13}/> Export report</button>}
      />
      <div className="page-body wide">
        <div className="kpi-grid">
          <Kpi label="Shipments" val="142" unit="this month" delta={0.12}/>
          <Kpi label="Avg utilization" val="84.0" unit="%" delta={0.04}/>
          <Kpi label="Empty miles" val="6.2" unit="%" delta={-0.08}/>
          <Kpi label="On-time delivery" val="96.4" unit="%" delta={0.02}/>
        </div>
        <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:12}}>
          <div className="chart-card">
            <div className="chart-card-head">
              <div><div className="chart-card-title">Utilization trend</div><div className="chart-card-sub">12 weeks · weighted avg</div></div>
            </div>
            <div className="chart-bars">
              {util.map((v,i) => <div key={i} className="chart-bar" style={{height:(v/utilMax*100)+'%'}} title={`${(v*100).toFixed(0)}%`}/>)}
            </div>
          </div>
          <div className="chart-card">
            <div className="chart-card-head">
              <div><div className="chart-card-title">Cargo space mix</div><div className="chart-card-sub">Past month, by usage</div></div>
            </div>
            <div style={{display:'flex',flexDirection:'column',gap:8,marginTop:4}}>
              {spaceMix.map((r,i) => (
                <div key={i} style={{display:'flex',alignItems:'center',gap:8,fontSize:12}}>
                  <span style={{width:10,height:10,borderRadius:3,background:r.color,flexShrink:0}}/>
                  <span style={{flex:1}}>{r.lbl}</span>
                  <div style={{width:90,height:4,background:'var(--line)',borderRadius:2,overflow:'hidden'}}>
                    <div style={{width:(r.pct*100)+'%',height:'100%',background:r.color}}/>
                  </div>
                  <span className="mono" style={{width:34,textAlign:'right',fontSize:11,color:'var(--muted)'}}>{(r.pct*100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div style={{marginTop:12}} className="chart-card">
          <div className="chart-card-head">
            <div><div className="chart-card-title">Plans by status</div><div className="chart-card-sub">Current month</div></div>
          </div>
          <div style={{display:'flex',gap:12,flexWrap:'wrap',marginTop:8}}>
            {[['draft','Draft',1],['planning','Planning',2],['loaded','Loaded',1],['in-transit','In transit',2],['delivered','Delivered',2]].map(([s,l,n])=>(
              <div key={s} style={{flex:'1 1 80px',textAlign:'center',padding:'10px 8px',borderRadius:8,background:'var(--panel-2)',boxShadow:'inset 0 0 0 1px var(--line-2)'}}>
                <StatusBadge status={s}/>
                <div style={{fontSize:24,fontWeight:600,marginTop:6,fontFamily:'Geist Mono'}}>{n}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================
// TeamPage
// ============================================================
window.TeamPage = function TeamPage() {
  const [inviteOpen, setInviteOpen] = _puS(false);
  const [team, setTeam] = _puS([...window.MOCK_TEAM]);

  function handleInvite(member) {
    const newMember = { ...member, id:'u'+Date.now(), initials:initials(member.name), color:stringColor(member.name), online:false };
    window.MOCK_TEAM.push(newMember);
    setTeam(prev => [...prev, newMember]);
    setInviteOpen(false);
  }

  return (
    <div className="page">
      <PageHeader title="Team" subtitle={`${team.length} members`}
        actions={<button className="btn primary sm" onClick={() => setInviteOpen(true)}><Ico name="add" size={12}/> Invite member</button>}
      />
      <div className="page-body wide">
        <div className="tbl-wrap">
          <table className="tbl">
            <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th></th></tr></thead>
            <tbody>
              {team.map(u => (
                <tr key={u.id}>
                  <td>
                    <span style={{display:'inline-flex',alignItems:'center',gap:8}}>
                      <span className="user-avatar" style={{background:u.color,width:26,height:26,fontSize:11}}>{u.initials}</span>
                      <span className="row-title">{u.name}</span>
                    </span>
                  </td>
                  <td style={{fontSize:12.5}}>{u.email}</td>
                  <td><span className="chip">{u.role}</span></td>
                  <td>
                    <span style={{display:'inline-flex',alignItems:'center',gap:6,fontSize:12,color:u.online?'oklch(0.5 0.12 150)':'var(--muted)'}}>
                      <span style={{width:7,height:7,borderRadius:'50%',background:u.online?'oklch(0.6 0.14 150)':'var(--muted-2)'}}/>
                      {u.online?'Online':'Offline'}
                    </span>
                  </td>
                  <td style={{textAlign:'right'}}>
                    <button className="btn ghost sm"><Ico name="settings" size={11}/></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {inviteOpen && <InviteModal onClose={() => setInviteOpen(false)} onInvite={handleInvite} />}
    </div>
  );
};

function InviteModal({ onClose, onInvite }) {
  const [form, setForm] = _puS({ name:'', email:'', role:'Load Planner' });
  const set = (k,v) => setForm(f=>({...f,[k]:v}));
  const roles = ['Load Planner','Dispatcher','Senior Planner','Driver','Warehouse','External'];

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) return;
    onInvite(form);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()} style={{width:400}}>
        <div className="modal-head"><h2>Invite team member</h2><p>They will receive an email invitation to join this workspace.</p></div>
        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            <div className="field"><label>Full name *</label>
              <input className="input" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="Jana Doležalová" required autoFocus/>
            </div>
            <div className="field"><label>Email address *</label>
              <input className="input" type="email" value={form.email} onChange={e=>set('email',e.target.value)} placeholder="jana@company.com" required/>
            </div>
            <div className="field"><label>Role</label>
              <select className="input" value={form.role} onChange={e=>set('role',e.target.value)}>
                {roles.map(r=><option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="modal-foot">
            <button type="button" className="btn ghost sm" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary sm"><Ico name="share" size={12}/> Send invite</button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ============================================================
// SettingsPage
// ============================================================
window.SettingsPage = function SettingsPage() {
  const [uomLen, setUomLen] = _puS('cm');
  const [uomWt, setUomWt] = _puS('kg');
  const [notifyEmail, setNotifyEmail] = _puS(true);
  const [notifyPush, setNotifyPush] = _puS(false);
  const [autoSave, setAutoSave] = _puS(true);
  const [integrations, setIntegrations] = _puS({ sap:true, excel:true, slack:false, zapier:false });
  const [apiKeyCopied, setApiKeyCopied] = _puS(false);
  const [deleteConfirm, setDeleteConfirm] = _puS(false);

  function toggleIntegration(key) {
    setIntegrations(prev => ({...prev, [key]: !prev[key]}));
  }
  function copyApiKey() {
    navigator.clipboard && navigator.clipboard.writeText('clp_8a3f1c9d2b7e4f0a8c6d3e5b9f2a1d4e7c8b0f3a2e6d9c1b4f7a0e3d6c9b2');
    setApiKeyCopied(true); setTimeout(() => setApiKeyCopied(false), 1500);
  }
  function handleDelete() {
    if (!deleteConfirm) { setDeleteConfirm(true); return; }
    alert('In a production system this would delete the workspace. (Demo — no data deleted.)');
    setDeleteConfirm(false);
  }

  const intRows = [
    { key:'sap', name:'SAP S/4HANA', desc:'Pull pending cargo orders from ERP' },
    { key:'excel', name:'Microsoft Excel', desc:'Import/export load plans as .xlsx' },
    { key:'slack', name:'Slack', desc:'Notify channels on plan status changes' },
    { key:'zapier', name:'Zapier', desc:'Trigger automated workflows from events' },
  ];

  return (
    <div className="page">
      <PageHeader title="Settings" subtitle="Workspace preferences & integrations"/>
      <div className="page-body" style={{maxWidth:720}}>
        <div className="h-section">Units of measurement</div>
        <div className="card" style={{cursor:'default'}}>
          <SettingRow label="Length unit" desc="Used for cargo dimensions">
            <select className="uom-select" value={uomLen} onChange={e=>setUomLen(e.target.value)} style={{minWidth:90}}>
              <option value="mm">mm</option><option value="cm">cm</option><option value="m">m</option>
              <option value="in">inches</option><option value="yd">yards</option>
            </select>
          </SettingRow>
          <SettingRow label="Weight unit" desc="Used for cargo and axle loads">
            <select className="uom-select" value={uomWt} onChange={e=>setUomWt(e.target.value)} style={{minWidth:100}}>
              <option value="kg">kilograms</option><option value="lb">pounds</option>
            </select>
          </SettingRow>
        </div>

        <div className="h-section">Notifications</div>
        <div className="card" style={{cursor:'default'}}>
          <SettingRow label="Email alerts" desc="Receive a summary when a plan changes status">
            <window.Toggle on={notifyEmail} onChange={setNotifyEmail}/>
          </SettingRow>
          <SettingRow label="Push notifications" desc="Browser-level pings for urgent items">
            <window.Toggle on={notifyPush} onChange={setNotifyPush}/>
          </SettingRow>
          <SettingRow label="Auto-save plans" desc="Save automatically on every change">
            <window.Toggle on={autoSave} onChange={setAutoSave}/>
          </SettingRow>
        </div>

        <div className="h-section">Integrations</div>
        <div className="card" style={{cursor:'default'}}>
          {intRows.map(({key,name,desc}) => (
            <SettingRow key={key} label={name} desc={desc}>
              {integrations[key]
                ? <><span className="status delivered"><span className="dot"/>Connected</span>
                    <button className="btn ghost sm" onClick={() => toggleIntegration(key)}>Disconnect</button></>
                : <button className="btn sm" onClick={() => toggleIntegration(key)}>Connect</button>}
            </SettingRow>
          ))}
        </div>

        <div className="h-section">API access</div>
        <div className="card" style={{cursor:'default'}}>
          <SettingRow label="API key" desc="Use to call the Cargo Load Planner API">
            <span className="mono" style={{fontSize:11.5,color:'var(--ink-2)',background:'var(--bg-2)',padding:'4px 8px',borderRadius:6}}>clp_8a3f…e421</span>
            <button className="btn sm ghost" style={{marginLeft:6}} onClick={copyApiKey}>
              <Ico name="copy" size={11}/> {apiKeyCopied ? 'Copied!' : 'Copy'}
            </button>
          </SettingRow>
          <SettingRow label="Webhook URL" desc="Where to POST plan events">
            <span className="mono" style={{fontSize:11.5,color:'var(--ink-2)'}}>https://hooks.acme/clp</span>
          </SettingRow>
        </div>

        <div className="h-section">Danger zone</div>
        <div className="card" style={{cursor:'default',boxShadow:'inset 0 0 0 1px oklch(0.85 0.05 25)'}}>
          <SettingRow label="Delete workspace" desc={deleteConfirm ? '⚠ Click again to confirm — this cannot be undone.' : 'Permanently remove all plans and team members'}>
            <button className="btn sm" onClick={handleDelete}
              style={{background: deleteConfirm ? 'var(--bad)' : undefined, color: deleteConfirm ? '#fff' : undefined}}>
              {deleteConfirm ? 'Confirm delete' : 'Delete…'}
            </button>
            {deleteConfirm && <button className="btn ghost sm" onClick={() => setDeleteConfirm(false)}>Cancel</button>}
          </SettingRow>
        </div>
      </div>
    </div>
  );
};

function SettingRow({ label, desc, children }) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:12,padding:'10px 4px',borderBottom:'1px solid var(--line-2)'}}>
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontSize:13,fontWeight:500}}>{label}</div>
        <div style={{fontSize:11.5,color:'var(--muted)',marginTop:1}}>{desc}</div>
      </div>
      <div style={{display:'flex',alignItems:'center',gap:6,flexShrink:0}}>{children}</div>
    </div>
  );
}
