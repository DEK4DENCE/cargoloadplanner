/* Mock data for the enterprise shell */

window.MOCK_USER = {
  name: 'Martin Veselý',
  email: 'martin@acme-logistics.cz',
  role: 'Load Planner',
  initials: 'MV',
  color: '#4f8b6e',
};

window.MOCK_WORKSPACES = [
  { id: 'acme-prg', name: 'Acme Logistics · Praha', short: 'AP', color: '#cf5b58', members: 14 },
  { id: 'acme-brno', name: 'Acme Logistics · Brno', short: 'AB', color: '#4a7bb5', members: 8 },
  { id: 'demo', name: 'Demo workspace', short: 'D', color: '#8c5db8', members: 1 },
];

window.MOCK_PLANS = [
  { id: 'p1', code: 'MAD-PRG-W47-A', name: 'Madrid \u2192 Prague · Weekly W47', origin: 'Madrid, ES', dest: 'Prague, CZ', status: 'in-transit', cargoSpace: "40' Dry", utilization: 0.91, weightKg: 24300, items: 187, updatedAt: '2 hours ago', owner: 'M. Novák', priority: 'high', startedAt: '2026-05-12', depTime: '07:30', etaDays: 3, createdBy: 'martin@acme', activity: 12 },
  { id: 'p2', code: 'BER-MUC-N-114', name: 'Berlin \u2192 Munich · Appliances run', origin: 'Berlin, DE', dest: 'Munich, DE', status: 'loaded', cargoSpace: 'Semi (3 axles)', utilization: 0.84, weightKg: 18820, items: 92, updatedAt: '6 hours ago', owner: 'L. Černý', priority: 'medium', startedAt: '2026-05-15', depTime: '14:00', etaDays: 1, createdBy: 'lukas@acme', activity: 4 },
  { id: 'p3', code: 'PRG-WAW-024', name: 'Prague \u2192 Warsaw · Mixed', origin: 'Prague, CZ', dest: 'Warsaw, PL', status: 'planning', cargoSpace: 'Box truck (2 axles)', utilization: 0.62, weightKg: 6300, items: 41, updatedAt: 'Yesterday', owner: 'Martin Veselý', priority: 'low', startedAt: '2026-05-19', depTime: '09:00', etaDays: 1, createdBy: 'martin@acme', activity: 2 },
  { id: 'p4', code: 'WAR-HAM-W47', name: 'Warsaw \u2192 Hamburg · Electronics', origin: 'Warsaw, PL', dest: 'Hamburg, DE', status: 'draft', cargoSpace: "40' High Cube", utilization: 0.41, weightKg: 9120, items: 64, updatedAt: 'Yesterday', owner: 'Martin Veselý', priority: 'medium', startedAt: '2026-05-21', depTime: null, etaDays: 2, createdBy: 'martin@acme', activity: 1 },
  { id: 'p5', code: 'BCN-AMS-W46', name: 'Barcelona \u2192 Amsterdam · Furniture', origin: 'Barcelona, ES', dest: 'Amsterdam, NL', status: 'delivered', cargoSpace: 'Flatbed (3 axles)', utilization: 0.78, weightKg: 19400, items: 28, updatedAt: '3 days ago', owner: 'P. Horáková', priority: 'medium', startedAt: '2026-05-08', depTime: '06:30', etaDays: 4, createdBy: 'petra@acme', activity: 0 },
  { id: 'p6', code: 'PRG-LON-W46', name: 'Prague \u2192 London · Spare parts', origin: 'Prague, CZ', dest: 'London, UK', status: 'delivered', cargoSpace: "20' Dry", utilization: 0.96, weightKg: 21800, items: 58, updatedAt: '4 days ago', owner: 'L. Černý', priority: 'high', startedAt: '2026-05-07', depTime: '04:30', etaDays: 5, createdBy: 'lukas@acme', activity: 0 },
  { id: 'p7', code: 'ROM-MIL-W47', name: 'Rome \u2192 Milan · Wines & olive oil', origin: 'Rome, IT', dest: 'Milan, IT', status: 'planning', cargoSpace: 'Semi (2 axles)', utilization: 0.52, weightKg: 11200, items: 134, updatedAt: 'Today', owner: 'Martin Veselý', priority: 'medium', startedAt: '2026-05-22', depTime: null, etaDays: 1, createdBy: 'martin@acme', activity: 6 },
  { id: 'p8', code: 'OSL-STO-W46', name: 'Oslo \u2192 Stockholm · Pallets', origin: 'Oslo, NO', dest: 'Stockholm, SE', status: 'in-transit', cargoSpace: "40' Dry", utilization: 0.88, weightKg: 22700, items: 24, updatedAt: '8 hours ago', owner: 'P. Horáková', priority: 'high', startedAt: '2026-05-14', depTime: '05:00', etaDays: 2, createdBy: 'petra@acme', activity: 3 },
];

