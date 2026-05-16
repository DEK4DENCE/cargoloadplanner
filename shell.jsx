/* Shell: Sidebar nav, workspace switcher, user menu, page header */

const { useState: _uS, useEffect: _uE, useRef: _uR, useMemo: _uM } = React;

// ---------- Sidebar ----------
window.Sidebar = function Sidebar({ currentPage, onNavigate, planCount, pendingCount, templateCount, activeCount, onSignOut }) {
  const sections = [
    { header: 'Plan', items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'sparkle' },
      { id: 'plans', label: 'Load plans', icon: 'plan', badge: activeCount },
      { id: 'editor', label: 'Plan editor', icon: 'cube3d' },
      { id: 'pending', label: 'Pending cargo', icon: 'box', badge: pendingCount, badgeAccent: true },
    ] },
    { header: 'Resources', items: [
      { id: 'cargo', label: 'Cargo library', icon: 'folder' },
      { id: 'templates', label: 'Templates', icon: 'copy', badge: templateCount },
      { id: 'fleet', label: 'Fleet & spaces', icon: 'truck' },
    ] },
    { header: 'Insights', items: [
      { id: 'reports', label: 'Reports', icon: 'weight' },
      { id: 'history', label: 'History', icon: 'plan' },
    ] },
    { header: '', items: [
      { id: 'team', label: 'Team', icon: 'share' },
      { id: 'settings', label: 'Settings', icon: 'settings' },
    ] },
  ];
  return (
    <div className="sidebar">
      <WorkspaceSwitcher />
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {sections.map((sec, si) => (
          <div className="nav-section" key={si}>
            {sec.header && <div className="nav-header">{sec.header}</div>}
            {sec.items.map(it => (
              <button key={it.id}
                className={"nav-item " + (currentPage === it.id ? "active" : "")}
                onClick={() => onNavigate(it.id)}>
                <span className="nav-ico"><window.Ico name={it.icon} size={14} /></span>
                <span className="nav-label">{it.label}</span>
                {it.badge != null && it.badge > 0 && (
                  <span className={"nav-badge" + (it.badgeAccent ? " accent" : "")}>{it.badge}</span>
                )}
              </button>
            ))}
          </div>
        ))}
      </div>
      <div className="sidebar-footer">
        <UserMenu onSignOut={onSignOut} />
      </div>
    </div>
  );
};

