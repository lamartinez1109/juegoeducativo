import React, { useEffect, useRef } from 'react';
import {
  BRIDGES,
  ELEMENTAL_PICKUPS,
  ELEMENTS,
  ISLANDS,
  PORTAL_NODES,
  SPARK_PICKUPS,
} from '../data/worldConfig';
import {
  CraftToolId,
  ElementId,
  IslandConfig,
  IslandId,
  PortalNode,
} from '../types/game';
import { soundFx } from '../utils/soundFx';

interface PlayerState {
  x: number;
  y: number;
  z: number;
  vz: number;
  vx: number;
  vy: number;
  facing: number; // -1 left, 1 right
  lastSafeX: number;
  lastSafeY: number;
  rescueTimer: number;
  shieldTimer: number; // Co-op boost aura from P2 K key
}

interface GameCanvasProps {
  paused: boolean;
  coopActive: boolean;
  craftedTools: CraftToolId[];
  collectedElementIds: string[];
  collectedSparkIds: string[];
  completedPortalIds: string[];
  onToggleCoop: (active: boolean) => void;
  onCollectElement: (pickupId: string, element: ElementId) => void;
  onCollectSpark: (sparkId: string) => void;
  onOpenPortal: (portal: PortalNode, island: IslandId, portalIndexOnIsland: number) => void;
  onOpenAlchemy: () => void;
  onIslandChange: (island: IslandConfig) => void;
  onStatusToast: (msg: string) => void;
  onNpcTalk: (island: IslandConfig) => void;
  rescueTriggerNonce: number;
}

// Proyección isométrica limpia (2:1) optimizada para Chromebook 60 FPS
const TILE_W = 46;
const TILE_H = 23;

function isoToScreen(wx: number, wy: number, wz: number, camX: number, camY: number, viewW: number, viewH: number) {
  const sx = (wx - wy) * (TILE_W * 0.5) - camX + viewW * 0.5;
  const sy = (wx + wy) * (TILE_H * 0.5) - wz * 26 - camY + viewH * 0.5;
  return { sx, sy };
}

function screenToIso(sx: number, sy: number, camX: number, camY: number, viewW: number, viewH: number) {
  const dx = sx - viewW * 0.5 + camX;
  const dy = sy - viewH * 0.5 + camY;
  const wx = (dx / (TILE_W * 0.5) + dy / (TILE_H * 0.5)) * 0.5;
  const wy = (dy / (TILE_H * 0.5) - dx / (TILE_W * 0.5)) * 0.5;
  return { wx, wy };
}

function isOnIsland(x: number, y: number): IslandConfig | null {
  for (const isl of ISLANDS) {
    if (x >= isl.x && x <= isl.x + isl.width && y >= isl.y && y <= isl.y + isl.height) {
      return isl;
    }
  }
  return null;
}