window.MOCK_TEAM = [
  { id: 'u1', name: 'Martin Veselý',    email: 'martin@acme-logistics.cz', role: 'Load Planner',  initials: 'MV', color: '#4f8b6e', online: true },
  { id: 'u2', name: 'Lukáš Černý',      email: 'lukas@acme-logistics.cz',  role: 'Dispatcher',    initials: 'LČ', color: '#cf5b58', online: true },
  { id: 'u3', name: 'Petra Horáková',   email: 'petra@acme-logistics.cz',  role: 'Senior Planner',initials: 'PH', color: '#4a7bb5', online: false },
  { id: 'u4', name: 'Michal Novák',     email: 'michal@acme-logistics.cz', role: 'Driver',        initials: 'MN', color: '#d9a040', online: true },
  { id: 'u5', name: 'Jana Doležalová',  email: 'jana@acme-logistics.cz',   role: 'Warehouse',     initials: 'JD', color: '#7c6cb7', online: false },
  { id: 'u6', name: 'Tom Bauer',        email: 'tom@partner.de',            role: 'External',      initials: 'TB', color: '#5e8d8c', online: false },
];

window.MOCK_TEMPLATES = [
  { id: 't1', name: 'Madrid weekly mix', desc: 'Standard appliances run \u2014 6 SKUs, ~180 pcs', items: 6, qty: 187, cargoSpace: "40' Dry", utilTarget: 0.91, lastUsed: '4 days ago', uses: 38, color: '#cf5b58', tags: ['weekly', 'appliances'] },
  { id: 't2', name: 'Berlin appliances', desc: 'Fridges + dishwashers \u2014 high-value run', items: 4, qty: 92, cargoSpace: 'Semi (3 axles)', utilTarget: 0.85, lastUsed: '6 days ago', uses: 19, color: '#4a7bb5', tags: ['appliances', 'high-value'] },
  { id: 't3', name: 'Electronics LCL',   desc: 'Less-than-container loads for small electronics', items: 12, qty: 320, cargoSpace: "20' Dry", utilTarget: 0.78, lastUsed: '2 weeks ago', uses: 11, color: '#7c6cb7', tags: ['lcl', 'electronics'] },
  { id: 't4', name: 'Pallet exchange EU', desc: 'Standard pallet shuffles \u2014 26 Euro pallets', items: 1, qty: 26, cargoSpace: 'Semi (2 axles)', utilTarget: 0.95, lastUsed: 'Today', uses: 142, color: '#4f8b6e', tags: ['pallets', 'recurring'] },
  { id: 't5', name: 'Furniture flat',    desc: 'Long & oversized items \u2014 flatbed config', items: 8, qty: 28, cargoSpace: 'Flatbed (3 axles)', utilTarget: 0.75, lastUsed: '2 weeks ago', uses: 6, color: '#b97a3e', tags: ['furniture', 'oversized'] },
  { id: 't6', name: 'Spare parts pallets', desc: 'Auto parts \u2014 stackable, no tilt', items: 14, qty: 408, cargoSpace: "40' High Cube", utilTarget: 0.93, lastUsed: '3 days ago', uses: 27, color: '#d9a040', tags: ['parts', 'no-tilt'] },
];