// ---------- WorkspaceSwitcher ----------
function WorkspaceSwitcher() {
  const [open, setOpen] = _uS(false);
  const [current, setCurrent] = _uS(window.MOCK_WORKSPACES[0]);
  const ref = _uR(null);
  _uE(() => {
    if (!open) return;
    function onDown(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div className="ws-switcher" onClick={() => setOpen(o => !o)}>
        <div className="ws-avatar" style={{ background: current.color }}>{current.short}</div>
        <div className="ws-name">{current.name}</div>
        <span className="ws-chev"><window.Ico name="chevronDown" size={11} /></span>
      </div>
      {open && (
        <div className="menu-pop" style={{ position: 'absolute', top: '100%', left: 8, right: 8, marginTop: 4, zIndex: 200 }}>
          <div className="menu-header">Workspaces</div>
          {window.MOCK_WORKSPACES.map(ws => (
            <button key={ws.id} className={"menu-item" + (ws.id === current.id ? " checked" : "")}
              onClick={() => { setCurrent(ws); setOpen(false); }}>
              <span className="menu-ico">
                <div className="ws-avatar" style={{ background: ws.color, width: 18, height: 18, fontSize: 9, borderRadius: 5 }}>{ws.short}</div>
              </span>
              <span className="menu-lbl">{ws.name}</span>
              <span style={{ fontSize: 10, color: 'var(--muted)' }}>{ws.members}</span>
            </button>
          ))}
          <div className="menu-div" />
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="add" size={12} /></span>
            <span className="menu-lbl">Create workspace</span>
          </button>
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="settings" size={12} /></span>
            <span className="menu-lbl">Workspace settings</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- UserMenu ----------
function UserMenu({ onSignOut }) {
  const [open, setOpen] = _uS(false);
  const ref = _uR(null);
  const u = window.MOCK_USER;
  _uE(() => {
    if (!open) return;
    function onDown(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false); }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  return (
    <div ref={ref} style={{ position: 'relative' }}>
      <div className="user-card" onClick={() => setOpen(o => !o)}>
        <div style={{ position: 'relative' }}>
          <div className="user-avatar" style={{ background: u.color }}>{u.initials}</div>
          <div className="user-status" style={{ position: 'absolute', bottom: -1, right: -1 }}></div>
        </div>
        <div className="user-meta">
          <div className="user-name">{u.name}</div>
          <div className="user-role">{u.role}</div>
        </div>
        <span style={{ color: 'rgba(255,255,255,0.4)' }}><window.Ico name="chevronUp" size={11} /></span>
      </div>
      {open && (
        <div className="menu-pop" style={{ position: 'absolute', bottom: '100%', left: 0, right: 0, marginBottom: 8, zIndex: 200 }}>
          <div style={{ padding: '8px 10px 4px' }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>{u.name}</div>
            <div style={{ fontSize: 11, color: 'var(--muted)' }}>{u.email}</div>
          </div>
          <div className="menu-div" />
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="settings" size={12} /></span>
            <span className="menu-lbl">Profile & preferences</span>
          </button>
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="share" size={12} /></span>
            <span className="menu-lbl">Notifications</span>
            <span style={{ fontSize: 10, color: 'var(--bad)', fontWeight: 600 }}>3</span>
          </button>
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="bolt" size={12} /></span>
            <span className="menu-lbl">Keyboard shortcuts</span>
            <span className="menu-kbd">?</span>
          </button>
          <div className="menu-div" />
          <button className="menu-item">
            <span className="menu-ico"><window.Ico name="link" size={12} /></span>
            <span className="menu-lbl">Help & support</span>
          </button>
          <button className="menu-item" onClick={() => { setOpen(false); onSignOut && onSignOut(); }}>
            <span className="menu-ico"><window.Ico name="x" size={12} /></span>
            <span className="menu-lbl">Sign out</span>
          </button>
        </div>
      )}
    </div>
  );
}

// ---------- PageHeader ----------
window.PageHeader = function PageHeader({ title, subtitle, actions, breadcrumbs }) {
  return (
    <div className="page-head" data-screen-label={title}>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {breadcrumbs && (
          <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 1, display: 'flex', gap: 5, alignItems: 'center' }}>
            {breadcrumbs.map((b, i) => (
              <React.Fragment key={i}>
                {i > 0 && <span style={{ color: 'var(--muted-2)' }}>/</span>}
                <span style={{ color: 'var(--muted)' }}>{b}</span>
              </React.Fragment>
            ))}
          </div>
        )}
        <div className="row" style={{ gap: 10 }}>
          <span className="title">{title}</span>
          {subtitle && <span className="subtitle">{subtitle}</span>}
        </div>
      </div>
      <div style={{ flex: 1 }}></div>
      {actions}
    </div>
  );
};

// ---------- Helpers ----------
window.StatusBadge = function StatusBadge({ status }) {
  const labels = {
    'draft': 'Draft',
    'planning': 'Planning',
    'loaded': 'Loaded',
    'in-transit': 'In transit',
    'delivered': 'Delivered',
    'archived': 'Archived',
  };
  return <span className={"status " + status}><span className="dot"></span>{labels[status] || status}</span>;
};

window.PriorityBadge = function PriorityBadge({ priority }) {
  return (
    <span className={"priority " + priority} title={priority}>
      <span className="bar"></span><span className="bar"></span><span className="bar"></span>
      <span style={{ marginLeft: 4 }}>{priority}</span>
    </span>
  );
};
