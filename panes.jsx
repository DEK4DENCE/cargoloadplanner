/* TopBar, LeftPane, CenterPane, RightPane, modals.
   All UI panes for the Cargo Load Planner.
   Globals expected on window: Ico, Toggle, Viewer3D
*/

const { useState: useS, useEffect: useE, useRef: useR, useMemo: useM, useCallback: useCB } = React;
const { Ico, Toggle, Viewer3D, Menu } = window;

// ---------- TopBar ----------
function TopBar({
  planName, setPlanName, container,
  onShare, onImport, onNewPlan, onSavePlan, onLoadPlan, onExportCsv,
  recentPlans = [],
  viewMode, setViewMode, multiContainer, containerCount,
  showLabels, setShowLabels, showCM, setShowCM, showGrid, setShowGrid,
  showGuide, setShowGuide,
  onShortcuts,
}) {
  const isMac = typeof navigator !== 'undefined' && /Mac/.test(navigator.platform);
  const mod = isMac ? '\u2318' : 'Ctrl';
  return (
    <div className="topbar" data-screen-label="Top bar">
      <div className="brand">
        <div className="brand-mark"></div>
        <span>Cargo Load Planner</span>
      </div>

      <Menu align="left" width={220}
        trigger={(open) => <button className={"menu-trigger" + (open ? " open" : "")}>File <Ico name="chevronDown" size={10} /></button>}
        items={[
          { label: 'New plan', icon: 'add', kbd: `${mod}\u00A0N`, onClick: onNewPlan },
          { label: 'Save plan', icon: 'save', kbd: `${mod}\u00A0S`, onClick: onSavePlan },
          { divider: true },
          recentPlans.length ? { header: 'Recent plans' } : null,
          ...(recentPlans.length ? recentPlans.slice(0, 5).map(p => ({
            label: p.name, icon: 'plan', onClick: () => onLoadPlan(p.id),
          })) : []),
          recentPlans.length ? { divider: true } : null,
          { label: 'Import from Excel…', icon: 'excel', kbd: `${mod}\u00A0I`, onClick: onImport },
          { label: 'Export to CSV', icon: 'arrowR', onClick: onExportCsv },
          { divider: true },
          { label: 'Print plan', icon: 'print', kbd: `${mod}\u00A0P`, onClick: () => window.print() },
          { label: 'Share…', icon: 'share', onClick: onShare },
        ].filter(Boolean)}
      />

      <Menu align="left" width={220}
        trigger={(open) => <button className={"menu-trigger" + (open ? " open" : "")}>View <Ico name="chevronDown" size={10} /></button>}
        items={[
          { label: 'Show labels', icon: showLabels ? 'check' : null, checked: showLabels, kbd: 'L', onClick: () => setShowLabels(!showLabels), keepOpen: true },
          { label: 'Center of mass', icon: showCM ? 'check' : null, checked: showCM, kbd: 'C', onClick: () => setShowCM(!showCM), keepOpen: true },
          { label: 'Floor grid', icon: showGrid ? 'check' : null, checked: showGrid, kbd: 'G', onClick: () => setShowGrid(!showGrid), keepOpen: true },
          { divider: true },
          { label: 'Loading guide', icon: showGuide ? 'check' : null, checked: showGuide, kbd: 'I', onClick: () => setShowGuide(!showGuide), keepOpen: true },
          { divider: true },
          { label: 'Single container view', checked: viewMode === 'single', onClick: () => setViewMode('single'), keepOpen: true },
          { label: 'All containers (fly through)', checked: viewMode === 'all', disabled: !(multiContainer && containerCount > 1), onClick: () => setViewMode('all'), keepOpen: true },
        ]}
      />

      <Menu align="left" width={220}
        trigger={(open) => <button className={"menu-trigger" + (open ? " open" : "")}>Help <Ico name="chevronDown" size={10} /></button>}
        items={[
          { label: 'Keyboard shortcuts', icon: 'bolt', kbd: '?', onClick: onShortcuts },
          { label: 'About Cargo Load Planner', icon: 'box', onClick: () => alert('Cargo Load Planner \u2014 a modern, browser-based 3D load planning tool.') },
        ]}
      />

      <div className="crumbs" style={{ marginLeft: 8 }}>
        <span className="sep">/</span>
        <div className="plan-name">
          <input value={planName} onChange={e => setPlanName(e.target.value)} />
        </div>
        <span className="sep">·</span>
        <span className="chip"><Ico name={container.cat === 'Pallet' ? 'pallet' : container.cat === 'Flatbed' ? 'flatbed' : container.cat === 'Container' ? 'container' : 'truck'} size={12} />{container.name}</span>
      </div>
      <div className="topbar-spacer"></div>
      <button className="btn ghost sm" onClick={onSavePlan} title={`Save plan (${mod}\u00A0S)`}>
        <Ico name="save" size={14} /> Save
      </button>
      <button className="btn primary sm" onClick={onShare}>
        <Ico name="share" size={13} /> Share
      </button>
    </div>
  );
}

// ---------- LeftPane ----------
function LeftPane({
  groups, items,
  selectedItemId, setSelectedItemId,
  editingItem, setEditingItem,
  updateItem, deleteItem, duplicateItem, addItem,
  addGroup, updateGroup, deleteGroup,
  hiddenIds, toggleHidden,
  uomLen, setUomLen, uomWt, setUomWt,
  reorderItem,
}) {
  const dragSrcRef = useR(null);
  const [search, setSearch] = useS('');
  const totalQty = items.reduce((s, it) => s + (it.qty || 0), 0);
  const totalWeight = items.reduce((s, it) => s + (it.weight || 0) * (it.qty || 0), 0);
  const totalVol = items.reduce((s, it) => s + (it.L * it.W * it.H * it.qty), 0);
  const q = search.trim().toLowerCase();
  const filterItem = it => !q || it.name.toLowerCase().includes(q) || (it.sku || '').toLowerCase().includes(q);
  const filteredCount = items.filter(filterItem).length;
  return (
    <div className="pane left" data-screen-label="Items">
      <div className="section" style={{ paddingBottom: 10 }}>
        <h3>
          <span>Cargo Items</span>
          <span className="count">{items.length} sku · {totalQty} pcs</span>
        </h3>
        <div className="search-bar">
          <span className="ico-search"><Ico name="target" size={12} /></span>
          <input className="input" placeholder="Search items or SKU…" value={search}
            onChange={e => setSearch(e.target.value)} />
          {search && (
            <button className="clear" onClick={() => setSearch('')}><Ico name="x" size={10} /></button>
          )}
        </div>
        <div style={{ display: 'flex', gap: 6, fontSize: 11 }}>
          <div className="chip">{(totalWeight).toLocaleString()} kg</div>
          <div className="chip">{(totalVol / 1e6).toFixed(2)} m³</div>
          <div style={{ flex: 1 }}></div>
          <select className="uom-select" value={uomLen} onChange={e => setUomLen(e.target.value)}>
            <option value="mm">mm</option><option value="cm">cm</option><option value="m">m</option>
            <option value="in">in</option><option value="yd">yd</option>
          </select>
          <select className="uom-select" value={uomWt} onChange={e => setUomWt(e.target.value)}>
            <option value="kg">kg</option><option value="lb">lb</option>
          </select>
        </div>
        {q && (
          <div style={{ marginTop: 6, fontSize: 11, color: 'var(--muted)' }}>
            {filteredCount} match{filteredCount === 1 ? '' : 'es'} for “{search}”
          </div>
        )}
      </div>

      <div style={{ flex: 1, overflowY: 'auto' }}>
        {groups.map(group => {
          const groupItems = items.filter(i => i.group === group.id && filterItem(i));
          if (q && groupItems.length === 0) return null;
          return (
            <GroupBlock
              key={group.id} group={group} groupItems={groupItems} allGroups={groups}
              onUpdateGroup={updateGroup} onDeleteGroup={deleteGroup}
              selectedItemId={selectedItemId} setSelectedItemId={setSelectedItemId}
              editingItem={editingItem} setEditingItem={setEditingItem}
              updateItem={updateItem} deleteItem={deleteItem} duplicateItem={duplicateItem}
              hiddenIds={hiddenIds} toggleHidden={toggleHidden}
              uomLen={uomLen} uomWt={uomWt}
              dragSrcRef={dragSrcRef} reorderItem={reorderItem}
            />
          );
        })}
        <div style={{ padding: '10px 16px 18px' }} className="add-row">
          <button onClick={addItem}><Ico name="add" size={12} /> Add item</button>
          <button onClick={addGroup}><Ico name="folder" size={12} /> Add group</button>
        </div>
      </div>
    </div>
  );
}

