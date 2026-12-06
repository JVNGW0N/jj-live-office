(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';

  // Strict 13 Public Departments Allowlist (Order preserved; legacy #07 archived into #M0~#M3)
  const PUBLIC_AGENT_ORDER = [
    'director', 'role1', 'role2', 'role3', 'role5',
    'role6', 'role8', 'role9', 'role10',
    'motion_director', 'motion_converter', 'godot_retargeter', 'combat_integrator',
  ];
  const PUBLIC_AGENT_SET = new Set(PUBLIC_AGENT_ORDER);

  // True 2.5D Isometric Projection (2:1 dimetric)
  const ISO_OX = 600;
  const ISO_OY = 132;
  const ISO_SX = 51;
  const ISO_SY = 25.5;

  function iso(u, v, z = 0) {
    return {
      x: ISO_OX + (u - v) * ISO_SX,
      y: ISO_OY + (u + v) * ISO_SY - z,
    };
  }

  function isoPts(coords) {
    return coords.map(([u, v, z = 0]) => {
      const p = iso(u, v, z);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ');
  }

  const STATUS_META = {
    working: {
      label: 'WORKING',
      kr: '작업중',
      rank: 0,
      color: '#E26324',
      nightColor: '#FF8C42',
      stateText: '⚡ 2.5D 워크스테이션 착석 · 실시간 작업 가동 중',
    },
    blocked: {
      label: 'BLOCKED',
      kr: '차단/반려',
      rank: 1,
      color: '#C83E37',
      nightColor: '#EC6A5E',
      stateText: '🚨 게이트 차단 · 긴급 수정 조치 필요',
    },
    standby: {
      label: 'STANDBY',
      kr: '대기',
      rank: 2,
      color: '#B98722',
      nightColor: '#E9B949',
      stateText: '☕ 라운지 대기 · 지시 수신 준비 완료',
    },
    shipped: {
      label: 'SHIPPED',
      kr: '완료',
      rank: 3,
      color: '#2A7B56',
      nightColor: '#52B788',
      stateText: '✅ 단계 납품 완료 · 선릿 카페 휴식 중',
    },
  };

  // 13 Public Department Visual Identity & Specialized Work Props
  const AGENT_STYLE = {
    director:          { shirt: '#D95D39', hair: '#2A211C', hairStyle: 'crown', wing: 'mezzanine', icon: '🧭', workVerb: '총괄 지휘중', prop: 'director_spire' },
    role1:             { shirt: '#D49522', hair: '#3B281E', hairStyle: 'bun',   wing: 'atelier',   icon: '🎨', workVerb: '이미지 생성중', prop: 'canvas_brush' },
    role2:             { shirt: '#E26324', hair: '#1F2428', hairStyle: 'bob',   wing: 'atelier',   icon: '🧊', workVerb: '3D 모델링중', prop: 'poly_holo' },
    role3:             { shirt: '#B88428', hair: '#4A3123', hairStyle: 'spiky', wing: 'atelier',   icon: '🌐', workVerb: '360° 프리뷰', prop: 'orbit_preview' },
    role5:             { shirt: '#2F6392', hair: '#232830', hairStyle: 'short', wing: 'forge',     icon: '🔧', workVerb: '베이스 메쉬 병합중', prop: 'mesh_caliper' },
    role6:             { shirt: '#7B5394', hair: '#352238', hairStyle: 'long',  wing: 'forge',     icon: '🧩', workVerb: 'UI 구현중', prop: 'ui_wireframe' },
    role8:             { shirt: '#0F8B96', hair: '#212A2E', hairStyle: 'bob',   wing: 'ops',       icon: '📡', workVerb: '실시간 관제중', prop: 'live_radar' },
    role9:             { shirt: '#C94A4A', hair: '#2B1F1D', hairStyle: 'short', wing: 'forge',     icon: '⚖️', workVerb: '이동·물리·밸런스', prop: 'frame_chart' },
    role10:            { shirt: '#D97B29', hair: '#2A2218', hairStyle: 'spiky', wing: 'atelier',   icon: '✨', workVerb: 'VFX 튜닝중', prop: 'vfx_spark' },
    motion_director:   { shirt: '#0E9F8B', hair: '#1C2B2D', hairStyle: 'crown', wing: 'motion',    icon: '🎬', workVerb: '모션 파이프라인 총괄', prop: 'motion_clapper' },
    motion_converter:  { shirt: '#0284C7', hair: '#1E293B', hairStyle: 'short', wing: 'motion',    icon: '🔄', workVerb: 'BVH/GLB 축 변환중', prop: 'axis_convert' },
    godot_retargeter:  { shirt: '#16A34A', hair: '#1E2E24', hairStyle: 'bun',   wing: 'motion',    icon: '🦴', workVerb: 'Humanoid 리타겟중', prop: 'humanoid_map' },
    combat_integrator: { shirt: '#E11D48', hair: '#2E1A21', hairStyle: 'spiky', wing: 'motion',    icon: '⚔️', workVerb: '전투 프레임 연동중', prop: 'hitbox_timeline' },
  };

  // Non-overlapping 13-Station Isometric Layout (verified generous clearance between every desk)
  const ISO_STATIONS = {
    director:          { u: 1.85, v: 1.85, z: 20, dir: 'director', wood: 'walnut', dual: true,  badgeDx: 0,   badgeDy: -16 },
    role1:             { u: 1.20, v: 5.05, z: 0,  dir: 'left',     wood: 'birch',  dual: false, badgeDx: -10, badgeDy: -14 },
    role10:            { u: 3.25, v: 5.00, z: 0,  dir: 'left',     wood: 'birch',  dual: true,  badgeDx: 10,  badgeDy: -14 },
    role3:             { u: 1.15, v: 8.15, z: 0,  dir: 'left',     wood: 'birch',  dual: false, badgeDx: -12, badgeDy: -14 },
    role2:             { u: 3.05, v: 7.45, z: 0,  dir: 'left',     wood: 'birch',  dual: true,  badgeDx: 6,   badgeDy: -18 },
    role5:             { u: 5.20, v: 1.35, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: 10,  badgeDy: -14 },
    role9:             { u: 5.35, v: 3.30, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: -10, badgeDy: -14 },
    role6:             { u: 8.05, v: 2.35, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: 4,   badgeDy: -16 },
    role8:             { u: 5.40, v: 8.95, z: 0,  dir: 'left',     wood: 'birch',  dual: true,  badgeDx: -6,  badgeDy: -16 },
    motion_director:   { u: 7.25, v: 5.05, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: 0,   badgeDy: -16 },
    motion_converter:  { u: 9.20, v: 5.60, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: 10,  badgeDy: -14 },
    godot_retargeter:  { u: 7.10, v: 7.20, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: -8,  badgeDy: -14 },
    combat_integrator: { u: 9.20, v: 8.70, z: 0,  dir: 'right',    wood: 'walnut', dual: true,  badgeDx: 8,   badgeDy: -16 },
  };

  // Isometric Diamond Lounge Waypoints (Sunlit Rug, Pour-Over Bar, Central Promenade)
  const LOUNGE_UV_POINTS = [
    { u: 4.55, v: 5.30 },
    { u: 5.65, v: 5.45 },
    { u: 4.45, v: 6.45 },
    { u: 5.25, v: 6.85 },
    { u: 5.95, v: 6.25 },
    { u: 4.65, v: 7.55 },
    { u: 5.65, v: 7.65 },
    { u: 4.25, v: 8.15 },
    { u: 5.05, v: 5.95 },
    { u: 4.85, v: 6.70 },
  ];
  const LOUNGE_POINTS = LOUNGE_UV_POINTS.map(({ u, v }) => iso(u, v, 0));

  let liveState = null;
  let selectedAgentId = null;
  let focusFlashId = null;
  let activeFilter = 'all';
  let drillMode = false;
  let currentTheme = 'day';
  let isStaticHostMode = false;

  const wanderers = new Map();
  let lastWanderSort = 0;

  const svgEl = document.getElementById('floorplan-svg');
  const viewportEl = document.getElementById('floorplan-viewport');
  const speechEl = document.getElementById('speech-bubble');
  const speechCodeEl = document.getElementById('speech-code');
  const speechDeptEl = document.getElementById('speech-dept');
  const speechStatusEl = document.getElementById('speech-status');
  const speechTextEl = document.getElementById('speech-text');
  const speechTaskEl = document.getElementById('speech-task');
  const sseBadgeEl = document.getElementById('sse-badge');
  const themeToggleBtn = document.getElementById('theme-toggle');
  const drillBtn = document.getElementById('drill-btn');
  const clearCmdBtn = document.getElementById('clear-cmd-btn');

  function el(tag, attrs = {}, text = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'xlink:href') {
        node.setAttributeNS(XLINK_NS, k, String(v));
      } else {
        node.setAttribute(k, String(v));
      }
    }
    if (text !== null) node.textContent = text;
    return node;
  }

  function truncate(str, maxLen) {
    if (!str) return '';
    return str.length > maxLen ? `${str.slice(0, maxLen - 1)}…` : str;
  }

  function isNight() {
    return currentTheme === 'night';
  }

  function statusColor(status) {
    const meta = STATUS_META[status] || STATUS_META.standby;
    return isNight() ? meta.nightColor : meta.color;
  }

  function getAgentStyle(ag) {
    const preset = AGENT_STYLE[ag.id] || {};
    return {
      shirt: preset.shirt || ag.shirt || '#2F6392',
      hair: preset.hair || '#26211D',
      hairStyle: preset.hairStyle || 'short',
      icon: preset.icon || '🛠️',
      workVerb: preset.workVerb || '작업중',
      prop: preset.prop || 'ui_wireframe',
    };
  }

  function formatShortTime(isoStr) {
    if (!isoStr || typeof isoStr !== 'string') return '--:--';
    const hhmm = isoStr.length >= 16 ? isoStr.slice(11, 16) : isoStr;
    try {
      const then = new Date(isoStr).getTime();
      if (!Number.isFinite(then)) return hhmm;
      const diffMin = Math.floor((Date.now() - then) / 60000);
      if (diffMin >= 0 && diffMin < 1) return `${hhmm} · 방금`;
      if (diffMin >= 1 && diffMin < 60) return `${hhmm} · ${diffMin}분 전`;
      if (diffMin >= 60 && diffMin < 1440) return `${hhmm} · ${Math.floor(diffMin / 60)}시간 전`;
      return hhmm;
    } catch {
      return hhmm;
    }
  }

  function getEffectiveAgents() {
    if (!liveState || !Array.isArray(liveState.agents)) return [];
    // Strictly filter to the 13 public departments only
    const publicAgents = liveState.agents.filter((ag) => PUBLIC_AGENT_SET.has(ag.id));
    publicAgents.sort((a, b) => PUBLIC_AGENT_ORDER.indexOf(a.id) - PUBLIC_AGENT_ORDER.indexOf(b.id));
    return publicAgents.map((ag) => {
      if (drillMode && (ag.status === 'standby' || ag.status === 'shipped')) {
        return {
          ...ag,
          status: 'working',
          speech: `[소집 테스트] ${ag.name} 자리로 긴급 복귀! 전용 워크스테이션 가동 중!`,
        };
      }
      return ag;
    });
  }

  // =========================================================================
  // Isometric Primitive Drawing Helpers
  // =========================================================================
  function drawIsoBox(parent, u, v, du, dv, z0, dz, colors, stroke = 'none', strokeWidth = 0.8) {
    const g = el('g');
    g.appendChild(el('polygon', {
      points: isoPts([
        [u, v, z0 + dz],
        [u + du, v, z0 + dz],
        [u + du, v + dv, z0 + dz],
        [u, v + dv, z0 + dz],
      ]),
      fill: colors.top,
      stroke,
      'stroke-width': strokeWidth,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(el('polygon', {
      points: isoPts([
        [u, v + dv, z0 + dz],
        [u + du, v + dv, z0 + dz],
        [u + du, v + dv, z0],
        [u, v + dv, z0],
      ]),
      fill: colors.left,
      stroke,
      'stroke-width': strokeWidth,
      'stroke-linejoin': 'round',
    }));
    g.appendChild(el('polygon', {
      points: isoPts([
        [u + du, v, z0 + dz],
        [u + du, v + dv, z0 + dz],
        [u + du, v + dv, z0],
        [u + du, v, z0],
      ]),
      fill: colors.right,
      stroke,
      'stroke-width': strokeWidth,
      'stroke-linejoin': 'round',
    }));
    parent.appendChild(g);
    return g;
  }

  function drawIsoFloorMat(parent, u, v, du, dv, z, fill, stroke, dash = '') {
    const attrs = {
      points: isoPts([
        [u, v, z],
        [u + du, v, z],
        [u + du, v + dv, z],
        [u, v + dv, z],
      ]),
      fill,
      stroke,
      'stroke-width': 1.5,
      'stroke-linejoin': 'round',
    };
    if (dash) attrs['stroke-dasharray'] = dash;
    const poly = el('polygon', attrs);
    parent.appendChild(poly);
    return poly;
  }

  function drawWingBadge(parent, u, v, z, code, label, accent) {
    const p = iso(u, v, z);
    const g = el('g', { transform: `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`, 'aria-hidden': 'true' });
    const w = 136;
    g.appendChild(el('rect', {
      x: -w / 2, y: -11, width: w, height: 21, rx: 10.5,
      fill: 'var(--iso-label-bg)',
      stroke: accent,
      'stroke-width': 1.3,
    }));
    g.appendChild(el('circle', { cx: -w / 2 + 12, cy: -0.5, r: 4, fill: accent }));
    g.appendChild(el('text', {
      x: -w / 2 + 21, y: 3,
      fill: 'var(--iso-label-ink)',
      'font-family': 'var(--mono)',
      'font-size': 9.4,
      'font-weight': 800,
    }, `${code} ${label}`));
    parent.appendChild(g);
  }

  // =========================================================================
  // Architectural Props: Plants, Coffee Bar, Rug, Sculpture, Turntable
  // =========================================================================
  function drawMonsteraPlant(parent, u, v, z = 0, scale = 1) {
    const p = iso(u, v, z);
    const g = el('g', { transform: `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) scale(${scale})`, 'aria-hidden': 'true' });
    g.appendChild(el('ellipse', { cx: 0, cy: 4, rx: 14, ry: 7, fill: 'rgba(35, 22, 10, 0.22)' }));
    g.appendChild(el('path', {
      d: 'M -9 -10 L 9 -10 L 7 3 C 7 6 -7 6 -7 3 Z',
      fill: '#C96543', stroke: '#8E4127', 'stroke-width': 1,
    }));
    g.appendChild(el('ellipse', { cx: 0, cy: -10, rx: 9.5, ry: 4.5, fill: '#DE7B57', stroke: '#8E4127', 'stroke-width': 0.9 }));
    g.appendChild(el('ellipse', { cx: 0, cy: -10, rx: 6.5, ry: 2.8, fill: '#4E3829' }));
    const leaves = [
      { cx: -11, cy: -18, rx: 8.5, ry: 4.5, rot: -28, col: '#2A7B56' },
      { cx: 11, cy: -19, rx: 8.5, ry: 4.5, rot: 26, col: '#349166' },
      { cx: -6, cy: -26, rx: 7.5, ry: 4.2, rot: -55, col: '#3EA676' },
      { cx: 7, cy: -25, rx: 7.5, ry: 4.2, rot: 52, col: '#2D855D' },
      { cx: 0, cy: -29, rx: 6.8, ry: 4.2, rot: -5, col: '#4EB885' },
    ];
    for (const lf of leaves) {
      g.appendChild(el('line', { x1: 0, y1: -10, x2: lf.cx, y2: lf.cy, stroke: '#1F5C40', 'stroke-width': 1.4 }));
      g.appendChild(el('ellipse', {
        cx: lf.cx, cy: lf.cy, rx: lf.rx, ry: lf.ry,
        fill: lf.col, stroke: '#1C4D36', 'stroke-width': 0.7,
        transform: `rotate(${lf.rot} ${lf.cx} ${lf.cy})`,
      }));
    }
    parent.appendChild(g);
  }

  function drawSculpturePlinth(parent, u, v) {
    const g = el('g', { 'aria-hidden': 'true' });
    drawIsoBox(g, u, v, 0.72, 0.72, 0, 22, {
      top: isNight() ? '#53473E' : '#F4ECE0',
      left: isNight() ? '#3E342D' : '#DFD4C4',
      right: isNight() ? '#2E2621' : '#C8BAAA',
    }, isNight() ? '#68594D' : '#B9A996', 0.8);

    const topP = iso(u + 0.36, v + 0.36, 22);
    g.appendChild(el('ellipse', { cx: topP.x, cy: topP.y - 2, rx: 14, ry: 7, fill: 'var(--iso-lamp-glow)', class: 'lamp-halo' }));
    g.appendChild(el('rect', { x: topP.x - 4, y: topP.y - 10, width: 8, height: 9, rx: 2, fill: '#E8DDD0', stroke: '#9E8F7F', 'stroke-width': 0.8 }));
    g.appendChild(el('circle', { cx: topP.x, cy: topP.y - 18, r: 9.5, fill: '#F7F1E7', stroke: '#9E8F7F', 'stroke-width': 0.9 }));
    g.appendChild(el('circle', { cx: topP.x - 3.2, cy: topP.y - 17.5, r: 1.5, fill: '#2F6392' }));
    g.appendChild(el('circle', { cx: topP.x + 3.2, cy: topP.y - 17.5, r: 1.5, fill: '#2F6392' }));
    g.appendChild(el('ellipse', { cx: topP.x, cy: topP.y - 29, rx: 8, ry: 3, fill: 'none', stroke: '#D49522', 'stroke-width': 1.2 }));
    parent.appendChild(g);
  }

  function drawTurntableDummy(parent, u, v) {
    const g = el('g', { 'aria-hidden': 'true' });
    drawIsoBox(g, u, v, 0.78, 0.78, 0, 14, {
      top: isNight() ? '#3D4854' : '#E2E9EE',
      left: isNight() ? '#2B343E' : '#C6D2DC',
      right: isNight() ? '#20272F' : '#AEBCC8',
    }, isNight() ? '#536273' : '#96A6B4', 0.8);

    const p = iso(u + 0.39, v + 0.39, 14);
    g.appendChild(el('ellipse', { cx: p.x, cy: p.y, rx: 16, ry: 8, fill: isNight() ? '#243442' : '#D5E7F2', stroke: '#2F6392', 'stroke-width': 1.3 }));
    g.appendChild(el('ellipse', { cx: p.x, cy: p.y, rx: 11, ry: 5.5, fill: 'none', stroke: '#2A7B56', 'stroke-width': 1.2, 'stroke-dasharray': '4 3', class: 'turntable-ring' }));
    g.appendChild(el('line', { x1: p.x - 3, y1: p.y - 1, x2: p.x - 5, y2: p.y - 11, stroke: '#B07B4F', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    g.appendChild(el('line', { x1: p.x + 3, y1: p.y - 1, x2: p.x + 5, y2: p.y - 11, stroke: '#B07B4F', 'stroke-width': 2.2, 'stroke-linecap': 'round' }));
    g.appendChild(el('rect', { x: p.x - 5, y: p.y - 23, width: 10, height: 12, rx: 4, fill: '#D5A577', stroke: '#7D5432', 'stroke-width': 0.9 }));
    g.appendChild(el('line', { x1: p.x - 5, y1: p.y - 20, x2: p.x - 12, y2: p.y - 14, stroke: '#C99566', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    g.appendChild(el('line', { x1: p.x + 5, y1: p.y - 20, x2: p.x + 12, y2: p.y - 25, stroke: '#C99566', 'stroke-width': 2, 'stroke-linecap': 'round' }));
    g.appendChild(el('circle', { cx: p.x, cy: p.y - 29, r: 5.2, fill: '#E8C5A0', stroke: '#7D5432', 'stroke-width': 0.9 }));
    parent.appendChild(g);
  }

  function drawCoffeeBar(parent, u, v) {
    const g = el('g', { 'aria-hidden': 'true' });
    drawIsoFloorMat(g, u - 0.08, v - 0.08, 1.38, 0.88, 0.2, 'rgba(38, 24, 12, 0.16)', 'none');
    drawIsoBox(g, u, v, 1.25, 0.72, 0, 22, {
      top: 'var(--iso-desk-birch-top)',
      left: 'var(--iso-desk-walnut-l)',
      right: 'var(--iso-desk-walnut-r)',
    }, isNight() ? '#4A3628' : '#A98A63', 0.9);

    drawIsoBox(g, u + 0.14, v + 0.12, 0.42, 0.36, 22, 13, {
      top: '#D95D39', left: '#B24729', right: '#8F361D',
    }, '#6B2613', 0.8);

    const kP = iso(u + 0.82, v + 0.34, 22);
    g.appendChild(el('ellipse', { cx: kP.x, cy: kP.y - 2, rx: 6, ry: 3.5, fill: '#C87846', stroke: '#7A4220', 'stroke-width': 0.8 }));
    g.appendChild(el('path', { d: `M ${kP.x - 5} ${kP.y - 2} L ${kP.x - 3.5} ${kP.y - 10} L ${kP.x + 3.5} ${kP.y - 10} L ${kP.x + 5} ${kP.y - 2} Z`, fill: '#DF8B56', stroke: '#7A4220', 'stroke-width': 0.8 }));
    g.appendChild(el('path', {
      d: `M ${kP.x - 2} ${kP.y - 13} Q ${kP.x - 5} ${kP.y - 18} ${kP.x - 1} ${kP.y - 23}`,
      fill: 'none', stroke: isNight() ? '#F4D5B8' : '#FFFDF9', 'stroke-width': 1.4, 'stroke-linecap': 'round', class: 'steam-wisp',
    }));
    g.appendChild(el('path', {
      d: `M ${kP.x + 4} ${kP.y - 12} Q ${kP.x + 7} ${kP.y - 17} ${kP.x + 3} ${kP.y - 22}`,
      fill: 'none', stroke: isNight() ? '#F4D5B8' : '#FFFDF9', 'stroke-width': 1.2, 'stroke-linecap': 'round', class: 'steam-wisp-2',
    }));

    const m1 = iso(u + 1.04, v + 0.45, 22);
    g.appendChild(el('rect', { x: m1.x - 3, y: m1.y - 6, width: 6, height: 6, rx: 1.5, fill: '#FBF8F3', stroke: '#B0A08D', 'stroke-width': 0.8 }));
    const m2 = iso(u + 0.65, v + 0.55, 22);
    g.appendChild(el('rect', { x: m2.x - 3, y: m2.y - 6, width: 6, height: 6, rx: 1.5, fill: '#2A7B56', stroke: '#1C5339', 'stroke-width': 0.8 }));

    const signP = iso(u + 0.62, v + 0.72, 10);
    g.appendChild(el('text', {
      x: 0, y: 3, 'text-anchor': 'middle', fill: '#F7EAD7',
      'font-family': 'var(--mono)', 'font-size': 7.5, 'font-weight': 800,
      transform: `translate(${signP.x.toFixed(1)}, ${signP.y.toFixed(1)}) skewY(26.5)`,
    }, 'POUR-OVER CAFE'));

    parent.appendChild(g);
  }

  function drawSunlitMeetingRug(parent, u, v) {
    const p = iso(u, v, 0);
    const g = el('g', { transform: `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})`, 'aria-hidden': 'true' });
    g.appendChild(el('ellipse', {
      cx: 0, cy: 0, rx: 76, ry: 38,
      fill: isNight() ? '#46372C' : '#F3E7D4',
      stroke: isNight() ? '#755B46' : '#D5BC9B',
      'stroke-width': 2.2,
    }));
    g.appendChild(el('ellipse', {
      cx: 0, cy: 0, rx: 62, ry: 31, fill: 'none',
      stroke: isNight() ? '#D49522' : '#D95D39', 'stroke-width': 1.2, 'stroke-dasharray': '5 5', opacity: 0.55,
    }));
    g.appendChild(el('ellipse', { cx: 0, cy: 0, rx: 44, ry: 22, fill: isNight() ? '#3D3026' : '#EBD9BE' }));

    g.appendChild(el('ellipse', { cx: 0, cy: 5, rx: 23, ry: 11.5, fill: 'rgba(35, 22, 10, 0.2)' }));
    g.appendChild(el('path', { d: 'M -21 -4 L -21 1 A 21 10.5 0 0 0 21 1 L 21 -4 Z', fill: 'var(--iso-desk-walnut-r)' }));
    g.appendChild(el('ellipse', { cx: 0, cy: -4, rx: 21, ry: 10.5, fill: 'var(--iso-desk-walnut-top)', stroke: 'var(--iso-desk-walnut-l)', 'stroke-width': 1 }));
    g.appendChild(el('polygon', { points: '-10,-6 1,-10 9,-5 -2,-1', fill: '#FBF8F3', stroke: '#C4B5A0', 'stroke-width': 0.7 }));
    g.appendChild(el('circle', { cx: 8, cy: -4, r: 2.6, fill: '#D95D39' }));

    const cushions = [
      { cx: -40, cy: -8, fill: '#D95D39' },
      { cx: 38, cy: 9, fill: '#2A7B56' },
      { cx: -10, cy: 23, fill: '#D49522' },
    ];
    for (const c of cushions) {
      g.appendChild(el('ellipse', { cx: c.cx, cy: c.cy + 2, rx: 10.5, ry: 5.2, fill: 'rgba(30,20,10,0.18)' }));
      g.appendChild(el('ellipse', { cx: c.cx, cy: c.cy, rx: 10, ry: 5, fill: c.fill, stroke: 'rgba(0,0,0,0.18)', 'stroke-width': 0.8 }));
    }
    parent.appendChild(g);
  }

  function drawDirectorMonolith(parent, meta, workingCount, totalCount) {
    const u = 0.55;
    const v = 2.45;
    const z = 20;
    const g = el('g', { 'aria-hidden': 'true' });
    drawIsoBox(g, u, v, 0.32, 0.95, z, 42, {
      top: '#3B322C', left: '#2A231F', right: '#1E1916',
    }, '#5A4A3E', 0.9);

    g.appendChild(el('polygon', {
      points: isoPts([
        [u + 0.33, v + 0.08, z + 38],
        [u + 0.33, v + 0.88, z + 38],
        [u + 0.33, v + 0.88, z + 7],
        [u + 0.33, v + 0.08, z + 7],
      ]),
      fill: isNight() ? '#1B2D26' : '#1E332B',
      stroke: workingCount > 0 ? '#FF8C42' : '#52B788',
      'stroke-width': 1.2,
    }));

    const p = iso(u + 0.36, v + 0.48, z + 27);
    g.appendChild(el('text', {
      x: 0, y: 0, 'text-anchor': 'middle',
      fill: workingCount > 0 ? '#FFB778' : '#95E3BD',
      'font-family': 'var(--mono)', 'font-size': 7.5, 'font-weight': 800,
      transform: `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) skewY(-26.5)`,
    }, `ACT ${workingCount}/${totalCount}`));

    const p2 = iso(u + 0.36, v + 0.48, z + 16);
    g.appendChild(el('text', {
      x: 0, y: 0, 'text-anchor': 'middle', fill: '#F4C97A',
      'font-family': 'var(--mono)', 'font-size': 6.6, 'font-weight': 700,
      transform: `translate(${p2.x.toFixed(1)}, ${p2.y.toFixed(1)}) skewY(-26.5)`,
    }, truncate(meta.repo_branch || 'main', 10)));

    parent.appendChild(g);
  }

  // =========================================================================
  // Department-Specific Specialized Animated Work Props (10 Distinct Visuals!)
  // =========================================================================
  function drawDepartmentProp(parent, propType, anchor, isWorking, accentCol) {
    const g = el('g', {
      transform: `translate(${anchor.x.toFixed(1)}, ${anchor.y.toFixed(1)})`,
      opacity: isWorking ? 1 : 0.62,
      'aria-hidden': 'true',
    });

    const glowCol = isWorking ? (isNight() ? '#38C6D4' : '#0F8B96') : accentCol;
    const warmCol = isWorking ? (isNight() ? '#FF8C42' : '#E26324') : accentCol;

    if (propType === 'poly_holo') {
      // #02 3D Modeling: Spinning 3D wireframe octahedron hologram + projection pad
      g.appendChild(el('ellipse', { cx: 0, cy: 7, rx: 11, ry: 5.5, fill: isWorking ? 'rgba(56, 198, 212, 0.25)' : 'rgba(120,120,120,0.16)', stroke: glowCol, 'stroke-width': 1 }));
      const holo = el('g', { class: isWorking ? 'holo-spin' : '' });
      holo.appendChild(el('polygon', { points: '0,-13 10,-2 0,4 -10,-2', fill: isWorking ? 'rgba(255, 140, 66, 0.28)' : 'rgba(226,99,36,0.15)', stroke: warmCol, 'stroke-width': 1.3 }));
      holo.appendChild(el('line', { x1: 0, y1: -13, x2: 0, y2: 4, stroke: glowCol, 'stroke-width': 1 }));
      holo.appendChild(el('line', { x1: -10, y1: -2, x2: 10, y2: -2, stroke: glowCol, 'stroke-width': 0.9 }));
      g.appendChild(holo);
      if (isWorking) {
        g.appendChild(el('ellipse', { cx: 0, cy: -3, rx: 12, ry: 4, fill: 'none', stroke: glowCol, 'stroke-width': 1.1, 'stroke-dasharray': '3 2', class: 'holo-scan-ring' }));
      }
    } else if (propType === 'live_radar') {
      // #08 Live Office Ops: Live rotating radar sweep disc + telemetry blip
      g.appendChild(el('circle', { cx: 0, cy: -3, r: 10.5, fill: isWorking ? '#132A2E' : '#262422', stroke: glowCol, 'stroke-width': 1.3 }));
      g.appendChild(el('circle', { cx: 0, cy: -3, r: 6.2, fill: 'none', stroke: glowCol, 'stroke-width': 0.7, opacity: 0.6 }));
      const sweep = el('g', { class: isWorking ? 'radar-sweep' : '' });
      sweep.appendChild(el('line', { x1: 0, y1: -3, x2: 8.5, y2: -7, stroke: warmCol, 'stroke-width': 1.7, 'stroke-linecap': 'round' }));
      sweep.appendChild(el('path', { d: 'M 0 -3 L 8.5 -7 A 9.5 9.5 0 0 1 9.5 -2 Z', fill: glowCol, opacity: 0.35 }));
      g.appendChild(sweep);
      g.appendChild(el('circle', { cx: -4, cy: -6, r: 1.6, fill: warmCol }));
      g.appendChild(el('circle', { cx: 4, cy: 1, r: 1.4, fill: '#52B788' }));
    } else if (propType === 'canvas_brush') {
      // #01 Image Generation: Mini easel canvas with color swatches + animated brush
      g.appendChild(el('rect', { x: -9, y: -12, width: 18, height: 14, rx: 2, fill: '#FBF8F3', stroke: '#8A6746', 'stroke-width': 1.2 }));
      g.appendChild(el('rect', { x: -6.5, y: -9.5, width: 5, height: 4.5, rx: 1, fill: '#E26324' }));
      g.appendChild(el('rect', { x: 0, y: -9.5, width: 6.5, height: 4.5, rx: 1, fill: '#D49522' }));
      g.appendChild(el('rect', { x: -6.5, y: -3.5, width: 13, height: 3.5, rx: 1, fill: '#2F6392' }));
      const br = el('g', { class: isWorking ? 'brush-sweep' : '' });
      br.appendChild(el('line', { x1: 4, y1: -2, x2: 12, y2: -11, stroke: '#5C3D22', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      br.appendChild(el('circle', { cx: 3.5, cy: -1.5, r: 2, fill: '#E26324' }));
      g.appendChild(br);
    } else if (propType === 'orbit_preview') {
      // #03 Web Preview: 360° orbit ring + browser viewport
      g.appendChild(el('rect', { x: -9, y: -11, width: 18, height: 12, rx: 2, fill: '#1E2A38', stroke: glowCol, 'stroke-width': 1.1 }));
      g.appendChild(el('circle', { cx: 0, cy: -5, r: 3.2, fill: '#D49522' }));
      const orb = el('g', { class: isWorking ? 'radar-sweep' : '' });
      orb.appendChild(el('ellipse', { cx: 0, cy: -5, rx: 11, ry: 4.2, fill: 'none', stroke: glowCol, 'stroke-width': 1.1, 'stroke-dasharray': '4 3' }));
      g.appendChild(orb);
    } else if (propType === 'mesh_caliper') {
      // #05 Modeling Integration: 3D silhouette + precision neck-seam digital caliper
      g.appendChild(el('circle', { cx: 0, cy: -9, r: 4.5, fill: 'none', stroke: '#6DA3D1', 'stroke-width': 1.3 }));
      g.appendChild(el('path', { d: 'M -6 2 Q 0 -3 6 2', fill: 'none', stroke: '#6DA3D1', 'stroke-width': 1.4 }));
      const cal = el('g', { class: isWorking ? 'caliper-scan' : '' });
      cal.appendChild(el('line', { x1: -10, y1: -4, x2: 10, y2: -4, stroke: warmCol, 'stroke-width': 1.4, 'stroke-dasharray': '2 2' }));
      cal.appendChild(el('line', { x1: -10, y1: -7, x2: -10, y2: -1, stroke: warmCol, 'stroke-width': 1.6 }));
      cal.appendChild(el('line', { x1: 10, y1: -7, x2: 10, y2: -1, stroke: warmCol, 'stroke-width': 1.6 }));
      g.appendChild(cal);
    } else if (propType === 'ui_wireframe') {
      // #06 UI Implementation: Floating UI layout frame + animated sliding cards
      g.appendChild(el('rect', { x: -10, y: -12, width: 20, height: 14, rx: 2.5, fill: '#241D2E', stroke: '#B88FD4', 'stroke-width': 1.2 }));
      g.appendChild(el('rect', { x: -8, y: -10, width: 16, height: 3, rx: 1, fill: '#B88FD4' }));
      const slide = el('g', { class: isWorking ? 'ui-bar-slide' : '' });
      slide.appendChild(el('rect', { x: -8, y: -5.5, width: 7, height: 5.5, rx: 1, fill: '#38C6D4' }));
      slide.appendChild(el('rect', { x: 1, y: -5.5, width: 7, height: 5.5, rx: 1, fill: '#FF8C42' }));
      g.appendChild(slide);
    } else if (propType === 'rig_wave') {
      // #07 Motion: Rigged skeleton waveform + pulsing bone joints
      const wave = el('g', { class: isWorking ? 'wave-pulse' : '' });
      wave.appendChild(el('polyline', {
        points: '-10,-2 -5,-10 0,-3 5,-11 10,-2',
        fill: 'none', stroke: '#52B788', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round',
      }));
      wave.appendChild(el('circle', { cx: -5, cy: -10, r: 1.8, fill: '#FF8C42' }));
      wave.appendChild(el('circle', { cx: 0, cy: -3, r: 1.8, fill: '#38C6D4' }));
      wave.appendChild(el('circle', { cx: 5, cy: -11, r: 1.8, fill: '#FF8C42' }));
      g.appendChild(wave);
    } else if (propType === 'frame_chart') {
      // #09 Game Systems & Balance: Animated hitbox / frame-data bar chart
      g.appendChild(el('rect', { x: -10, y: -12, width: 20, height: 14, rx: 2, fill: '#2B1F1D', stroke: '#C94A4A', 'stroke-width': 1.1 }));
      g.appendChild(el('rect', { x: -7, y: -8, width: 3.5, height: 8, rx: 0.8, fill: '#52B788', class: isWorking ? 'bar-eq-a' : '' }));
      g.appendChild(el('rect', { x: -1.8, y: -10, width: 3.5, height: 10, rx: 0.8, fill: '#FF8C42', class: isWorking ? 'bar-eq-b' : '' }));
      g.appendChild(el('rect', { x: 3.4, y: -7, width: 3.5, height: 7, rx: 0.8, fill: '#EC6A5E', class: isWorking ? 'bar-eq-c' : '' }));
    } else if (propType === 'vfx_spark') {
      // #10 VFX & Impact: Controlled subtle spark particles & wind ring
      g.appendChild(el('ellipse', { cx: 0, cy: 2, rx: 9, ry: 4.5, fill: 'none', stroke: '#D97B29', 'stroke-width': 1.2, 'stroke-dasharray': '3 2' }));
      g.appendChild(el('polygon', { points: '-3,-8 -1,-12 1,-8 4,-6 1,-4 -1,0 -3,-4 -6,-6', fill: '#F4A261', class: isWorking ? 'vfx-spark-a' : '' }));
      g.appendChild(el('circle', { cx: 6, cy: -9, r: 1.8, fill: '#38C6D4', class: isWorking ? 'vfx-spark-b' : '' }));
      g.appendChild(el('circle', { cx: -6, cy: -11, r: 1.4, fill: '#FFE082', class: isWorking ? 'vfx-spark-b' : '' }));
    } else if (propType === 'director_spire') {
      // #00 Director: Executive holographic broadcast spire
      g.appendChild(el('line', { x1: 0, y1: 4, x2: 0, y2: -10, stroke: '#D95D39', 'stroke-width': 2 }));
      g.appendChild(el('circle', { cx: 0, cy: -12, r: 3.6, fill: isWorking ? '#FF8C42' : '#F4B942', stroke: '#FFF', 'stroke-width': 1 }));
      g.appendChild(el('ellipse', { cx: 0, cy: -12, rx: 10, ry: 4.5, fill: 'none', stroke: glowCol, 'stroke-width': 1.1, 'stroke-dasharray': '3 2', class: 'turntable-ring' }));
    } else if (propType === 'motion_clapper') {
      // #M0 Motion Director: Action clapperboard + director timeline playhead
      g.appendChild(el('rect', { x: -10, y: -9, width: 20, height: 12, rx: 2, fill: '#182C2A', stroke: '#0E9F8B', 'stroke-width': 1.2 }));
      g.appendChild(el('path', { d: 'M -10 -9 L 10 -12 L 10 -8 L -10 -5 Z', fill: '#0E9F8B', opacity: 0.9 }));
      g.appendChild(el('line', { x1: -6, y1: -2, x2: 7, y2: -2, stroke: '#5EEAD4', 'stroke-width': 1.2 }));
      g.appendChild(el('circle', { cx: 2, cy: -2, r: 2, fill: warmCol, class: isWorking ? 'vfx-spark-a' : '' }));
    } else if (propType === 'axis_convert') {
      // #M1 Motion Converter: Y-Up / -Z Forward 3D axis gizmo + conversion ring
      g.appendChild(el('ellipse', { cx: 0, cy: 1, rx: 10, ry: 4.5, fill: 'none', stroke: '#0284C7', 'stroke-width': 1.1, 'stroke-dasharray': '4 2', class: isWorking ? 'turntable-ring' : '' }));
      g.appendChild(el('line', { x1: 0, y1: 1, x2: 0, y2: -11, stroke: '#22C55E', 'stroke-width': 1.8, 'stroke-linecap': 'round' }));
      g.appendChild(el('line', { x1: 0, y1: 1, x2: 9, y2: -2, stroke: '#EF4444', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
      g.appendChild(el('line', { x1: 0, y1: 1, x2: -8, y2: -3, stroke: '#38BDF8', 'stroke-width': 1.6, 'stroke-linecap': 'round' }));
      g.appendChild(el('circle', { cx: 0, cy: 1, r: 2.1, fill: '#F8FAFC' }));
    } else if (propType === 'humanoid_map') {
      // #M2 Godot Retargeter: SkeletonProfileHumanoid mini rig silhouette
      const rig = el('g', { class: isWorking ? 'wave-pulse' : '' });
      rig.appendChild(el('circle', { cx: 0, cy: -11, r: 2.4, fill: '#4ADE80' }));
      rig.appendChild(el('line', { x1: 0, y1: -8.5, x2: 0, y2: -1.5, stroke: '#4ADE80', 'stroke-width': 1.7 }));
      rig.appendChild(el('line', { x1: -7, y1: -6.5, x2: 7, y2: -6.5, stroke: '#38C6D4', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
      rig.appendChild(el('line', { x1: 0, y1: -1.5, x2: -4.5, y2: 4, stroke: '#4ADE80', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
      rig.appendChild(el('line', { x1: 0, y1: -1.5, x2: 4.5, y2: 4, stroke: '#4ADE80', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));
      g.appendChild(rig);
    } else if (propType === 'hitbox_timeline') {
      // #M3 Combat Integrator: Startup / Active / Recovery / Cancel frame timeline
      g.appendChild(el('rect', { x: -11, y: -10, width: 22, height: 12, rx: 2, fill: '#28161E', stroke: '#E11D48', 'stroke-width': 1.1 }));
      g.appendChild(el('rect', { x: -8.5, y: -5.5, width: 4, height: 4.5, rx: 0.7, fill: '#FBBF24' }));
      g.appendChild(el('rect', { x: -3.5, y: -7.5, width: 5.5, height: 6.5, rx: 0.7, fill: '#FB7185', class: isWorking ? 'bar-eq-b' : '' }));
      g.appendChild(el('rect', { x: 3, y: -5, width: 3.5, height: 4, rx: 0.7, fill: '#60A5FA' }));
      g.appendChild(el('rect', { x: 7, y: -6.5, width: 2.2, height: 5.5, rx: 0.6, fill: '#34D399' }));
    }

    parent.appendChild(g);
  }

  // =========================================================================
  // Cute Isometric Chibi Avatar (Seated & Walking/Relaxing)
  // =========================================================================
  function buildChibiAvatar(style, opts = {}) {
    const { seated = false, working = false, facing = 1, holdingCoffee = false } = opts;
    const g = el('g', { class: working ? 'chibi-bob' : '' });
    const skin = '#F6D7BC';
    const outline = '#2A211C';

    if (!seated) {
      g.appendChild(el('rect', { x: -4.8, y: -3, width: 3.8, height: 6.5, rx: 1.8, fill: '#3A3532' }));
      g.appendChild(el('rect', { x: 1.0, y: -3, width: 3.8, height: 6.5, rx: 1.8, fill: '#3A3532' }));
    }

    g.appendChild(el('rect', {
      x: -8.5, y: -15, width: 17, height: 13, rx: 6,
      fill: style.shirt, stroke: outline, 'stroke-width': 1.1,
    }));
    g.appendChild(el('path', { d: 'M -3.5 -15 L 0 -11.8 L 3.5 -15', fill: 'none', stroke: '#FBF8F3', 'stroke-width': 1.3, 'stroke-linecap': 'round' }));

    if (seated && working) {
      g.appendChild(el('circle', { cx: -7.5, cy: -11, r: 2.5, fill: skin, stroke: outline, 'stroke-width': 0.8, class: 'typing-hand-l' }));
      g.appendChild(el('circle', { cx: 7.5, cy: -11, r: 2.5, fill: skin, stroke: outline, 'stroke-width': 0.8, class: 'typing-hand-r' }));
    } else if (!seated && holdingCoffee) {
      // Relaxed coffee mug in hand for SHIPPED resting avatars!
      const hx = facing >= 0 ? 9.5 : -9.5;
      g.appendChild(el('rect', { x: hx - 2.3, y: -12, width: 4.6, height: 5, rx: 1, fill: '#FBF8F3', stroke: '#8A6746', 'stroke-width': 0.8 }));
      g.appendChild(el('line', { x1: hx, y1: -13.5, x2: hx + 1, y2: -16.5, stroke: '#FFFDF8', 'stroke-width': 1, opacity: 0.75 }));
    }

    g.appendChild(el('circle', { cx: 0, cy: -22, r: 8.6, fill: skin, stroke: outline, 'stroke-width': 1.1 }));

    if (style.hairStyle === 'bun') {
      g.appendChild(el('circle', { cx: 0, cy: -31.5, r: 4.2, fill: style.hair, stroke: outline, 'stroke-width': 0.9 }));
      g.appendChild(el('path', { d: 'M -8.6 -22 A 8.6 8.6 0 0 1 8.6 -22 Q 4 -26.5 -8.6 -23 Z', fill: style.hair }));
    } else if (style.hairStyle === 'long') {
      g.appendChild(el('path', { d: 'M -9 -22 A 9 9 0 0 1 9 -22 L 9.5 -14 L 5.8 -14 L 5.8 -21 Q 0 -25 -5.8 -21 L -5.8 -14 L -9.5 -14 Z', fill: style.hair }));
    } else if (style.hairStyle === 'spiky') {
      g.appendChild(el('path', { d: 'M -8.6 -22 A 8.6 8.6 0 0 1 8.6 -22 L 6 -27 L 2 -25 L -1 -31 L -4 -26 L -8.6 -25 Z', fill: style.hair }));
    } else if (style.hairStyle === 'crown') {
      g.appendChild(el('path', { d: 'M -8.6 -22 A 8.6 8.6 0 0 1 8.6 -22 Q 0 -26.5 -8.6 -22 Z', fill: style.hair }));
      g.appendChild(el('polygon', { points: '-4,-30.5 -2,-34 0,-31.5 2,-34 4,-30.5', fill: '#F4B942', stroke: '#8C5E10', 'stroke-width': 0.7 }));
    } else {
      g.appendChild(el('path', { d: 'M -8.6 -22 A 8.6 8.6 0 0 1 8.6 -22 Q 0 -26.2 -8.6 -22.5 Z', fill: style.hair }));
    }

    const eyeShift = facing >= 0 ? 1.2 : -1.2;
    g.appendChild(el('circle', { cx: -2.6 + eyeShift, cy: -21, r: 1.15, fill: '#1F2428' }));
    g.appendChild(el('circle', { cx: 2.8 + eyeShift, cy: -21, r: 1.15, fill: '#1F2428' }));
    g.appendChild(el('ellipse', { cx: -4.8 + eyeShift, cy: -19.2, rx: 1.6, ry: 0.9, fill: '#E88B7B', opacity: 0.55 }));
    g.appendChild(el('ellipse', { cx: 4.8 + eyeShift, cy: -19.2, rx: 1.6, ry: 0.9, fill: '#E88B7B', opacity: 0.55 }));

    return g;
  }

  // =========================================================================
  // Isometric 3D Workstation Desk Builder (Enhanced for 1-second clarity!)
  // =========================================================================
  function buildIsoWorkstation(ag) {
    const st = ISO_STATIONS[ag.id];
    if (!st) return null;

    const { u, v, z, dir, wood, dual, badgeDx = 0, badgeDy = -14 } = st;
    const isWorking = ag.status === 'working';
    const isBlocked = ag.status === 'blocked';
    const isShipped = ag.status === 'shipped';
    const isStandby = ag.status === 'standby';
    const isSelected = ag.id === selectedAgentId;
    const isDimmed = activeFilter !== 'all' && ag.status !== activeFilter;
    const style = getAgentStyle(ag);
    const sColor = statusColor(ag.status);

    const node = el('g', {
      class: `iso-desk-group${isSelected ? ' is-selected' : ''}${isDimmed ? ' is-dimmed' : ''}`,
      'data-id': ag.id,
      'data-status': ag.status,
      role: 'button',
      tabindex: 0,
    });

    const du = dir === 'director' ? 1.35 : dir === 'left' ? 0.78 : 1.22;
    const dv = dir === 'director' ? 1.35 : dir === 'left' ? 1.22 : 0.78;
    const u0 = u - du / 2;
    const v0 = v - dv / 2;

    // 1. Live WORKING Floor Halo & Expanding Pulse Ring (instantly draws the eye!)
    if (isWorking) {
      drawIsoFloorMat(
        node, u0 - 0.34, v0 - 0.34, du + 0.68, dv + 0.68, z + 0.5,
        isNight() ? 'rgba(255, 140, 66, 0.16)' : 'rgba(226, 99, 36, 0.14)',
        sColor
      );
      node.appendChild(el('polygon', {
        class: 'work-floor-pulse',
        stroke: isNight() ? '#38C6D4' : '#0F8B96',
        points: isoPts([
          [u0 - 0.36, v0 - 0.36, z + 0.8],
          [u0 + du + 0.36, v0 - 0.36, z + 0.8],
          [u0 + du + 0.36, v0 + dv + 0.36, z + 0.8],
          [u0 - 0.36, v0 + dv + 0.36, z + 0.8],
        ]),
      }));
    }

    // 2. Selection Diamond Ring
    if (isSelected) {
      node.appendChild(el('polygon', {
        class: 'iso-select-ring',
        points: isoPts([
          [u0 - 0.28, v0 - 0.28, z + 1.0],
          [u0 + du + 0.28, v0 - 0.28, z + 1.0],
          [u0 + du + 0.28, v0 + dv + 0.28, z + 1.0],
          [u0 - 0.28, v0 + dv + 0.28, z + 1.0],
        ]),
      }));
    }

    // Brief focus ping ring when clicked from Department Board
    if (focusFlashId === ag.id) {
      node.appendChild(el('polygon', {
        class: 'focus-ping',
        points: isoPts([
          [u0 - 0.35, v0 - 0.35, z + 1.2],
          [u0 + du + 0.35, v0 - 0.35, z + 1.2],
          [u0 + du + 0.35, v0 + dv + 0.35, z + 1.2],
          [u0 - 0.35, v0 + dv + 0.35, z + 1.2],
        ]),
      }));
    }

    // Soft ambient floor shadow
    drawIsoFloorMat(node, u0 - 0.08, v0 - 0.08, du + 0.16, dv + 0.16, z + 0.2, 'rgba(38, 25, 13, 0.16)', 'none');

    // Warm desk lamp light pool when working
    const centerTop = iso(u, v, z + 17);
    if (isWorking) {
      node.appendChild(el('ellipse', {
        cx: centerTop.x, cy: centerTop.y + 8, rx: 52, ry: 26,
        fill: 'var(--iso-lamp-glow)',
        class: 'lamp-halo',
      }));
    }

    // Tapered wooden desk legs
    const legCol = wood === 'walnut' ? '#4C301C' : '#9B7D58';
    const legCorners = [
      [u0 + 0.08, v0 + 0.08],
      [u0 + du - 0.08, v0 + 0.08],
      [u0 + 0.08, v0 + dv - 0.08],
      [u0 + du - 0.08, v0 + dv - 0.08],
    ];
    for (const [lu, lv] of legCorners) {
      const pBot = iso(lu, lv, z);
      const pTop = iso(lu, lv, z + 15);
      node.appendChild(el('line', {
        x1: pBot.x, y1: pBot.y, x2: pTop.x, y2: pTop.y,
        stroke: legCol, 'stroke-width': 2.6, 'stroke-linecap': 'round',
      }));
    }

    const chairUV = dir === 'director'
      ? { u: u - 0.45, v: v - 0.45 }
      : dir === 'left'
        ? { u: u + 0.66, v: v + 0.04 }
        : { u: u + 0.04, v: v + 0.66 };
    const chairP = iso(chairUV.u, chairUV.v, z);

    if (dir === 'director') {
      drawChairAndChibi(node, chairP, style, isWorking, isBlocked, isShipped, 0);
    }

    // 3D Isometric Desk Slab
    const woodColors = wood === 'walnut'
      ? { top: 'var(--iso-desk-walnut-top)', left: 'var(--iso-desk-walnut-l)', right: 'var(--iso-desk-walnut-r)' }
      : { top: 'var(--iso-desk-birch-top)', left: 'var(--iso-desk-birch-l)', right: 'var(--iso-desk-birch-r)' };

    drawIsoBox(
      node, u0, v0, du, dv, z + 14, 4.5, woodColors,
      isWorking ? sColor : (isSelected ? 'var(--accent-terracotta)' : 'rgba(65, 42, 22, 0.35)'),
      (isWorking || isSelected) ? 1.5 : 0.8
    );

    // Warm Brass Desk Lamp
    const lampUV = dir === 'left' ? [u0 + 0.16, v0 + 0.16] : [u0 + 0.16, v0 + 0.16];
    const lampBase = iso(lampUV[0], lampUV[1], z + 18.5);
    node.appendChild(el('circle', { cx: lampBase.x, cy: lampBase.y, r: 3.2, fill: '#C89236' }));
    node.appendChild(el('path', {
      d: `M ${lampBase.x} ${lampBase.y} L ${lampBase.x - 4} ${lampBase.y - 12} L ${lampBase.x + 3} ${lampBase.y - 15}`,
      fill: 'none', stroke: '#B8822A', 'stroke-width': 1.5, 'stroke-linecap': 'round',
    }));
    node.appendChild(el('polygon', {
      points: `${lampBase.x + 1},${lampBase.y - 17} ${lampBase.x + 8},${lampBase.y - 14} ${lampBase.x + 3},${lampBase.y - 11}`,
      fill: isWorking ? '#FFD07B' : '#8C7A68', stroke: '#6B4D1A', 'stroke-width': 0.7,
    }));

    // Isometric Monitor(s) on Desk
    const monGlow = isWorking
      ? (isNight() ? '#38C6D4' : '#0F8B96')
      : isBlocked
        ? '#EC6A5E'
        : isShipped
          ? '#52B788'
          : '#D4A847';
    const monBg = isWorking ? '#122930' : isBlocked ? '#3A1918' : '#262422';

    const drawMonitor = (mu, mv, wSpan, orient) => {
      const baseP = iso(mu, mv, z + 18.5);
      node.appendChild(el('line', { x1: baseP.x, y1: baseP.y, x2: baseP.x, y2: baseP.y - 5, stroke: '#4A433D', 'stroke-width': 2.2 }));
      let pts;
      if (orient === 'alongV') {
        pts = isoPts([
          [mu, mv - wSpan / 2, z + 22],
          [mu, mv + wSpan / 2, z + 22],
          [mu, mv + wSpan / 2, z + 37],
          [mu, mv - wSpan / 2, z + 37],
        ]);
      } else {
        pts = isoPts([
          [mu - wSpan / 2, mv, z + 22],
          [mu + wSpan / 2, mv, z + 22],
          [mu + wSpan / 2, mv, z + 37],
          [mu - wSpan / 2, mv, z + 37],
        ]);
      }
      node.appendChild(el('polygon', {
        points: pts,
        fill: monBg,
        stroke: isWorking ? monGlow : '#4A433D',
        'stroke-width': isWorking ? 1.8 : 1.4,
        'stroke-linejoin': 'round',
        class: isWorking ? 'screen-active' : '',
      }));
      const midP = iso(mu, mv, z + 30);
      node.appendChild(el('circle', { cx: midP.x, cy: midP.y, r: isWorking ? 2.5 : 1.5, fill: monGlow, opacity: 0.92 }));
    };

    if (dir === 'director') {
      drawMonitor(u + 0.12, v + 0.25, 0.52, 'alongU');
      drawMonitor(u + 0.28, v - 0.16, 0.46, 'alongV');
    } else if (dir === 'left') {
      drawMonitor(u - 0.16, v, 0.60, 'alongV');
      if (dual) drawMonitor(u - 0.14, v + 0.40, 0.34, 'alongV');
    } else {
      drawMonitor(u, v - 0.16, 0.60, 'alongU');
      if (dual) drawMonitor(u + 0.40, v - 0.14, 0.36, 'alongU');
    }

    // Department-Specific Animated Visual Prop hovering neatly over/beside desk!
    const propAnchor = dir === 'director'
      ? iso(u - 0.22, v + 0.38, z + 32)
      : dir === 'left'
        ? iso(u + 0.08, v - 0.44, z + 29)
        : iso(u - 0.44, v + 0.08, z + 29);
    drawDepartmentProp(node, style.prop, propAnchor, isWorking, style.shirt);

    if (dir !== 'director') {
      drawChairAndChibi(node, chairP, style, isWorking, isBlocked, isShipped, dir === 'left' ? -1 : 1);
    }

    // Status Badges & Live Non-Overlapping Task Callout Card above WORKING desks!
    const topAnchor = iso(u, v, z + 50);

    if (isWorking) {
      const taskChipText = truncate(ag.current_task || style.workVerb, 17);
      const cardW = 152;
      const cardH = 34;
      const cx = topAnchor.x + badgeDx;
      const cy = topAnchor.y + badgeDy;

      const cardPos = el('g', { transform: `translate(${cx.toFixed(1)}, ${cy.toFixed(1)})` });
      const card = el('g', { class: 'work-pill-float' });
      // Subtle drop pointer line to desk
      card.appendChild(el('line', { x1: 0, y1: 12, x2: 0, y2: 21, stroke: sColor, 'stroke-width': 1.5, 'stroke-dasharray': '2 2' }));
      card.appendChild(el('rect', {
        x: -cardW / 2, y: -cardH / 2 - 4, width: cardW, height: cardH, rx: 9,
        fill: isNight() ? '#291E18' : '#FFFDF9',
        stroke: sColor,
        'stroke-width': 1.7,
      }));
      // Top row: live dot + department action verb
      card.appendChild(el('circle', { cx: -cardW / 2 + 12, cy: -10, r: 3.2, fill: sColor }));
      card.appendChild(el('text', {
        x: -cardW / 2 + 20, y: -6.8,
        fill: sColor,
        'font-family': 'var(--sans)',
        'font-size': 9.4,
        'font-weight': 800,
      }, `${style.icon} ${style.workVerb}`));
      // Second row: concise real-time task snippet
      card.appendChild(el('text', {
        x: -cardW / 2 + 10, y: 6.5,
        fill: 'var(--iso-label-ink)',
        'font-family': 'var(--sans)',
        'font-size': 8.6,
        'font-weight': 600,
      }, taskChipText));
      cardPos.appendChild(card);
      node.appendChild(cardPos);
    }

    if (isBlocked) {
      const bG = el('g', { transform: `translate(${topAnchor.x.toFixed(1)}, ${(topAnchor.y - 12).toFixed(1)})` });
      bG.appendChild(el('circle', { cx: 0, cy: 0, r: 12, fill: 'none', stroke: sColor, 'stroke-width': 2, class: 'blocked-ring' }));
      const beacon = el('g', { class: 'blocked-beacon' });
      beacon.appendChild(el('circle', { cx: 0, cy: 0, r: 10.5, fill: sColor, stroke: '#FFF', 'stroke-width': 1.4 }));
      beacon.appendChild(el('text', { x: 0, y: 4, 'text-anchor': 'middle', fill: '#FFF', 'font-family': 'var(--mono)', 'font-size': 13, 'font-weight': 900 }, '!'));
      bG.appendChild(beacon);
      node.appendChild(bG);
    }

    if (isShipped) {
      const sG = el('g', { transform: `translate(${(topAnchor.x + 18).toFixed(1)}, ${(topAnchor.y + 6).toFixed(1)})` });
      sG.appendChild(el('circle', { cx: 0, cy: 0, r: 8.5, fill: sColor, stroke: '#FBF8F3', 'stroke-width': 1.4 }));
      sG.appendChild(el('path', { d: 'M -3.5 0.2 L -1 2.8 L 3.8 -2.6', fill: 'none', stroke: '#FFF', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      node.appendChild(sG);
    }

    if (isStandby) {
      const stG = el('g', { transform: `translate(${(topAnchor.x + 18).toFixed(1)}, ${(topAnchor.y + 6).toFixed(1)})` });
      stG.appendChild(el('rect', { x: -16, y: -8, width: 32, height: 16, rx: 8, fill: isNight() ? '#382E1B' : '#FFF7E3', stroke: sColor, 'stroke-width': 1.2 }));
      stG.appendChild(el('text', { x: 0, y: 3, 'text-anchor': 'middle', fill: sColor, 'font-family': 'var(--sans)', 'font-size': 8.5, 'font-weight': 800 }, '대기'));
      node.appendChild(stG);
    }

    // Crisp Isometric Floating Desk Nameplate Pill
    const labelAnchor = dir === 'director'
      ? iso(u + 0.55, v + 0.55, z - 2)
      : iso(u + du * 0.25, v + dv * 0.55, z - 4);
    const labelText = `${ag.code} ${ag.name}`;
    const pillW = Math.max(88, labelText.length * 9.3 + 22);
    const plate = el('g', { transform: `translate(${labelAnchor.x.toFixed(1)}, ${(labelAnchor.y + 12).toFixed(1)})` });
    plate.appendChild(el('rect', {
      x: -pillW / 2, y: -10, width: pillW, height: 20, rx: 10,
      fill: isWorking ? (isNight() ? '#2B1F19' : '#FFF7F1') : 'var(--iso-label-bg)',
      stroke: isWorking ? sColor : (isSelected ? 'var(--accent-terracotta)' : 'var(--iso-label-stroke)'),
      'stroke-width': (isWorking || isSelected) ? 1.8 : 1.1,
    }));
    plate.appendChild(el('circle', { cx: -pillW / 2 + 10, cy: 0, r: 3.6, fill: sColor }));
    plate.appendChild(el('text', {
      x: -pillW / 2 + 18, y: 3.5,
      fill: 'var(--iso-label-ink)',
      'font-family': 'var(--sans)',
      'font-size': 10,
      'font-weight': 800,
    }, labelText));
    node.appendChild(plate);

    // Events
    node.addEventListener('click', () => selectAgent(ag.id, false));
    node.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        selectAgent(ag.id, false);
      }
    });
    node.addEventListener('mouseenter', (ev) => showSpeech(ag, ev));
    node.addEventListener('mousemove', (ev) => moveSpeech(ev));
    node.addEventListener('mouseleave', () => { speechEl.hidden = true; });

    return node;
  }

  function drawChairAndChibi(parent, chairP, style, isWorking, isBlocked, isShipped, facing) {
    const cg = el('g', { transform: `translate(${chairP.x.toFixed(1)}, ${chairP.y.toFixed(1)})` });
    cg.appendChild(el('ellipse', { cx: 0, cy: 4, rx: 11, ry: 5.5, fill: 'rgba(30, 20, 10, 0.2)' }));
    cg.appendChild(el('line', { x1: 0, y1: 3, x2: 0, y2: -4, stroke: '#524A44', 'stroke-width': 2.2 }));
    cg.appendChild(el('ellipse', { cx: 0, cy: -5, rx: 10, ry: 5.2, fill: '#4E443E', stroke: '#2E2824', 'stroke-width': 0.9 }));

    if (isWorking || isBlocked) {
      const seatWrap = el('g', { transform: 'translate(0, -4)' });
      const chibi = buildChibiAvatar(style, { seated: true, working: isWorking, facing });
      seatWrap.appendChild(chibi);
      cg.appendChild(seatWrap);
    } else {
      cg.appendChild(el('rect', {
        x: -8.5, y: -15, width: 17, height: 10, rx: 4,
        fill: isShipped ? '#5B6773' : '#665C54',
        stroke: '#3A322C', 'stroke-width': 0.9,
      }));
    }
    parent.appendChild(cg);
  }

  // =========================================================================
  // Master 2.5D Isometric Atelier Diorama Renderer
  // =========================================================================
  function renderFloorplan() {
    if (!liveState) return;
    const agents = getEffectiveAgents();
    const meta = liveState.live_meta || {};
    const workingAgents = agents.filter((a) => a.status === 'working');
    const night = isNight();

    svgEl.innerHTML = '';

    const defs = el('defs');
    const skyGrad = el('linearGradient', { id: 'win-sky', x1: '0', y1: '0', x2: '0', y2: '1' });
    skyGrad.appendChild(el('stop', { offset: '0%', 'stop-color': night ? '#1B2238' : '#B9DFF5' }));
    skyGrad.appendChild(el('stop', { offset: '100%', 'stop-color': night ? '#3A3248' : '#F8E9CE' }));
    defs.appendChild(skyGrad);

    const beamGrad = el('linearGradient', { id: 'sunbeam-grad', x1: '0', y1: '0', x2: '1', y2: '1' });
    beamGrad.appendChild(el('stop', { offset: '0%', 'stop-color': night ? '#F4A261' : '#FFF4CF', 'stop-opacity': night ? '0.18' : '0.45' }));
    beamGrad.appendChild(el('stop', { offset: '100%', 'stop-color': night ? '#F4A261' : '#FFF4CF', 'stop-opacity': '0' }));
    defs.appendChild(beamGrad);

    const floorShadow = el('radialGradient', { id: 'loft-shadow', cx: '50%', cy: '50%', r: '50%' });
    floorShadow.appendChild(el('stop', { offset: '0%', 'stop-color': night ? '#050403' : '#4E3923', 'stop-opacity': night ? '0.62' : '0.24' }));
    floorShadow.appendChild(el('stop', { offset: '100%', 'stop-color': night ? '#050403' : '#4E3923', 'stop-opacity': '0' }));
    defs.appendChild(floorShadow);

    svgEl.appendChild(defs);

    // 1. Floating Diorama Drop Shadow
    svgEl.appendChild(el('ellipse', { cx: 600, cy: 520, rx: 525, ry: 175, fill: 'url(#loft-shadow)' }));

    // 2. Cutaway Architectural Loft Floor Slab
    const archG = el('g', { class: 'loft-architecture', 'aria-hidden': 'true' });

    archG.appendChild(el('polygon', {
      points: isoPts([[0, 10, 0], [10, 10, 0], [10, 10, -26], [0, 10, -26]]),
      fill: 'var(--iso-slab-left)', stroke: 'var(--iso-slab-edge)', 'stroke-width': 1.2,
    }));
    archG.appendChild(el('polygon', {
      points: isoPts([[10, 0, 0], [10, 10, 0], [10, 10, -26], [10, 0, -26]]),
      fill: 'var(--iso-slab-right)', stroke: 'var(--iso-slab-edge)', 'stroke-width': 1.2,
    }));
    archG.appendChild(el('polyline', {
      points: isoPts([[0, 10, -8], [10, 10, -8], [10, 0, -8]]),
      fill: 'none', stroke: night ? '#694F3A' : '#E7CBA2', 'stroke-width': 1.5, opacity: 0.65,
    }));

    archG.appendChild(el('polygon', {
      points: isoPts([[0, 0, 0], [10, 0, 0], [10, 10, 0], [0, 10, 0]]),
      fill: 'var(--iso-floor-a)',
    }));
    for (let i = 0; i < 10; i++) {
      if (i % 2 === 1) {
        archG.appendChild(el('polygon', {
          points: isoPts([[i, 0, 0], [i + 1, 0, 0], [i + 1, 10, 0], [i, 10, 0]]),
          fill: 'var(--iso-floor-b)',
        }));
      }
      archG.appendChild(el('line', {
        x1: iso(i, 0, 0).x, y1: iso(i, 0, 0).y,
        x2: iso(i, 10, 0).x, y2: iso(i, 10, 0).y,
        stroke: 'var(--iso-floor-seam)', 'stroke-width': 0.9,
      }));
      archG.appendChild(el('line', {
        x1: iso(0, i, 0).x, y1: iso(0, i, 0).y,
        x2: iso(10, i, 0).x, y2: iso(10, i, 0).y,
        stroke: 'var(--iso-floor-seam)', 'stroke-width': 0.55, opacity: 0.55,
      }));
    }

    // 3. Left & Right Architectural Back Walls
    const wallH = 112;
    archG.appendChild(el('polygon', {
      points: isoPts([[0, 0, 0], [0, 10, 0], [0, 10, wallH], [0, 0, wallH]]),
      fill: 'var(--iso-wall-left)', stroke: 'var(--iso-wall-cap)', 'stroke-width': 1.1,
    }));
    archG.appendChild(el('polygon', {
      points: isoPts([[-0.22, -0.22, wallH], [0, 0, wallH], [0, 10, wallH], [-0.22, 10, wallH]]),
      fill: 'var(--iso-wall-cap)',
    }));
    archG.appendChild(el('polygon', {
      points: isoPts([[-0.22, 10, wallH], [0, 10, wallH], [0, 10, -26], [-0.22, 10, -26]]),
      fill: 'var(--iso-slab-right)',
    }));

    archG.appendChild(el('polygon', {
      points: isoPts([[0, 0, 0], [10, 0, 0], [10, 0, wallH], [0, 0, wallH]]),
      fill: 'var(--iso-wall-right)', stroke: 'var(--iso-wall-cap)', 'stroke-width': 1.1,
    }));
    archG.appendChild(el('polygon', {
      points: isoPts([[-0.22, -0.22, wallH], [10, -0.22, wallH], [10, 0, wallH], [0, 0, wallH]]),
      fill: 'var(--iso-wall-cap)',
    }));
    archG.appendChild(el('polygon', {
      points: isoPts([[10, -0.22, wallH], [10, 0, wallH], [10, 0, -26], [10, -0.22, -26]]),
      fill: 'var(--iso-slab-left)',
    }));

    archG.appendChild(el('polygon', { points: isoPts([[0, 0, 0], [0, 10, 0], [0, 10, 7], [0, 0, 7]]), fill: 'var(--iso-slab-left)', opacity: 0.72 }));
    archG.appendChild(el('polygon', { points: isoPts([[0, 0, 0], [10, 0, 0], [10, 0, 7], [0, 0, 7]]), fill: 'var(--iso-slab-right)', opacity: 0.72 }));

    // 4. Studio Windows
    const drawLeftWallWindow = (vStart, vEnd, zBot, zTop) => {
      archG.appendChild(el('polygon', {
        points: isoPts([[0.02, vStart, zBot], [0.02, vEnd, zBot], [0.02, vEnd, zTop], [0.02, vStart, zTop]]),
        fill: 'url(#win-sky)', stroke: 'var(--iso-window-frame)', 'stroke-width': 3.2, 'stroke-linejoin': 'round',
      }));
      const vMid = (vStart + vEnd) / 2;
      const zMid = (zBot + zTop) / 2;
      archG.appendChild(el('line', { x1: iso(0.03, vMid, zBot).x, y1: iso(0.03, vMid, zBot).y, x2: iso(0.03, vMid, zTop).x, y2: iso(0.03, vMid, zTop).y, stroke: 'var(--iso-window-frame)', 'stroke-width': 1.8 }));
      archG.appendChild(el('line', { x1: iso(0.03, vStart, zMid).x, y1: iso(0.03, vStart, zMid).y, x2: iso(0.03, vEnd, zMid).x, y2: iso(0.03, vEnd, zMid).y, stroke: 'var(--iso-window-frame)', 'stroke-width': 1.8 }));
      const cP = iso(0.03, vStart + 0.55, zTop - 16);
      if (night) {
        archG.appendChild(el('circle', { cx: cP.x, cy: cP.y, r: 3.8, fill: '#F7D98B' }));
        archG.appendChild(el('circle', { cx: cP.x + 1.8, cy: cP.y - 0.8, r: 3.1, fill: '#1E253B' }));
        archG.appendChild(el('circle', { cx: cP.x - 16, cy: cP.y + 9, r: 1.1, fill: '#FFF4D2' }));
        archG.appendChild(el('circle', { cx: cP.x - 28, cy: cP.y + 18, r: 0.9, fill: '#FFF4D2' }));
      } else {
        archG.appendChild(el('ellipse', { cx: cP.x - 8, cy: cP.y + 6, rx: 11, ry: 4, fill: '#FFFDF8', opacity: 0.82 }));
      }
    };

    drawLeftWallWindow(4.6, 6.4, 30, 96);
    drawLeftWallWindow(7.2, 9.0, 30, 96);

    archG.appendChild(el('polygon', {
      points: isoPts([[4.8, 0.02, 42], [7.8, 0.02, 42], [7.8, 0.02, 94], [4.8, 0.02, 94]]),
      fill: 'url(#win-sky)', stroke: 'var(--iso-window-frame)', 'stroke-width': 3.2, 'stroke-linejoin': 'round',
    }));
    for (const mu of [5.8, 6.8]) {
      archG.appendChild(el('line', { x1: iso(mu, 0.03, 42).x, y1: iso(mu, 0.03, 42).y, x2: iso(mu, 0.03, 94).x, y2: iso(mu, 0.03, 94).y, stroke: 'var(--iso-window-frame)', 'stroke-width': 1.8 }));
    }
    if (night) {
      const s1 = iso(5.4, 0.03, 78);
      const s2 = iso(7.1, 0.03, 72);
      archG.appendChild(el('circle', { cx: s1.x, cy: s1.y, r: 1.3, fill: '#FFF4D2' }));
      archG.appendChild(el('circle', { cx: s2.x, cy: s2.y, r: 1.1, fill: '#FFF4D2' }));
    }

    // Wall Art Swatches & Cork Roadmap Pinboard
    archG.appendChild(el('polygon', {
      points: isoPts([[0.03, 1.35, 50], [0.03, 2.95, 50], [0.03, 2.95, 92], [0.03, 1.35, 92]]),
      fill: night ? '#3F342C' : '#FBF8F3', stroke: '#8A6746', 'stroke-width': 2.5,
    }));
    ['#D95D39', '#D49522', '#2A7B56', '#2F6392'].forEach((col, i) => {
      const vA = 1.55 + i * 0.33;
      archG.appendChild(el('polygon', {
        points: isoPts([[0.04, vA, 60], [0.04, vA + 0.24, 60], [0.04, vA + 0.24, 82], [0.04, vA, 82]]),
        fill: col, opacity: 0.9,
      }));
    });

    archG.appendChild(el('polygon', {
      points: isoPts([[1.2, 0.03, 46], [3.6, 0.03, 46], [3.6, 0.03, 92], [1.2, 0.03, 92]]),
      fill: night ? '#694F38' : '#C99E6E', stroke: '#7A5838', 'stroke-width': 2.6,
    }));
    const stickies = [
      { u: 1.45, z: 72, col: '#FCE181' }, { u: 2.05, z: 74, col: '#F5A68E' },
      { u: 2.65, z: 71, col: '#A8DEC2' }, { u: 1.72, z: 54, col: '#B5D4EE' },
      { u: 2.38, z: 55, col: '#E3C3EE' }, { u: 3.02, z: 57, col: '#FCE181' },
    ];
    for (const stNote of stickies) {
      archG.appendChild(el('polygon', {
        points: isoPts([[stNote.u, 0.04, stNote.z], [stNote.u + 0.42, 0.04, stNote.z], [stNote.u + 0.42, 0.04, stNote.z + 12], [stNote.u, 0.04, stNote.z + 12]]),
        fill: stNote.col, stroke: 'rgba(0,0,0,0.12)', 'stroke-width': 0.6,
      }));
    }

    drawIsoBox(archG, 8.2, 0.04, 1.3, 0.34, 58, 3.5, {
      top: 'var(--iso-desk-birch-top)', left: 'var(--iso-desk-birch-l)', right: 'var(--iso-desk-birch-r)',
    });
    const potShelf = iso(8.55, 0.2, 62);
    archG.appendChild(el('rect', { x: potShelf.x - 3.5, y: potShelf.y - 6, width: 7, height: 6, rx: 1, fill: '#D95D39' }));
    archG.appendChild(el('circle', { cx: potShelf.x, cy: potShelf.y - 9, r: 4.5, fill: '#2A7B56' }));
    const figShelf = iso(9.1, 0.2, 62);
    archG.appendChild(el('rect', { x: figShelf.x - 3, y: figShelf.y - 9, width: 6, height: 9, rx: 2, fill: '#2F6392' }));
    archG.appendChild(el('circle', { cx: figShelf.x, cy: figShelf.y - 12, r: 3.2, fill: '#F6D7BC' }));

    svgEl.appendChild(archG);

    // 5. Studio Zone Floor Mats
    const zonesG = el('g', { class: 'loft-zones', 'aria-hidden': 'true' });

    drawIsoFloorMat(zonesG, 0.40, 4.30, 3.75, 5.20, 0.4,
      night ? 'rgba(212, 149, 34, 0.09)' : 'rgba(251, 245, 232, 0.56)',
      night ? 'rgba(244, 162, 97, 0.36)' : 'rgba(212, 149, 34, 0.48)', '6 4');

    drawIsoFloorMat(zonesG, 4.30, 0.40, 5.20, 3.75, 0.4,
      night ? 'rgba(109, 163, 209, 0.09)' : 'rgba(235, 243, 246, 0.52)',
      night ? 'rgba(109, 163, 209, 0.38)' : 'rgba(47, 99, 146, 0.44)', '6 4');

    drawIsoFloorMat(zonesG, 4.45, 4.45, 5.25, 5.15, 0.4,
      night ? 'rgba(82, 183, 136, 0.06)' : 'rgba(248, 242, 232, 0.42)',
      night ? 'rgba(82, 183, 136, 0.30)' : 'rgba(42, 123, 86, 0.36)', '5 5');

    // Dedicated Motion Pipeline Pod Sub-Mat (#M0 -> #M1 / #M2 / #M3)
    drawIsoFloorMat(zonesG, 6.25, 4.45, 3.45, 5.05, 0.65,
      night ? 'rgba(14, 159, 139, 0.12)' : 'rgba(224, 247, 243, 0.58)',
      night ? 'rgba(45, 212, 191, 0.45)' : 'rgba(14, 159, 139, 0.48)', '4 3');

    // 6. Mezzanine Director's Deck
    drawIsoBox(zonesG, 0.22, 0.22, 3.45, 3.45, 0, 20, {
      top: 'var(--iso-mez-top)', left: 'var(--iso-mez-left)', right: 'var(--iso-mez-right)',
    }, night ? '#7D5C42' : '#B88D5A', 1.1);

    drawIsoFloorMat(zonesG, 0.72, 0.72, 2.38, 2.38, 20.5,
      night ? 'rgba(240, 123, 84, 0.16)' : 'rgba(217, 93, 57, 0.12)',
      night ? 'rgba(240, 123, 84, 0.48)' : 'rgba(217, 93, 57, 0.44)');

    drawIsoBox(zonesG, 1.35, 3.67, 1.05, 0.34, 0, 12, { top: 'var(--iso-mez-top)', left: 'var(--iso-mez-left)', right: 'var(--iso-mez-right)' });
    drawIsoBox(zonesG, 1.35, 4.01, 1.05, 0.32, 0, 6, { top: 'var(--iso-mez-top)', left: 'var(--iso-mez-left)', right: 'var(--iso-mez-right)' });
    drawIsoBox(zonesG, 3.67, 1.35, 0.34, 1.05, 0, 12, { top: 'var(--iso-mez-top)', left: 'var(--iso-mez-left)', right: 'var(--iso-mez-right)' });
    drawIsoBox(zonesG, 4.01, 1.35, 0.32, 1.05, 0, 6, { top: 'var(--iso-mez-top)', left: 'var(--iso-mez-left)', right: 'var(--iso-mez-right)' });

    const railColor = night ? '#D99B58' : '#A97640';
    for (const seg of [
      [[0.25, 3.65], [1.28, 3.65]], [[2.5, 3.65], [3.65, 3.65]],
      [[3.65, 0.25], [3.65, 1.28]], [[3.65, 2.5], [3.65, 3.65]],
    ]) {
      zonesG.appendChild(el('polygon', {
        points: isoPts([[seg[0][0], seg[0][1], 20], [seg[1][0], seg[1][1], 20], [seg[1][0], seg[1][1], 32], [seg[0][0], seg[0][1], 32]]),
        fill: night ? 'rgba(244, 162, 97, 0.12)' : 'rgba(255, 255, 255, 0.32)',
        stroke: railColor, 'stroke-width': 1.3,
      }));
    }
    svgEl.appendChild(zonesG);

    // 7. Skylight Sunbeams
    const beamsG = el('g', { class: 'sunbeams', 'aria-hidden': 'true' });
    beamsG.appendChild(el('polygon', { points: isoPts([[0.05, 4.6, 30], [0.05, 6.4, 30], [3.4, 7.6, 0.6], [3.4, 5.5, 0.6]]), fill: 'url(#sunbeam-grad)' }));
    beamsG.appendChild(el('polygon', { points: isoPts([[0.05, 7.2, 30], [0.05, 9.0, 30], [4.2, 9.5, 0.6], [4.2, 7.6, 0.6]]), fill: 'url(#sunbeam-grad)' }));
    beamsG.appendChild(el('polygon', { points: isoPts([[4.8, 0.05, 42], [7.8, 0.05, 42], [8.5, 3.8, 0.6], [5.4, 3.8, 0.6]]), fill: 'url(#sunbeam-grad)' }));
    svgEl.appendChild(beamsG);

    // 8. Studio Props
    const propsG = el('g', { class: 'studio-props', 'aria-hidden': 'true' });
    drawDirectorMonolith(propsG, meta, workingAgents.length, agents.length);
    drawSunlitMeetingRug(propsG, 5.05, 6.45);
    drawSculpturePlinth(propsG, 0.45, 6.35);
    drawTurntableDummy(propsG, 6.35, 0.45);
    drawCoffeeBar(propsG, 3.60, 9.00);

    drawMonsteraPlant(propsG, 0.45, 4.05, 0, 0.92);
    drawMonsteraPlant(propsG, 0.55, 9.55, 0, 1.05);
    drawMonsteraPlant(propsG, 9.55, 0.55, 0, 1.0);
    drawMonsteraPlant(propsG, 6.40, 9.45, 0, 0.85);
    drawMonsteraPlant(propsG, 9.55, 4.40, 0, 0.92);
    svgEl.appendChild(propsG);

    // 9. Isometric 3D Desks sorted by Isometric Depth (u + v)
    const desksG = el('g', { class: 'studio-desks' });
    const sortedAgents = [...agents].sort((a, b) => {
      const sa = ISO_STATIONS[a.id] || { u: 0, v: 0 };
      const sb = ISO_STATIONS[b.id] || { u: 0, v: 0 };
      return (sa.u + sa.v) - (sb.u + sb.v);
    });
    for (const ag of sortedAgents) {
      const node = buildIsoWorkstation(ag);
      if (node) desksG.appendChild(node);
    }
    svgEl.appendChild(desksG);

    // 10. Animated Command Hierarchy & WORKING Desk Telemetry Pulse Lines!
    const arcsG = el('g', { class: 'telemetry-arcs', 'aria-hidden': 'true' });
    const dirOrigin = iso(1.63, 2.23, 52); // Director spire anchor

    // Subtle Motion Pipeline Command Chain (#M0 -> #M1 / #M2 / #M3) floor links
    const m0St = ISO_STATIONS.motion_director;
    if (m0St) {
      const m0Anchor = iso(m0St.u, m0St.v, 2);
      for (const workerId of ['motion_converter', 'godot_retargeter', 'combat_integrator']) {
        const wSt = ISO_STATIONS[workerId];
        if (!wSt) continue;
        const wAnchor = iso(wSt.u, wSt.v, 2);
        arcsG.appendChild(el('line', {
          x1: m0Anchor.x.toFixed(1), y1: m0Anchor.y.toFixed(1),
          x2: wAnchor.x.toFixed(1), y2: wAnchor.y.toFixed(1),
          stroke: night ? '#2DD4BF' : '#0E9F8B',
          'stroke-width': 1.5,
          'stroke-dasharray': '4 4',
          opacity: 0.42,
        }));
      }
    }

    const MOTION_WORKERS = new Set(['motion_converter', 'godot_retargeter', 'combat_integrator']);
    for (const ag of workingAgents) {
      if (ag.id === 'director') continue;
      const st = ISO_STATIONS[ag.id];
      if (!st) continue;
      const origin = MOTION_WORKERS.has(ag.id) && m0St ? iso(m0St.u, m0St.v, 36) : dirOrigin;
      const dest = iso(st.u, st.v, st.z + 34);
      const midX = (origin.x + dest.x) / 2;
      const midY = Math.min(origin.y, dest.y) - (MOTION_WORKERS.has(ag.id) ? 38 : 64);
      const pathD = `M ${origin.x.toFixed(1)} ${origin.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${dest.x.toFixed(1)} ${dest.y.toFixed(1)}`;
      const pathId = `arc-path-${ag.id}`;
      const arcCol = MOTION_WORKERS.has(ag.id)
        ? (night ? '#2DD4BF' : '#0E9F8B')
        : (night ? '#38C6D4' : '#0F8B96');
      const orbCol = night ? '#FF8C42' : '#E26324';

      // Glow under-path
      arcsG.appendChild(el('path', {
        d: pathD, fill: 'none', stroke: arcCol, 'stroke-width': 6, opacity: 0.16,
      }));
      // Animated dashed telemetry arc
      arcsG.appendChild(el('path', {
        id: pathId,
        class: 'telemetry-arc',
        d: pathD, stroke: arcCol, 'stroke-width': 2.3, opacity: 0.92,
      }));
      // Traveling light particle #1 (orange command pulse)
      const orb1 = el('circle', { r: 4.2, fill: orbCol, stroke: '#FFF', 'stroke-width': 1 });
      const anim1 = el('animateMotion', { dur: '2.1s', repeatCount: 'indefinite', rotate: 'auto' });
      anim1.appendChild(el('mpath', { href: `#${pathId}`, 'xlink:href': `#${pathId}` }));
      orb1.appendChild(anim1);
      arcsG.appendChild(orb1);

      // Traveling light particle #2 (cyan data echo)
      const orb2 = el('circle', { r: 3.1, fill: arcCol, opacity: 0.9 });
      const anim2 = el('animateMotion', { dur: '2.1s', begin: '1.05s', repeatCount: 'indefinite' });
      anim2.appendChild(el('mpath', { href: `#${pathId}`, 'xlink:href': `#${pathId}` }));
      orb2.appendChild(anim2);
      arcsG.appendChild(orb2);

      // Endpoint beacon dot
      arcsG.appendChild(el('circle', { cx: dest.x, cy: dest.y, r: 4, fill: orbCol, stroke: '#FFF', 'stroke-width': 1 }));
    }
    svgEl.appendChild(arcsG);

    // 11. Floating Symmetrical Zone Signs
    const signsG = el('g', { class: 'wing-badges', 'aria-hidden': 'true' });
    drawWingBadge(signsG, 0.2, 0.2, 118, '01', 'MEZZANINE DECK', '#D95D39');
    drawWingBadge(signsG, 1.5, 10.4, -18, '02', 'ASSET ATELIER', '#D49522');
    drawWingBadge(signsG, 10.4, 1.5, -18, '03', 'IN-GAME FORGE', '#2F6392');
    drawWingBadge(signsG, 10.0, 10.0, -44, '04', 'MOTION POD & OPS', '#0E9F8B');
    svgEl.appendChild(signsG);

    // 12. Persistent Layer for Walking / Relaxing Chibi Avatars (STANDBY / SHIPPED)
    const wanderLayer = el('g', { id: 'wander-layer' });
    svgEl.appendChild(wanderLayer);
    syncWanderers(agents, wanderLayer);
  }

  // =========================================================================
  // Smooth Persistent Walking / Relaxing Chibi Avatars
  // =========================================================================
  function syncWanderers(agents, layer) {
    const activeIds = new Set();
    let idx = 0;

    for (const ag of agents) {
      if (ag.status === 'standby' || ag.status === 'shipped') {
        activeIds.add(ag.id);
        const style = getAgentStyle(ag);
        const existing = wanderers.get(ag.id);
        if (existing) {
          existing.agent = ag;
          existing.code = ag.code;
          existing.name = ag.name;
          existing.status = ag.status;
          existing.shirt = style.shirt;
          existing.hair = style.hair;
          existing.hairStyle = style.hairStyle;
        } else {
          const pt = LOUNGE_POINTS[idx % LOUNGE_POINTS.length];
          const nextPt = LOUNGE_POINTS[(idx + 3) % LOUNGE_POINTS.length];
          wanderers.set(ag.id, {
            id: ag.id,
            agent: ag,
            code: ag.code,
            name: ag.name,
            status: ag.status,
            shirt: style.shirt,
            hair: style.hair,
            hairStyle: style.hairStyle,
            x: pt.x + ((idx * 17) % 24) - 12,
            y: pt.y + ((idx * 11) % 16) - 8,
            tx: nextPt.x,
            ty: nextPt.y,
            speed: 0.34 + (idx % 3) * 0.1,
            wait: (idx * 25) % 85,
            facing: 1,
            node: null,
            bodyWrap: null,
          });
        }
        idx++;
      }
    }

    for (const k of Array.from(wanderers.keys())) {
      if (!activeIds.has(k)) wanderers.delete(k);
    }

    if (!layer) return;
    layer.innerHTML = '';
    const ordered = Array.from(wanderers.values()).sort((a, b) => a.y - b.y);
    for (const w of ordered) {
      const isDimmed = activeFilter !== 'all' && w.status !== activeFilter;
      const isSelected = w.id === selectedAgentId;
      const sColor = statusColor(w.status);

      const g = el('g', {
        class: `wanderer-node${isDimmed ? ' is-dimmed' : ''}`,
        'data-id': w.id,
        transform: `translate(${w.x.toFixed(1)}, ${w.y.toFixed(1)})`,
        role: 'button',
        tabindex: 0,
      });

      if (isSelected) {
        g.appendChild(el('ellipse', {
          cx: 0, cy: 3, rx: 16, ry: 8,
          fill: 'none', stroke: 'var(--accent-terracotta)', 'stroke-width': 2.2, 'stroke-dasharray': '4 3',
        }));
      }

      g.appendChild(el('ellipse', { cx: 0, cy: 3.5, rx: 10, ry: 4.8, fill: 'rgba(35, 22, 10, 0.24)' }));

      const bodyWrap = el('g', {
        class: `walker-body${w.wait === 0 ? ' is-walking' : ' is-relaxing'}`,
      });
      const chibi = buildChibiAvatar(
        { shirt: w.shirt, hair: w.hair, hairStyle: w.hairStyle },
        { seated: false, working: false, facing: w.facing, holdingCoffee: w.status === 'shipped' }
      );
      bodyWrap.appendChild(chibi);
      g.appendChild(bodyWrap);

      const tag = el('g', { transform: 'translate(0, -39)' });
      tag.appendChild(el('rect', {
        class: 'wanderer-tag-bg',
        x: -21, y: -8, width: 42, height: 15, rx: 7.5,
        fill: 'var(--iso-label-bg)',
        stroke: isSelected ? 'var(--accent-terracotta)' : sColor,
        'stroke-width': isSelected ? 1.8 : 1.15,
      }));
      tag.appendChild(el('circle', { cx: -12.5, cy: -0.5, r: 2.6, fill: sColor }));
      tag.appendChild(el('text', {
        x: 3.5, y: 2.5, 'text-anchor': 'middle',
        fill: 'var(--iso-label-ink)', 'font-family': 'var(--mono)', 'font-size': 8.6, 'font-weight': 800,
      }, w.code));
      g.appendChild(tag);

      g.addEventListener('click', () => selectAgent(w.id, false));
      g.addEventListener('mouseenter', (ev) => showSpeech(w.agent, ev));
      g.addEventListener('mousemove', (ev) => moveSpeech(ev));
      g.addEventListener('mouseleave', () => { speechEl.hidden = true; });

      w.node = g;
      w.bodyWrap = bodyWrap;
      layer.appendChild(g);
    }
  }

  function animateLounge(ts) {
    const layer = document.getElementById('wander-layer');
    if (layer && wanderers.size > 0) {
      for (const w of wanderers.values()) {
        if (w.wait > 0) {
          w.wait--;
          if (w.bodyWrap && w.bodyWrap.classList.contains('is-walking')) {
            w.bodyWrap.classList.remove('is-walking');
            w.bodyWrap.classList.add('is-relaxing');
          }
          continue;
        }
        if (w.bodyWrap && !w.bodyWrap.classList.contains('is-walking')) {
          w.bodyWrap.classList.remove('is-relaxing');
          w.bodyWrap.classList.add('is-walking');
        }
        const dx = w.tx - w.x;
        const dy = w.ty - w.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 3) {
          const next = LOUNGE_POINTS[Math.floor(Math.random() * LOUNGE_POINTS.length)];
          w.tx = next.x + (Math.random() * 24 - 12);
          w.ty = next.y + (Math.random() * 14 - 7);
          w.wait = 75 + Math.floor(Math.random() * 115);
        } else {
          w.x += (dx / dist) * w.speed;
          w.y += (dy / dist) * w.speed;
          if (Math.abs(dx) > 0.05) w.facing = dx >= 0 ? 1 : -1;
          if (w.node) {
            w.node.setAttribute('transform', `translate(${w.x.toFixed(1)}, ${w.y.toFixed(1)})`);
          }
        }
      }

      if (ts - lastWanderSort > 280) {
        lastWanderSort = ts;
        const sorted = Array.from(wanderers.values()).filter((w) => w.node).sort((a, b) => a.y - b.y);
        for (const w of sorted) {
          if (w.node.parentNode === layer) layer.appendChild(w.node);
        }
      }
    }
    requestAnimationFrame(animateLounge);
  }

  // =========================================================================
  // Hover Speech Tooltip & Department Selection Focus
  // =========================================================================
  function selectAgent(id, scrollToStage = false) {
    selectedAgentId = id;
    focusFlashId = id;
    renderActiveBanner();
    renderDepartmentBoard();
    renderInspector();
    renderFloorplan();
    if (scrollToStage) {
      const stageCard = document.getElementById('stage-card');
      if (stageCard && window.innerWidth <= 1220) {
        stageCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
    setTimeout(() => {
      if (focusFlashId === id) focusFlashId = null;
    }, 900);
  }

  function showSpeech(ag, ev) {
    const st = STATUS_META[ag.status] || STATUS_META.standby;
    const style = getAgentStyle(ag);
    speechCodeEl.textContent = ag.code;
    speechCodeEl.style.background = style.shirt;
    speechDeptEl.textContent = `${style.icon} ${ag.name}`;
    speechStatusEl.textContent = st.kr;
    speechStatusEl.style.color = statusColor(ag.status);
    speechTextEl.textContent = ag.speech || ag.current_task || '';
    speechTaskEl.textContent = ag.current_task ? `작업: ${truncate(ag.current_task, 76)}` : '';
    speechEl.hidden = false;
    moveSpeech(ev);
  }

  function moveSpeech(ev) {
    const rect = viewportEl.getBoundingClientRect();
    let left = ev.clientX - rect.left - 24;
    let top = ev.clientY - rect.top - speechEl.offsetHeight - 18;
    if (left + 314 > rect.width) left = Math.max(12, rect.width - 318);
    if (left < 10) left = 10;
    if (top < 10) top = ev.clientY - rect.top + 18;
    speechEl.style.left = `${left}px`;
    speechEl.style.top = `${top}px`;
  }

  // =========================================================================
  // Live Active Missions Spotlight Banner
  // =========================================================================
  function renderActiveBanner() {
    const banner = document.getElementById('active-banner');
    const subEl = document.getElementById('active-banner-sub');
    const chipsEl = document.getElementById('active-chips');
    if (!banner || !chipsEl) return;

    const agents = getEffectiveAgents();
    const working = agents.filter((a) => a.status === 'working');
    const blocked = agents.filter((a) => a.status === 'blocked');

    chipsEl.innerHTML = '';
    if (working.length === 0 && blocked.length === 0) {
      banner.classList.add('is-quiet');
      subEl.textContent = '현재 모든 부서가 단계 완료 또는 대기 상태입니다. (우측 상단 [소집 테스트]로 작업 모션 미리보기 가능)';
      return;
    }

    banner.classList.remove('is-quiet');
    subEl.textContent = `${working.length}개 부서 실시간 가동 중${blocked.length > 0 ? ` · ${blocked.length}개 부서 확인 필요` : ''}`;

    for (const ag of [...blocked, ...working]) {
      const style = getAgentStyle(ag);
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = `active-mission-chip${ag.id === selectedAgentId ? ' is-selected' : ''}`;

      const codeSpan = document.createElement('span');
      codeSpan.className = 'amc-code';
      codeSpan.style.background = style.shirt;
      codeSpan.textContent = ag.code;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'amc-name';
      nameSpan.textContent = `${style.icon} ${ag.name}`;

      const taskSpan = document.createElement('span');
      taskSpan.className = 'amc-task';
      taskSpan.textContent = ag.current_task || style.workVerb;

      chip.appendChild(codeSpan);
      chip.appendChild(nameSpan);
      chip.appendChild(taskSpan);
      chip.addEventListener('click', () => selectAgent(ag.id, true));
      chipsEl.appendChild(chip);
    }
  }

  // =========================================================================
  // Live Department Activity Grid (13 Public Departments Board)
  // =========================================================================
  function renderDepartmentBoard() {
    const dock = document.getElementById('roster-dock');
    if (!dock) return;
    const agents = getEffectiveAgents();

    // Sort: WORKING -> BLOCKED -> STANDBY -> SHIPPED, preserving public code order within each group
    const sorted = [...agents].sort((a, b) => {
      const ra = (STATUS_META[a.status] || STATUS_META.standby).rank;
      const rb = (STATUS_META[b.status] || STATUS_META.standby).rank;
      if (ra !== rb) return ra - rb;
      return PUBLIC_AGENT_ORDER.indexOf(a.id) - PUBLIC_AGENT_ORDER.indexOf(b.id);
    });

    dock.innerHTML = '';

    for (const ag of sorted) {
      const st = STATUS_META[ag.status] || STATUS_META.standby;
      const style = getAgentStyle(ag);
      const isSelected = ag.id === selectedAgentId;
      const isDimmed = activeFilter !== 'all' && ag.status !== activeFilter;
      const isWorking = ag.status === 'working';
      const isBlocked = ag.status === 'blocked';

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `dept-card${isWorking ? ' is-working' : ''}${isBlocked ? ' is-blocked' : ''}${isSelected ? ' is-selected' : ''}${isDimmed ? ' is-dimmed' : ''}`;
      card.setAttribute('data-id', ag.id);

      const top = document.createElement('div');
      top.className = 'dept-card-top';

      const avatar = document.createElement('div');
      avatar.className = 'dept-avatar';
      avatar.style.background = style.shirt;
      avatar.textContent = ag.code;

      const titleCol = document.createElement('div');
      titleCol.className = 'dept-title-col';

      const nameRow = document.createElement('div');
      nameRow.className = 'dept-name-row';
      const iconEl = document.createElement('span');
      iconEl.className = 'dept-icon';
      iconEl.textContent = style.icon;
      const nameEl = document.createElement('span');
      nameEl.className = 'dept-name';
      nameEl.textContent = ag.name;
      nameRow.appendChild(iconEl);
      nameRow.appendChild(nameEl);

      const subline = document.createElement('div');
      subline.className = 'dept-subline mono';
      subline.textContent = ag.role_tag || '';

      titleCol.appendChild(nameRow);
      titleCol.appendChild(subline);

      const badges = document.createElement('div');
      badges.className = 'dept-badges';

      const statusPill = document.createElement('span');
      statusPill.className = 'dept-status-pill';
      statusPill.setAttribute('data-status', ag.status);
      statusPill.textContent = isWorking ? `● ${st.kr}` : (ag.status === 'shipped' ? `✓ ${st.kr}` : st.kr);

      const gatePill = document.createElement('span');
      gatePill.className = 'dept-gate-pill';
      gatePill.textContent = ag.gate === 'director_audit_all' ? 'AUDIT' : (ag.gate || 'STUDIO');

      badges.appendChild(statusPill);
      badges.appendChild(gatePill);

      top.appendChild(avatar);
      top.appendChild(titleCol);
      top.appendChild(badges);

      const taskP = document.createElement('p');
      taskP.className = 'dept-task';
      taskP.textContent = ag.current_task || ag.speech || '-';

      const footer = document.createElement('div');
      footer.className = 'dept-footer';

      const verbSpan = document.createElement('span');
      verbSpan.className = 'dept-verb';
      verbSpan.textContent = isWorking
        ? `⚡ ${style.workVerb}`
        : (ag.status === 'shipped' ? '☕ 납품 완료 · 라운지 휴식' : (ag.status === 'standby' ? '◔ 소집 대기중' : '🚨 게이트 확인 필요'));

      const timeSpan = document.createElement('span');
      timeSpan.className = 'mono';
      timeSpan.textContent = formatShortTime(ag.updated_at);

      footer.appendChild(verbSpan);
      footer.appendChild(timeSpan);

      card.appendChild(top);
      card.appendChild(taskP);
      card.appendChild(footer);

      card.addEventListener('click', () => selectAgent(ag.id, true));
      dock.appendChild(card);
    }
  }

  // =========================================================================
  // Right Editorial Inspector Dossier
  // =========================================================================
  function renderInspector() {
    const agents = getEffectiveAgents();
    if (agents.length === 0) return;

    // Default initial selection to first active WORKING team so user immediately sees live work!
    if (!selectedAgentId || !agents.some((a) => a.id === selectedAgentId)) {
      const firstWorking = agents.find((a) => a.status === 'working');
      selectedAgentId = firstWorking ? firstWorking.id : agents[0].id;
    }

    const ag = agents.find((a) => a.id === selectedAgentId) || agents[0];
    const st = STATUS_META[ag.status] || STATUS_META.standby;
    const style = getAgentStyle(ag);

    document.getElementById('insp-swatch').style.background = style.shirt;
    document.getElementById('insp-code').textContent = ag.code;
    document.getElementById('insp-updated').textContent = formatShortTime(ag.updated_at);

    const badge = document.getElementById('insp-status');
    badge.textContent = `${st.label} · ${st.kr}`;
    badge.setAttribute('data-status', ag.status);

    document.getElementById('insp-title').textContent = `${style.icon} ${ag.name}`;
    document.getElementById('insp-role').textContent = ag.role_tag || '';
    document.getElementById('insp-agent-state').textContent = ag.status === 'working'
      ? `⚡ 2.5D 워크스테이션 착석 · ${style.workVerb}`
      : st.stateText;
    document.getElementById('insp-model').textContent = ag.model || 'GEMINI 4 HYDROGEN';
    document.getElementById('insp-gate').textContent = ag.gate || '-';
    document.getElementById('insp-task').textContent = ag.current_task || '-';
    document.getElementById('insp-speech').textContent = ag.speech || '-';

    const delivEl = document.getElementById('insp-deliverables');
    delivEl.innerHTML = '';
    for (const item of ag.deliverables || []) {
      const li = document.createElement('li');
      li.textContent = item;
      delivEl.appendChild(li);
    }

    const allowEl = document.getElementById('insp-allowlist');
    allowEl.innerHTML = '';
    for (const p of ag.allowlist || []) {
      const span = document.createElement('span');
      span.className = 'allow-pill';
      span.textContent = p;
      allowEl.appendChild(span);
    }
  }

  // =========================================================================
  // Header Counts, Activity Timeline, and Command Relay Bubbles
  // =========================================================================
  function renderCountsAndFeeds() {
    if (!liveState) return;
    const agents = getEffectiveAgents();
    const cWork = agents.filter((a) => a.status === 'working').length;
    const cShip = agents.filter((a) => a.status === 'shipped').length;
    const cStd = agents.filter((a) => a.status === 'standby').length;
    const cBlk = agents.filter((a) => a.status === 'blocked').length;

    document.getElementById('count-working').textContent = cWork;
    document.getElementById('count-shipped').textContent = cShip;
    document.getElementById('count-standby').textContent = cStd;
    document.getElementById('count-blocked').textContent = cBlk;

    document.getElementById('blocked-chip').hidden = cBlk === 0;
    document.getElementById('blocked-sep').hidden = cBlk === 0;

    document.getElementById('pill-all').textContent = agents.length;
    document.getElementById('pill-working').textContent = cWork;
    document.getElementById('pill-shipped').textContent = cShip;
    document.getElementById('pill-standby').textContent = cStd;
    document.getElementById('pill-blocked').textContent = cBlk;
    document.getElementById('pill-blocked-btn').hidden = cBlk === 0;

    const meta = liveState.live_meta || {};
    document.getElementById('meta-branch').textContent = `${meta.repo_branch || 'main'}@${meta.repo_head || '---'} · Δ${meta.non_import_changed_count ?? 0}`;
    if (meta.tooling) {
      document.getElementById('meta-stack').textContent = `Godot ${meta.tooling.godot} · Blender ${meta.tooling.blender}`;
    }
    let ts = '--:--:--';
    if (liveState.updated_at) {
      const dt = new Date(liveState.updated_at);
      if (Number.isFinite(dt.getTime())) {
        const pad = (n) => String(n).padStart(2, '0');
        ts = `${pad(dt.getHours())}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}`;
      } else {
        ts = liveState.updated_at.slice(11, 19);
      }
    }
    document.getElementById('meta-updated').textContent = ts;

    // Vertical Rail Activity Timeline (strictly public agents)
    const feedEl = document.getElementById('activity-feed');
    const feed = (liveState.activity_feed || []).filter((ev) => !ev.agent_id || PUBLIC_AGENT_SET.has(ev.agent_id));
    document.getElementById('feed-count').textContent = `${feed.length} EVENTS`;
    feedEl.innerHTML = '';

    for (const ev of feed) {
      const level = String(ev.level || 'info').toLowerCase();
      const li = document.createElement('li');
      li.className = 'timeline-item';
      li.setAttribute('data-level', level);

      const dot = document.createElement('span');
      dot.className = 'timeline-node';

      const metaRow = document.createElement('div');
      metaRow.className = 'timeline-meta';

      const timeEl = document.createElement('span');
      timeEl.className = 'timeline-time mono';
      timeEl.textContent = ev.time || '';

      const lvlEl = document.createElement('span');
      lvlEl.className = 'level-pill mono';
      lvlEl.textContent = level.toUpperCase();

      const agentEl = document.createElement('span');
      agentEl.className = 'timeline-agent';
      agentEl.textContent = ev.agent_name || ev.agent_id || '';

      metaRow.appendChild(timeEl);
      metaRow.appendChild(lvlEl);
      metaRow.appendChild(agentEl);

      const msgEl = document.createElement('p');
      msgEl.className = 'timeline-msg';
      msgEl.textContent = ev.message || '';

      li.appendChild(dot);
      li.appendChild(metaRow);
      li.appendChild(msgEl);
      feedEl.appendChild(li);
    }

    // Chat-Bubble Command Relay Cards
    const cmdEl = document.getElementById('command-list');
    const cmds = Array.isArray(liveState.command_logs) ? liveState.command_logs : [];
    document.getElementById('cmd-count').textContent = `${cmds.length} LOGS`;
    if (clearCmdBtn) clearCmdBtn.disabled = cmds.length === 0;
    cmdEl.innerHTML = '';

    if (cmds.length === 0) {
      const empty = document.createElement('div');
      empty.className = 'relay-empty';
      empty.innerHTML = '<strong>메모함이 깔끔하게 비어 있습니다 ✨</strong>새 지시 메모를 아래에 입력하면 즉시 기록됩니다.';
      cmdEl.appendChild(empty);
      return;
    }

    for (const c of cmds) {
      const pair = document.createElement('div');
      pair.className = 'relay-pair';

      const boss = document.createElement('div');
      boss.className = 'bubble-boss';
      const bMeta = document.createElement('div');
      bMeta.className = 'bubble-meta mono';
      const senderSpan = document.createElement('span');
      senderSpan.textContent = `${c.sender || '대표님'} · ${c.id || ''}`;
      const timeSpan = document.createElement('span');
      timeSpan.textContent = c.time || '';
      bMeta.appendChild(senderSpan);
      bMeta.appendChild(timeSpan);
      const bText = document.createElement('p');
      bText.textContent = c.prompt || '';
      boss.appendChild(bMeta);
      boss.appendChild(bText);
      pair.appendChild(boss);

      if (c.director_reply) {
        const dir = document.createElement('div');
        dir.className = 'bubble-director';
        const dHead = document.createElement('div');
        dHead.className = 'bubble-director-head mono';
        dHead.textContent = '#00 총괄 디렉터 AI';
        const dText = document.createElement('p');
        dText.textContent = c.director_reply;
        dir.appendChild(dHead);
        dir.appendChild(dText);
        pair.appendChild(dir);
      }

      cmdEl.appendChild(pair);
    }
  }

  function applyState(nextState) {
    liveState = nextState;
    renderInspector();
    renderCountsAndFeeds();
    renderActiveBanner();
    renderDepartmentBoard();
    renderFloorplan();
  }

  // =========================================================================
  // Theme Toggle (Daylight Sunlit Atelier <-> Night-Shift Espresso Loft)
  // =========================================================================
  function setTheme(theme) {
    currentTheme = theme === 'night' ? 'night' : 'day';
    document.documentElement.setAttribute('data-theme', currentTheme);
    themeToggleBtn.textContent = currentTheme === 'night' ? '☀️ 주간 아틀리에' : '🌙 야간 로프트';
    try {
      localStorage.setItem('jj_atelier_theme', currentTheme);
    } catch {}
    if (liveState) renderFloorplan();
  }

  try {
    const saved = localStorage.getItem('jj_atelier_theme');
    if (saved === 'night' || saved === 'day') {
      currentTheme = saved;
      document.documentElement.setAttribute('data-theme', currentTheme);
      themeToggleBtn.textContent = currentTheme === 'night' ? '☀️ 주간 아틀리에' : '🌙 야간 로프트';
    }
  } catch {}

  themeToggleBtn.addEventListener('click', () => {
    setTheme(currentTheme === 'day' ? 'night' : 'day');
  });

  // Status Filter Pills
  document.querySelectorAll('.filter-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeFilter = btn.getAttribute('data-filter') || 'all';
      document.querySelectorAll('.filter-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderDepartmentBoard();
      renderFloorplan();
    });
  });

  // Drill Test Button
  drillBtn.addEventListener('click', () => {
    drillMode = !drillMode;
    drillBtn.classList.toggle('is-active', drillMode);
    drillBtn.textContent = drillMode ? '소집 해제' : '소집 테스트';
    renderCountsAndFeeds();
    renderActiveBanner();
    renderDepartmentBoard();
    renderInspector();
    renderFloorplan();
  });

  // Clear Command Logs Button (POST /api/clear-commands)
  const noteForm = document.getElementById('note-form');
  const noteInput = document.getElementById('note-input');
  const noteFeedback = document.getElementById('note-feedback');

  if (clearCmdBtn) {
    clearCmdBtn.addEventListener('click', async () => {
      if (isStaticHostMode) {
        noteFeedback.textContent = '정적 GitHub Pages 공유 모드입니다. 메모함 비우기는 로컬/터널 라이브 서버에서 가능합니다.';
        return;
      }
      try {
        clearCmdBtn.disabled = true;
        const resp = await fetch('/api/clear-commands', { method: 'POST' });
        const json = await resp.json();
        if (json.ok) {
          noteFeedback.textContent = `✓ 메모함 로그 ${json.cleared}건을 깔끔하게 비웠습니다.`;
        } else {
          noteFeedback.textContent = `비우기 오류: ${json.error}`;
          clearCmdBtn.disabled = false;
        }
      } catch (e) {
        noteFeedback.textContent = `비우기 실패: ${e.message}`;
        clearCmdBtn.disabled = false;
      }
    });
  }

  // Quick Memo Submit Form (POST /api/note)
  noteForm.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (isStaticHostMode) {
      noteFeedback.textContent = '정적 GitHub Pages 공유 모드입니다. 실시간 메모 작성은 Cloudflare 터널/로컬 링크에서 가능합니다.';
      return;
    }
    const prompt = noteInput.value.trim();
    if (!prompt) return;
    try {
      const resp = await fetch('/api/note', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: '대표님', prompt }),
      });
      const json = await resp.json();
      if (json.ok) {
        noteInput.value = '';
        noteFeedback.textContent = `✓ 아틀리에 메모함에 기록 완료 (${json.entry.id})`;
      } else {
        noteFeedback.textContent = `오류: ${json.error}`;
      }
    } catch (e) {
      noteFeedback.textContent = `전송 실패: ${e.message}`;
    }
  });

  // Real-Time SSE Connection with Auto-Reconnect
  function connectSSE() {
    const es = new EventSource('/api/events');
    es.addEventListener('state', (ev) => {
      try {
        sseBadgeEl.classList.remove('is-offline');
        sseBadgeEl.innerHTML = '<i class="status-dot is-working"></i> LIVE';
        applyState(JSON.parse(ev.data));
      } catch {}
    });
    es.onerror = () => {
      if (isStaticHostMode) {
        es.close();
        return;
      }
      sseBadgeEl.classList.add('is-offline');
      sseBadgeEl.innerHTML = '<i class="status-dot is-blocked"></i> 재연결 중...';
    };
  }

  async function loadStaticSnapshot() {
    try {
      const r = await fetch(`./state/office_state.json?t=${Date.now()}`, { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        sseBadgeEl.classList.remove('is-offline');
        sseBadgeEl.innerHTML = '<i class="status-dot is-shipped"></i> PAGES LIVE';
        applyState(d);
      }
    } catch {}
  }

  // Auto-detect Live Server (localhost / Cloudflare tunnel) vs Static GitHub Pages
  fetch('/api/state', { cache: 'no-store' })
    .then((r) => {
      if (!r.ok) throw new Error('NO_API');
      return r.json();
    })
    .then((d) => {
      isStaticHostMode = false;
      applyState(d);
      connectSSE();
    })
    .catch(() => {
      isStaticHostMode = true;
      loadStaticSnapshot();
      setInterval(loadStaticSnapshot, 15000);
    });

  requestAnimationFrame(animateLounge);
})();
