import { PlannerCity } from '../types/planner';

interface DottedWorldMapProps {
  fromCity: PlannerCity;
  toCity: PlannerCity;
}

/**
 * Clean dot-matrix world continent map (uniform halftone dots forming
 * recognizable North America, South America, Europe, Africa, Asia, Australia).
 */
const MATRIX_ROWS: string[] = [
  '............................................................',
  '...########..#####.........####.#############.###...........',
  '..################........#########################.........',
  '..################......###########################.........',
  '...###############.....#############################........',
  '....############.......###..########################........',
  '.....#########.........#####.#######################........',
  '......######..........#######..####################.........',
  '........####..........#########.##################..........',
  '..........###.........#########.######.##########...........',
  '..........#####........########..####..###..###.............',
  '..........######........#######...##....#....##.............',
  '...........######........#####...............###...####.....',
  '...........#####.........#####................##..######....',
  '............####..........####....................######....',
  '............###............##.....................######....',
  '.............#......................................##......',
  '............................................................',
];

const DOTS: { x: number; y: number }[] = [];
MATRIX_ROWS.forEach((row, r) => {
  for (let c = 0; c < row.length; c++) {
    if (row[c] === '#') {
      DOTS.push({ x: 10 + c * 9.6, y: 10 + r * 9.4 });
    }
  }
});

const MAP_W = 580;
const MAP_H = 180;

function project(lat: number, lng: number): { x: number; y: number } {
  const x = ((lng + 180) / 360) * (MAP_W - 24) + 12;
  const y = ((82 - lat) / 140) * (MAP_H - 22) + 10;
  return {
    x: Math.max(18, Math.min(MAP_W - 18, x)),
    y: Math.max(18, Math.min(MAP_H - 18, y)),
  };
}

export function DottedWorldMap({ fromCity, toCity }: DottedWorldMapProps) {
  const p1 = project(fromCity.lat, fromCity.lng);
  const p2 = project(toCity.lat, toCity.lng);

  const midX = (p1.x + p2.x) / 2;
  const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
  const lift = Math.max(24, Math.min(62, dist * 0.42));
  const midY = Math.max(14, Math.min(p1.y, p2.y) - lift);

  const curvePath = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;

  return (
    <div className="relative w-full rounded-[22px] bg-[#E3E2D5]/75 overflow-hidden px-2 pt-2 pb-1">
      <svg
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`Route map from ${fromCity.city} to ${toCity.city}`}
      >
        {/* Uniform crisp halftone world dot matrix */}
        <g fill="#0C1911" fillOpacity="0.18">
          {DOTS.map((d, i) => (
            <circle key={i} cx={d.x} cy={d.y} r="1.9" />
          ))}
        </g>

        {/* Soft Lime Halos */}
        <circle cx={p1.x} cy={p1.y} r="9" fill="#BDD634" fillOpacity="0.5" />
        <circle cx={p2.x} cy={p2.y} r="10" fill="#BDD634" fillOpacity="0.6" />

        {/* Curved dashed flight arc */}
        <path
          d={curvePath}
          fill="none"
          stroke="#0C1911"
          strokeWidth="2"
          strokeDasharray="5 5"
          strokeLinecap="round"
          className="animate-route-dash"
        />

        {/* Endpoints */}
        <circle cx={p1.x} cy={p1.y} r="4" fill="#0C1911" />
        <circle cx={p2.x} cy={p2.y} r="4.5" fill="#0C1911" />
        <circle cx={p2.x} cy={p2.y} r="1.8" fill="#BDD634" />

        {/* Airport code pills */}
        <g fontSize="10" fontWeight="700" className="font-body">
          <rect
            x={Math.min(MAP_W - 46, Math.max(4, p1.x - 20))}
            y={Math.min(MAP_H - 22, p1.y + 9)}
            width="40"
            height="17"
            rx="8.5"
            fill="#FFFFFF"
          />
          <text
            x={Math.min(MAP_W - 26, Math.max(24, p1.x))}
            y={Math.min(MAP_H - 10, p1.y + 20.5)}
            textAnchor="middle"
            fill="#0C1911"
          >
            {fromCity.airportCode}
          </text>

          <rect
            x={Math.min(MAP_W - 46, Math.max(4, p2.x - 20))}
            y={Math.max(4, p2.y - 26)}
            width="40"
            height="17"
            rx="8.5"
            fill="#0C1911"
          />
          <text
            x={Math.min(MAP_W - 26, Math.max(24, p2.x))}
            y={Math.max(15.5, p2.y - 14.5)}
            textAnchor="middle"
            fill="#FFFFFF"
          >
            {toCity.airportCode}
          </text>
        </g>
      </svg>
    </div>
  );
}