function GroupBlock({
  group, groupItems, allGroups,
  onUpdateGroup, onDeleteGroup,
  selectedItemId, setSelectedItemId,
  editingItem, setEditingItem,
  updateItem, deleteItem, duplicateItem,
  hiddenIds, toggleHidden,
  uomLen, uomWt,
  dragSrcRef, reorderItem,
}) {
  const [collapsed, setCollapsed] = useS(false);
  const [editingName, setEditingName] = useS(false);
  const [dragOverId, setDragOverId] = useS(null);
  const qty = groupItems.reduce((s, i) => s + i.qty, 0);

  function onDragStart(itemId) { if (dragSrcRef) dragSrcRef.current = { itemId, fromGroup: group.id }; }
  function onDragOver(e, itemId) { e.preventDefault(); setDragOverId(itemId); }
  function onDragLeave() { setDragOverId(null); }
  function onDrop(e, insertBeforeId) {
    e.preventDefault(); setDragOverId(null);
    if (!dragSrcRef?.current || !reorderItem) return;
    const { itemId } = dragSrcRef.current;
    if (itemId === insertBeforeId) return;
    reorderItem(itemId, group.id, insertBeforeId || null);
    dragSrcRef.current = null;
  }
  function onDropGroup(e) {
    e.preventDefault(); setDragOverId(null);
    if (!dragSrcRef?.current || !reorderItem) return;
    reorderItem(dragSrcRef.current.itemId, group.id, null);
    dragSrcRef.current = null;
  }
  return (
    <div style={{ borderBottom: '1px solid var(--line)' }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px',
        background: 'var(--panel-2)', borderBottom: '1px solid var(--line-2)',
        position: 'sticky', top: 0, zIndex: 2,
      }}>
        <button className="btn ghost icon" style={{ width: 18, height: 18, padding: 0, color: 'var(--muted)' }}
          onClick={() => setCollapsed(c => !c)}>
          <Ico name={collapsed ? 'chevronRight' : 'chevronDown'} size={12} />
        </button>
        <div className="swatch" style={{ background: group.color }}></div>
        {editingName ? (
          <input className="input" style={{ padding: '3px 6px', fontSize: 12, flex: 1 }}
            value={group.name} autoFocus onBlur={() => setEditingName(false)}
            onKeyDown={e => { if (e.key === 'Enter') setEditingName(false); }}
            onChange={e => onUpdateGroup(group.id, { name: e.target.value })} />
        ) : (
          <div onDoubleClick={() => setEditingName(true)} style={{ flex: 1, fontSize: 12, fontWeight: 600, letterSpacing: '0.01em' }}>
            {group.name}
          </div>
        )}
        <span className="mono" style={{ fontSize: 11, color: 'var(--muted)' }}>{qty} pcs</span>
        {allGroups.length > 1 && (
          <button className="btn ghost icon" style={{ width: 20, height: 20, padding: 0, color: 'var(--muted)' }}
            onClick={() => onDeleteGroup(group.id)} title="Delete group">
            <Ico name="x" size={10} />
          </button>
        )}
      </div>
      {!collapsed && (
        <div style={{ padding: '8px 12px 4px', display: 'flex', flexDirection: 'column', gap: 5 }}
          onDragOver={e => { e.preventDefault(); }}
          onDrop={onDropGroup}>
          {groupItems.map(item => (
            <React.Fragment key={item.id}>
              <div
                draggable
                onDragStart={() => onDragStart(item.id)}
                onDragOver={e => onDragOver(e, item.id)}
                onDragLeave={onDragLeave}
                onDrop={e => onDrop(e, item.id)}
                style={{
                  borderTop: dragOverId === item.id ? '2px solid var(--accent)' : '2px solid transparent',
                  borderRadius: 2,
                  cursor: 'grab',
                }}>
                <ItemRow
                  item={item}
                  hidden={hiddenIds.has(item.id)}
                  onToggleHide={() => toggleHidden(item.id)}
                  onSelect={() => setSelectedItemId(item.id)}
                  onEdit={() => setEditingItem(editingItem === item.id ? null : item.id)}
                  onDelete={() => deleteItem(item.id)}
                  onDup={() => duplicateItem(item.id)}
                  active={selectedItemId === item.id || editingItem === item.id}
                  uomLen={uomLen}
                  isNew={item.isNew}
                />
              </div>
              {editingItem === item.id && (
                <ItemEditor
                  item={item}
                  groups={allGroups}
                  onChange={(patch) => updateItem(item.id, patch)}
                  onClose={() => setEditingItem(null)}
                  uomLen={uomLen} uomWt={uomWt}
                />
              )}
            </React.Fragment>
          ))}
          {groupItems.length === 0 && (
            <div style={{ color: 'var(--muted)', fontSize: 11, padding: '6px 4px', fontStyle: 'italic' }}
              onDragOver={e=>e.preventDefault()} onDrop={onDropGroup}>
              Drop items here or use Add item below
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ItemRow({ item, hidden, onToggleHide, onSelect, onEdit, onDelete, onDup, active, uomLen, isNew }) {
  return (
    <div className={"product-card " + (active ? "active " : "") + (hidden ? "hidden-prod" : "")}
      onClick={onSelect}
      style={isNew ? { boxShadow: 'inset 0 0 0 1.5px #e85d04, inset 2px 0 0 #e85d04' } : {}}>
      <div className="swatch" style={{ background: item.color }}></div>
      <div>
        <div className="name">
          <span style={{ display: 'inline-block', width: 18, color: 'var(--muted)', fontFamily: 'Geist Mono', fontSize: 10 }}>
            {item.sku}
          </span>
          {item.name}
          {isNew && <span style={{ marginLeft: 5, fontSize: 9, fontWeight: 700, color: '#e85d04', background: 'oklch(0.96 0.05 40)', padding: '1px 5px', borderRadius: 3 }}>NEW</span>}
        </div>
        <div className="dims">
          {item.L}×{item.W}×{item.H} {uomLen} · {item.weight} kg
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span className="qty">{item.qty} pcs</span>
        <div className="actions">
          <button className="btn ghost icon" style={{ width: 22, height: 22 }}
            onClick={(e) => { e.stopPropagation(); onToggleHide(); }} title={hidden ? 'Show' : 'Hide'}>
            <Ico name={hidden ? 'eyeOff' : 'eye'} size={12} />
          </button>
          <button className="btn ghost icon" style={{ width: 22, height: 22 }}
            onClick={(e) => { e.stopPropagation(); onEdit(); }} title="Edit">
            <Ico name="settings" size={12} />
          </button>
        </div>
      </div>
    </div>
  );
}

function ItemEditor({ item, groups, onChange, onClose, uomLen, uomWt }) {
  return (
    <div style={{
      background: 'var(--panel)', border: '1px solid var(--line)', borderRadius: 10,
      padding: 12, marginTop: 4, marginBottom: 4, boxShadow: 'var(--shadow-sm)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <input className="input" style={{ flex: 1, fontSize: 13, fontWeight: 500 }}
          value={item.name} onChange={e => onChange({ name: e.target.value })} />
        <input className="input" style={{ width: 40, fontFamily: 'Geist Mono', textAlign: 'center', fontSize: 11 }}
          value={item.sku} onChange={e => onChange({ sku: e.target.value })} maxLength={3} />
      </div>

      <div className="field">
        <label>Dimensions (L × W × H, {uomLen})</label>
        <div className="dim-grid">
          <input className="input mono" type="number" value={item.L}
            onChange={e => onChange({ L: parseFloat(e.target.value) || 0 })} />
          <input className="input mono" type="number" value={item.W}
            onChange={e => onChange({ W: parseFloat(e.target.value) || 0 })} />
          <input className="input mono" type="number" value={item.H}
            onChange={e => onChange({ H: parseFloat(e.target.value) || 0 })} />
          <div className="uom-select" style={{ pointerEvents: 'none', opacity: 0.7 }}>{uomLen}</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <div className="field">
          <label>Weight ({uomWt} / pc)</label>
          <input className="input mono" type="number" value={item.weight}
            onChange={e => onChange({ weight: parseFloat(e.target.value) || 0 })} />
        </div>
        <div className="field">
          <label>Quantity</label>
          <input className="input mono" type="number" value={item.qty}
            onChange={e => onChange({ qty: parseInt(e.target.value) || 0 })} />
        </div>
      </div>

      <div className="field">
        <label>Group</label>
        <select className="input" value={item.group} onChange={e => onChange({ group: e.target.value })}>
          {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
        </select>
      </div>

      <div className="field">
        <label>Color</label>
        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
          {['#cf5b58', '#d9a040', '#4f8b6e', '#4a7bb5', '#b86d8a', '#7c6cb7', '#5e8d8c', '#b97a3e', '#6a8d4a', '#8c5db8'].map(c => (
            <button key={c} onClick={() => onChange({ color: c })}
              style={{
                width: 20, height: 20, borderRadius: 5, background: c,
                boxShadow: item.color === c ? '0 0 0 2px var(--ink)' : 'inset 0 0 0 1px rgba(0,0,0,0.1)',
              }} />
          ))}
        </div>
      </div>

      <div className="field">
        <label>Allowed rotations</label>
        <div className="tilt-grid">
          <button className={"tilt-opt " + (item.tilt.rotate ? "on" : "")}
            onClick={() => onChange({ tilt: { ...item.tilt, rotate: !item.tilt.rotate } })}>
            <svg className="tilt-ico" width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="5" y="8" width="12" height="8" stroke="currentColor" strokeWidth="1.3" rx="1" />
              <path d="M11 3v4M11 19v-2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              <path d="M8 4l3-1 3 1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" fill="none" />
            </svg>
            Rotate
          </button>
          <button className={"tilt-opt " + (item.tilt.tiltX ? "on" : "")}
            onClick={() => onChange({ tilt: { ...item.tilt, tiltX: !item.tilt.tiltX } })}>
            <svg className="tilt-ico" width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="3" y="9" width="8" height="6" stroke="currentColor" strokeWidth="1.3" rx="1" />
              <rect x="14" y="5" width="6" height="14" stroke="currentColor" strokeWidth="1.3" rx="1" strokeDasharray="2 2" />
              <path d="M11 12l3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            Tilt X
          </button>
          <button className={"tilt-opt " + (item.tilt.tiltY ? "on" : "")}
            onClick={() => onChange({ tilt: { ...item.tilt, tiltY: !item.tilt.tiltY } })}>
            <svg className="tilt-ico" width="22" height="22" viewBox="0 0 22 22" fill="none">
              <rect x="3" y="9" width="8" height="6" stroke="currentColor" strokeWidth="1.3" rx="1" />
              <rect x="13" y="11" width="6" height="6" stroke="currentColor" strokeWidth="1.3" rx="1" strokeDasharray="2 2" />
              <path d="M11 12l2 1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            Tilt Y
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '4px 0' }}>
        <Toggle on={item.noStack} onChange={(v) => onChange({ noStack: v })} label="Do not stack on top" />
      </div>

      <div style={{ display: 'flex', gap: 6, marginTop: 12, paddingTop: 10, borderTop: '1px solid var(--line-2)' }}>
        <button className="btn sm" onClick={() => onClose()}><Ico name="check" size={11} /> Done</button>
        <div style={{ flex: 1 }}></div>
        <button className="btn ghost sm" onClick={() => onClose()} title="Duplicate"
          style={{ color: 'var(--muted)' }}>
          <Ico name="trash" size={11} /> Delete
        </button>
      </div>
    </div>
  );
}

// ---------- CenterPane ----------
function CenterPane({
  container, placements, hiddenIds, visibleStep, showLabels, showCM, cmPoint, showGrid,
  items, groups, hoverInfo, setHoverInfo, viewerRef,
  activeContainer, totalSteps, isPlaying, setIsPlaying, startPlayback, jumpStep,
  toggleHidden,
  showLabelsCtrl, showCMCtrl, showGridCtrl,
  resultContainers, activeContainerIdx, setActiveContainerIdx,
  viewMode, frames,
}) {
  const isAll = viewMode === 'all' && frames && frames.length > 1;
  const itemCounts = useM(() => {
    const map = new Map();
    const ps = isAll ? frames.flatMap(f => f.placements) : placements;
    for (const p of ps) {
      const c = map.get(p.itemId) || { count: 0, item: items.find(i => i.id === p.itemId) };
      c.count++;
      map.set(p.itemId, c);
    }
    return map;
  }, [placements, items, frames, isAll]);

  return (
    <div className="pane center" data-screen-label="3D Viewer">
      {resultContainers.length > 1 && !isAll && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, zIndex: 5,
          display: 'flex', gap: 4, padding: '8px 12px', background: 'rgba(244,243,239,0.85)',
          backdropFilter: 'blur(20px)', borderBottom: '1px solid var(--line)',
        }}>
          {resultContainers.map((c, i) => (
            <button key={i}
              className={"btn sm " + (i === activeContainerIdx ? "primary" : "ghost")}
              onClick={() => setActiveContainerIdx(i)}>
              Container {i + 1}
              <span className="mono" style={{ marginLeft: 6, opacity: 0.7, fontSize: 11 }}>
                {(c.volFill * 100).toFixed(0)}%
              </span>
            </button>
          ))}
        </div>
      )}

      <Viewer3D
        ref={viewerRef}
        container={isAll ? null : container}
        placements={isAll ? [] : placements}
        frames={isAll ? frames : null}
        hiddenIds={hiddenIds}
        visibleStep={visibleStep}
        showLabels={showLabels}
        showCM={showCM && !isAll}
        cmPoint={cmPoint}
        showGrid={showGrid}
        onHover={setHoverInfo}
      />

      {(!isAll && placements.length === 0) && (
        <div className="empty-load">
          <Ico name="cube3d" size={28} />
          <div>No items to pack — add items on the left.</div>
        </div>
      )}

      {/* floating camera toolbar */}
      <div className="toolbar-floating">
        <button className="tool-btn" title="Isometric view (1)"
          onClick={() => viewerRef.current && viewerRef.current.setCamera('iso')}>
          <Ico name="cube3d" size={13} /> Iso
        </button>
        <button className="tool-btn" title="Top view (2)"
          onClick={() => viewerRef.current && viewerRef.current.setCamera('top')}>
          Top
        </button>
        <button className="tool-btn" title="Side view (3)"
          onClick={() => viewerRef.current && viewerRef.current.setCamera('side')}>
          Side
        </button>
        <button className="tool-btn" title="Front view (4)"
          onClick={() => viewerRef.current && viewerRef.current.setCamera('front')}>
          Front
        </button>
        <div style={{ width: 1, background: 'var(--line)', margin: '4px 4px' }}></div>
        <button className={"tool-btn " + (showLabelsCtrl.value ? "on" : "")}
          onClick={() => showLabelsCtrl.set(!showLabelsCtrl.value)} title="Toggle labels (L)">
          <Ico name="link" size={13} /> Labels
        </button>
        <button className={"tool-btn " + (showCMCtrl.value ? "on" : "")}
          onClick={() => showCMCtrl.set(!showCMCtrl.value)} title="Center of mass (C)">
          <Ico name="target" size={13} /> CoM
        </button>
      </div>

      {/* Container mini-list when in all-mode */}
      {isAll && (
        <div className="viewer-corner-tl" style={{ minWidth: 200 }}>
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            All containers · {frames.length}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {frames.map((f, i) => (
              <button key={i} className={"container-mini " + (i === activeContainerIdx ? "active" : "")}
                onClick={() => { setActiveContainerIdx(i); viewerRef.current && viewerRef.current.flyToFrame(i); }}>
                <Ico name="container" size={12} />
                <span className="nm">{f.label}</span>
                <span className="pct">{(f.volFill * 100).toFixed(0)}%</span>
              </button>
            ))}
            <button className="btn ghost sm" style={{ marginTop: 4, justifyContent: 'center' }}
              onClick={() => viewerRef.current && viewerRef.current.setCamera('iso')}>
              <Ico name="cube3d" size={11} /> Frame all
            </button>
          </div>
        </div>
      )}

      {/* Loaded items legend - single mode */}
      {!isAll && itemCounts.size > 0 && (
        <div className="viewer-corner-tl">
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 6 }}>
            Loaded · {placements.length}
          </div>
          <div className="legend">
            {[...itemCounts.entries()].map(([id, { count, item }]) => (
              <div key={id} className={"legend-item " + (hiddenIds.has(id) ? "off" : "")}
                onClick={() => toggleHidden(id)}>
                <div className="swatch" style={{ background: item ? item.color : '#888' }}></div>
                <div className="ln">{item ? item.name : id}</div>
                <div className="cnt">{count}/{item ? item.qty : '?'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Container info top-right - single mode */}
      {!isAll && (
        <div className="viewer-corner-tr">
          <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--muted)', letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 4 }}>
            {container.cat} · {container.name}
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--ink-2)' }}>
            {container.L} × {container.W} × {container.H} cm
          </div>
          {activeContainer && (
            <div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 11 }}>
              <div>
                <div style={{ color: 'var(--muted)', fontSize: 10 }}>VOLUME</div>
                <div className="mono" style={{ fontWeight: 500 }}>{(activeContainer.volFill * 100).toFixed(1)}%</div>
              </div>
              <div>
                <div style={{ color: 'var(--muted)', fontSize: 10 }}>WEIGHT</div>
                <div className="mono" style={{ fontWeight: 500 }}>{(activeContainer.weightFill * 100).toFixed(1)}%</div>
              </div>
              <div>
                <div style={{ color: 'var(--muted)', fontSize: 10 }}>ITEMS</div>
                <div className="mono" style={{ fontWeight: 500 }}>{activeContainer.items}</div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Fly hint bottom-right */}
      <div className="fly-hint">
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> fly <span className="x">·</span>
        <kbd>Q</kbd><kbd>E</kbd> up/down <span className="x">·</span>
        <kbd>⇧</kbd>+drag pan <span className="x">·</span> scroll zoom
      </div>

      {/* hover inspector */}
      {hoverInfo && hoverInfo.placement && (
        <div className="inspect" style={{ left: hoverInfo.screen.x, top: hoverInfo.screen.y }}>
          <div className="iname">
            <span style={{ color: '#fff', opacity: 0.6, marginRight: 6, fontFamily: 'Geist Mono', fontSize: 10 }}>{hoverInfo.placement.sku}</span>
            {hoverInfo.placement.name}
          </div>
          <div><span className="ikey">size</span>{Math.round(hoverInfo.placement.dx)}×{Math.round(hoverInfo.placement.dy)}×{Math.round(hoverInfo.placement.dz)}</div>
          <div><span className="ikey">pos</span>x:{Math.round(hoverInfo.placement.x)} y:{Math.round(hoverInfo.placement.y)} z:{Math.round(hoverInfo.placement.z)}</div>
          <div><span className="ikey">step</span>#{hoverInfo.placement.step + 1}</div>
          <div><span className="ikey">mass</span>{hoverInfo.placement.weight} kg</div>
        </div>
      )}

      {/* Playback */}
      {totalSteps > 0 && (
        <div className="playback">
          <button className="play-btn" onClick={() => {
            if (isPlaying) { setIsPlaying(false); }
            else if (visibleStep == null || visibleStep >= totalSteps - 1) { startPlayback(); }
            else { setIsPlaying(true); }
          }}>
            <Ico name={isPlaying ? 'pause' : 'play'} size={14} />
          </button>
          <div className="scrubber">
            <div className="scrub-row">
              <button className="btn ghost icon" style={{ width: 22, height: 22, padding: 0, color: 'var(--muted)' }}
                onClick={() => jumpStep((visibleStep == null ? totalSteps : visibleStep) - 1)}>
                <Ico name="prev" size={12} />
              </button>
              <ScrubTrack visibleStep={visibleStep} totalSteps={totalSteps} jumpStep={jumpStep} />
              <button className="btn ghost icon" style={{ width: 22, height: 22, padding: 0, color: 'var(--muted)' }}
                onClick={() => jumpStep((visibleStep == null ? -1 : visibleStep) + 1)}>
                <Ico name="next" size={12} />
              </button>
            </div>
          </div>
          <div className="scrub-counts">
            {visibleStep == null ? totalSteps : Math.max(0, visibleStep + 1)} / {totalSteps}
          </div>
        </div>
      )}
    </div>
  );
}

function ScrubTrack({ visibleStep, totalSteps, jumpStep }) {
  const trackRef = useR(null);
  const pct = visibleStep == null ? 100 : Math.max(0, Math.min(100, ((visibleStep + 1) / totalSteps) * 100));
  function onClick(e) {
    const rect = trackRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    jumpStep(Math.round(x * totalSteps) - 1);
  }
  return (
    <div ref={trackRef} className="scrub-track" onClick={onClick}>
      <div className="scrub-fill" style={{ width: pct + '%' }}></div>
      <div className="scrub-handle" style={{ left: pct + '%' }}></div>
    </div>
  );
}

// ---------- RightPane ----------
function RightPane({
  tab, setTab, container, containerId, setContainerId, customContainer, setCustomContainer,
  plans, selectedPlanIdx, setSelectedPlanIdx, activeContainer,
  multiContainer, setMultiContainer, result, axleLoads, items, groups,
  visibleStep, setVisibleStep, jumpStep,
  warnings,
  balancePref, setBalancePref,
}) {
  return (
    <div className="pane right" data-screen-label="Analysis">
      <div className="tabset" style={{ borderBottom: '1px solid var(--line)', paddingBottom: 8 }}>
        <button className={"tab-btn " + (tab === 'space' ? 'on' : '')} onClick={() => setTab('space')}>Space</button>
        <button className={"tab-btn " + (tab === 'plans' ? 'on' : '')} onClick={() => setTab('plans')}>Plans</button>
        <button className={"tab-btn " + (tab === 'stats' ? 'on' : '')} onClick={() => setTab('stats')}>
          Analysis
          {warnings && warnings.length > 0 && <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 14, height: 14, borderRadius: '50%', background: 'var(--warn)', color: '#fff',
            fontSize: 9, fontWeight: 600, marginLeft: 5,
          }}>{warnings.length}</span>}
        </button>
        <button className={"tab-btn " + (tab === 'guide' ? 'on' : '')} onClick={() => setTab('guide')}>Guide</button>
      </div>

      {tab === 'space' && (
        <CargoSpaceTab
          container={container} containerId={containerId} setContainerId={setContainerId}
          customContainer={customContainer} setCustomContainer={setCustomContainer}
          multiContainer={multiContainer} setMultiContainer={setMultiContainer}
          activeContainer={activeContainer}
          balancePref={balancePref} setBalancePref={setBalancePref}
        />
      )}
      {tab === 'plans' && (
        <PlansTab plans={plans} selectedPlanIdx={selectedPlanIdx} setSelectedPlanIdx={setSelectedPlanIdx} />
      )}
      {tab === 'stats' && (
        <StatsTab activeContainer={activeContainer} container={container} axleLoads={axleLoads}
          items={items} result={result} groups={groups} warnings={warnings} />
      )}
      {tab === 'guide' && (
        <GuideTab activeContainer={activeContainer} items={items} container={container}
          visibleStep={visibleStep} setVisibleStep={setVisibleStep} jumpStep={jumpStep} />
      )}
    </div>
  );
}

function CargoSpaceTab({ container, containerId, setContainerId, customContainer, setCustomContainer, multiContainer, setMultiContainer, activeContainer, balancePref, setBalancePref }) {
  const cats = ['Container', 'Semitrailer', 'Flatbed', 'Box truck', 'Van', 'Pallet'];
  const CARGO = window.CARGO_SPACES_PRESETS || [];
  const balanceOpts = [
    { key:'front', label:'Front-heavy', desc:'CoG at ~20%', icon:'←' },
    { key:'center', label:'Balanced', desc:'CoG at 50%', icon:'⊙' },
    { key:'rear', label:'Rear-heavy', desc:'CoG at ~80%', icon:'→' },
  ];
  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      <div className="section">
        <h3><span>Multi-container</span></h3>
        <div className="row between">
          <div style={{ fontSize: 12, color: 'var(--muted)', maxWidth: 200 }}>
            Auto-split overflow into multiple cargo spaces of the same type.
          </div>
          <Toggle on={multiContainer} onChange={setMultiContainer} />
        </div>
      </div>
      <div className="section">
        <h3>
          <span>Balance target</span>
          {activeContainer && (
            <span className="count" style={{ fontSize: 10, color: 'var(--muted)' }}>
              CoG at {((activeContainer.cm.x / container.L) * 100).toFixed(0)}%
            </span>
          )}
        </h3>
        <div style={{ fontSize: 11.5, color: 'var(--muted)', marginBottom: 8 }}>
          Preferred center-of-gravity position along the load length. Affects packing strategy ranking.
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 5 }}>
          {balanceOpts.map(o => (
            <button key={o.key}
              className={"container-opt " + ((balancePref||'center') === o.key ? 'active' : '')}
              onClick={() => setBalancePref && setBalancePref(o.key)}>
              <div style={{ fontSize: 16, marginBottom: 2 }}>{o.icon}</div>
              <div className="name" style={{ fontSize: 11 }}>{o.label}</div>
              <div className="dim">{o.desc}</div>
            </button>
          ))}
        </div>
      </div>
      {cats.map(cat => {
        const list = CARGO.filter(c => c.cat === cat);
        if (list.length === 0) return null;
        return (
          <div className="section" key={cat}>
            <h3><span>{cat}</span><span className="count">{list.length}</span></h3>
            <div className="container-options">
              {list.map(sp => (
                <button key={sp.id} className={"container-opt " + (containerId === sp.id ? 'active' : '')}
                  onClick={() => setContainerId(sp.id)}>
                  <div className="name">{sp.name}</div>
                  <div className="dim">{sp.L}×{sp.W}×{sp.H}</div>
                  <div className="dim" style={{ marginTop: 2 }}>{sp.maxWeight.toLocaleString()} kg</div>
                </button>
              ))}
            </div>
          </div>
        );
      })}
      <div className="section">
        <h3><span>Custom</span></h3>
        <CustomBuilder current={customContainer} setCurrent={setCustomContainer}
          onActivate={() => setContainerId('_custom')} active={containerId === '_custom'} />
      </div>
    </div>
  );
}

