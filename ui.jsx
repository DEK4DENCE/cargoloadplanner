/* Shared UI atoms and icons */

window.Ico = function Ico({ name, size = 14, ...rest }) {
  const s = { width: size, height: size, strokeWidth: 1.5, stroke: 'currentColor', fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  const paths = {
    add: <path d="M8 3v10M3 8h10" />,
    minus: <path d="M3 8h10" />,
    box: <g><path d="M2 5l6-3 6 3v6l-6 3-6-3z" /><path d="M2 5l6 3 6-3M8 8v6" /></g>,
    truck: <g><path d="M1.5 11.5V4h8v7.5M9.5 6h3l2 2.5v3H1.5" /><circle cx="4" cy="13" r="1.5" /><circle cx="12" cy="13" r="1.5" /></g>,
    container: <g><rect x="1.5" y="3.5" width="13" height="9" rx="0.5" /><path d="M4 3.5v9M7 3.5v9M10 3.5v9M13 3.5v9" /></g>,
    pallet: <g><rect x="1.5" y="3.5" width="13" height="5" rx="0.5" /><path d="M3 8.5v3M8 8.5v3M13 8.5v3M1 11.5h14" /></g>,
    flatbed: <g><rect x="1" y="6" width="14" height="2.5" /><circle cx="4" cy="10" r="1.2" /><circle cx="12" cy="10" r="1.2" /></g>,
    play: <path d="M5 3l8 5-8 5z" fill="currentColor" strokeWidth="0" />,
    pause: <g><rect x="4" y="3" width="3" height="10" fill="currentColor" strokeWidth="0" /><rect x="9" y="3" width="3" height="10" fill="currentColor" strokeWidth="0" /></g>,
    next: <g><path d="M5 3l5 5-5 5" /><path d="M12 3v10" /></g>,
    prev: <g><path d="M11 3L6 8l5 5" /><path d="M4 3v10" /></g>,
    eye: <g><path d="M1.5 8s2-5 6.5-5 6.5 5 6.5 5-2 5-6.5 5S1.5 8 1.5 8z" /><circle cx="8" cy="8" r="2" /></g>,
    eyeOff: <g><path d="M2 2l12 12" /><path d="M3 6.5C4.5 5 6 4 8 4c4.5 0 6.5 5 6.5 5s-.7 1.6-2 3.1M13 13c-1.5 1-3 1.5-5 1.5C3.5 14.5 1.5 9 1.5 9s.6-1.5 1.8-3" /></g>,
    rotate: <g><path d="M3 8a5 5 0 0 1 8.5-3.5L13.5 6" /><path d="M13.5 3v3h-3" /><path d="M13 8a5 5 0 0 1-8.5 3.5L2.5 10" /><path d="M2.5 13v-3h3" /></g>,
    share: <g><circle cx="12" cy="3.5" r="1.8" /><circle cx="4" cy="8" r="1.8" /><circle cx="12" cy="12.5" r="1.8" /><path d="M5.5 7l5-2.5M5.5 9l5 2.5" /></g>,
    save: <g><path d="M2.5 2.5h8.5L13.5 5v8.5h-11z" /><path d="M4.5 2.5v4h6v-4M5 13.5v-4h6v4" /></g>,
    excel: <g><rect x="2" y="2.5" width="12" height="11" rx="1" /><path d="M5.5 6l5 4M10.5 6l-5 4" /></g>,
    print: <g><path d="M4 6V2.5h8V6M3 6h10v5h-2v2.5H5V11H3z" /><path d="M5 9h6" /></g>,
    settings: <g><circle cx="8" cy="8" r="2" /><path d="M8 1.5v2M8 12.5v2M1.5 8h2M12.5 8h2M3.3 3.3l1.4 1.4M11.3 11.3l1.4 1.4M3.3 12.7l1.4-1.4M11.3 4.7l1.4-1.4" /></g>,
    target: <g><circle cx="8" cy="8" r="6" /><circle cx="8" cy="8" r="3" /><circle cx="8" cy="8" r="0.5" fill="currentColor" /></g>,
    grip: <g><circle cx="6" cy="4" r="0.8" fill="currentColor" /><circle cx="10" cy="4" r="0.8" fill="currentColor" /><circle cx="6" cy="8" r="0.8" fill="currentColor" /><circle cx="10" cy="8" r="0.8" fill="currentColor" /><circle cx="6" cy="12" r="0.8" fill="currentColor" /><circle cx="10" cy="12" r="0.8" fill="currentColor" /></g>,
    trash: <g><path d="M3 4.5h10M5.5 4.5V3h5v1.5M4.5 4.5l.5 9h6l.5-9" /></g>,
    copy: <g><rect x="4" y="4" width="9" height="9" rx="1" /><path d="M11 4V2.5H2.5v8.5H4" /></g>,
    bolt: <path d="M9 1.5L3 9h4l-1 5.5L12 7H8z" />,
    chevronDown: <path d="M3 6l5 5 5-5" />,
    chevronUp: <path d="M3 10l5-5 5 5" />,
    chevronRight: <path d="M6 3l5 5-5 5" />,
    check: <path d="M3 8l3.5 3.5L13 5" />,
    x: <path d="M3 3l10 10M13 3L3 13" />,
    weight: <g><path d="M3.5 5.5L4.5 14h7l1-8.5z" /><path d="M5.5 5.5a2.5 2.5 0 0 1 5 0" /></g>,
    axis: <g><path d="M2 14L2 4l3 3M2 4l-3 3" transform="translate(2 0)" /></g>,
    cube3d: <g><path d="M8 1.5l6 3v7l-6 3-6-3v-7z" /><path d="M2 4.5l6 3 6-3M8 7.5v7" /></g>,
    link: <g><path d="M6.5 9.5L9.5 6.5" /><path d="M8 4.5l1.5-1.5a2.5 2.5 0 0 1 3.5 3.5L11.5 8" /><path d="M8 11.5l-1.5 1.5a2.5 2.5 0 0 1-3.5-3.5L4.5 8" /></g>,
    plan: <g><rect x="2" y="2.5" width="12" height="11" rx="1" /><path d="M5 6h6M5 8h6M5 10h4" /></g>,
    folder: <g><path d="M2 4.5h4l1 1.5h7v7.5h-12z" /></g>,
    drag: <g><path d="M5 4.5h6M5 8h6M5 11.5h6" /></g>,
    arrowR: <g><path d="M3 8h10M9 4l4 4-4 4" /></g>,
    sparkle: <path d="M8 2v3M8 11v3M2 8h3M11 8h3M4.5 4.5l2 2M9.5 9.5l2 2M4.5 11.5l2-2M9.5 6.5l2-2" />,
  };
  return <svg viewBox="0 0 16 16" {...s} {...rest}>{paths[name] || null}</svg>;
};

window.Toggle = function Toggle({ on, onChange, label }) {
  return (
    <div className={"toggle" + (on ? " on" : "")} onClick={() => onChange(!on)}>
      <div className="toggle-track"><div className="toggle-thumb" /></div>
      {label && <span className="toggle-lbl">{label}</span>}
    </div>
  );
};