window.MOCK_CARGO_LIBRARY = [
  // Appliances
  { id: 'c1', sku: 'WH352',   name: 'Microwave WH352',          category: 'Appliances', L: 55, W: 66, H: 45, weight: 18, stock: 412, noStack: false, tilt: 'rotate', color: '#cf5b58' },
  { id: 'c2', sku: 'R3-ALH',  name: 'Fridge Alhambra R3',       category: 'Appliances', L: 55, W: 55, H: 180, weight: 120, stock: 96, noStack: true, tilt: 'rotate', color: '#d9a040' },
  { id: 'c3', sku: 'WD102',   name: 'Cooker WD102',             category: 'Appliances', L: 65, W: 65, H: 86, weight: 28, stock: 156, noStack: false, tilt: 'rotate', color: '#4f8b6e' },
  { id: 'c4', sku: 'WY16',    name: 'Blender WY16',             category: 'Small appl.', L: 54, W: 32, H: 35, weight: 6, stock: 720, noStack: false, tilt: 'all', color: '#5e8d8c' },
  { id: 'c5', sku: '45-LOC',  name: 'Dishwasher 45-LOC',        category: 'Appliances', L: 50, W: 65, H: 86, weight: 35, stock: 88, noStack: false, tilt: 'rotate', color: '#4a7bb5' },
  { id: 'c6', sku: 'FX78',    name: 'Set of pods FX78',         category: 'Small appl.', L: 30, W: 24, H: 35, weight: 5, stock: 1240, noStack: false, tilt: 'all', color: '#b97a3e' },
  // Electronics
  { id: 'c7', sku: 'TV55-OL', name: 'OLED TV 55"',              category: 'Electronics', L: 128, W: 14, H: 78, weight: 22, stock: 64, noStack: true, tilt: 'none', color: '#7c6cb7' },
  { id: 'c8', sku: 'PRN-A3',  name: 'A3 laser printer',         category: 'Electronics', L: 64, W: 52, H: 32, weight: 24, stock: 41, noStack: false, tilt: 'rotate', color: '#3f6b8d' },
  { id: 'c9', sku: 'MON27',   name: '27" monitor',              category: 'Electronics', L: 62, W: 22, H: 48, weight: 6, stock: 188, noStack: true, tilt: 'none', color: '#8c5db8' },
  // Furniture
  { id: 'c10', sku: 'TBL-OAK', name: 'Oak dining table',         category: 'Furniture', L: 220, W: 95, H: 16, weight: 48, stock: 22, noStack: false, tilt: 'tiltY', color: '#a45a45' },
  { id: 'c11', sku: 'CHR-WK',  name: 'Walnut chair',             category: 'Furniture', L: 52, W: 50, H: 92, weight: 9, stock: 86, noStack: false, tilt: 'rotate', color: '#b86d8a' },
  { id: 'c12', sku: 'BED-Q',   name: 'Queen bed frame (flat)',   category: 'Furniture', L: 215, W: 165, H: 12, weight: 62, stock: 14, noStack: false, tilt: 'tiltY', color: '#6a8d4a' },
  // Parts
  { id: 'c13', sku: 'PIPE-3M', name: 'Pipe 3m',                  category: 'Parts', L: 300, W: 12, H: 12, weight: 18, stock: 360, noStack: false, tilt: 'tiltY', color: '#cf5b58' },
  { id: 'c14', sku: 'BRK-PAD', name: 'Brake pads box',           category: 'Parts', L: 30, W: 22, H: 12, weight: 4, stock: 980, noStack: false, tilt: 'all', color: '#4f8b6e' },
  { id: 'c15', sku: 'COIL-S',  name: 'Steel coil S',             category: 'Parts', L: 80, W: 80, H: 60, weight: 320, stock: 18, noStack: true, tilt: 'none', color: '#3f6b8d' },
  // Pallets
  { id: 'c16', sku: 'EUR-PAL', name: 'Euro pallet (filled)',     category: 'Pallets', L: 120, W: 80, H: 145, weight: 240, stock: 220, noStack: false, tilt: 'none', color: '#b97a3e' },
  { id: 'c17', sku: 'ISO-PAL', name: 'Industrial pallet (filled)', category: 'Pallets', L: 120, W: 100, H: 145, weight: 320, stock: 96, noStack: false, tilt: 'none', color: '#d9a040' },
];