function CustomBuilder({ current, setCurrent, onActivate, active }) {
  const [L, setL] = useS(current?.L || 600);
  const [W, setW] = useS(current?.W || 240);
  const [H, setH] = useS(current?.H || 260);
  const [mw, setMw] = useS(current?.maxWeight || 20000);
  const [name, setName] = useS(current?.name || 'Custom space');
  useE(() => {
    setCurrent({ id: '_custom', cat: 'Custom', name, L: +L, W: +W, H: +H, maxWeight: +mw });
  }, [L, W, H, mw, name]);
  return (
    <div>
      <div className="field">
        <label>Name</label>
        <input className="input" value={name} onChange={e => setName(e.target.value)} />
      </div>
      <div className="field">
        <label>Dimensions L × W × H (cm)</label>
        <div className="dim-grid">
          <input className="input mono" type="number" value={L} onChange={e => setL(e.target.value)} />
          <input className="input mono" type="number" value={W} onChange={e => setW(e.target.value)} />
          <input className="input mono" type="number" value={H} onChange={e => setH(e.target.value)} />
          <div className="uom-select" style={{ pointerEvents: 'none', opacity: 0.7 }}>cm</div>
        </div>
      </div>
      <div className="field">
        <label>Max weight (kg)</label>
        <input className="input mono" type="number" value={mw} onChange={e => setMw(e.target.value)} />
      </div>
      <button className={"btn sm " + (active ? "primary" : "")} onClick={onActivate} style={{ width: '100%', justifyContent: 'center' }}>
        {active ? 'Active' : 'Use custom space'}
      </button>
    </div>
  );
}

