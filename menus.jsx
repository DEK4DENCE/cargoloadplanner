/* Dropdown menus + toast notifications */

const _useS = React.useState;
const _useE = React.useEffect;
const _useR = React.useRef;

window.Menu = function Menu({ trigger, items, align = 'left', width = 220 }) {
  const [open, setOpen] = _useS(false);
  const btnRef = _useR(null);
  const popRef = _useR(null);
  _useE(() => {
    if (!open) return;
    function onDown(e) {
      if (popRef.current && popRef.current.contains(e.target)) return;
      if (btnRef.current && btnRef.current.contains(e.target)) return;
      setOpen(false);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);
  return (
    <div style={{ position: 'relative' }}>
      <div ref={btnRef} onClick={() => setOpen(o => !o)}>{trigger(open)}</div>
      {open && (
        <div ref={popRef} className="menu-pop" style={{
          position: 'absolute', top: 'calc(100% + 6px)',
          [align]: 0, minWidth: width, zIndex: 200,
        }}>
          {items.map((it, i) => {
            if (it.divider) return <div key={i} className="menu-div" />;
            if (it.header) return <div key={i} className="menu-header">{it.header}</div>;
            return (
              <button key={i}
                className={"menu-item" + (it.disabled ? " disabled" : "") + (it.checked ? " checked" : "")}
                onClick={() => { if (!it.disabled) { it.onClick && it.onClick(); if (!it.keepOpen) setOpen(false); } }}
                disabled={it.disabled}>
                <span className="menu-ico">
                  {it.checked ? <window.Ico name="check" size={12} /> : it.icon ? <window.Ico name={it.icon} size={12} /> : null}
                </span>
                <span className="menu-lbl">{it.label}</span>
                {it.kbd && <span className="menu-kbd">{it.kbd}</span>}
                {it.submenu && <window.Ico name="chevronRight" size={10} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

window.Toasts = function Toasts({ toasts, dismiss }) {
  return (
    <div className="toast-stack">
      {toasts.map(t => (
        <div key={t.id} className={"toast " + (t.kind || 'info')}>
          <window.Ico name={t.kind === 'error' ? 'x' : t.kind === 'warn' ? 'bolt' : 'check'} size={13} />
          <div className="toast-msg">{t.msg}</div>
          {t.action && <button className="btn ghost sm" onClick={t.action.onClick} style={{ color: '#fff' }}>{t.action.label}</button>}
          <button className="toast-close" onClick={() => dismiss(t.id)}><window.Ico name="x" size={10} /></button>
        </div>
      ))}
    </div>
  );
};

window.useToasts = function useToasts() {
  const [toasts, setToasts] = _useS([]);
  const counter = _useR(0);
  function push(msg, opts = {}) {
    const id = ++counter.current;
    const t = { id, msg, kind: opts.kind || 'info', action: opts.action };
    setToasts(ts => [...ts, t]);
    if (opts.timeout !== 0) {
      setTimeout(() => setToasts(ts => ts.filter(x => x.id !== id)), opts.timeout || 3500);
    }
    return id;
  }
  function dismiss(id) { setToasts(ts => ts.filter(x => x.id !== id)); }
  return { toasts, push, dismiss };
};
