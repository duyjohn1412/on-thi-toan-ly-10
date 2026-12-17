import React from 'react';
import type { DiagramSpec } from '@/types/exam';

const PALETTE: Record<'blue' | 'emerald' | 'rose' | 'amber' | 'slate', string> = {
  blue: '#2563eb',
  emerald: '#059669',
  rose: '#e11d48',
  amber: '#d97706',
  slate: '#334155',
};

function fmtAxis(v: number): string {
  const rounded = Math.round(v * 100) / 100;
  return String(rounded).replace('.', ',');
}

function renderNumberLine(spec: Extract<DiagramSpec, { kind: 'number-line' }>, uid: string) {
  const W = 440;
  const rowH = 34;
  const H = 48 + spec.intervals.length * rowH + (spec.resultLabel ? 26 : 8);
  const padL = 78;
  const padR = 28;
  const span = Math.max(1, spec.max - spec.min);
  const toX = (val: number) => padL + ((val - spec.min) / span) * (W - padL - padR);
  const ticks = Array.from(
    new Set(
      spec.intervals
        .flatMap((iv) => [iv.from, iv.to])
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
    )
  ).sort((a, b) => a - b);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Trục số biểu diễn tập hợp'}>
      <defs>
        <marker id={`${uid}-arr`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#475569" />
        </marker>
      </defs>
      {/* Main axis */}
      <line x1={padL - 12} y1={24} x2={W - padR + 12} y2={24} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-arr)`} />
      {ticks.map((t) => {
        const x = toX(t);
        return (
          <g key={t}>
            <line x1={x} y1={19} x2={x} y2={29} stroke="#475569" strokeWidth="1.5" />
            <text x={x} y={13} textAnchor="middle" fontSize="11" fontWeight="600" fill="#1e293b">
              {fmtAxis(t)}
            </text>
          </g>
        );
      })}
      {/* Intervals */}
      {spec.intervals.map((iv, idx) => {
        const y = 52 + idx * rowH;
        const x1 = iv.from === null ? padL - 10 : toX(iv.from);
        const x2 = iv.to === null ? W - padR + 6 : toX(iv.to);
        const stroke = PALETTE[iv.color ?? 'blue'];
        return (
          <g key={idx}>
            <text x={12} y={y + 4} fontSize="11" fontWeight="700" fill={stroke}>
              {iv.label}
            </text>
            <line x1={padL - 10} y1={y} x2={W - padR + 6} y2={y} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />
            <line x1={x1} y1={y} x2={x2} y2={y} stroke={stroke} strokeWidth="3.5" strokeLinecap="round" />
            {iv.from !== null && (
              <circle
                cx={x1}
                cy={y}
                r={4.5}
                fill={iv.fromClosed ? stroke : '#ffffff'}
                stroke={stroke}
                strokeWidth="2"
              />
            )}
            {iv.to !== null && (
              <circle
                cx={x2}
                cy={y}
                r={4.5}
                fill={iv.toClosed ? stroke : '#ffffff'}
                stroke={stroke}
                strokeWidth="2"
              />
            )}
          </g>
        );
      })}
      {spec.resultLabel && (
        <text x={padL} y={H - 10} fontSize="11.5" fontWeight="700" fill="#0f172a">
          {spec.resultLabel}
        </text>
      )}
    </svg>
  );
}

function renderVenn(spec: Extract<DiagramSpec, { kind: 'venn' }>) {
  return (
    <svg viewBox="0 0 420 210" className="w-full h-auto" role="img" aria-label={spec.caption || 'Biểu đồ Ven hai tập hợp'}>
      <rect x="14" y="12" width="392" height="186" rx="14" fill="#f8fafc" stroke="#94a3b8" strokeWidth="1.5" />
      <text x="26" y="32" fontSize="11.5" fontWeight="700" fill="#334155">
        {spec.totalLabel}
      </text>
      <circle cx="165" cy="110" r="64" fill="#3b82f6" fillOpacity="0.16" stroke="#2563eb" strokeWidth="2" />
      <circle cx="255" cy="110" r="64" fill="#10b981" fillOpacity="0.16" stroke="#059669" strokeWidth="2" />
      <text x="128" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
        {spec.setA.label}
      </text>
      <text x="292" y="64" textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#047857">
        {spec.setB.label}
      </text>
      <text x="135" y="114" textAnchor="middle" fontSize="14" fontWeight="700" fill="#1e3a8a">
        {spec.setA.onlyCount}
      </text>
      <text x="210" y="114" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
        {spec.bothCount}
      </text>
      <text x="285" y="114" textAnchor="middle" fontSize="14" fontWeight="700" fill="#065f46">
        {spec.setB.onlyCount}
      </text>
      {spec.outsideCount !== undefined && (
        <text x="382" y="182" textAnchor="end" fontSize="11.5" fontWeight="600" fill="#475569">
          Ngoài hai nhóm: {spec.outsideCount}
        </text>
      )}
    </svg>
  );
}

function renderLpRegion(spec: Extract<DiagramSpec, { kind: 'lp-region' }>, uid: string) {
  const W = 420;
  const H = 260;
  const padL = 46;
  const padB = 34;
  const padT = 22;
  const padR = 32;
  const xMax = Math.max(1, spec.xMax);
  const yMax = Math.max(1, spec.yMax);
  const toX = (x: number) => padL + (x / xMax) * (W - padL - padR);
  const toY = (y: number) => H - padB - (y / yMax) * (H - padB - padT);
  const pts = spec.vertices.map((v) => `${toX(v.x).toFixed(1)},${toY(v.y).toFixed(1)}`).join(' ');

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Miền nghiệm hệ bất phương trình'}>
      <defs>
        <marker id={`${uid}-ax`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#475569" />
        </marker>
      </defs>
      {/* Grid */}
      <line x1={padL} y1={H - padB} x2={W - padR + 14} y2={H - padB} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-ax)`} />
      <line x1={padL} y1={H - padB} x2={padL} y2={padT - 10} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-ax)`} />
      <text x={W - padR + 10} y={H - padB + 14} fontSize="11" fontWeight="700" fill="#334155">x</text>
      <text x={padL - 14} y={padT - 2} fontSize="11" fontWeight="700" fill="#334155">y</text>
      <text x={padL - 12} y={H - padB + 14} fontSize="10.5" fill="#475569">0</text>
      {/* Polygon */}
      <polygon points={pts} fill="#3b82f6" fillOpacity="0.2" stroke="#2563eb" strokeWidth="2.2" />
      {spec.vertices.map((v, i) => {
        const cx = toX(v.x);
        const cy = toY(v.y);
        const isHi = spec.highlightVertex && spec.highlightVertex.x === v.x && spec.highlightVertex.y === v.y;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={isHi ? 5.5 : 4} fill={isHi ? '#e11d48' : '#1d4ed8'} stroke="#ffffff" strokeWidth="1.5" />
            <text
              x={cx + (v.x > xMax * 0.7 ? -6 : 7)}
              y={cy + (v.y < yMax * 0.15 ? 14 : -7)}
              textAnchor={v.x > xMax * 0.7 ? 'end' : 'start'}
              fontSize="10.5"
              fontWeight={isHi ? '700' : '600'}
              fill={isHi ? '#be123c' : '#0f172a'}
            >
              {v.label ?? `(${v.x};${v.y})`}
            </text>
          </g>
        );
      })}
      {spec.highlightVertex && (
        <text x={W - 14} y={24} textAnchor="end" fontSize="11" fontWeight="700" fill="#be123c">
          {spec.highlightVertex.label}
        </text>
      )}
    </svg>
  );
}

function renderTriangle(spec: Extract<DiagramSpec, { kind: 'triangle' }>) {
  const W = 400;
  const H = 220;
  // Base B -> C at bottom, A at top
  const bx = 70;
  const by = 180;
  const cx = 330;
  const cy = 180;
  const ratio = spec.topOffsetRatio ?? 0.35;
  const ax = spec.rightAt === 1 ? bx : bx + (cx - bx) * ratio;
  const ay = 42;
  const [vA, vB, vC] = spec.vertices;
  const mx = (bx + cx) / 2;
  const my = (by + cy) / 2;
  const gx = (ax + bx + cx) / 3;
  const gy = (ay + by + cy) / 3;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Hình minh họa tam giác'}>
      <polygon points={`${ax},${ay} ${bx},${by} ${cx},${cy}`} fill="#eff6ff" fillOpacity="0.7" stroke="#1e40af" strokeWidth="2.2" strokeLinejoin="round" />
      {spec.rightAt === 1 && (
        <polyline points={`${bx},${by - 14} ${bx + 14},${by - 14} ${bx + 14},${by}`} fill="none" stroke="#1e40af" strokeWidth="1.5" />
      )}
      {spec.medianTo && (
        <line x1={ax} y1={ay} x2={mx} y2={my} stroke="#059669" strokeWidth="1.8" strokeDasharray="5 3" />
      )}
      {spec.altitudeLabel && (
        <>
          <line x1={ax} y1={ay} x2={ax} y2={by} stroke="#e11d48" strokeWidth="1.6" strokeDasharray="4 3" />
          <polyline points={`${ax},${by - 10} ${ax + 10},${by - 10} ${ax + 10},${by}`} fill="none" stroke="#e11d48" strokeWidth="1.3" />
          <text x={ax + 8} y={(ay + by) / 2} fontSize="11" fontWeight="600" fill="#be123c">
            {spec.altitudeLabel}
          </text>
        </>
      )}
      {spec.centroidLabel && (
        <>
          <circle cx={gx} cy={gy} r="3.5" fill="#059669" />
          <text x={gx + 8} y={gy + 4} fontSize="11" fontWeight="700" fill="#047857">{spec.centroidLabel}</text>
        </>
      )}
      {spec.medianTo && (
        <text x={mx} y={my + 16} textAnchor="middle" fontSize="11" fontWeight="700" fill="#047857">
          {spec.medianTo}
        </text>
      )}
      {/* Vertex labels */}
      <text x={ax} y={ay - 10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#0f172a">{vA}</text>
      <text x={bx - 12} y={by + 14} textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">{vB}</text>
      <text x={cx + 12} y={cy + 14} textAnchor="start" fontSize="13" fontWeight="700" fill="#0f172a">{vC}</text>
      {/* Side labels: [AB, AC, BC] */}
      {spec.sides?.[0] && (
        <text x={(ax + bx) / 2 - 12} y={(ay + by) / 2} textAnchor="end" fontSize="11.5" fontWeight="600" fill="#1d4ed8">
          {spec.sides[0]}
        </text>
      )}
      {spec.sides?.[1] && (
        <text x={(ax + cx) / 2 + 12} y={(ay + cy) / 2} textAnchor="start" fontSize="11.5" fontWeight="600" fill="#1d4ed8">
          {spec.sides[1]}
        </text>
      )}
      {spec.sides?.[2] && (
        <text x={(bx + cx) / 2} y={by + 18} textAnchor="middle" fontSize="11.5" fontWeight="600" fill="#1d4ed8">
          {spec.sides[2]}
        </text>
      )}
      {/* Angle labels: [A, B, C] */}
      {spec.angles?.[0] && (
        <text x={ax} y={ay + 22} textAnchor="middle" fontSize="11" fontWeight="600" fill="#b45309">
          {spec.angles[0]}
        </text>
      )}
      {spec.angles?.[1] && (
        <text x={bx + 26} y={by - 10} fontSize="11" fontWeight="600" fill="#b45309">
          {spec.angles[1]}
        </text>
      )}
      {spec.angles?.[2] && (
        <text x={cx - 26} y={cy - 10} textAnchor="end" fontSize="11" fontWeight="600" fill="#b45309">
          {spec.angles[2]}
        </text>
      )}
    </svg>
  );
}

function renderQuadrilateral(spec: Extract<DiagramSpec, { kind: 'quadrilateral' }>) {
  const W = 400;
  const H = 220;
  let pts: [number, number][] = [];
  if (spec.shape === 'rectangle') {
    pts = [[85, 50], [315, 50], [315, 172], [85, 172]];
  } else if (spec.shape === 'square') {
    pts = [[135, 44], [265, 44], [265, 174], [135, 174]];
  } else if (spec.shape === 'parallelogram') {
    pts = [[115, 50], [325, 50], [285, 172], [75, 172]];
  } else if (spec.shape === 'trapezoid') {
    pts = [[130, 50], [270, 50], [330, 172], [70, 172]];
  } else {
    pts = [[95, 52], [295, 42], [328, 162], [78, 176]];
  }
  const [A, B, C, D] = pts;
  const [nA, nB, nC, nD] = spec.vertices;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Hình minh họa tứ giác'}>
      <polygon
        points={pts.map((p) => p.join(',')).join(' ')}
        fill="#f0fdf4"
        fillOpacity="0.65"
        stroke="#0f766e"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {spec.diagonalLabel && (
        <>
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke="#2563eb" strokeWidth="1.8" strokeDasharray="5 3" />
          <text x={(B[0] + D[0]) / 2 + 8} y={(B[1] + D[1]) / 2 + 4} fontSize="11" fontWeight="700" fill="#1d4ed8">
            {spec.diagonalLabel}
          </text>
        </>
      )}
      {spec.rightAtA && (
        <polyline points={`${A[0] + 12},${A[1]} ${A[0] + 12},${A[1] + 12} ${A[0]},${A[1] + 12}`} fill="none" stroke="#0f766e" strokeWidth="1.5" />
      )}
      {spec.centerLabel && (
        <>
          <line x1={A[0]} y1={A[1]} x2={C[0]} y2={C[1]} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          <line x1={B[0]} y1={B[1]} x2={D[0]} y2={D[1]} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x={(A[0] + C[0]) / 2} y={(A[1] + C[1]) / 2 - 6} textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
            {spec.centerLabel}
          </text>
        </>
      )}
      <text x={A[0] - 10} y={A[1] - 6} textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">{nA}</text>
      <text x={B[0] + 10} y={B[1] - 6} textAnchor="start" fontSize="13" fontWeight="700" fill="#0f172a">{nB}</text>
      <text x={C[0] + 10} y={C[1] + 14} textAnchor="start" fontSize="13" fontWeight="700" fill="#0f172a">{nC}</text>
      <text x={D[0] - 10} y={D[1] + 14} textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">{nD}</text>
      {spec.sideLabels?.[0] && (
        <text x={(A[0] + B[0]) / 2} y={A[1] - 8} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f766e">{spec.sideLabels[0]}</text>
      )}
      {spec.sideLabels?.[1] && (
        <text x={(B[0] + C[0]) / 2 + 10} y={(B[1] + C[1]) / 2} textAnchor="start" fontSize="11" fontWeight="600" fill="#0f766e">{spec.sideLabels[1]}</text>
      )}
      {spec.sideLabels?.[2] && (
        <text x={(C[0] + D[0]) / 2} y={C[1] + 18} textAnchor="middle" fontSize="11" fontWeight="600" fill="#0f766e">{spec.sideLabels[2]}</text>
      )}
      {spec.sideLabels?.[3] && (
        <text x={(D[0] + A[0]) / 2 - 10} y={(D[1] + A[1]) / 2} textAnchor="end" fontSize="11" fontWeight="600" fill="#0f766e">{spec.sideLabels[3]}</text>
      )}
    </svg>
  );
}

function renderCoordVectors(spec: Extract<DiagramSpec, { kind: 'coord-vectors' }>, uid: string) {
  const W = 400;
  const H = 240;
  const pad = 28;
  const dx = Math.max(1, spec.xMax - spec.xMin);
  const dy = Math.max(1, spec.yMax - spec.yMin);
  const toX = (x: number) => pad + ((x - spec.xMin) / dx) * (W - 2 * pad);
  const toY = (y: number) => H - pad - ((y - spec.yMin) / dy) * (H - 2 * pad);
  const ox = toX(0);
  const oy = toY(0);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Hệ trục tọa độ Oxy'}>
      <defs>
        {(['blue', 'rose', 'emerald', 'amber', 'slate'] as const).map((c) => (
          <marker key={c} id={`${uid}-v-${c}`} markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto">
            <path d="M0,0 L8,3.5 L0,7 Z" fill={PALETTE[c]} />
          </marker>
        ))}
      </defs>
      {/* Axes */}
      <line x1={pad - 8} y1={oy} x2={W - pad + 10} y2={oy} stroke="#64748b" strokeWidth="1.3" markerEnd={`url(#${uid}-v-slate)`} />
      <line x1={ox} y1={H - pad + 8} x2={ox} y2={pad - 10} stroke="#64748b" strokeWidth="1.3" markerEnd={`url(#${uid}-v-slate)`} />
      <text x={W - pad + 6} y={oy + 14} fontSize="11" fontWeight="700" fill="#334155">x</text>
      <text x={ox - 12} y={pad - 2} fontSize="11" fontWeight="700" fill="#334155">y</text>
      <text x={ox - 11} y={oy + 13} fontSize="10.5" fill="#475569">O</text>

      {spec.vectors.map((v, i) => {
        const c = v.color ?? 'blue';
        const x1 = toX(v.from[0]);
        const y1 = toY(v.from[1]);
        const x2 = toX(v.to[0]);
        const y2 = toY(v.to[1]);
        return (
          <g key={i}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={PALETTE[c]}
              strokeWidth="2.4"
              markerEnd={`url(#${uid}-v-${c})`}
            />
            <text x={(x1 + x2) / 2 + 8} y={(y1 + y2) / 2 - 6} fontSize="11" fontWeight="700" fill={PALETTE[c]}>
              {v.label}
            </text>
          </g>
        );
      })}

      {spec.points?.map((p, i) => {
        const px = toX(p.x);
        const py = toY(p.y);
        return (
          <g key={i}>
            <circle cx={px} cy={py} r="4" fill="#0f172a" />
            <text x={px + 7} y={py - 6} fontSize="11" fontWeight="700" fill="#0f172a">
              {p.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function renderFreqChart(spec: Extract<DiagramSpec, { kind: 'freq-chart' }>) {
  const W = 420;
  const H = 215;
  const padL = 42;
  const padB = 38;
  const padT = 26;
  const padR = 24;
  const maxVal = Math.max(1, ...spec.bars.map((b) => b.value));
  const bw = (W - padL - padR) / Math.max(1, spec.bars.length);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Biểu đồ tần số'}>
      <line x1={padL} y1={H - padB} x2={W - padR} y2={H - padB} stroke="#475569" strokeWidth="1.5" />
      <line x1={padL} y1={H - padB} x2={padL} y2={padT} stroke="#475569" strokeWidth="1.5" />
      <text x={padL - 8} y={padT - 8} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#334155">{spec.yLabel}</text>
      <text x={W - padR} y={H - 8} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#334155">{spec.xLabel}</text>
      {spec.bars.map((b, i) => {
        const barH = (b.value / maxVal) * (H - padB - padT - 10);
        const x = padL + i * bw + bw * 0.2;
        const w = bw * 0.6;
        const y = H - padB - barH;
        return (
          <g key={i}>
            <rect x={x} y={y} width={w} height={barH} rx="4" fill="#3b82f6" fillOpacity="0.82" />
            <text x={x + w / 2} y={y - 5} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">
              {b.value}
            </text>
            <text x={x + w / 2} y={H - padB + 15} textAnchor="middle" fontSize="11" fontWeight="600" fill="#334155">
              {b.label}
            </text>
          </g>
        );
      })}
      {spec.meanLine && (
        <text x={W - padR} y={padT + 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#059669">
          {spec.meanLine.valueLabel}
        </text>
      )}
    </svg>
  );
}

function renderVtGraph(spec: Extract<DiagramSpec, { kind: 'vt-graph' }>, uid: string) {
  const W = 430;
  const H = 225;
  const padL = 48;
  const padB = 36;
  const padT = 24;
  const padR = 26;
  const vMin = Math.min(0, spec.vMin ?? 0);
  const vMax = Math.max(spec.vMax, 1);
  const toX = (t: number) => padL + (t / Math.max(1, spec.tMax)) * (W - padL - padR);
  const toY = (v: number) => H - padB - ((v - vMin) / (vMax - vMin)) * (H - padB - padT);
  const zeroY = toY(0);
  const linePts = spec.points.map((p) => `${toX(p.t).toFixed(1)},${toY(p.v).toFixed(1)}`).join(' ');
  const firstX = toX(spec.points[0]?.t ?? 0);
  const lastX = toX(spec.points[spec.points.length - 1]?.t ?? 0);
  const polyPts = `${firstX},${zeroY} ${linePts} ${lastX},${zeroY}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Đồ thị vận tốc - thời gian (v - t)'}>
      <defs>
        <marker id={`${uid}-vt`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#475569" />
        </marker>
      </defs>
      <line x1={padL} y1={zeroY} x2={W - padR + 12} y2={zeroY} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-vt)`} />
      <line x1={padL} y1={H - padB + 8} x2={padL} y2={padT - 10} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-vt)`} />
      <text x={W - padR + 8} y={zeroY + 16} fontSize="11" fontWeight="700" fill="#334155">t (s)</text>
      <text x={padL - 10} y={padT - 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#334155">
        v ({spec.unitV ?? 'm/s'})
      </text>
      {spec.shadeArea && (
        <polygon points={polyPts} fill="#3b82f6" fillOpacity="0.16" />
      )}
      <polyline points={linePts} fill="none" stroke="#2563eb" strokeWidth="2.6" strokeLinejoin="round" />
      {vMin < 0 && (
        <text x={padL - 6} y={zeroY + 4} textAnchor="end" fontSize="10" fontWeight="600" fill="#475569">
          0
        </text>
      )}
      {spec.points.map((p, i) => {
        const px = toX(p.t);
        const py = toY(p.v);
        return (
          <g key={i}>
            {p.t > 0 && <line x1={px} y1={py} x2={px} y2={zeroY} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />}
            {p.v !== 0 && <line x1={padL} y1={py} x2={px} y2={py} stroke="#cbd5e1" strokeWidth="1" strokeDasharray="3 3" />}
            <circle cx={px} cy={py} r="4" fill="#1d4ed8" stroke="#ffffff" strokeWidth="1.5" />
            <text x={px} y={H - padB + 15} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#334155">{fmtAxis(p.t)}</text>
            {p.v !== 0 && (
              <text x={padL - 6} y={py + 4} textAnchor="end" fontSize="10.5" fontWeight="600" fill="#334155">{fmtAxis(p.v)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function renderVtGraphSet(spec: Extract<DiagramSpec, { kind: 'vt-graph-set' }>, uid: string) {
  const cellW = 210;
  const cellH = 170;
  const cols = 2;
  const rows = Math.ceil(spec.panels.length / cols);
  const W = cellW * cols;
  const H = cellH * rows;
  const padL = 34;
  const padB = 30;
  const padT = 18;
  const padR = 14;
  const vMin = Math.min(0, spec.vMin ?? 0);
  const vMax = Math.max(1, spec.vMax);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Bộ đồ thị vận tốc - thời gian'}>
      <defs>
        <marker id={`${uid}-vtset`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6 Z" fill="#475569" />
        </marker>
      </defs>
      {spec.panels.map((panel, idx) => {
        const ox = (idx % cols) * cellW;
        const oy = Math.floor(idx / cols) * cellH;
        const toX = (t: number) =>
          ox + padL + (t / Math.max(1, spec.tMax)) * (cellW - padL - padR);
        const toY = (v: number) =>
          oy + cellH - padB - ((v - vMin) / (vMax - vMin)) * (cellH - padB - padT);
        const zeroY = toY(0);
        const pts = panel.points
          .map((p) => `${toX(p.t).toFixed(1)},${toY(p.v).toFixed(1)}`)
          .join(' ');
        return (
          <g key={idx}>
            <line x1={ox + padL} y1={zeroY} x2={ox + cellW - padR + 4} y2={zeroY} stroke="#64748b" strokeWidth="1.2" markerEnd={`url(#${uid}-vtset)`} />
            <line x1={ox + padL} y1={oy + cellH - padB + 4} x2={ox + padL} y2={oy + padT - 4} stroke="#64748b" strokeWidth="1.2" markerEnd={`url(#${uid}-vtset)`} />
            <text x={ox + padL - 6} y={oy + padT - 2} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">v</text>
            <text x={ox + cellW - padR + 2} y={zeroY - 5} textAnchor="end" fontSize="9.5" fontWeight="700" fill="#334155">t</text>
            <text x={ox + padL - 4} y={zeroY + 11} textAnchor="end" fontSize="9" fill="#475569">O</text>
            <polyline points={pts} fill="none" stroke="#2563eb" strokeWidth="2.4" strokeLinejoin="round" />
            <text x={ox + cellW / 2} y={oy + cellH - 6} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#0f172a">
              {panel.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function renderDtGraph(spec: Extract<DiagramSpec, { kind: 'dt-graph' }>, uid: string) {
  const W = 430;
  const H = 225;
  const padL = 48;
  const padB = 36;
  const padT = 24;
  const padR = 26;
  const dMax = Math.max(1, spec.dMax);
  const toX = (t: number) => padL + (t / Math.max(1, spec.tMax)) * (W - padL - padR);
  const toY = (d: number) => H - padB - (d / dMax) * (H - padB - padT);
  const series =
    spec.series && spec.series.length > 0
      ? spec.series
      : [{ points: spec.points, color: 'emerald' as const }];
  const xTickLabel = (t: number) => spec.xTicks?.find((tick) => tick.t === t)?.label ?? fmtAxis(t);
  const allPoints = series.flatMap((s) =>
    s.points.map((p) => ({ ...p, color: PALETTE[s.color ?? 'emerald'] }))
  );
  const uniqueT = Array.from(new Set(allPoints.map((p) => p.t).filter((t) => t > 0)));
  const uniqueD = Array.from(new Set(allPoints.map((p) => p.d).filter((d) => d > 0)));

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Đồ thị độ dịch chuyển - thời gian (d - t)'}>
      <defs>
        <marker id={`${uid}-dt`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#475569" />
        </marker>
      </defs>
      <line x1={padL} y1={H - padB} x2={W - padR + 12} y2={H - padB} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-dt)`} />
      <line x1={padL} y1={H - padB} x2={padL} y2={padT - 10} stroke="#475569" strokeWidth="1.5" markerEnd={`url(#${uid}-dt)`} />
      <text x={padL - 6} y={H - padB + 14} textAnchor="end" fontSize="10" fontWeight="600" fill="#475569">0</text>
      <text x={W - padR + 8} y={H - padB + 16} fontSize="11" fontWeight="700" fill="#334155">t</text>
      <text x={padL - 10} y={padT - 4} textAnchor="end" fontSize="11" fontWeight="700" fill="#334155">
        d ({spec.unitD ?? 'm'})
      </text>
      {series.map((s, si) => {
        const color = PALETTE[s.color ?? 'emerald'];
        const linePts = s.points
          .map((p) => `${toX(p.t).toFixed(1)},${toY(p.d).toFixed(1)}`)
          .join(' ');
        const labelPoint = s.points[s.points.length - 1];
        return (
          <g key={si}>
            <polyline points={linePts} fill="none" stroke={color} strokeWidth="2.6" strokeLinejoin="round" />
            {s.label && labelPoint && (
              <text
                x={toX(labelPoint.t) - 8}
                y={toY(labelPoint.d) + 14 + si * 13}
                textAnchor="end"
                fontSize="11"
                fontWeight="700"
                fill={color}
              >
                ({s.label})
              </text>
            )}
          </g>
        );
      })}
      {uniqueT.map((t) => (
        <text
          key={`xt-${t}`}
          x={toX(t)}
          y={H - padB + 15}
          textAnchor="middle"
          fontSize="10"
          fontWeight="600"
          fill="#334155"
        >
          {xTickLabel(t)}
        </text>
      ))}
      {uniqueD.map((d) => (
        <text
          key={`yd-${d}`}
          x={padL - 6}
          y={toY(d) + 4}
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#334155"
        >
          {fmtAxis(d)}
        </text>
      ))}
      {allPoints.map((p, i) => {
        const px = toX(p.t);
        const py = toY(p.d);
        return (
          <g key={`p${i}`}>
            {p.t > 0 && <line x1={px} y1={py} x2={px} y2={H - padB} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />}
            {p.d > 0 && <line x1={padL} y1={py} x2={px} y2={py} stroke="#e2e8f0" strokeWidth="1" strokeDasharray="3 3" />}
            <circle cx={px} cy={py} r="3.5" fill={p.color} stroke="#ffffff" strokeWidth="1.5" />
          </g>
        );
      })}
    </svg>
  );
}

function renderProjectile(spec: Extract<DiagramSpec, { kind: 'projectile' }>, uid: string) {
  const W = 430;
  const H = 225;
  const groundY = 188;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Quỹ đạo chuyển động ném'}>
      <defs>
        <marker id={`${uid}-pr`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
          <path d="M0,0 L7,3.5 L0,7 Z" fill="#dc2626" />
        </marker>
      </defs>
      {/* Ground */}
      <line x1="25" y1={groundY} x2="405" y2={groundY} stroke="#475569" strokeWidth="2" />
      {spec.mode === 'horizontal' ? (
        <>
          <rect x="40" y="64" width="38" height={groundY - 64} fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          <line x1="78" y1="64" x2="142" y2="64" stroke="#dc2626" strokeWidth="2.2" markerEnd={`url(#${uid}-pr)`} />
          <text x="115" y="55" fontSize="11" fontWeight="700" fill="#dc2626">{spec.v0Label}</text>
          <path d="M78,64 Q225,64 345,188" fill="none" stroke="#2563eb" strokeWidth="2.4" strokeDasharray="5 4" />
          <circle cx="78" cy="64" r="5" fill="#1d4ed8" />
          {spec.heightH !== undefined && (
            <text x="24" y="130" fontSize="11" fontWeight="700" fill="#334155">h={spec.heightH}m</text>
          )}
          {spec.rangeLabel && (
            <text x="210" y={groundY + 18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
              {spec.rangeLabel}
            </text>
          )}
          {spec.obstacle && (
            <>
              <rect x="225" y="114" width="12" height={groundY - 114} fill="#f59e0b" fillOpacity="0.65" stroke="#b45309" strokeWidth="1.5" />
              <text x="231" y="106" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#92400e">{spec.obstacle.heightLabel}</text>
              <text x="155" y={groundY + 16} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#475569">{spec.obstacle.distLabel}</text>
            </>
          )}
        </>
      ) : (
        <>
          <path d={`M62,${groundY} Q215,24 368,${groundY}`} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeDasharray="5 4" />
          <line x1="62" y1={groundY} x2="112" y2={groundY - 56} stroke="#dc2626" strokeWidth="2.3" markerEnd={`url(#${uid}-pr)`} />
          <circle cx="62" cy={groundY} r="5" fill="#1d4ed8" />
          <text x="115" y={groundY - 58} fontSize="11" fontWeight="700" fill="#dc2626">{spec.v0Label}</text>
          {spec.angleDeg !== undefined && (
            <text x="102" y={groundY - 8} fontSize="11" fontWeight="700" fill="#b45309">{spec.angleDeg}°</text>
          )}
          {spec.maxHeightLabel && (
            <>
              <line x1="215" y1="106" x2="215" y2={groundY} stroke="#059669" strokeWidth="1.5" strokeDasharray="4 3" />
              <text x="222" y="140" fontSize="11" fontWeight="700" fill="#047857">{spec.maxHeightLabel}</text>
            </>
          )}
          {spec.rangeLabel && (
            <text x="215" y={groundY + 18} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1d4ed8">
              {spec.rangeLabel}
            </text>
          )}
        </>
      )}
    </svg>
  );
}

function renderInclineFbd(spec: Extract<DiagramSpec, { kind: 'incline-fbd' }>, uid: string) {
  const W = 420;
  const H = 230;
  // Ramp: left-top (85, 58) down to right-bottom (345, 194), horizontal base (85, 194) -> (345, 194)
  const bx = 205;
  const by = 121;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Giản đồ lực trên mặt phẳng nghiêng'}>
      <defs>
        {(['blue', 'rose', 'emerald', 'amber'] as const).map((c) => (
          <marker key={c} id={`${uid}-inc-${c}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={PALETTE[c]} />
          </marker>
        ))}
      </defs>
      {/* Ramp */}
      <polygon points="75,62 75,194 345,194" fill="#f1f5f9" stroke="#475569" strokeWidth="2" />
      <text x="305" y="185" fontSize="11.5" fontWeight="700" fill="#334155">{spec.angleDeg}°</text>
      {/* Box rotated along slope atan2(132, 270) ≈ 26° */}
      <g transform={`translate(${bx}, ${by}) rotate(26)`}>
        <rect x="-24" y="-26" width="48" height="26" rx="4" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
        {spec.massLabel && (
          <text x="0" y="-9" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#1e3a8a">{spec.massLabel}</text>
        )}
        {spec.showNormal !== false && (
          <>
            <line x1="0" y1="-13" x2="0" y2="-66" stroke={PALETTE.emerald} strokeWidth="2.2" markerEnd={`url(#${uid}-inc-emerald)`} />
            <text x="8" y="-60" fontSize="11" fontWeight="700" fill={PALETTE.emerald}>N</text>
          </>
        )}
        {spec.showFriction && (
          <>
            <line x1="0" y1="-2" x2="-58" y2="-2" stroke={PALETTE.amber} strokeWidth="2.2" markerEnd={`url(#${uid}-inc-amber)`} />
            <text x="-58" y="-10" fontSize="10.5" fontWeight="700" fill={PALETTE.amber}>F_mst</text>
          </>
        )}
        {spec.showComponents && (
          <>
            <line x1="0" y1="-13" x2="46" y2="-13" stroke={PALETTE.rose} strokeWidth="1.8" strokeDasharray="3 2" markerEnd={`url(#${uid}-inc-rose)`} />
            <text x="48" y="-16" fontSize="10.5" fontWeight="700" fill={PALETTE.rose}>Px</text>
            <line x1="0" y1="-13" x2="0" y2="34" stroke={PALETTE.rose} strokeWidth="1.8" strokeDasharray="3 2" markerEnd={`url(#${uid}-inc-rose)`} />
            <text x="8" y="34" fontSize="10.5" fontWeight="700" fill={PALETTE.rose}>Py</text>
          </>
        )}
        {spec.pullUpLabel && (
          <>
            <line x1="-18" y1="-13" x2="-74" y2="-13" stroke={PALETTE.blue} strokeWidth="2.4" markerEnd={`url(#${uid}-inc-blue)`} />
            <text x="-76" y="-20" fontSize="11" fontWeight="700" fill={PALETTE.blue}>{spec.pullUpLabel}</text>
          </>
        )}
      </g>
      {/* Vertical Gravity P */}
      <line x1={bx + 6} y1={by - 12} x2={bx + 6} y2={by + 58} stroke={PALETTE.rose} strokeWidth="2.3" markerEnd={`url(#${uid}-inc-rose)`} />
      <text x={bx + 14} y={by + 58} fontSize="11.5" fontWeight="700" fill={PALETTE.rose}>P</text>
    </svg>
  );
}

function renderForceBox(spec: Extract<DiagramSpec, { kind: 'force-box' }>, uid: string) {
  const W = 420;
  const H = 220;
  const floorY = 166;
  const cx = 195;
  const cy = floorY - 24;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Phân tích lực tác dụng lên vật trên mặt ngang'}>
      <defs>
        {(['blue', 'rose', 'emerald', 'amber'] as const).map((c) => (
          <marker key={c} id={`${uid}-fb-${c}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={PALETTE[c]} />
          </marker>
        ))}
      </defs>
      <line x1="40" y1={floorY} x2="380" y2={floorY} stroke="#475569" strokeWidth="2" />
      <rect x={cx - 34} y={floorY - 48} width="68" height="48" rx="6" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
      <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1e3a8a">{spec.massLabel}</text>

      {spec.showWeight !== false && (
        <>
          <line x1={cx} y1={cy} x2={cx} y2={floorY + 38} stroke={PALETTE.rose} strokeWidth="2.2" markerEnd={`url(#${uid}-fb-rose)`} />
          <text x={cx + 8} y={floorY + 38} fontSize="11" fontWeight="700" fill={PALETTE.rose}>P</text>
        </>
      )}
      {spec.showNormal !== false && (
        <>
          <line x1={cx} y1={cy} x2={cx} y2={cy - 64} stroke={PALETTE.emerald} strokeWidth="2.2" markerEnd={`url(#${uid}-fb-emerald)`} />
          <text x={cx + 8} y={cy - 60} fontSize="11" fontWeight="700" fill={PALETTE.emerald}>N</text>
        </>
      )}
      {spec.showFriction && (
        <>
          <line x1={cx - 34} y1={floorY - 8} x2={cx - 102} y2={floorY - 8} stroke={PALETTE.amber} strokeWidth="2.2" markerEnd={`url(#${uid}-fb-amber)`} />
          <text x={cx - 105} y={floorY - 16} fontSize="11" fontWeight="700" fill={PALETTE.amber}>F_mst</text>
        </>
      )}

      {/* Applied Force */}
      {spec.angleDirection === 'up' ? (
        <>
          <line x1={cx + 34} y1={cy} x2={cx + 116} y2={cy - 52} stroke={PALETTE.blue} strokeWidth="2.5" markerEnd={`url(#${uid}-fb-blue)`} />
          <line x1={cx + 34} y1={cy} x2={cx + 116} y2={cy} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x={cx + 118} y={cy - 54} fontSize="11.5" fontWeight="700" fill={PALETTE.blue}>{spec.forceLabel}</text>
          {spec.angleDeg !== undefined && <text x={cx + 72} y={cy - 8} fontSize="10.5" fontWeight="700" fill="#b45309">{spec.angleDeg}°</text>}
        </>
      ) : spec.angleDirection === 'down' ? (
        <>
          <line x1={cx - 98} y1={cy - 52} x2={cx - 34} y2={cy - 10} stroke={PALETTE.blue} strokeWidth="2.5" markerEnd={`url(#${uid}-fb-blue)`} />
          <line x1={cx - 98} y1={cy - 10} x2={cx - 34} y2={cy - 10} stroke="#94a3b8" strokeWidth="1.2" strokeDasharray="4 3" />
          <text x={cx - 102} y={cy - 58} fontSize="11.5" fontWeight="700" fill={PALETTE.blue}>{spec.forceLabel}</text>
          {spec.angleDeg !== undefined && <text x={cx - 72} y={cy - 16} fontSize="10.5" fontWeight="700" fill="#b45309">{spec.angleDeg}°</text>}
        </>
      ) : (
        <>
          <line x1={cx + 34} y1={cy} x2={cx + 118} y2={cy} stroke={PALETTE.blue} strokeWidth="2.5" markerEnd={`url(#${uid}-fb-blue)`} />
          <text x={cx + 120} y={cy - 6} fontSize="11.5" fontWeight="700" fill={PALETTE.blue}>{spec.forceLabel}</text>
        </>
      )}
    </svg>
  );
}

function renderPulleySystem(spec: Extract<DiagramSpec, { kind: 'pulley-system' }>, uid: string) {
  const W = 420;
  const H = 230;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Hệ hai vật qua ròng rọc'}>
      <defs>
        {(['blue', 'rose', 'amber'] as const).map((c) => (
          <marker key={c} id={`${uid}-pul-${c}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={PALETTE[c]} />
          </marker>
        ))}
      </defs>
      {/* Table */}
      <rect x="40" y="96" width="235" height="114" fill="#f1f5f9" stroke="#475569" strokeWidth="2" />
      {/* Pulley */}
      <circle cx="287" cy="84" r="14" fill="#ffffff" stroke="#334155" strokeWidth="2" />
      <line x1="275" y1="96" x2="287" y2="84" stroke="#334155" strokeWidth="2.5" />
      {/* Rope */}
      <line x1="168" y1="70" x2="287" y2="70" stroke="#0f172a" strokeWidth="2" />
      <line x1="301" y1="84" x2="301" y2="146" stroke="#0f172a" strokeWidth="2" />
      {/* m1 on table */}
      <rect x="116" y="54" width="52" height="42" rx="5" fill="#dbeafe" stroke="#1d4ed8" strokeWidth="2" />
      <text x="142" y="79" textAnchor="middle" fontSize="11" fontWeight="700" fill="#1e3a8a">{spec.m1Label}</text>
      {/* m2 hanging */}
      <rect x="279" y="146" width="44" height="42" rx="5" fill="#fef3c7" stroke="#b45309" strokeWidth="2" />
      <text x="301" y="171" textAnchor="middle" fontSize="11" fontWeight="700" fill="#92400e">{spec.m2Label}</text>
      {spec.muLabel && (
        <text x="80" y="114" fontSize="10.5" fontWeight="600" fill="#475569">{spec.muLabel}</text>
      )}
      {spec.showForces && (
        <>
          <line x1="168" y1="70" x2="220" y2="70" stroke={PALETTE.blue} strokeWidth="2.2" markerEnd={`url(#${uid}-pul-blue)`} />
          <text x="200" y="62" fontSize="11" fontWeight="700" fill={PALETTE.blue}>T</text>
          <line x1="116" y1="90" x2="68" y2="90" stroke={PALETTE.amber} strokeWidth="2.2" markerEnd={`url(#${uid}-pul-amber)`} />
          <text x="64" y="83" fontSize="10.5" fontWeight="700" fill={PALETTE.amber}>F_mst</text>
          <line x1="301" y1="146" x2="301" y2="108" stroke={PALETTE.blue} strokeWidth="2.2" markerEnd={`url(#${uid}-pul-blue)`} />
          <text x="310" y="118" fontSize="11" fontWeight="700" fill={PALETTE.blue}>T</text>
          <line x1="301" y1="188" x2="301" y2="220" stroke={PALETTE.rose} strokeWidth="2.2" markerEnd={`url(#${uid}-pul-rose)`} />
          <text x="310" y="218" fontSize="11" fontWeight="700" fill={PALETTE.rose}>P₂</text>
        </>
      )}
    </svg>
  );
}

function renderLeverMoment(spec: Extract<DiagramSpec, { kind: 'lever-moment' }>, uid: string) {
  const W = 420;
  const H = 200;
  const barX1 = 60;
  const barX2 = 360;
  const barY = 96;
  const pivotX = barX1 + (barX2 - barX1) * spec.pivotRatio;
  const midX = (barX1 + barX2) / 2;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" role="img" aria-label={spec.caption || 'Sơ đồ cân bằng moment đòn bẩy'}>
      <defs>
        {(['blue', 'rose', 'emerald'] as const).map((c) => (
          <marker key={c} id={`${uid}-lev-${c}`} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill={PALETTE[c]} />
          </marker>
        ))}
      </defs>
      {/* Bar AB */}
      <rect x={barX1} y={barY - 5} width={barX2 - barX1} height="10" rx="4" fill="#cbd5e1" stroke="#334155" strokeWidth="1.8" />
      <text x={barX1 - 10} y={barY - 8} fontSize="12" fontWeight="700" fill="#0f172a">A</text>
      <text x={barX2 + 6} y={barY - 8} fontSize="12" fontWeight="700" fill="#0f172a">B</text>
      <text x={midX} y={barY - 12} textAnchor="middle" fontSize="10.5" fill="#475569">{spec.lengthLabel}</text>

      {/* Fulcrum(s) */}
      {spec.variant === 'two-supports' ? (
        <>
          <polygon points={`${barX1 - 10},${barY + 24} ${barX1 + 10},${barY + 24} ${barX1},${barY + 5}`} fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
          <polygon points={`${barX2 - 10},${barY + 24} ${barX2 + 10},${barY + 24} ${barX2},${barY + 5}`} fill="#94a3b8" stroke="#334155" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <polygon points={`${pivotX - 12},${barY + 28} ${pivotX + 12},${barY + 28} ${pivotX},${barY + 5}`} fill="#f59e0b" stroke="#92400e" strokeWidth="1.5" />
          <text x={pivotX} y={barY + 44} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#92400e">O</text>
        </>
      )}

      {spec.centerWeight && (
        <>
          <line x1={midX} y1={barY + 5} x2={midX} y2={barY + 52} stroke={PALETTE.rose} strokeWidth="2.2" markerEnd={`url(#${uid}-lev-rose)`} />
          <text x={midX + 6} y={barY + 54} fontSize="10.5" fontWeight="700" fill={PALETTE.rose}>{spec.centerWeight.label}</text>
        </>
      )}

      {spec.leftForce && (
        <>
          <line x1={barX1} y1={barY + 5} x2={barX1} y2={barY + 58} stroke={PALETTE.blue} strokeWidth="2.2" markerEnd={`url(#${uid}-lev-blue)`} />
          <text x={barX1 + 8} y={barY + 58} fontSize="10.5" fontWeight="700" fill={PALETTE.blue}>{spec.leftForce.label}</text>
        </>
      )}

      {spec.rightForce && (
        <>
          <line x1={barX2} y1={barY - 5} x2={barX2} y2={barY - 56} stroke={PALETTE.emerald} strokeWidth="2.2" markerEnd={`url(#${uid}-lev-emerald)`} />
          <text x={barX2 - 8} y={barY - 54} textAnchor="end" fontSize="10.5" fontWeight="700" fill={PALETTE.emerald}>{spec.rightForce.label}</text>
        </>
      )}
    </svg>
  );
}

export function QuestionDiagram({ spec }: { spec: DiagramSpec }) {
  const uid = React.useId().replace(/:/g, '');

  let svg: React.ReactNode = null;
  switch (spec.kind) {
    case 'number-line':
      svg = renderNumberLine(spec, uid);
      break;
    case 'venn':
      svg = renderVenn(spec);
      break;
    case 'lp-region':
      svg = renderLpRegion(spec, uid);
      break;
    case 'triangle':
      svg = renderTriangle(spec);
      break;
    case 'quadrilateral':
      svg = renderQuadrilateral(spec);
      break;
    case 'coord-vectors':
      svg = renderCoordVectors(spec, uid);
      break;
    case 'freq-chart':
      svg = renderFreqChart(spec);
      break;
    case 'vt-graph':
      svg = renderVtGraph(spec, uid);
      break;
    case 'dt-graph':
      svg = renderDtGraph(spec, uid);
      break;
    case 'vt-graph-set':
      svg = renderVtGraphSet(spec, uid);
      break;
    case 'projectile':
      svg = renderProjectile(spec, uid);
      break;
    case 'incline-fbd':
      svg = renderInclineFbd(spec, uid);
      break;
    case 'force-box':
      svg = renderForceBox(spec, uid);
      break;
    case 'pulley-system':
      svg = renderPulleySystem(spec, uid);
      break;
    case 'lever-moment':
      svg = renderLeverMoment(spec, uid);
      break;
  }

  return (
    <figure className="print-break-inside-avoid my-3 mx-auto w-full max-w-[460px] rounded-xl border border-slate-200 bg-white p-2.5 shadow-sm">
      {svg}
      {spec.caption && (
        <figcaption className="mt-1.5 text-center text-[11px] font-medium text-slate-600">
          {spec.caption}
        </figcaption>
      )}
    </figure>
  );
}