function PlansTab({ plans, selectedPlanIdx, setSelectedPlanIdx }) {
  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      <div className="section">
        <h3><span>Suggested combinations</span><span className="count">{plans.length}</span></h3>
        <div style={{ color: 'var(--muted)', fontSize: 12, marginBottom: 10 }}>
          Ranked by volume and weight utilization. Choose any plan to inspect.
        </div>
        <div className="combo-list">
          {plans.map((plan, i) => {
            const c = plan.result.containers[0] || { volFill: 0, weightFill: 0, items: 0, weight: 0 };
            return (
              <div key={plan.key} className={"combo " + (i === selectedPlanIdx ? "active" : "")}
                onClick={() => setSelectedPlanIdx(i)}>
                <div className="combo-head">
                  <div className="combo-name">{plan.name}</div>
                  {plan.best && <span className="tag best">Best</span>}
                  {plan.result.unplaced.length === 0 && !plan.best && <span className="tag good">Full fit</span>}
                  {plan.result.unplaced.length > 0 && <span className="tag" style={{ background: 'oklch(0.95 0.02 25)', color: 'var(--bad)' }}>{plan.result.unplaced.length} overflow</span>}
                </div>
                <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>{plan.desc}</div>
                <div className="combo-meta">
                  <div>
                    <div className="m-label">Volume</div>
                    <div className="m-val">{(c.volFill * 100).toFixed(1)}%</div>
                  </div>
                  <div>
                    <div className="m-label">Weight</div>
                    <div className="m-val">{(c.weightFill * 100).toFixed(1)}%</div>
                  </div>
                </div>
                <div className="bar accent" style={{ marginTop: 8 }}>
                  <div style={{ width: (c.volFill * 100).toFixed(1) + '%' }}></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatsTab({ activeContainer, container, axleLoads, items, result, groups, warnings = [] }) {
  if (!activeContainer) return <div style={{ padding: 16, color: 'var(--muted)' }}>No data.</div>;
  const usedVolM3 = activeContainer.usedVol / 1e6;
  const totalVolM3 = activeContainer.totalVol / 1e6;
  const freeM = (container.L - activeContainer.placed.reduce((mx, p) => Math.max(mx, p.x + p.dx), 0)) / 100;

  // weight per item (in the active container)
  const weightByItem = new Map();
  for (const p of activeContainer.placed) {
    weightByItem.set(p.itemId, (weightByItem.get(p.itemId) || 0) + p.weight);
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {warnings.length > 0 && (
        <div className="section">
          <h3><span>Checks</span><span className="count">{warnings.length}</span></h3>
          {warnings.map((w, i) => (
            <div key={i} className={"warn-chip " + w.severity}>
              <Ico name={w.severity === 'bad' ? 'x' : w.severity === 'ok' ? 'check' : 'bolt'} size={13} />
              <div>
                <div className="w-title">{w.title}</div>
                <div>{w.detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="section">
        <h3><span>Utilization</span></h3>
        <div className="stat-grid">
          <div className="stat">
            <div className="label">Volume</div>
            <div className="val">{(activeContainer.volFill * 100).toFixed(1)}<span className="unit">%</span></div>
            <div className="bar accent"><div style={{ width: (activeContainer.volFill * 100) + '%' }}></div></div>
            <div className="sub">{usedVolM3.toFixed(2)} / {totalVolM3.toFixed(2)} m³</div>
          </div>
          <div className="stat">
            <div className="label">Weight</div>
            <div className="val">{(activeContainer.weightFill * 100).toFixed(1)}<span className="unit">%</span></div>
            <div className={"bar " + (activeContainer.weightFill > 1 ? 'bad' : activeContainer.weightFill > 0.9 ? 'warn' : 'good')}>
              <div style={{ width: Math.min(100, activeContainer.weightFill * 100) + '%' }}></div>
            </div>
            <div className="sub">{activeContainer.weight.toLocaleString()} / {container.maxWeight.toLocaleString()} kg</div>
          </div>
          <div className="stat">
            <div className="label">Items</div>
            <div className="val mono">{activeContainer.items}</div>
            <div className="sub">{result && result.unplaced.length > 0 ? `${result.unplaced.length} unplaced` : 'all placed'}</div>
          </div>
          <div className="stat">
            <div className="label">Free length</div>
            <div className="val mono">{freeM.toFixed(2)}<span className="unit">m</span></div>
            <div className="sub">From last loaded item</div>
          </div>
        </div>
      </div>

      {axleLoads && (
        <div className="section">
          <h3><span>Axle load</span></h3>
          <AxleDiagram container={container} axleLoads={axleLoads} activeContainer={activeContainer} />
        </div>
      )}

      <div className="section">
        <h3><span>Center of mass</span></h3>
        <CMDiagram container={container} cm={activeContainer.cm} />
      </div>

      <div className="section">
        <h3><span>Weight by SKU</span></h3>
        <div>
          {[...weightByItem.entries()].sort((a, b) => b[1] - a[1]).map(([id, w]) => {
            const it = items.find(i => i.id === id);
            if (!it) return null;
            const pct = (w / activeContainer.weight) * 100;
            return (
              <div key={id} className="product-weight">
                <div className="swatch" style={{ background: it.color, width: 10, height: 10, borderRadius: 3 }}></div>
                <div className="pname">
                  <span style={{ color: 'var(--muted)', marginRight: 6, fontFamily: 'Geist Mono', fontSize: 10 }}>{it.sku}</span>
                  {it.name}
                </div>
                <div className="pval">{Math.round(w).toLocaleString()} kg · {pct.toFixed(0)}%</div>
              </div>
            );
          })}
        </div>
      </div>

      {result && result.unplaced.length > 0 && (
        <div className="section">
          <h3 style={{ color: 'var(--bad)' }}><span>Did not fit</span><span className="count">{result.unplaced.length}</span></h3>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginBottom: 8 }}>
            Enable multi-container in <strong style={{ color: 'var(--ink)' }}>Space</strong> to auto-split overflow.
          </div>
          {Object.entries(result.unplaced.reduce((acc, u) => { acc[u.itemId] = (acc[u.itemId] || 0) + 1; return acc; }, {})).map(([id, cnt]) => {
            const it = items.find(i => i.id === id);
            if (!it) return null;
            return (
              <div key={id} className="product-weight">
                <div className="swatch" style={{ background: it.color, width: 10, height: 10, borderRadius: 3 }}></div>
                <div className="pname">{it.name}</div>
                <div className="pval">{cnt} pcs</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function GuideTab({ activeContainer, items, container, visibleStep, setVisibleStep, jumpStep }) {
  if (!activeContainer || activeContainer.placed.length === 0) {
    return (
      <div style={{ padding: 16, color: 'var(--muted)', textAlign: 'center', fontSize: 12 }}>
        <Ico name="plan" size={20} />
        <div style={{ marginTop: 6 }}>Add items and select a cargo space to generate the loading guide.</div>
      </div>
    );
  }
  const placed = activeContainer.placed;
  const L = container.L, W = container.W, H = container.H;
  function describePos(p) {
    const along = p.x + p.dx / 2 < L * 0.33 ? 'front' : p.x + p.dx / 2 > L * 0.66 ? 'rear' : 'middle';
    const side = p.y + p.dy / 2 < W * 0.33 ? 'left' : p.y + p.dy / 2 > W * 0.66 ? 'right' : 'center';
    const stack = p.z < 1 ? 'floor' : p.z < H * 0.5 ? 'mid' : 'top';
    return `${along} · ${side} · ${stack}`;
  }
  const current = visibleStep == null ? placed.length - 1 : visibleStep;
  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      <div className="section">
        <h3>
          <span>Loading sequence</span>
          <span className="count">{placed.length} steps</span>
        </h3>
        <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
          <button className="btn ghost sm" onClick={() => jumpStep(-1)}>
            <Ico name="prev" size={11} /> Reset
          </button>
          <button className="btn ghost sm" onClick={() => setVisibleStep(null)}>
            Show all
          </button>
          <div style={{ flex: 1 }}></div>
          <button className="btn ghost sm" title="Copy as text" onClick={() => {
            const lines = placed.map((p, i) => `${i + 1}. ${p.sku || p.name} — ${describePos(p)} (${Math.round(p.x)},${Math.round(p.y)},${Math.round(p.z)})`).join('\n');
            navigator.clipboard && navigator.clipboard.writeText(lines);
          }}>
            <Ico name="copy" size={11} /> Copy
          </button>
        </div>
        <div className="step-list">
          {placed.map((p, i) => {
            const it = items.find(x => x.id === p.itemId);
            return (
              <div key={i} className={"step-item " + (i === current ? "current" : "")}
                onClick={() => jumpStep(i)}>
                <div className="step-num">{i + 1}</div>
                <div className="step-swatch" style={{ background: p.color }}></div>
                <div className="step-name">
                  <div className="nm">
                    <span style={{ color: 'var(--muted)', marginRight: 5, fontFamily: 'Geist Mono', fontSize: 10 }}>{p.sku}</span>
                    {p.name}
                  </div>
                  <div className="pos">{describePos(p)} · {Math.round(p.dx)}×{Math.round(p.dy)}×{Math.round(p.dz)}</div>
                </div>
                <div className="step-pos-ico">
                  {p.z < 1 ? <Ico name="box" size={11} /> : <Ico name="chevronUp" size={11} />}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function AxleDiagram({ container, axleLoads, activeContainer }) {
  // schematic of the truck side view
  const w = 280, h = 100;
  const padL = 10, padR = 10;
  const innerW = w - padL - padR;
  const L = container.L;
  const scale = innerW / L;
  // axle positions in container coords
  const axles = container.axles;
  const hasKingpin = axles && axles.kingpin != null;
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
        <defs>
          <linearGradient id="cabGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#3a3733" /><stop offset="1" stopColor="#1f1d1a" />
          </linearGradient>
        </defs>
        {/* trailer body */}
        <rect x={padL} y="22" width={innerW} height="36" rx="3" fill="#f5f4ee" stroke="#a8a59b" strokeWidth="1" />
        {/* CG marker */}
        {(() => {
          const cgX = padL + (activeContainer.cm.x / L) * innerW;
          return (
            <g>
              <line x1={cgX} y1="14" x2={cgX} y2="64" stroke="#c2410c" strokeWidth="1" strokeDasharray="2 2" />
              <circle cx={cgX} cy="40" r="3" fill="#c2410c" />
            </g>
          );
        })()}
        {/* axles */}
        {hasKingpin && (() => {
          const kx = padL + (axles.kingpin / L) * innerW;
          return <circle cx={kx} cy="58" r="3" fill="#2d2c28" />;
        })()}
        {axles && axles.rear != null && (() => {
          const rx = padL + (axles.rear / L) * innerW;
          return (
            <g>
              <circle cx={rx - 8} cy="64" r="6" fill="url(#cabGrad)" />
              <circle cx={rx + 8} cy="64" r="6" fill="url(#cabGrad)" />
            </g>
          );
        })()}
        {axles && !hasKingpin && axles.front != null && (() => {
          const fx = padL + (axles.front / L) * innerW;
          return <circle cx={fx} cy="64" r="6" fill="url(#cabGrad)" />;
        })()}
        {/* labels */}
        <text x={padL} y="80" fill="#767369" fontSize="9" fontFamily="Geist Mono">FRONT</text>
        <text x={w - padR - 24} y="80" fill="#767369" fontSize="9" fontFamily="Geist Mono">REAR</text>
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
        {axleLoads.kingpin > 0 && (
          <div className="stat">
            <div className="label">Kingpin</div>
            <div className="val mono">{Math.round(axleLoads.kingpin).toLocaleString()}<span className="unit">kg</span></div>
          </div>
        )}
        {axleLoads.front > 0 && (
          <div className="stat">
            <div className="label">Front axle</div>
            <div className="val mono">{Math.round(axleLoads.front).toLocaleString()}<span className="unit">kg</span></div>
          </div>
        )}
        <div className="stat">
          <div className="label">Rear axle</div>
          <div className="val mono">{Math.round(axleLoads.rear).toLocaleString()}<span className="unit">kg</span></div>
        </div>
      </div>
    </div>
  );
}

function CMDiagram({ container, cm }) {
  const w = 280, h = 110;
  const pad = 12;
  const L = container.L, W = container.W;
  const ratio = Math.min((w - pad * 2) / L, (h - pad * 2) / W);
  const dispL = L * ratio, dispW = W * ratio;
  const offX = pad + ((w - pad * 2) - dispL) / 2;
  const offY = pad + ((h - pad * 2) - dispW) / 2;
  const cx = offX + (cm.x / L) * dispL;
  const cy = offY + (cm.y / W) * dispW;
  const centerX = offX + dispL / 2;
  const centerY = offY + dispW / 2;
  const offsetX = ((cm.x - L / 2) / L * 100);
  const offsetY = ((cm.y - W / 2) / W * 100);
  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} width="100%" style={{ display: 'block' }}>
        <rect x={offX} y={offY} width={dispL} height={dispW} fill="none" stroke="#a8a59b" strokeWidth="1" />
        <line x1={offX} y1={centerY} x2={offX + dispL} y2={centerY} stroke="#d6d4cb" strokeDasharray="3 3" />
        <line x1={centerX} y1={offY} x2={centerX} y2={offY + dispW} stroke="#d6d4cb" strokeDasharray="3 3" />
        <circle cx={centerX} cy={centerY} r="2" fill="#a8a59b" />
        <circle cx={cx} cy={cy} r="6" fill="none" stroke="#c2410c" strokeWidth="1.2" />
        <circle cx={cx} cy={cy} r="3" fill="#c2410c" />
        <text x={offX} y={offY - 4} fill="#767369" fontSize="9" fontFamily="Geist Mono">FRONT</text>
        <text x={offX + dispL - 24} y={offY - 4} fill="#767369" fontSize="9" fontFamily="Geist Mono">REAR</text>
      </svg>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 6 }}>
        <div className="stat">
          <div className="label">Offset along</div>
          <div className="val mono">{offsetX >= 0 ? '+' : ''}{offsetX.toFixed(1)}<span className="unit">%</span></div>
          <div className="sub">{offsetX >= 0 ? 'toward rear' : 'toward front'}</div>
        </div>
        <div className="stat">
          <div className="label">Offset side</div>
          <div className="val mono">{offsetY >= 0 ? '+' : ''}{offsetY.toFixed(1)}<span className="unit">%</span></div>
          <div className="sub">{Math.abs(offsetY) < 5 ? 'balanced' : offsetY >= 0 ? 'right side' : 'left side'}</div>
        </div>
      </div>
    </div>
  );
}

// ---------- Modals ----------
function ShareModal({ onClose, planName }) {
  const url = 'https://load.app/share/' + (planName.toLowerCase().replace(/\s+/g, '-')) + '-' + Math.floor(Math.random() * 10000).toString(36);
  const [copied, setCopied] = useS(false);
  function copyLink() {
    navigator.clipboard && navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Share this load plan</h2>
          <p>Anyone with the link can view the 3D plan and step-by-step loading guide. No sign-in required.</p>
        </div>
        <div className="modal-body">
          <div className="share-link">
            <Ico name="link" size={14} />
            <div className="url">{url}</div>
            <button className="btn sm" onClick={copyLink}>{copied ? 'Copied' : 'Copy'}</button>
          </div>
          <div style={{ marginTop: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>
              Send to
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[{ n: 'Email loaders', i: 'share' }, { n: 'Warehouse team', i: 'truck' }, { n: 'Customer copy', i: 'box' }].map(x => (
                <button key={x.n} className="btn sm" style={{ flex: 1, justifyContent: 'center' }}>
                  <Ico name={x.i} size={12} />{x.n}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn sm" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}

function ImportModal({ onClose, onApplyDemo, onApplyImport }) {
  const [error, setError] = useS('');
  const [preview, setPreview] = useS(null);
  const [parsed, setParsed] = useS(null);
  const [tab, setTab] = useS('upload'); // 'upload' | 'format'
  const inputRef = useR(null);

  function parseCsv(text) {
    const delim = text.split('\n')[0].includes('\t') ? '\t' : text.split('\n')[0].includes(';') ? ';' : ',';
    const lines = text.trim().split('\n').map(l => l.trim()).filter(Boolean);
    if (lines.length < 2) throw new Error('File must have a header row and at least one data row.');
    const headers = lines[0].split(delim).map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g,'_'));
    const COL = {
      group:'group',destination:'group',
      name:'name',description:'name',item_name:'name',item:'name',
      sku:'sku',code:'sku',
      length_cm:'L',length:'L',l:'L',
      width_cm:'W',width:'W',w:'W',
      height_cm:'H',height:'H',h:'H',
      weight_kg:'weight',weight:'weight',wt:'weight',
      qty:'qty',quantity:'qty',pieces:'qty',pcs:'qty',count:'qty',
      stackable:'stackable',stack:'stackable',can_stack:'stackable',
      rotation:'rotation',rotate:'rotation',tilt:'rotation',
    };
    const colMap = headers.map(h => COL[h] || null);
    const hasGroup = colMap.includes('group');
    const rows = [];
    for (let i = 1; i < lines.length; i++) {
      const vals = lines[i].split(delim).map(v => v.trim().replace(/^["']|["']$/g,''));
      const row = {};
      colMap.forEach((field, j) => { if (field) row[field] = vals[j] || ''; });
      if (!row.name) continue;
      rows.push(row);
    }
    const PAL = ['#cf5b58','#d9a040','#4f8b6e','#4a7bb5','#b86d8a','#7c6cb7','#5e8d8c','#b97a3e','#6a8d4a','#8c5db8'];
    const groupNames = [...new Set(rows.map(r => r.group || 'Default'))];
    const groups = groupNames.map((name,i) => ({ id:'ig'+i, name, color:PAL[i%PAL.length] }));
    const items = rows.map((r,i) => {
      const grp = groups.find(g => g.name === (r.group || 'Default'));
      const rot = (r.rotation || 'yaw_only').toLowerCase().replace(/[^a-z_]/g,'');
      return {
        id:'ii'+i+'_'+Date.now(),
        sku: r.sku || String.fromCharCode(65+i%26),
        name: r.name,
        L: parseFloat(r.L)||50, W: parseFloat(r.W)||50, H: parseFloat(r.H)||50,
        weight: parseFloat(r.weight)||10,
        qty: parseInt(r.qty)||1,
        color: grp ? grp.color : PAL[i%PAL.length],
        group: grp ? grp.id : 'ig0',
        tilt: { rotate: rot!=='none', tiltX: rot==='all_sides'||rot==='all', tiltY: rot==='all_sides'||rot==='all'||rot==='tilt_y' },
        noStack: ['no','false','0','n'].includes((r.stackable||'yes').toLowerCase()),
      };
    });
    return { groups, items };
  }

  function handleFile(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = e => {
      try {
        const result = parseCsv(e.target.result);
        setParsed(result);
        setPreview(result.items.slice(0,4));
        setError('');
      } catch(err) { setError(err.message); setParsed(null); setPreview(null); }
    };
    reader.readAsText(file);
  }

  function handleDrop(e) { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }

  function downloadTemplate() {
    const csv = [
      'group,name,sku,length_cm,width_cm,height_cm,weight_kg,qty,stackable,rotation',
      'Madrid,Microwave WH352,WH352,55,66,45,18,30,yes,yaw_only',
      'Madrid,Fridge Alhambra R3,R3-ALH,55,55,180,120,12,no,yaw_only',
      'Paris,Cooker WD102,WD102,65,65,86,28,20,yes,yaw_only',
      'Paris,Blender WY16,WY16,54,32,35,6,60,yes,all_sides',
      'Berlin,Dishwasher 45-LOC,45-LOC,50,65,86,35,15,yes,yaw_only',
      'Berlin,Set of pods FX78,FX78,30,24,35,5,50,yes,all_sides',
    ].join('\n');
    const blob = new Blob([csv],{type:'text/csv'});
    const a = document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='cargo_import_template.csv'; a.click();
  }

  function applyImport() {
    if (!parsed) return;
    if (onApplyImport) onApplyImport(parsed.groups, parsed.items);
    onClose();
  }

  const colDocs = [
    {col:'group',req:false,desc:'Destination or group name (e.g. Madrid, Paris). Items in the same group get the same color.'},
    {col:'name',req:true,desc:'Item / product name'},
    {col:'sku',req:false,desc:'SKU or item code (A, WH352, …)'},
    {col:'length_cm',req:true,desc:'Length in centimetres'},
    {col:'width_cm',req:true,desc:'Width in centimetres'},
    {col:'height_cm',req:true,desc:'Height in centimetres'},
    {col:'weight_kg',req:true,desc:'Weight per piece in kilograms'},
    {col:'qty',req:true,desc:'Number of pieces to load'},
    {col:'stackable',req:false,desc:'yes / no — whether other items can be placed on top'},
    {col:'rotation',req:false,desc:'none · yaw_only · all_sides — allowed orientations'},
  ];

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()} style={{width:560}}>
        <div className="modal-head">
          <h2>Import cargo list</h2>
          <p>Load items into the plan editor from a CSV or TSV file. Excel: File → Save As → CSV.</p>
        </div>

        {/* tabs */}
        <div style={{display:'flex',gap:2,padding:'0 18px',borderBottom:'1px solid var(--line)'}}>
          {[['upload','Upload file'],['format','File format & columns']].map(([t,l]) => (
            <button key={t} onClick={() => setTab(t)}
              style={{padding:'8px 12px',borderRadius:'7px 7px 0 0',fontSize:12,fontWeight:500,
                color: tab===t ? 'var(--ink)' : 'var(--muted)',
                background: tab===t ? 'var(--panel)' : 'transparent',
                borderBottom: tab===t ? '2px solid var(--ink)' : '2px solid transparent'}}>
              {l}
            </button>
          ))}
        </div>

        <div className="modal-body" style={{maxHeight:'65vh',overflowY:'auto'}}>
          {tab === 'upload' && (
            <>
              <div
                style={{border:'2px dashed var(--line)',borderRadius:10,padding:'28px 16px',
                  textAlign:'center',color:'var(--muted)',background:'var(--panel-2)',cursor:'pointer',marginBottom:12}}
                onDragOver={e=>e.preventDefault()} onDrop={handleDrop}
                onClick={() => inputRef.current && inputRef.current.click()}>
                <Ico name="excel" size={28}/>
                <div style={{marginTop:8,fontSize:13,fontWeight:500}}>Drop a CSV / TSV file here</div>
                <div style={{fontSize:11,marginTop:3}}>or click to browse · Max columns shown below in "File format"</div>
                <input ref={inputRef} type="file" accept=".csv,.tsv,.txt" style={{display:'none'}}
                  onChange={e=>handleFile(e.target.files[0])}/>
              </div>

              {error && (
                <div style={{display:'flex',gap:8,padding:'8px 10px',background:'oklch(0.96 0.04 25)',borderRadius:8,color:'oklch(0.4 0.10 25)',fontSize:12,marginBottom:10}}>
                  <Ico name="x" size={13}/> {error}
                </div>
              )}

              {preview && parsed && (
                <div>
                  <div style={{fontSize:11,fontWeight:600,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:6}}>
                    Preview — {parsed.items.length} items across {parsed.groups.length} group{parsed.groups.length!==1?'s':''}
                  </div>
                  <div className="tbl-wrap" style={{maxHeight:180,overflowY:'auto',marginBottom:10}}>
                    <table className="tbl" style={{fontSize:11.5}}>
                      <thead><tr><th>Group</th><th>Name</th><th>SKU</th><th>L×W×H cm</th><th>kg</th><th>Qty</th></tr></thead>
                      <tbody>
                        {preview.map((r,i) => {
                          const g = parsed.groups.find(x=>x.id===r.group);
                          return (
                            <tr key={i}>
                              <td><span style={{display:'inline-flex',alignItems:'center',gap:5}}>
                                <span style={{width:8,height:8,borderRadius:2,background:g?.color||'#888'}}/>
                                {g?.name||'—'}
                              </span></td>
                              <td style={{fontWeight:500}}>{r.name}</td>
                              <td className="mono">{r.sku}</td>
                              <td className="mono">{r.L}×{r.W}×{r.H}</td>
                              <td className="num">{r.weight}</td>
                              <td className="num">{r.qty}</td>
                            </tr>
                          );
                        })}
                        {parsed.items.length > 4 && (
                          <tr><td colSpan="6" style={{textAlign:'center',color:'var(--muted)',padding:'6px 0'}}>…and {parsed.items.length-4} more items</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              <div style={{display:'flex',gap:8,marginTop:4}}>
                <button className="btn sm" style={{flex:1,justifyContent:'center'}} onClick={downloadTemplate}>
                  <Ico name="arrowR" size={12}/> Download template CSV
                </button>
                <button className="btn sm" style={{flex:1,justifyContent:'center'}} onClick={onApplyDemo}>
                  <Ico name="sparkle" size={12}/> Load sample data
                </button>
              </div>
            </>
          )}

          {tab === 'format' && (
            <div>
              <div style={{marginBottom:12,padding:10,background:'var(--accent-soft)',borderRadius:8,fontSize:12,color:'var(--accent-ink)'}}>
                Save your Excel file as <strong>CSV (comma separated)</strong> using File → Save As → CSV. Tab-separated (.tsv) also accepted.
              </div>
              <div style={{fontSize:11,fontWeight:600,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'.06em',marginBottom:8}}>
                Column reference
              </div>
              <div className="tbl-wrap">
                <table className="tbl" style={{fontSize:12}}>
                  <thead><tr><th>Column header</th><th>Required</th><th>Description</th></tr></thead>
                  <tbody>
                    {colDocs.map(({col,req,desc}) => (
                      <tr key={col}>
                        <td><code style={{background:'var(--bg-2)',padding:'1px 5px',borderRadius:4,fontSize:11,fontFamily:'Geist Mono'}}>{col}</code></td>
                        <td style={{textAlign:'center'}}>{req ? <span style={{color:'var(--bad)',fontWeight:600}}>Yes</span> : <span style={{color:'var(--muted)'}}>No</span>}</td>
                        <td style={{color:'var(--ink-2)'}}>{desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div style={{marginTop:12,padding:10,background:'var(--bg-2)',borderRadius:8}}>
                <div style={{fontSize:11,fontWeight:600,color:'var(--muted)',marginBottom:6}}>EXAMPLE (first 3 rows)</div>
                <pre style={{fontSize:10.5,fontFamily:'Geist Mono',margin:0,color:'var(--ink-2)',overflowX:'auto',whiteSpace:'pre'}}>
{`group,name,sku,length_cm,width_cm,height_cm,weight_kg,qty,stackable,rotation
Madrid,Microwave WH352,WH352,55,66,45,18,30,yes,yaw_only
Madrid,Fridge Alhambra R3,R3-ALH,55,55,180,120,12,no,yaw_only
Paris,Cooker WD102,WD102,65,65,86,28,20,yes,all_sides`}
                </pre>
              </div>
              <div style={{marginTop:10,padding:10,background:'var(--bg-2)',borderRadius:8,fontSize:11.5,color:'var(--muted)'}}>
                <strong style={{color:'var(--ink-2)'}}>rotation values:</strong> <code>none</code> — fixed · <code>yaw_only</code> — rotate flat · <code>all_sides</code> — any orientation<br/>
                <strong style={{color:'var(--ink-2)'}}>stackable values:</strong> <code>yes</code> (default) · <code>no</code>
              </div>
              <div style={{marginTop:8}}>
                <button className="btn sm" onClick={downloadTemplate} style={{width:'100%',justifyContent:'center'}}>
                  <Ico name="arrowR" size={12}/> Download template CSV (ready to fill in)
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="modal-foot">
          <button className="btn ghost sm" onClick={onClose}>Cancel</button>
          <button className="btn primary sm" disabled={!parsed} onClick={applyImport}>
            <Ico name="box" size={12}/> Import {parsed ? parsed.items.length+' items' : ''}
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  TopBar, LeftPane, CenterPane, RightPane, ShareModal, ImportModal,
  GuideTab,
});
