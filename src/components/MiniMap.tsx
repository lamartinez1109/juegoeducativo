import React, { useState } from 'react';
import { ChevronDown, ChevronUp, MapPin } from 'lucide-react';
import { BRIDGES, ISLANDS, PORTAL_NODES, WORLD_BOUNDS } from '../data/worldConfig';
import { CraftToolId, IslandConfig } from '../types/game';

interface MiniMapProps {
  activeIsland: IslandConfig;
  playerPos: { x: number; z: number; p2x?: number; p2z?: number; yaw: number };
  craftedTools: CraftToolId[];
  completedPortalIds: string[];
  coopActive: boolean;
}

const SHORT_NAMES: Record<string, string> = {
  oasis_esmeralda: 'Oasis',
  diques_flotantes: 'Diques',
  desierto_secano: 'Secano',
  cordillera_cristal: 'Cordillera',
};

export const MiniMap: React.FC<MiniMapProps> = ({
  activeIsland,
  playerPos,
  craftedTools,
  completedPortalIds,
  coopActive,
}) => {
  const [collapsed, setCollapsed] = useState(false);

  const onAnyIsland = ISLANDS.some(
    (isl) =>
      playerPos.x >= isl.x &&
      playerPos.x <= isl.x + isl.width &&
      playerPos.z >= isl.y &&
      playerPos.z <= isl.y + isl.height
  );

  const siteLabel = onAnyIsland ? activeIsland.name : 'Cruzando puente mágico';

  return (
    <aside
      aria-label="Mapa en miniatura del archipiélago"
      className="pointer-events-auto absolute top-3 right-3 z-20 w-44 rounded-2xl border border-slate-200 bg-white/95 p-2.5 shadow-md sm:w-52"
    >
      {/* Encabezado del minimapa */}
      <div className="flex items-center justify-between gap-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-600" />
          <span className="truncate text-[11px] font-extrabold text-slate-900">
            Mapa del Oasis
          </span>
        </div>
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
          aria-label={collapsed ? 'Expandir mapa en miniatura' : 'Minimizar mapa en miniatura'}
        >
          {collapsed ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {!collapsed && (
        <>
          {/* Vista vectorial del archipiélago 42×39 */}
          <div className="mt-2 overflow-hidden rounded-xl border border-sky-200 bg-sky-100/90">
            <svg
              viewBox={`${WORLD_BOUNDS.minX} ${WORLD_BOUNDS.minZ} ${WORLD_BOUNDS.maxX} ${WORLD_BOUNDS.maxZ}`}
              className="block h-auto w-full"
              role="img"
              aria-label={`Ubicación actual: ${siteLabel}`}
            >
              {/* Fondo sutil del cielo/agua */}
              <rect
                x={WORLD_BOUNDS.minX}
                y={WORLD_BOUNDS.minZ}
                width={WORLD_BOUNDS.maxX}
                height={WORLD_BOUNDS.maxZ}
                fill="#E0F2FE"
              />

              {/* Puentes entre islas */}
              {BRIDGES.map((br) => {
                const unlocked = !br.requiredTool || craftedTools.includes(br.requiredTool);
                return (
                  <line
                    key={br.id}
                    x1={br.x1}
                    y1={br.y1}
                    x2={br.x2}
                    y2={br.y2}
                    stroke={unlocked ? '#0284C7' : '#94A3B8'}
                    strokeWidth={unlocked ? 1.5 : 0.9}
                    strokeDasharray={unlocked ? undefined : '1.4 1.2'}
                    strokeLinecap="round"
                  />
                );
              })}

              {/* 4 Islas extensas */}
              {ISLANDS.map((isl) => {
                const isCurrent = onAnyIsland && isl.id === activeIsland.id;
                return (
                  <g key={isl.id}>
                    {isCurrent && (
                      <rect
                        x={isl.x - 0.65}
                        y={isl.y - 0.65}
                        width={isl.width + 1.3}
                        height={isl.height + 1.3}
                        rx={1.8}
                        fill="none"
                        stroke="#F43F5E"
                        strokeWidth={0.75}
                      />
                    )}
                    <rect
                      x={isl.x}
                      y={isl.y}
                      width={isl.width}
                      height={isl.height}
                      rx={1.4}
                      fill={isl.topColor}
                      stroke={isl.edgeDark}
                      strokeWidth={0.55}
                      fillOpacity={0.92}
                    />
                    <text
                      x={isl.x + isl.width * 0.5}
                      y={isl.y + 2.4}
                      textAnchor="middle"
                      fontSize="2.2"
                      fontWeight="800"
                      fill="#0F172A"
                    >
                      {SHORT_NAMES[isl.id] || isl.name}
                    </text>
                  </g>
                );
              })}

              {/* 12 Portales curriculares */}
              {PORTAL_NODES.map((node) => {
                const done = completedPortalIds.includes(node.id);
                return (
                  <circle
                    key={node.id}
                    cx={node.x}
                    cy={node.y}
                    r={0.95}
                    fill={done ? '#10B981' : '#F59E0B'}
                    stroke="#FFFFFF"
                    strokeWidth={0.35}
                  />
                );
              })}

              {/* Marcador Jugador 2 (si está activo) */}
              {coopActive &&
                playerPos.p2x !== undefined &&
                playerPos.p2z !== undefined && (
                  <circle
                    cx={playerPos.p2x}
                    cy={playerPos.p2z}
                    r={1.15}
                    fill="#F59E0B"
                    stroke="#FFFFFF"
                    strokeWidth={0.45}
                  />
                )}

              {/* Marcador de sitio principal (dónde se está jugando) */}
              <g transform={`translate(${playerPos.x}, ${playerPos.z})`}>
                <circle cx={0} cy={0} r={2.5} fill="#F43F5E" fillOpacity={0.22} />
                <circle cx={0} cy={0} r={1.45} fill="#F43F5E" stroke="#FFFFFF" strokeWidth={0.55} />
                {/* Pin superior de sitio */}
                <path
                  d="M 0 -4.2 C -1.35 -4.2 -2.2 -3.1 -2.2 -1.95 C -2.2 -0.65 0 0.35 0 0.35 C 0 0.35 2.2 -0.65 2.2 -1.95 C 2.2 -3.1 1.35 -4.2 0 -4.2 Z"
                  fill="#E11D48"
                  stroke="#FFFFFF"
                  strokeWidth={0.45}
                />
                <circle cx={0} cy={-2.1} r={0.7} fill="#FFFFFF" />
              </g>
            </svg>
          </div>

          {/* Indicador textual del sitio actual */}
          <div className="mt-1.5 flex items-center justify-between gap-1.5 text-[10px] font-bold text-slate-700">
            <span className="inline-flex min-w-0 items-center gap-1">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: onAnyIsland ? activeIsland.edgeLight : '#0284C7' }}
              />
              <span className="truncate">{siteLabel}</span>
            </span>
            <span className="shrink-0 text-[9px] font-semibold text-rose-600">Estás aquí</span>
          </div>
        </>
      )}

      {collapsed && (
        <div className="mt-1 flex items-center gap-1 text-[10px] font-bold text-slate-700">
          <span
            className="h-2 w-2 shrink-0 rounded-full"
            style={{ backgroundColor: activeIsland.edgeLight }}
          />
          <span className="truncate">{siteLabel}</span>
        </div>
      )}
    </aside>
  );
};