function isOnUnlockedBridge(x: number, y: number, craftedTools: CraftToolId[]): boolean {
  for (const br of BRIDGES) {
    if (br.requiredTool && !craftedTools.includes(br.requiredTool)) continue;
    const minX = Math.min(br.x1, br.x2) - 0.75;
    const maxX = Math.max(br.x1, br.x2) + 0.75;
    const minY = Math.min(br.y1, br.y2) - 0.75;
    const maxY = Math.max(br.y1, br.y2) + 0.75;
    if (x >= minX && x <= maxX && y >= minY && y <= maxY) {
      return true;
    }
  }
  return false;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({
  paused,
  coopActive,
  craftedTools,
  collectedElementIds,
  collectedSparkIds,
  completedPortalIds,
  onToggleCoop,
  onCollectElement,
  onCollectSpark,
  onOpenPortal,
  onOpenAlchemy,
  onIslandChange,
  onStatusToast,
  onNpcTalk,
  rescueTriggerNonce,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const keysRef = useRef<Record<string, boolean>>({});
  const clickTargetRef = useRef<{ x: number; y: number } | null>(null);

  const p1Ref = useRef<PlayerState>({
    x: 5.5,
    y: 14.2,
    z: 0,
    vz: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    lastSafeX: 5.5,
    lastSafeY: 14.2,
    rescueTimer: 0,
    shieldTimer: 0,
  });

  const p2Ref = useRef<PlayerState>({
    x: 6.2,
    y: 14.7,
    z: 0,
    vz: 0,
    vx: 0,
    vy: 0,
    facing: -1,
    lastSafeX: 6.2,
    lastSafeY: 14.7,
    rescueTimer: 0,
    shieldTimer: 0,
  });

  const camRef = useRef({ x: -195, y: 225 });
  const currentIslandIdRef = useRef<IslandId>('oasis_esmeralda');
  const floatingTextsRef = useRef<{ x: number; y: number; text: number | string; color: string; life: number }[]>([]);

  // Keep latest props in refs for rAF loop
  const propsRef = useRef({
    paused,
    coopActive,
    craftedTools,
    collectedElementIds,
    collectedSparkIds,
    completedPortalIds,
    onToggleCoop,
    onCollectElement,
    onCollectSpark,
    onOpenPortal,
    onOpenAlchemy,
    onIslandChange,
    onStatusToast,
    onNpcTalk,
  });
  propsRef.current = {
    paused,
    coopActive,
    craftedTools,
    collectedElementIds,
    collectedSparkIds,
    completedPortalIds,
    onToggleCoop,
    onCollectElement,
    onCollectSpark,
    onOpenPortal,
    onOpenAlchemy,
    onIslandChange,
    onStatusToast,
    onNpcTalk,
  };

  // Rescue trigger from HUD button
  useEffect(() => {
    if (rescueTriggerNonce > 0) {
      const p1 = p1Ref.current;
      p1.x = p1.lastSafeX;
      p1.y = p1.lastSafeY;
      p1.z = 0.6;
      p1.vz = 0;
      p1.rescueTimer = 0.8;
      if (propsRef.current.coopActive) {
        const p2 = p2Ref.current;
        p2.x = p1.lastSafeX + 0.6;
        p2.y = p1.lastSafeY + 0.4;
        p2.z = 0.6;
        p2.vz = 0;
        p2.rescueTimer = 0.8;
      }
      soundFx.rescue();
      propsRef.current.onStatusToast('Rescate mágico: volviste a suelo seguro con viento andino.');
    }
  }, [rescueTriggerNonce]);

  useEffect(() => {
    const handleInteract = (who: 'p1' | 'p2') => {
      const {
        paused: isPaused,
        craftedTools: tools,
        onOpenPortal: openPortal,
        onOpenAlchemy: openAlchemy,
        onNpcTalk: talkNpc,
        onStatusToast: toast,
      } = propsRef.current;
      if (isPaused) return;

      const actor = who === 'p1' ? p1Ref.current : p2Ref.current;

      // 1. Check nearby portal
      let nearestPortal: PortalNode | null = null;
      let nearestDist = 1.65;
      for (const node of PORTAL_NODES) {
        const d = Math.hypot(actor.x - node.x, actor.y - node.y);
        if (d < nearestDist) {
          nearestDist = d;
          nearestPortal = node;
        }
      }
      if (nearestPortal) {
        const islandPortals = PORTAL_NODES.filter((n) => n.island === nearestPortal!.island);
        const idx = islandPortals.findIndex((n) => n.id === nearestPortal!.id);
        openPortal(nearestPortal, nearestPortal.island, Math.max(0, idx));
        return;
      }

      // 2. Check nearby NPC on current island
      for (const isl of ISLANDS) {
        const npcX = isl.x + isl.width * 0.5;
        const npcY = isl.y + 1.25;
        if (Math.hypot(actor.x - npcX, actor.y - npcY) < 1.6) {
          talkNpc(isl);
          return;
        }
      }

      // 3. Check locked bridge nearby to hint alchemy
      for (const br of BRIDGES) {
        if (br.requiredTool && !tools.includes(br.requiredTool)) {
          const midX = (br.x1 + br.x2) * 0.5;
          const midY = (br.y1 + br.y2) * 0.5;
          if (Math.hypot(actor.x - midX, actor.y - midY) < 2.8) {
            openAlchemy();
            toast('Combiná 2 elementos en la Varita Alquímica para activar este paso.');
            return;
          }
        }
      }

      // 4. If P2 presses K away from portal, activate Co-op Aura Boost!
      if (who === 'p2') {
        p1Ref.current.shieldTimer = 4.0;
        p2Ref.current.shieldTimer = 4.0;
        soundFx.coopJoin();
        toast('¡Aura Cooperativa 2P activada! Velocidad e imán de chispas por 4 segundos.');
        return;
      }

      // Default for P1 pressing E anywhere: open Varita Alquímica
      openAlchemy();
    };

    const onKeyDown = (e: KeyboardEvent) => {
      // Ignore keyboard shortcuts while typing in inputs
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const code = e.code;
      keysRef.current[code] = true;

      if (code === 'Space' || code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') {
        if (!propsRef.current.paused) {
          e.preventDefault();
        }
      }

      if (e.repeat) return;

      if (code === 'Enter') {
        e.preventDefault();
        const next = !propsRef.current.coopActive;
        propsRef.current.onToggleCoop(next);
        if (next) {
          p2Ref.current.x = p1Ref.current.x + 0.7;
          p2Ref.current.y = p1Ref.current.y + 0.5;
          p2Ref.current.lastSafeX = p1Ref.current.lastSafeX;
          p2Ref.current.lastSafeY = p1Ref.current.lastSafeY;
          p2Ref.current.z = 0.5;
          soundFx.coopJoin();
          propsRef.current.onStatusToast('¡Jugador 2 se sumó al equipo! Flechas + M (saltar) + K (aura/ayuda).');
        } else {
          propsRef.current.onStatusToast('Jugador 2 descansó. Podés volver a sumarte con ENTER.');
        }
        return;
      }

      if (propsRef.current.paused) return;

      if (code === 'Space' && p1Ref.current.z <= 0.02) {
        p1Ref.current.vz = 5.4;
        soundFx.jump();
      }
      if (code === 'KeyM' && propsRef.current.coopActive && p2Ref.current.z <= 0.02) {
        p2Ref.current.vz = 5.4;
        soundFx.jump();
      }
      if (code === 'KeyE') {
        handleInteract('p1');
      }
      if (code === 'KeyK' && propsRef.current.coopActive) {
        handleInteract('p2');
      }
      if (code === 'KeyR') {
        const p1 = p1Ref.current;
        p1.x = p1.lastSafeX;
        p1.y = p1.lastSafeY;
        p1.z = 0.5;
        p1.vz = 0;
        p1.rescueTimer = 0.7;
        soundFx.rescue();
        propsRef.current.onStatusToast('Rescate mágico instantáneo completado.');
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5); // Cap DPR at 1.5 for Chromebook 60 FPS
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const stepPlayer = (p: PlayerState, ix: number, iy: number, dt: number, tools: CraftToolId[], magnetActive: boolean) => {
      // Transform screen-aligned input into isometric movement feel
      let wx = ix + iy;
      let wy = iy - ix;
      const len = Math.hypot(wx, wy);
      if (len > 0) {
        wx /= len;
        wy /= len;
      }

      const speed = magnetActive ? 4.9 : 3.7;
      p.vx = wx * speed;
      p.vy = wy * speed;
      if (ix !== 0) p.facing = ix > 0 ? 1 : -1;

      p.x += p.vx * dt;
      p.y += p.vy * dt;

      // Vertical jump physics
      if (p.z > 0 || p.vz !== 0) {
        p.z += p.vz * dt;
        p.vz -= 15.5 * dt;
        if (p.z <= 0) {
          p.z = 0;
          p.vz = 0;
        }
      }

      if (p.rescueTimer > 0) p.rescueTimer = Math.max(0, p.rescueTimer - dt);
      if (p.shieldTimer > 0) p.shieldTimer = Math.max(0, p.shieldTimer - dt);

      const isl = isOnIsland(p.x, p.y);
      const onBridge = isOnUnlockedBridge(p.x, p.y, tools);

      if (isl || onBridge) {
        if (isl) {
          // Keep safe spot safely inside island margins
          p.lastSafeX = Math.max(isl.x + 0.6, Math.min(isl.x + isl.width - 0.6, p.x));
          p.lastSafeY = Math.max(isl.y + 0.6, Math.min(isl.y + isl.height - 0.6, p.y));
        }
      } else if (p.z <= 0.05) {
        // Pedagogía del error (Cero Game Over): una brisa mágica devuelve al jugador sin perder nada
        p.x = p.lastSafeX;
        p.y = p.lastSafeY;
        p.z = 0.65;
        p.vz = 0;
        p.rescueTimer = 0.9;
        soundFx.rescue();
        propsRef.current.onStatusToast('¡Brisa de rescate! Las nubes andinas te devuelven a la isla sin penalización.');
      }
    };

    const drawIsoPrism = (
      wx: number,
      wy: number,
      w: number,
      h: number,
      thickness: number,
      topColor: string,
      leftColor: string,
      rightColor: string,
      camX: number,
      camY: number,
      vw: number,
      vh: number
    ) => {
      const p0 = isoToScreen(wx, wy, 0, camX, camY, vw, vh);
      const p1 = isoToScreen(wx + w, wy, 0, camX, camY, vw, vh);
      const p2 = isoToScreen(wx + w, wy + h, 0, camX, camY, vw, vh);
      const p3 = isoToScreen(wx, wy + h, 0, camX, camY, vw, vh);

      // Left face (p3 -> p2)
      ctx.fillStyle = leftColor;
      ctx.beginPath();
      ctx.moveTo(p3.sx, p3.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.lineTo(p2.sx, p2.sy + thickness);
      ctx.lineTo(p3.sx, p3.sy + thickness);
      ctx.closePath();
      ctx.fill();

      // Right face (p1 -> p2)
      ctx.fillStyle = rightColor;
      ctx.beginPath();
      ctx.moveTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.lineTo(p2.sx, p2.sy + thickness);
      ctx.lineTo(p1.sx, p1.sy + thickness);
      ctx.closePath();
      ctx.fill();

      // Top face
      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.moveTo(p0.sx, p0.sy);
      ctx.lineTo(p1.sx, p1.sy);
      ctx.lineTo(p2.sx, p2.sy);
      ctx.lineTo(p3.sx, p3.sy);
      ctx.closePath();
      ctx.fill();
    };

    const drawIslandDetails = (isl: IslandConfig, camX: number, camY: number, vw: number, vh: number) => {
      // Decorative acequia/water strip or mountain crystal landmarks (zero heavy shadows)
      if (isl.id === 'oasis_esmeralda') {
        // Acequia stream across Oasis
        const a0 = isoToScreen(isl.x + 0.5, isl.y + 3.2, 0.01, camX, camY, vw, vh);
        const a1 = isoToScreen(isl.x + isl.width - 0.5, isl.y + 3.2, 0.01, camX, camY, vw, vh);
        const a2 = isoToScreen(isl.x + isl.width - 0.5, isl.y + 3.85, 0.01, camX, camY, vw, vh);
        const a3 = isoToScreen(isl.x + 0.5, isl.y + 3.85, 0.01, camX, camY, vw, vh);
        ctx.fillStyle = '#0EA5E9';
        ctx.beginPath();
        ctx.moveTo(a0.sx, a0.sy);
        ctx.lineTo(a1.sx, a1.sy);
        ctx.lineTo(a2.sx, a2.sy);
        ctx.lineTo(a3.sx, a3.sy);
        ctx.closePath();
        ctx.fill();

        // Low-poly trees
        const trees = [
          [isl.x + 1.2, isl.y + 1.4],
          [isl.x + 5.8, isl.y + 1.6],
          [isl.x + 1.5, isl.y + 5.7],
        ];
        for (const [tx, ty] of trees) {
          const base = isoToScreen(tx, ty, 0, camX, camY, vw, vh);
          ctx.fillStyle = '#78350F';
          ctx.fillRect(base.sx - 3, base.sy - 16, 6, 16);
          ctx.fillStyle = '#15803D';
          ctx.beginPath();
          ctx.moveTo(base.sx, base.sy - 44);
          ctx.lineTo(base.sx - 14, base.sy - 14);
          ctx.lineTo(base.sx + 14, base.sy - 14);
          ctx.closePath();
          ctx.fill();
        }
      } else if (isl.id === 'diques_flotantes') {
        // Embalse central
        drawIsoPrism(isl.x + 1.4, isl.y + 1.8, 4.2, 3.2, 4, '#0284C7', '#0369A1', '#075985', camX, camY, vw, vh);
      } else if (isl.id === 'desierto_secano') {
        // Médanos suaves + jarilla
        const shrubs = [
          [isl.x + 1.4, isl.y + 1.6],
          [isl.x + 5.6, isl.y + 2.1],
          [isl.x + 4.4, isl.y + 5.8],
        ];
        for (const [sx, sy] of shrubs) {
          const base = isoToScreen(sx, sy, 0, camX, camY, vw, vh);
          ctx.fillStyle = '#65A30D';
          ctx.beginPath();
          ctx.arc(base.sx, base.sy - 8, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FACC15';
          ctx.fillRect(base.sx - 3, base.sy - 12, 3, 3);
          ctx.fillRect(base.sx + 2, base.sy - 10, 3, 3);
        }
      } else if (isl.id === 'cordillera_cristal') {
        // Picos nevados y cristales celestes
        const peaks = [
          [isl.x + 1.6, isl.y + 1.5, 36],
          [isl.x + 5.6, isl.y + 1.7, 46],
        ];
        for (const [px, py, ph] of peaks) {
          const base = isoToScreen(px, py, 0, camX, camY, vw, vh);
          ctx.fillStyle = '#64748B';
          ctx.beginPath();
          ctx.moveTo(base.sx, base.sy - ph);
          ctx.lineTo(base.sx - 20, base.sy);
          ctx.lineTo(base.sx + 20, base.sy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.moveTo(base.sx, base.sy - ph);
          ctx.lineTo(base.sx - 9, base.sy - ph * 0.55);
          ctx.lineTo(base.sx + 9, base.sy - ph * 0.55);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Island title label anchored gently at southern corner
      const lblPos = isoToScreen(isl.x + isl.width * 0.5, isl.y + isl.height + 0.55, 0, camX, camY, vw, vh);
      ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
      const tw = ctx.measureText(isl.name).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.beginPath();
      ctx.roundRect(lblPos.sx - tw * 0.5 - 10, lblPos.sy - 12, tw + 20, 24, 6);
      ctx.fill();
      ctx.fillStyle = '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.fillText(isl.name, lblPos.sx, lblPos.sy + 4);
    };

    const drawGuardian = (
      p: PlayerState,
      bodyColor: string,
      capeColor: string,
      label: string,
      camX: number,
      camY: number,
      vw: number,
      vh: number
    ) => {
      const ground = isoToScreen(p.x, p.y, 0, camX, camY, vw, vh);
      const pos = isoToScreen(p.x, p.y, p.z, camX, camY, vw, vh);

      // Soft flat oval shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(ground.sx, ground.sy, 11, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      // Co-op aura or rescue breeze ring
      if (p.shieldTimer > 0 || p.rescueTimer > 0) {
        ctx.strokeStyle = p.rescueTimer > 0 ? '#38BDF8' : '#FBBF24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(pos.sx, pos.sy - 10, 17, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Cape
      ctx.fillStyle = capeColor;
      ctx.beginPath();
      ctx.moveTo(pos.sx - 9 * p.facing, pos.sy - 18);
      ctx.lineTo(pos.sx - 15 * p.facing, pos.sy - 4);
      ctx.lineTo(pos.sx + 4 * p.facing, pos.sy - 6);
      ctx.closePath();
      ctx.fill();

      // Body
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.roundRect(pos.sx - 8, pos.sy - 24, 16, 20, 6);
      ctx.fill();

      // Head
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(pos.sx, pos.sy - 31, 8.5, 0, Math.PI * 2);
      ctx.fill();

      // Guardian hat / headband
      ctx.fillStyle = bodyColor;
      ctx.fillRect(pos.sx - 9, pos.sy - 37, 18, 5);

      // Wand tip
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(pos.sx + 7 * p.facing, pos.sy - 14);
      ctx.lineTo(pos.sx + 16 * p.facing, pos.sy - 25);
      ctx.stroke();
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(pos.sx + 16 * p.facing, pos.sy - 26, 3.5, 0, Math.PI * 2);
      ctx.fill();

      // Label J1 / J2
      ctx.font = '700 11px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0F172A';
      ctx.fillText(label, pos.sx, pos.sy - 44);
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05); // clamp dt for Chromebook tab switches
      lastTime = now;
      elapsed += dt;

      const vw = canvas.clientWidth;
      const vh = canvas.clientHeight;
      const {
        paused: isPaused,
        coopActive: isCoop,
        craftedTools: tools,
        collectedElementIds: gotEls,
        collectedSparkIds: gotSparks,
        completedPortalIds: donePortals,
        onCollectElement: collectEl,
        onCollectSpark: collectSp,
        onIslandChange: changeIsl,
      } = propsRef.current;

      if (!isPaused) {
        const keys = keysRef.current;
        let ix1 = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
        let iy1 = (keys['KeyS'] ? 1 : 0) - (keys['KeyW'] ? 1 : 0);

        // En modo 1 Jugador, las flechas también mueven a J1 (ideal para chicos de 6 años)
        if (!isCoop) {
          ix1 += (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
          iy1 += (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
        }

        // Click/trackpad to move
        if (ix1 === 0 && iy1 === 0 && clickTargetRef.current) {
          const dx = clickTargetRef.current.x - p1Ref.current.x;
          const dy = clickTargetRef.current.y - p1Ref.current.y;
          if (Math.hypot(dx, dy) > 0.25) {
            // Convert world delta back to screen-ish input
            ix1 = dx - dy;
            iy1 = dx + dy;
          } else {
            clickTargetRef.current = null;
          }
        } else if (ix1 !== 0 || iy1 !== 0) {
          clickTargetRef.current = null;
        }

        stepPlayer(p1Ref.current, ix1, iy1, dt, tools, p1Ref.current.shieldTimer > 0);

        if (isCoop) {
          const ix2 = (keys['ArrowRight'] ? 1 : 0) - (keys['ArrowLeft'] ? 1 : 0);
          const iy2 = (keys['ArrowDown'] ? 1 : 0) - (keys['ArrowUp'] ? 1 : 0);
          stepPlayer(p2Ref.current, ix2, iy2, dt, tools, p2Ref.current.shieldTimer > 0);
        }

        // Detect active island for HUD
        const islNow = isOnIsland(p1Ref.current.x, p1Ref.current.y);
        if (islNow && islNow.id !== currentIslandIdRef.current) {
          currentIslandIdRef.current = islNow.id;
          changeIsl(islNow);
        }

        // Pickups check (P1 + P2)
        const actors = isCoop ? [p1Ref.current, p2Ref.current] : [p1Ref.current];
        const pickupRadius = p1Ref.current.shieldTimer > 0 ? 1.85 : 0.95;

        for (const el of ELEMENTAL_PICKUPS) {
          if (gotEls.includes(el.id)) continue;
          for (const act of actors) {
            if (Math.hypot(act.x - el.x, act.y - el.y) < pickupRadius) {
              soundFx.spark();
              collectEl(el.id, el.element);
              floatingTextsRef.current.push({
                x: el.x,
                y: el.y,
                text: `+1 ${ELEMENTS[el.element].shortName}`,
                color: ELEMENTS[el.element].color,
                life: 1.2,
              });
              break;
            }
          }
        }

        for (const sp of SPARK_PICKUPS) {
          if (gotSparks.includes(sp.id)) continue;
          for (const act of actors) {
            if (Math.hypot(act.x - sp.x, act.y - sp.y) < pickupRadius) {
              soundFx.spark();
              collectSp(sp.id);
              floatingTextsRef.current.push({
                x: sp.x,
                y: sp.y,
                text: '+10 Chispas',
                color: '#D97706',
                life: 1.1,
              });
              break;
            }
          }
        }
      }

      // Smooth camera tracking
      const focusX = isCoop ? (p1Ref.current.x + p2Ref.current.x) * 0.5 : p1Ref.current.x;
      const focusY = isCoop ? (p1Ref.current.y + p2Ref.current.y) * 0.5 : p1Ref.current.y;
      const targetCamX = (focusX - focusY) * (TILE_W * 0.5);
      const targetCamY = (focusX + focusY) * (TILE_H * 0.5);
      camRef.current.x += (targetCamX - camRef.current.x) * Math.min(1, dt * 6);
      camRef.current.y += (targetCamY - camRef.current.y) * Math.min(1, dt * 6);
      const camX = camRef.current.x;
      const camY = camRef.current.y;

      // Sky Gradient Backdrop (Cordillera luminosa)
      const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
      skyGrad.addColorStop(0, '#BAE6FD');
      skyGrad.addColorStop(0.55, '#E0F2FE');
      skyGrad.addColorStop(1, '#F0FDF4');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, vh);

      // Distant low-poly Andes silhouette (static/parallax lightweight)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, vh * 0.45);
      ctx.lineTo(vw * 0.14, vh * 0.22);
      ctx.lineTo(vw * 0.28, vh * 0.38);
      ctx.lineTo(vw * 0.46, vh * 0.15);
      ctx.lineTo(vw * 0.65, vh * 0.36);
      ctx.lineTo(vw * 0.84, vh * 0.19);
      ctx.lineTo(vw, vh * 0.39);
      ctx.lineTo(vw, vh);
      ctx.lineTo(0, vh);
      ctx.closePath();
      ctx.fill();

      // Soft drifting geometric clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      for (let i = 0; i < 4; i++) {
        const cx = ((elapsed * (12 + i * 4) + i * 320) % (vw + 220)) - 110;
        const cy = 65 + i * 70;
        ctx.beginPath();
        ctx.roundRect(cx, cy, 110, 26, 13);
        ctx.fill();
      }

      // Draw back-to-front islands sorted by (x + y)
      const sortedIslands = [...ISLANDS].sort((a, b) => a.x + a.y - (b.x + b.y));
      for (const isl of sortedIslands) {
        drawIsoPrism(isl.x, isl.y, isl.width, isl.height, 26, isl.topColor, isl.edgeLight, isl.edgeDark, camX, camY, vw, vh);
        drawIslandDetails(isl, camX, camY, vw, vh);
      }

      // Draw bridges (unlocked vibrant vs locked dashed hint)
      for (const br of BRIDGES) {
        const unlocked = !br.requiredTool || tools.includes(br.requiredTool);
        const minX = Math.min(br.x1, br.x2);
        const minY = Math.min(br.y1, br.y2);
        const bw = Math.max(0.95, Math.abs(br.x2 - br.x1));
        const bh = Math.max(0.95, Math.abs(br.y2 - br.y1));

        if (unlocked) {
          const topC =
            br.kind === 'water_canal' ? '#38BDF8' : br.kind === 'living_vine' ? '#22C55E' : '#FDE047';
          const sideC =
            br.kind === 'water_canal' ? '#0284C7' : br.kind === 'living_vine' ? '#15803D' : '#CA8A04';
          drawIsoPrism(minX - 0.35, minY - 0.35, bw + 0.3, bh + 0.3, 8, topC, sideC, sideC, camX, camY, vw, vh);
        } else {
          const pA = isoToScreen(br.x1, br.y1, 0, camX, camY, vw, vh);
          const pB = isoToScreen(br.x2, br.y2, 0, camX, camY, vw, vh);
          ctx.save();
          ctx.strokeStyle = 'rgba(71, 85, 105, 0.5)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(pA.sx, pA.sy);
          ctx.lineTo(pB.sx, pB.sy);
          ctx.stroke();
          ctx.restore();

          const mid = isoToScreen((br.x1 + br.x2) * 0.5, (br.y1 + br.y2) * 0.5, 0.1, camX, camY, vw, vh);
          ctx.fillStyle = 'rgba(255,255,255,0.9)';
          ctx.beginPath();
          ctx.roundRect(mid.sx - 44, mid.sy - 11, 88, 22, 6);
          ctx.fill();
          ctx.font = '700 10px "DM Sans", sans-serif';
          ctx.fillStyle = '#334155';
          ctx.textAlign = 'center';
          ctx.fillText('Usá la Varita [E]', mid.sx, mid.sy + 3);
        }
      }

      // Draw NPCs
      for (const isl of ISLANDS) {
        const nx = isl.x + isl.width * 0.5;
        const ny = isl.y + 1.25;
        const pos = isoToScreen(nx, ny, 0, camX, camY, vw, vh);
        ctx.fillStyle = '#7C2D12';
        ctx.beginPath();
        ctx.roundRect(pos.sx - 7, pos.sy - 20, 14, 18, 5);
        ctx.fill();
        ctx.fillStyle = '#FDBA74';
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy - 26, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '600 10px "DM Sans", sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.fillText(isl.npcName, pos.sx, pos.sy - 37);
      }

      // Draw Portals
      for (const node of PORTAL_NODES) {
        const pos = isoToScreen(node.x, node.y, 0, camX, camY, vw, vh);
        const done = donePortals.includes(node.id);
        const pulse = Math.sin(elapsed * 3.5 + node.x) * 3;
        const nearP1 = Math.hypot(p1Ref.current.x - node.x, p1Ref.current.y - node.y) < 1.65;

        // Portal ring base
        ctx.fillStyle = done ? '#10B981' : '#F59E0B';
        ctx.beginPath();
        ctx.ellipse(pos.sx, pos.sy, 17, 9, 0, 0, Math.PI * 2);
        ctx.fill();

        // Portal arch
        ctx.strokeStyle = done ? '#047857' : '#B45309';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy - 14 + pulse * 0.25, 13, Math.PI, 0);
        ctx.stroke();

        ctx.fillStyle = done ? 'rgba(16, 185, 129, 0.38)' : 'rgba(251, 191, 36, 0.42)';
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy - 12 + pulse * 0.25, 10, 0, Math.PI * 2);
        ctx.fill();

        // Status glyph
        ctx.font = '700 11px "DM Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(done ? '✓' : '★', pos.sx, pos.sy - 8 + pulse * 0.25);

        if (nearP1) {
          ctx.fillStyle = '#0F172A';
          ctx.beginPath();
          ctx.roundRect(pos.sx - 66, pos.sy - 52, 132, 22, 6);
          ctx.fill();
          ctx.fillStyle = '#FDE68A';
          ctx.font = '700 11px "DM Sans", sans-serif';
          ctx.fillText(`[E] o Clic: ${node.areaHint || 'Desafío'}`, pos.sx, pos.sy - 37);
        }
      }

      // Draw Elemental Pickups
      for (const el of ELEMENTAL_PICKUPS) {
        if (gotEls.includes(el.id)) continue;
        const bob = Math.sin(elapsed * 3 + el.x) * 0.14;
        const pos = isoToScreen(el.x, el.y, 0.25 + bob, camX, camY, vw, vh);
        const meta = ELEMENTS[el.element];
        ctx.fillStyle = meta.color;
        ctx.beginPath();
        ctx.arc(pos.sx, pos.sy, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.font = '700 10px "DM Sans", sans-serif';
        ctx.fillStyle = '#0F172A';
        ctx.textAlign = 'center';
        ctx.fillText(meta.shortName, pos.sx, pos.sy - 14);
      }

      // Draw Sparks
      for (const sp of SPARK_PICKUPS) {
        if (gotSparks.includes(sp.id)) continue;
        const bob = Math.sin(elapsed * 4 + sp.y) * 0.12;
        const pos = isoToScreen(sp.x, sp.y, 0.2 + bob, camX, camY, vw, vh);
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.moveTo(pos.sx, pos.sy - 9);
        ctx.lineTo(pos.sx + 7, pos.sy);
        ctx.lineTo(pos.sx, pos.sy + 9);
        ctx.lineTo(pos.sx - 7, pos.sy);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#FFFBEB';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Draw Players sorted by depth
      const playersToDraw: { p: PlayerState; body: string; cape: string; lbl: string }[] = [
        { p: p1Ref.current, body: '#0284C7', cape: '#0EA5E9', lbl: 'J1' },
      ];
      if (isCoop) {
        playersToDraw.push({ p: p2Ref.current, body: '#D97706', cape: '#F59E0B', lbl: 'J2' });
      }
      playersToDraw.sort((a, b) => a.p.x + a.p.y - (b.p.x + b.p.y));
      for (const item of playersToDraw) {
        drawGuardian(item.p, item.body, item.cape, item.lbl, camX, camY, vw, vh);
      }

      // Floating pickup feedback
      for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
        const ft = floatingTextsRef.current[i];
        ft.life -= dt;
        if (ft.life <= 0) {
          floatingTextsRef.current.splice(i, 1);
          continue;
        }
        const pos = isoToScreen(ft.x, ft.y, 0.8 + (1.2 - ft.life) * 0.9, camX, camY, vw, vh);
        ctx.font = '700 13px "Bricolage Grotesque", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = ft.color;
        ctx.fillText(String(ft.text), pos.sx, pos.sy);
      }

      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handleCanvasLeftClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (paused) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const vw = canvas.clientWidth;
    const vh = canvas.clientHeight;
    const { wx, wy } = screenToIso(sx, sy, camRef.current.x, camRef.current.y, vw, vh);

    // Check if user clicked directly on a portal
    for (const node of PORTAL_NODES) {
      if (Math.hypot(wx - node.x, wy - node.y) < 1.35) {
        if (Math.hypot(p1Ref.current.x - node.x, p1Ref.current.y - node.y) < 2.2) {
          const islandPortals = PORTAL_NODES.filter((n) => n.island === node.island);
          const idx = islandPortals.findIndex((n) => n.id === node.id);
          onOpenPortal(node, node.island, Math.max(0, idx));
          return;
        }
        clickTargetRef.current = { x: node.x, y: node.y };
        return;
      }
    }

    // Check if clicked on an NPC
    for (const isl of ISLANDS) {
      const nx = isl.x + isl.width * 0.5;
      const ny = isl.y + 1.25;
      if (Math.hypot(wx - nx, wy - ny) < 1.2 && Math.hypot(p1Ref.current.x - nx, p1Ref.current.y - ny) < 2.5) {
        onNpcTalk(isl);
        return;
      }
    }

    // Otherwise move J1 smoothly toward clicked island tile
    if (isOnIsland(wx, wy) || isOnUnlockedBridge(wx, wy, craftedTools)) {
      clickTargetRef.current = { x: wx, y: wy };
    }
  };

  return (
    <canvas
      ref={canvasRef}
      onClick={handleCanvasLeftClick}
      className="block h-full w-full cursor-pointer select-none"
      aria-label="Mapa isométrico de Guardianes del Oasis Mágico"
    />
  );
};
