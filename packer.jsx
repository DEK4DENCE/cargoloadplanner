/* Cargo Load Planner — packing engine
   3D bin-packing using the Extreme-Points heuristic (Crainic, Perboli, Tadei).
   Supports rotation constraints, weight cap, no-stack flag, groups.
*/

window.PACKER = (function () {

  function permutations(allowTilt) {
    // each rotation is a permutation of (L, W, H) -> (dx, dy, dz)
    // allowTilt: { rotate: bool (yaw, swap L<->W on floor),
    //              tiltX: bool (place on side: swap W<->H),
    //              tiltY: bool (place on end: swap L<->H) }
    const base = [[0,1,2]]; // L,W,H mapped to x,y,z
    const out = new Set(['0,1,2']);
    function add(a){ const k=a.join(','); if(!out.has(k)){ out.add(k); base.push(a);} }
    if (allowTilt.rotate) add([1,0,2]);
    if (allowTilt.tiltX) { add([0,2,1]); if (allowTilt.rotate) add([2,0,1]); }
    if (allowTilt.tiltY) { add([2,1,0]); if (allowTilt.rotate) add([1,2,0]); }
    return base;
  }

  function intersects(a, b) {
    return !(
      a.x + a.dx <= b.x + 1e-6 || b.x + b.dx <= a.x + 1e-6 ||
      a.y + a.dy <= b.y + 1e-6 || b.y + b.dy <= a.y + 1e-6 ||
      a.z + a.dz <= b.z + 1e-6 || b.z + b.dz <= a.z + 1e-6
    );
  }

  function inBounds(p, cont) {
    return p.x >= -1e-6 && p.y >= -1e-6 && p.z >= -1e-6 &&
           p.x + p.dx <= cont.L + 1e-6 &&
           p.y + p.dy <= cont.W + 1e-6 &&
           p.z + p.dz <= cont.H + 1e-6;
  }

  // Returns true if the box at (x,y,z) has enough support underneath.
  function isSupported(p, placed) {
    if (p.z < 0.01) return true; // on floor
    const SUPPORT_RATIO = 0.6;
    const area = p.dx * p.dy;
    let supportArea = 0;
    for (const q of placed) {
      if (Math.abs(q.z + q.dz - p.z) > 0.5) continue;
      const ox = Math.max(0, Math.min(p.x + p.dx, q.x + q.dx) - Math.max(p.x, q.x));
      const oy = Math.max(0, Math.min(p.y + p.dy, q.y + q.dy) - Math.max(p.y, q.y));
      supportArea += ox * oy;
    }
    return supportArea / area >= SUPPORT_RATIO;
  }

  // True if anything is stacked on top of this box
  function hasOnTop(p, placed) {
    for (const q of placed) {
      if (Math.abs(q.z - (p.z + p.dz)) > 0.5) continue;
      const ox = Math.max(0, Math.min(p.x + p.dx, q.x + q.dx) - Math.max(p.x, q.x));
      const oy = Math.max(0, Math.min(p.y + p.dy, q.y + q.dy) - Math.max(p.y, q.y));
      if (ox * oy > 0.01) return true;
    }
    return false;
  }

  function placeAttempt(item, eps, placed, cont, totalWeight, opts) {
    const rots = permutations(item.tilt);
    // sort EPs to prefer back-left-bottom: lower x first (fill from front), then y, then z
    const epsSorted = eps.slice().sort((a, b) =>
      (a.z - b.z) || (a.x - b.x) || (a.y - b.y)
    );
    let best = null;
    let bestScore = Infinity;
    for (const ep of epsSorted) {
      for (const r of rots) {
        const dims = [item.L, item.W, item.H];
        const dx = dims[r[0]], dy = dims[r[1]], dz = dims[r[2]];
        const cand = { x: ep.x, y: ep.y, z: ep.z, dx, dy, dz };
        if (!inBounds(cand, cont)) continue;
        // weight cap
        if (totalWeight + item.weight > cont.maxWeight) continue;
        // collision check
        let bad = false;
        for (const q of placed) { if (intersects(cand, q)) { bad = true; break; } }
        if (bad) continue;
        // support
        if (!isSupported(cand, placed)) continue;
        // no-stack rule: if the box BELOW this one has noStack=true, skip
        if (cand.z > 0.5) {
          let blocked = false;
          for (const q of placed) {
            if (q.noStack && Math.abs(q.z + q.dz - cand.z) < 0.5) {
              const ox = Math.max(0, Math.min(cand.x + cand.dx, q.x + q.dx) - Math.max(cand.x, q.x));
              const oy = Math.max(0, Math.min(cand.y + cand.dy, q.y + q.dy) - Math.max(cand.y, q.y));
              if (ox * oy > 0.01) { blocked = true; break; }
            }
          }
          if (blocked) continue;
        }
        // score: prefer back-left, lowest z — bias toward balance target
        const bt = (opts.balanceTarget !== undefined) ? opts.balanceTarget : 0.5;
        const xBias = bt < 0.35 ? ep.x * 0.6 : bt > 0.65 ? -ep.x * 0.6 : 0;
        const score = ep.x * 1.0 + ep.y * 0.3 + ep.z * 2.0 + xBias;
        if (score < bestScore) { bestScore = score; best = cand; }
      }
    }
    return best;
  }

  function generateExtremePoints(p, placed, cont) {
    // After placing p, add candidate extreme points at the 3 corners.
    // We "project" each EP down/back so it rests on something.
    const candidates = [
      { x: p.x + p.dx, y: p.y, z: p.z },
      { x: p.x, y: p.y + p.dy, z: p.z },
      { x: p.x, y: p.y, z: p.z + p.dz },
    ];
    return candidates.filter(c =>
      c.x <= cont.L && c.y <= cont.W && c.z <= cont.H
    );
  }

  // Main packer
  function pack(items, container, opts = {}) {
    const cont = {
      L: container.L, W: container.W, H: container.H,
      maxWeight: container.maxWeight || 1e9,
    };

    // Expand items into instances
    const instances = [];
    for (const it of items) {
      for (let i = 0; i < it.qty; i++) {
        instances.push({
          itemId: it.id, instanceIdx: i,
          L: it.L, W: it.W, H: it.H, weight: it.weight,
          color: it.color, group: it.group, name: it.name, sku: it.sku,
          tilt: it.tilt, noStack: it.noStack,
        });
      }
    }

    // Sort strategy
    const strat = opts.strategy || 'volumeDesc';
    if (strat === 'volumeDesc') {
      instances.sort((a, b) => (b.L * b.W * b.H) - (a.L * a.W * a.H));
    } else if (strat === 'heaviestFirst') {
      instances.sort((a, b) => b.weight - a.weight);
    } else if (strat === 'byGroup') {
      // group order then volume
      const gOrder = {};
      let i = 0;
      for (const it of instances) {
        if (!(it.group in gOrder)) gOrder[it.group] = i++;
      }
      instances.sort((a, b) =>
        (gOrder[a.group] - gOrder[b.group]) ||
        (b.L * b.W * b.H) - (a.L * a.W * a.H)
      );
    } else if (strat === 'tallestFirst') {
      instances.sort((a, b) => b.H - a.H);
    }

    const containers = [{ placed: [], eps: [{ x: 0, y: 0, z: 0 }], weight: 0 }];
    const unplaced = [];
    let stepIdx = 0;

    for (const inst of instances) {
      let placedSomewhere = false;
      for (const c of containers) {
        const cand = placeAttempt(inst, c.eps, c.placed, cont, c.weight, opts);
        if (cand) {
          const placement = {
            ...cand,
            itemId: inst.itemId, instanceIdx: inst.instanceIdx,
            color: inst.color, group: inst.group, name: inst.name, sku: inst.sku,
            weight: inst.weight, noStack: inst.noStack, step: stepIdx++,
            containerIdx: containers.indexOf(c),
          };
          c.placed.push(placement);
          c.weight += inst.weight;
          // Update extreme points
          // remove EP if it's now inside the placed box's footprint at same z
          c.eps = c.eps.filter(e => !(e.x >= cand.x - 1e-6 && e.x < cand.x + cand.dx - 1e-6 &&
                                        e.y >= cand.y - 1e-6 && e.y < cand.y + cand.dy - 1e-6 &&
                                        Math.abs(e.z - cand.z) < 1e-6));
          for (const ep of generateExtremePoints(cand, c.placed, cont)) c.eps.push(ep);
          placedSomewhere = true;
          break;
        }
      }
      if (!placedSomewhere) {
        if (opts.multiContainer) {
          // open new container
          const newC = { placed: [], eps: [{ x: 0, y: 0, z: 0 }], weight: 0 };
          containers.push(newC);
          const cand = placeAttempt(inst, newC.eps, newC.placed, cont, 0, opts);
          if (cand) {
            const placement = {
              ...cand,
              itemId: inst.itemId, instanceIdx: inst.instanceIdx,
              color: inst.color, group: inst.group, name: inst.name, sku: inst.sku,
              weight: inst.weight, noStack: inst.noStack, step: stepIdx++,
              containerIdx: containers.length - 1,
            };
            newC.placed.push(placement);
            newC.weight += inst.weight;
            for (const ep of generateExtremePoints(cand, newC.placed, cont)) newC.eps.push(ep);
          } else {
            unplaced.push(inst);
          }
        } else {
          unplaced.push(inst);
        }
      }
    }

    // Calculate stats per container
    const containerStats = containers.map((c, idx) => {
      const usedVol = c.placed.reduce((s, p) => s + p.dx * p.dy * p.dz, 0);
      const totalVol = cont.L * cont.W * cont.H;
      // Center of mass + axle estimate
      let cmx = 0, cmy = 0, cmz = 0, totW = 0;
      for (const p of c.placed) {
        const m = p.weight;
        cmx += (p.x + p.dx / 2) * m;
        cmy += (p.y + p.dy / 2) * m;
        cmz += (p.z + p.dz / 2) * m;
        totW += m;
      }
      if (totW > 0) { cmx /= totW; cmy /= totW; cmz /= totW; }
      return {
        idx, placed: c.placed, weight: c.weight,
        usedVol, totalVol,
        volFill: totalVol > 0 ? usedVol / totalVol : 0,
        weightFill: cont.maxWeight > 0 ? c.weight / cont.maxWeight : 0,
        cm: { x: cmx, y: cmy, z: cmz },
        items: c.placed.length,
      };
    });

    return {
      containers: containerStats,
      unplaced,
      totalSteps: stepIdx,
      container: cont,
    };
  }

  // Try multiple strategies and rank by overall efficiency
  function generatePlans(items, container, opts = {}) {
    const strategies = [
      { key: 'volumeDesc', name: 'Volume-first', desc: 'Largest items placed first' },
      { key: 'byGroup', name: 'By destination', desc: 'Group items by drop-off' },
      { key: 'heaviestFirst', name: 'Heavy-bottom', desc: 'Stable weight distribution' },
      { key: 'tallestFirst', name: 'Tall-first', desc: 'Stack vertical cargo first' },
    ];
    const plans = strategies.map(s => {
      const res = pack(items, container, { ...opts, strategy: s.key });
      const first = res.containers[0] || { volFill: 0, weightFill: 0 };
      const bt = opts.balanceTarget !== undefined ? opts.balanceTarget : 0.5;
      const targetX = bt * container.L;
      const balancePenalty = (first.cm && container.L > 0) ? Math.abs(first.cm.x - targetX) / container.L * 0.25 : 0;
      const score = first.volFill * 0.6 + Math.min(first.weightFill, 1) * 0.4 - (res.unplaced.length * 0.01) - balancePenalty;
      return { ...s, result: res, score };
    });
    plans.sort((a, b) => b.score - a.score);
    if (plans.length) plans[0].best = true;
    return plans;
  }

  return { pack, generatePlans };
})();