window.MOCK_PENDING_CARGO = [
  { id: 'pe1', sku: 'WH352',  name: 'Microwave WH352',     qty: 80, fromOrder: 'ORD-2026-1142', dest: 'Madrid, ES', dueBy: 'May 22', priority: 'high', addedAt: '3 hours ago' },
  { id: 'pe2', sku: 'R3-ALH', name: 'Fridge Alhambra R3',  qty: 24, fromOrder: 'ORD-2026-1148', dest: 'Madrid, ES', dueBy: 'May 22', priority: 'high', addedAt: '3 hours ago' },
  { id: 'pe3', sku: 'WD102',  name: 'Cooker WD102',        qty: 40, fromOrder: 'ORD-2026-1149', dest: 'Paris, FR', dueBy: 'May 23', priority: 'medium', addedAt: 'Yesterday' },
  { id: 'pe4', sku: 'TV55-OL',name: 'OLED TV 55"',         qty: 36, fromOrder: 'ORD-2026-1156', dest: 'Munich, DE', dueBy: 'May 24', priority: 'medium', addedAt: 'Yesterday' },
  { id: 'pe5', sku: 'BRK-PAD',name: 'Brake pads box',      qty: 200, fromOrder: 'ORD-2026-1162', dest: 'Warsaw, PL', dueBy: 'May 25', priority: 'low', addedAt: '2 days ago' },
  { id: 'pe6', sku: 'EUR-PAL',name: 'Euro pallet · mixed', qty: 14, fromOrder: 'ORD-2026-1170', dest: 'Hamburg, DE', dueBy: 'May 24', priority: 'medium', addedAt: '1 day ago' },
  { id: 'pe7', sku: 'COIL-S', name: 'Steel coil S',         qty: 6, fromOrder: 'ORD-2026-1175', dest: 'Rotterdam, NL', dueBy: 'May 26', priority: 'high', addedAt: '5 hours ago' },
  { id: 'pe8', sku: 'PIPE-3M',name: 'Pipe 3m',              qty: 80, fromOrder: 'ORD-2026-1180', dest: 'Amsterdam, NL', dueBy: 'May 26', priority: 'low', addedAt: 'Today' },
];

window.MOCK_HISTORY_KPIS = {
  containersShipped: 142,
  containersDelta: 0.12,
  avgUtilization: 0.84,
  utilizationDelta: 0.04,
  costSaved: 28400,
  costDelta: 0.18,
  totalWeight: 3128000,
  weightDelta: 0.09,
};

// 12-week utilization history
window.MOCK_UTIL_HISTORY = [
  0.71, 0.74, 0.76, 0.72, 0.78, 0.79, 0.83, 0.81, 0.85, 0.86, 0.82, 0.89,
];

window.MOCK_TOP_ROUTES = [
  { route: 'Madrid \u2192 Prague', count: 24, util: 0.91 },
  { route: 'Berlin \u2192 Munich', count: 18, util: 0.87 },
  { route: 'Prague \u2192 Warsaw', count: 16, util: 0.79 },
  { route: 'Barcelona \u2192 Amsterdam', count: 12, util: 0.82 },
  { route: 'Oslo \u2192 Stockholm', count: 10, util: 0.88 },
];
