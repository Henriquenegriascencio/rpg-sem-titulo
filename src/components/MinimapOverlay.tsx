import React, { useEffect, useRef, useState } from 'react';
import { MapId, EnemyType } from '../types';
import { MAPS } from '../constants';
import { FF6ActionIcon } from './FF6Icons';

export type MinimapMode = 'corner' | 'expanded' | 'hidden';

interface MinimapOverlayProps {
  mapId: MapId;
  playerPos: { x: number; y: number };
  enemies?: { id: string; x: number; y: number; type: EnemyType }[];
  artifacts?: { id: string; x: number; y: number }[];
  openedChests?: string[];
  isMenuOpen?: boolean;
  position?: 'top-right' | 'bottom-right';
}

const MAP_NAMES: Record<string, string> = {
  OVERWORLD: 'MAPA MUNDI - ELDORIA',
  TOWN_CORNELIA: 'CIDADE DE CORNELIA',
  TOWN_PRAVOCA: 'PORTO DE PRAVOCA',
  TOWN_GAIA: 'ALDEIA DE GAIA',
  INTERIOR_CORNELIA_HOUSE: 'RESIDENCIA DE CORNELIA',
  INTERIOR_CORNELIA_SHOP: 'EMPORIO DE CORNELIA',
  INTERIOR_CORNELIA_TOOLSMITH: 'OFICINA DE CORNELIA',
  INTERIOR_CORNELIA_INN: 'ESTALAGEM DE CORNELIA',
  INTERIOR_PRAVOCA_HOUSE: 'RESIDENCIA DE PRAVOCA',
  INTERIOR_PRAVOCA_SHOP: 'EMPORIO DE PRAVOCA',
  INTERIOR_PRAVOCA_TOOLSMITH: 'OFICINA DE PRAVOCA',
  INTERIOR_PRAVOCA_INN: 'ESTALAGEM DE PRAVOCA',
  INTERIOR_GAIA_HOUSE: 'RESIDENCIA DE GAIA',
  INTERIOR_GAIA_SHOP: 'EMPORIO DE GAIA',
  INTERIOR_GAIA_TOOLSMITH: 'OFICINA DE GAIA',
  INTERIOR_GAIA_INN: 'ESTALAGEM DE GAIA',
  DUNGEON_PRELUDIO_1: 'CAVERNA DO PRELUDIO - AREA 1 - ENTRADA',
  DUNGEON_PRELUDIO_2: 'CAVERNA DO PRELUDIO - AREA 2 - SENTINELA',
  DUNGEON_PRELUDIO_3: 'CAVERNA DO PRELUDIO - AREA 3 - CHEFE',
  DUNGEON_DESAFIO_1: 'CIDADELA DOS DESAFIOS - AREA 1',
  DUNGEON_DESAFIO_2: 'CIDADELA DOS DESAFIOS - AREA 2 - CHEFE',
  DUNGEON_TERRA_1: 'SANTUARIO DA TERRA - AREA 1',
  DUNGEON_TERRA_2: 'SANTUARIO DA TERRA - AREA 2 - CRISTAL',
  DUNGEON_TERRA: 'SANTUARIO DA TERRA',
  DUNGEON_FOGO_1: 'MONTE GULG - AREA 1',
  DUNGEON_FOGO_2: 'MONTE GULG - AREA 2 - CRISTAL',
  DUNGEON_FOGO: 'MONTE GULG',
  DUNGEON_AGUA_1: 'SANTUARIO SUBMERSO - AREA 1 - TUNEIS',
  DUNGEON_AGUA_2: 'SANTUARIO SUBMERSO - AREA 2 - GALERIAS',
  DUNGEON_AGUA_3: 'SANTUARIO SUBMERSO - AREA 3 - CORAIS',
  DUNGEON_AGUA_4: 'SANTUARIO SUBMERSO - AREA 4 - RESERVATORIO',
  DUNGEON_AGUA_5: 'SANTUARIO SUBMERSO - AREA 5 - SIRENE',
  DUNGEON_AGUA_6: 'SANTUARIO SUBMERSO - AREA 6 - CHEFE',
  DUNGEON_AGUA: 'SANTUARIO SUBMERSO',
  DUNGEON_AR_1: 'TORRE DA MIRAGEM - AREA 1',
  DUNGEON_AR_2: 'TORRE DA MIRAGEM - AREA 2',
  DUNGEON_AR_3: 'TORRE DA MIRAGEM - PINACULO CRISTAL',
  DUNGEON_AR: 'TORRE DA MIRAGEM',
  DUNGEON_FINAL_1: 'TEMPLO DO CAOS - AREA 1 - ENTRADA',
  DUNGEON_FINAL_2: 'TEMPLO DO CAOS - AREA 2 - CAMARA',
  DUNGEON_FINAL_3: 'TEMPLO DO CAOS - AREA 3 - TRONO FINAL',
};

export const MinimapOverlay: React.FC<MinimapOverlayProps> = ({
  mapId,
  playerPos,
  enemies = [],
  artifacts = [],
  openedChests = [],
  isMenuOpen = false,
  position = 'bottom-right',
}) => {
  const isOverworld = mapId === 'OVERWORLD';
  const [mode, setMode] = useState<MinimapMode>('corner');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pulseRef = useRef(0);

  const currentMap = isOverworld ? (MAPS[mapId] || []) : [];
  const mapHeight = currentMap.length;
  const mapWidth = mapHeight > 0 ? currentMap[0].length : 0;
  const isLargeMap = mapWidth > 45 || mapHeight > 45;

  // Keyboard shortcut: Tab or N to toggle minimap modes (only active on overworld)
  useEffect(() => {
    if (!isOverworld || isMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setMode((prev) => {
          if (prev === 'corner') return 'expanded';
          if (prev === 'expanded') return 'hidden';
          return 'corner';
        });
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOverworld, isMenuOpen]);

  // Minimap rendering loop
  useEffect(() => {
    if (!isOverworld || mode === 'hidden' || !currentMap || mapWidth === 0 || mapHeight === 0) return;

    let animId: number;

    const render = (time: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      pulseRef.current = time;
      const pulse = (Math.sin(time * 0.006) + 1) / 2; // 0 to 1

      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;

      ctx.clearRect(0, 0, canvasWidth, canvasHeight);

      // Background
      ctx.fillStyle = '#050c1e';
      ctx.fillRect(0, 0, canvasWidth, canvasHeight);

      if (isLargeMap && mode === 'corner') {
        // RADAR / VIEWPORT FOCUSED ON PLAYER FOR HUGE OVERWORLD MAPS
        const viewTileRadiusX = 18;
        const viewTileRadiusY = 14;
        const startTileX = Math.max(0, Math.min(mapWidth - viewTileRadiusX * 2, Math.floor(playerPos.x - viewTileRadiusX)));
        const startTileY = Math.max(0, Math.min(mapHeight - viewTileRadiusY * 2, Math.floor(playerPos.y - viewTileRadiusY)));
        const endTileX = Math.min(mapWidth, startTileX + viewTileRadiusX * 2);
        const endTileY = Math.min(mapHeight, startTileY + viewTileRadiusY * 2);

        const tileW = canvasWidth / (endTileX - startTileX);
        const tileH = canvasHeight / (endTileY - startTileY);

        // Draw local tiles
        for (let y = startTileY; y < endTileY; y++) {
          for (let x = startTileX; x < endTileX; x++) {
            const tile = currentMap[y]?.[x];
            const dx = (x - startTileX) * tileW;
            const dy = (y - startTileY) * tileH;

            ctx.fillStyle = getTileColor(tile, mapId);
            ctx.fillRect(dx, dy, tileW + 0.5, tileH + 0.5);
          }
        }

        // Draw Landmarks / POIs on Overworld Radar with crisp pixel-art shapes
        const drawRadarCastle = (cx: number, cy: number, r: number) => {
          ctx.fillStyle = '#090d16';
          ctx.fillRect(cx - r - 1, cy - r, r * 2 + 2, r * 2 + 1);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(cx - r, cy - r + 2, r * 2, r * 2 - 2);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(cx - r + 1, cy - r, r * 2 - 2, 2);
          ctx.fillStyle = '#090d16';
          ctx.fillRect(cx - 1, cy, 2, r);
        };
        const drawRadarDiamond = (cx: number, cy: number, r: number, color: string) => {
          ctx.fillStyle = '#090d16';
          ctx.beginPath();
          ctx.moveTo(cx, cy - r - 1);
          ctx.lineTo(cx + r + 1, cy);
          ctx.lineTo(cx, cy + r + 1);
          ctx.lineTo(cx - r - 1, cy);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.moveTo(cx, cy - r);
          ctx.lineTo(cx + r, cy);
          ctx.lineTo(cx, cy + r);
          ctx.lineTo(cx - r, cy);
          ctx.closePath();
          ctx.fill();
        };

        for (let y = startTileY; y < endTileY; y++) {
          for (let x = startTileX; x < endTileX; x++) {
            const tile = currentMap[y]?.[x];
            const dx = (x - startTileX) * tileW + tileW / 2;
            const dy = (y - startTileY) * tileH + tileH / 2;
            const markerR = Math.max(4, tileW * 0.78);

            if (tile === 'C') {
              drawRadarCastle(dx, dy, markerR);
            } else if (tile === '0') {
              drawRadarDiamond(dx, dy, markerR, '#38bdf8');
            } else if (tile === '6') {
              drawRadarDiamond(dx, dy, markerR, '#fbbf24');
            } else if (tile === '1') {
              drawRadarDiamond(dx, dy, markerR, '#22c55e');
            } else if (tile === '2') {
              drawRadarDiamond(dx, dy, markerR, '#ea580c');
            } else if (tile === '3') {
              drawRadarDiamond(dx, dy, markerR, '#06b6d4');
            } else if (tile === '4') {
              drawRadarDiamond(dx, dy, markerR, '#a855f7');
            } else if (tile === '5' || tile === 'F') {
              drawRadarDiamond(dx, dy, markerR + 0.5, '#ef4444');
            }
          }
        }

        // Draw Enemies in view
        enemies.forEach((enemy) => {
          if (enemy.x >= startTileX && enemy.x < endTileX && enemy.y >= startTileY && enemy.y < endTileY) {
            const ex = (enemy.x - startTileX) * tileW + tileW / 2;
            const ey = (enemy.y - startTileY) * tileH + tileH / 2;
            ctx.fillStyle = '#ef4444';
            ctx.beginPath();
            ctx.arc(ex, ey, Math.max(2.5, tileW * 0.5), 0, Math.PI * 2);
            ctx.fill();
          }
        });

        // Draw Player blip
        const px = (playerPos.x - startTileX) * tileW + tileW / 2;
        const py = (playerPos.y - startTileY) * tileH + tileH / 2;

        // Pulse radar ring
        ctx.strokeStyle = `rgba(56, 189, 248, ${0.4 + pulse * 0.6})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(px, py, Math.max(5, tileW * (0.8 + pulse * 0.5)), 0, Math.PI * 2);
        ctx.stroke();

        // Solid player core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(3, tileW * 0.6), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.8, tileW * 0.35), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // FULL MAP FIT FOR DUNGEONS, TOWNS, OR EXPANDED OVERWORLD
        const scaleX = canvasWidth / mapWidth;
        const scaleY = canvasHeight / mapHeight;
        const tileScale = Math.min(scaleX, scaleY);

        const offsetX = (canvasWidth - mapWidth * tileScale) / 2;
        const offsetY = (canvasHeight - mapHeight * tileScale) / 2;

        // Draw map tiles
        for (let y = 0; y < mapHeight; y++) {
          for (let x = 0; x < mapWidth; x++) {
            const tile = currentMap[y]?.[x];
            const dx = offsetX + x * tileScale;
            const dy = offsetY + y * tileScale;

            ctx.fillStyle = getTileColor(tile, mapId);
            ctx.fillRect(dx, dy, tileScale + 0.4, tileScale + 0.4);

            // Special POI Icons on Full View
            if (tile === '<') {
              // Stairs Up / Exit
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === '>') {
              // Stairs Down
              ctx.fillStyle = '#c084fc';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === 'X') {
              // Chest miniature emblem
              const chestKey = `${mapId}_${x}_${y}`;
              const isOpened = openedChests.includes(chestKey);
              ctx.fillStyle = '#090d16';
              ctx.fillRect(dx + tileScale * 0.1, dy + tileScale * 0.15, tileScale * 0.8, tileScale * 0.7);
              ctx.fillStyle = isOpened ? '#78350f' : '#facc15';
              ctx.fillRect(dx + tileScale * 0.18, dy + tileScale * 0.22, tileScale * 0.64, tileScale * 0.56);
              if (!isOpened) {
                ctx.fillStyle = '#92400e';
                ctx.fillRect(dx + tileScale * 0.18, dy + tileScale * 0.45, tileScale * 0.64, tileScale * 0.12);
              }
            } else if (tile === '@') {
              // Boss / Altar with elemental colors
              if (mapId.startsWith('DUNGEON_FOGO')) {
                ctx.fillStyle = '#ef4444';
              } else if (mapId.startsWith('DUNGEON_AGUA')) {
                ctx.fillStyle = '#06b6d4';
              } else if (mapId.startsWith('DUNGEON_TERRA')) {
                ctx.fillStyle = '#22c55e';
              } else if (mapId.startsWith('DUNGEON_AR')) {
                ctx.fillStyle = '#fde047';
              } else if (mapId.startsWith('DUNGEON_PRELUDIO')) {
                ctx.fillStyle = '#38bdf8';
              } else if (mapId.startsWith('DUNGEON_DESAFIO')) {
                ctx.fillStyle = '#f59e0b';
              } else {
                ctx.fillStyle = '#dc2626';
              }
              ctx.fillRect(dx + tileScale * 0.1, dy + tileScale * 0.1, tileScale * 0.8, tileScale * 0.8);
            } else if (tile === 'C') {
              // Town Castle Crest
              const cx = dx + tileScale / 2;
              const cy = dy + tileScale / 2;
              const r = Math.max(2.5, tileScale * 0.55);
              ctx.fillStyle = '#090d16';
              ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
              ctx.fillStyle = '#facc15';
              ctx.fillRect(cx - r + 0.8, cy - r * 0.4, r * 2 - 1.6, r * 1.4 - 0.8);
              ctx.fillStyle = '#ef4444';
              ctx.fillRect(cx - r * 0.7, cy - r + 0.8, r * 1.4, r * 0.6);
            } else if (tile === '0' || tile === '6' || tile === '1' || tile === '2' || tile === '3' || tile === '4' || tile === '5' || tile === 'F') {
              const cx = dx + tileScale / 2;
              const cy = dy + tileScale / 2;
              const r = Math.max(2.5, tileScale * 0.55);
              const color =
                tile === '0' ? '#38bdf8'
                : tile === '6' ? '#fbbf24'
                : tile === '1' ? '#22c55e'
                : tile === '2' ? '#ea580c'
                : tile === '3' ? '#06b6d4'
                : tile === '4' ? '#a855f7'
                : '#ef4444';
              ctx.fillStyle = '#090d16';
              ctx.beginPath();
              ctx.moveTo(cx, cy - r - 0.8);
              ctx.lineTo(cx + r + 0.8, cy);
              ctx.lineTo(cx, cy + r + 0.8);
              ctx.lineTo(cx - r - 0.8, cy);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = color;
              ctx.beginPath();
              ctx.moveTo(cx, cy - r);
              ctx.lineTo(cx + r, cy);
              ctx.lineTo(cx, cy + r);
              ctx.lineTo(cx - r, cy);
              ctx.closePath();
              ctx.fill();
            } else if (tile === 'P') {
              // Potion Shop
              ctx.fillStyle = '#38bdf8';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === 'E') {
              // Toolsmith
              ctx.fillStyle = '#f97316';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === 'I') {
              // Inn
              ctx.fillStyle = '#22c55e';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === 'H') {
              // House
              ctx.fillStyle = '#818cf8';
              ctx.fillRect(dx + tileScale * 0.15, dy + tileScale * 0.15, tileScale * 0.7, tileScale * 0.7);
            } else if (tile === 'L') {
              // Lantern
              ctx.fillStyle = '#fde047';
              ctx.fillRect(dx + tileScale * 0.25, dy + tileScale * 0.25, tileScale * 0.5, tileScale * 0.5);
            }
          }
        }

        // Draw Artifacts
        artifacts.forEach((art) => {
          const ax = offsetX + art.x * tileScale + tileScale / 2;
          const ay = offsetY + art.y * tileScale + tileScale / 2;
          ctx.fillStyle = '#e879f9';
          ctx.beginPath();
          ctx.arc(ax, ay, Math.max(3, tileScale * 0.45), 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw Enemies
        enemies.forEach((enemy) => {
          const ex = offsetX + enemy.x * tileScale + tileScale / 2;
          const ey = offsetY + enemy.y * tileScale + tileScale / 2;
          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(ex, ey, Math.max(2.5, tileScale * 0.4), 0, Math.PI * 2);
          ctx.fill();
        });

        // Draw Player Marker
        const px = offsetX + playerPos.x * tileScale + tileScale / 2;
        const py = offsetY + playerPos.y * tileScale + tileScale / 2;

        // Outer pulsing halo
        ctx.strokeStyle = `rgba(250, 204, 21, ${0.4 + pulse * 0.6})`;
        ctx.lineWidth = Math.max(1.5, tileScale * 0.3);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(4, tileScale * (0.8 + pulse * 0.5)), 0, Math.PI * 2);
        ctx.stroke();

        // Player Center Core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(3, tileScale * 0.5), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath();
        ctx.arc(px, py, Math.max(1.5, tileScale * 0.3), 0, Math.PI * 2);
        ctx.fill();

        // In expanded mode, draw a subtle grid overlay for clarity
        if (mode === 'expanded') {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
          ctx.lineWidth = 1;
          for (let x = 0; x <= mapWidth; x += 5) {
            const gx = offsetX + x * tileScale;
            ctx.beginPath();
            ctx.moveTo(gx, offsetY);
            ctx.lineTo(gx, offsetY + mapHeight * tileScale);
            ctx.stroke();
          }
          for (let y = 0; y <= mapHeight; y += 5) {
            const gy = offsetY + y * tileScale;
            ctx.beginPath();
            ctx.moveTo(offsetX, gy);
            ctx.lineTo(offsetX + mapWidth * tileScale, gy);
            ctx.stroke();
          }
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [mode, mapId, playerPos, enemies, artifacts, openedChests, currentMap, mapWidth, mapHeight, isLargeMap]);

  // Only OVERWORLD is permitted to show minimap (towns and dungeons are small areas without minimap)
  if (!isOverworld) {
    return null;
  }

  // If hidden, render small toggle badge
  if (mode === 'hidden') {
    return (
      <div className={`absolute z-30 pointer-events-auto ${position === 'top-right' ? 'top-3 right-4' : 'bottom-4 right-4'}`}>
        <button
          id="minimap_expand_toggle_btn"
          onClick={() => setMode('corner')}
          className="px-3 py-1.5 bg-gradient-to-b from-blue-700 via-blue-900 to-[#050b33] text-white font-mono font-black text-xs md:text-sm rounded-lg border-2 border-slate-300 shadow-[inset_0_0_0_1px_#000,0_4px_10px_rgba(0,0,0,0.8)] flex items-center gap-1.5 hover:brightness-110 active:scale-95 transition-all uppercase cursor-pointer"
          title="Mostrar Minimapa - TECLA TAB"
        >
          <FF6ActionIcon type="map" size={16} />
          <span>MAPA - TAB</span>
        </button>
      </div>
    );
  }

  // EXPANDED / TACTICAL FULLSCREEN OVERLAY
  if (mode === 'expanded') {
    return (
      <div className="absolute inset-0 z-40 bg-black/80 flex items-center justify-center p-3 md:p-6 pointer-events-auto select-none animate-fade-in">
        <div
          className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl border-[4px] border-slate-200 shadow-[inset_0_0_0_2px_#000,0_10px_30px_rgba(0,0,0,0.95)] font-mono overflow-hidden"
          style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #050c1e 100%)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b-2 border-blue-400/50 bg-black/40">
            <div className="flex items-center gap-2.5">
              <FF6ActionIcon type="map" size={22} />
              <div>
                <h3 className="text-white text-sm md:text-base font-black tracking-wider uppercase drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                  {MAP_NAMES[mapId] || mapId}
                </h3>
                <p className="text-slate-300 text-[10px] md:text-xs font-bold">
                  POSICAO ATUAL - X: {Math.floor(playerPos.x)} Y: {Math.floor(playerPos.y)} - AREA: {mapWidth}x{mapHeight}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setMode('corner')}
                className="px-2.5 py-1 bg-blue-700/80 hover:bg-blue-600 text-white text-xs font-black rounded border border-blue-300 transition-all cursor-pointer uppercase shadow"
                title="Minimizar para o canto"
              >
                CANTO - TAB
              </button>
              <button
                onClick={() => setMode('hidden')}
                className="px-2.5 py-1 bg-red-950/80 hover:bg-red-800 text-red-200 hover:text-white text-xs font-black rounded border border-red-500/80 transition-all cursor-pointer uppercase shadow"
                title="Fechar mapa"
              >
                FECHAR - ESC
              </button>
            </div>
          </div>

          {/* Map Display Canvas */}
          <div className="flex-1 flex items-center justify-center p-3 bg-[#020617]/90 min-h-[320px] max-h-[520px] overflow-hidden">
            <canvas
              ref={canvasRef}
              width={720}
              height={460}
              className="w-full h-full max-h-[460px] object-contain rounded-lg border-2 border-slate-700/90 shadow-inner"
            />
          </div>

          {/* Legend and Info Bar */}
          <div className="px-4 py-2.5 bg-black/60 border-t border-blue-400/30 flex flex-wrap items-center justify-between gap-3 text-[10px] md:text-xs">
            <div className="flex flex-wrap items-center gap-3 md:gap-4 text-slate-200">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-yellow-400 border border-white shadow-sm inline-block animate-pulse" />
                <span className="font-bold">JOGADOR</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
                <span className="font-bold">INIMIGO</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-yellow-400 inline-block rounded-xs" />
                <span className="font-bold">TESOURO</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-cyan-400 inline-block rounded-xs" />
                <span className="font-bold">ESCADA OU SAIDA</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-purple-400 inline-block rounded-xs" />
                <span className="font-bold">DESCIDA</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-red-600 inline-block rounded-xs" />
                <span className="font-bold">CHEFE OU ALTAR</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-orange-500 inline-block rounded-xs" />
                <span className="font-bold">LAVA OU AGUA OU NUVEM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 bg-amber-600 inline-block rounded-xs" />
                <span className="font-bold">CONSTRUCOES</span>
              </div>
            </div>

            <div className="text-cyan-300 font-bold uppercase tracking-wider text-[10px]">
              TECLA TAB OU N PARA ALTERNAR
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CORNER DOCKED MINIMAP (Default)
  return (
    <div className={`absolute z-30 pointer-events-auto select-none ${position === 'top-right' ? 'top-3 right-4' : 'bottom-4 right-4'}`}>
      <div
        className="w-52 md:w-60 rounded-xl border-[3px] border-slate-300 shadow-[inset_0_0_0_2px_#000,0_8px_20px_rgba(0,0,0,0.85)] font-mono overflow-hidden transition-all duration-300"
        style={{ background: 'linear-gradient(to bottom, #1e3a8a 0%, #050c1e 100%)' }}
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between px-2.5 py-1 border-b border-blue-400/40 bg-black/40">
          <div className="flex items-center gap-1.5 overflow-hidden">
            <FF6ActionIcon type="map" size={14} />
            <span className="text-white text-[10px] md:text-xs font-black tracking-wider uppercase truncate">
              {MAP_NAMES[mapId] || mapId}
            </span>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => setMode('expanded')}
              className="text-[10px] px-2 py-0.5 bg-blue-700/80 hover:bg-blue-600 text-white rounded font-black border border-blue-300/80 uppercase cursor-pointer"
              title="Expandir Mapa Geral - TECLA TAB"
            >
              +
            </button>
            <button
              onClick={() => setMode('hidden')}
              className="text-[10px] px-2 py-0.5 bg-black/60 hover:bg-red-900/80 text-slate-300 hover:text-white rounded font-black border border-slate-600 uppercase cursor-pointer"
              title="Ocultar Minimapa"
            >
              -
            </button>
          </div>
        </div>

        {/* Canvas Display */}
        <div 
          onClick={() => setMode('expanded')}
          className="relative bg-[#020617]/90 cursor-pointer p-1 group"
          title="Clique para Expandir o Mapa Tatico"
        >
          <canvas
            ref={canvasRef}
            width={240}
            height={160}
            className="w-full h-32 md:h-36 object-contain rounded border border-slate-800"
          />
          <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/10 transition-colors flex items-center justify-center pointer-events-none">
            <span className="opacity-0 group-hover:opacity-100 bg-black/80 border border-cyan-400 text-cyan-300 text-[9px] font-black uppercase px-2 py-0.5 rounded shadow transition-opacity">
              Clique para Expandir
            </span>
          </div>
        </div>

        {/* Footer info: Player Coordinates */}
        <div className="px-2 py-1 bg-black/60 border-t border-blue-400/30 flex items-center justify-between text-[9px] text-slate-300">
          <span className="font-bold text-yellow-300">
            X: {Math.floor(playerPos.x)} Y: {Math.floor(playerPos.y)}
          </span>
          <span className="text-cyan-300 font-bold uppercase">
            TAB Alternar
          </span>
        </div>
      </div>
    </div>
  );
};

// Helper to determine pixel tile colors that accurately reflect tile textures
function getTileColor(tile: string | undefined, mapId: string): string {
  if (!tile) return '#0f172a';

  // 1. ELEMENTAL DUNGEONS
  if (mapId.startsWith('DUNGEON_FOGO')) {
    // Volcanic Mountain Gulg
    if (tile === 'M' || tile === 'W') return '#270e0e'; // Obsidian basalt wall
    if (tile === '.') return '#7f1d1d'; // Magma stone floor
    if (tile === '~') return '#ea580c'; // Active molten lava
    if (tile === '@') return '#ef4444'; // Boss altar
    if (tile === '<') return '#fde047';
    if (tile === '>') return '#f97316';
    if (tile === 'X') return '#facc15';
    return '#450a0a';
  }

  if (mapId.startsWith('DUNGEON_AGUA')) {
    // Submerged Aquatic Shrine
    if (tile === 'M' || tile === 'W') return '#082f49'; // Oceanic reef wall & pillars
    if (tile === '.') return '#0e3a47'; // Submerged sea floor
    if (tile === 'B') return '#155e75'; // Submerged stone tunnel
    if (tile === '~') return '#0284c7'; // Deep ocean trench
    if (tile === '@') return '#06b6d4'; // Kraken ocean altar
    if (tile === '<') return '#38bdf8';
    if (tile === '>') return '#0284c7';
    if (tile === 'X') return '#facc15';
    return '#0c4a6e';
  }

  if (mapId.startsWith('DUNGEON_TERRA')) {
    // Earth Sanctuary
    if (tile === 'M' || tile === 'W') return '#142911'; // Ancient bedrock moss wall
    if (tile === '.') return '#2d4a22'; // Mossy earthen stone floor
    if (tile === '~') return '#166534'; // Moss mire / mud
    if (tile === '@') return '#22c55e'; // Earth lich altar
    if (tile === '<') return '#86efac';
    if (tile === '>') return '#15803d';
    if (tile === 'X') return '#facc15';
    return '#1b4317';
  }

  if (mapId.startsWith('DUNGEON_AR')) {
    // Mirage Wind Tower
    if (tile === 'M' || tile === 'W') return '#475569'; // Sky citadel column wall
    if (tile === '.') return '#cbd5e1'; // Celestial cloud marble
    if (tile === '~') return '#e0f2fe'; // Sky clouds / celestial mist
    if (tile === '@') return '#fde047'; // Golden wind altar
    if (tile === '<') return '#facc15';
    if (tile === '>') return '#94a3b8';
    if (tile === 'X') return '#facc15';
    return '#64748b';
  }

  if (mapId.startsWith('DUNGEON_FINAL')) {
    // Chaos Void Temple
    if (tile === 'M' || tile === 'W') return '#18052e'; // Void abyssal wall
    if (tile === '.') return '#3b0764'; // Obsidian void plate
    if (tile === '~') return '#9333ea'; // Chaotic void energy rift
    if (tile === '@') return '#dc2626'; // Chaos throne
    if (tile === '<') return '#c084fc';
    if (tile === '>') return '#7e22ce';
    if (tile === 'X') return '#facc15';
    return '#2e1065';
  }

  if (mapId.startsWith('DUNGEON_PRELUDIO')) {
    // Prelude Cavern
    if (tile === 'M' || tile === 'W') return '#0f172a'; // Underground rock wall
    if (tile === '.') return '#334155'; // Cool gray slate floor
    if (tile === '~') return '#0369a1'; // Cavern spring
    if (tile === '@') return '#38bdf8'; // Gargoyle altar
    if (tile === '<') return '#38bdf8';
    if (tile === '>') return '#0284c7';
    if (tile === 'X') return '#facc15';
    return '#1e293b';
  }

  if (mapId.startsWith('DUNGEON_DESAFIO')) {
    // Challenge Citadel
    if (tile === 'M' || tile === 'W') return '#451a03'; // Fortified bronze wall
    if (tile === '.') return '#b45309'; // Golden flagstone
    if (tile === '~') return '#d97706'; // Trial fire pit
    if (tile === '@') return '#f59e0b'; // Trial altar
    if (tile === '<') return '#fde047';
    if (tile === '>') return '#92400e';
    if (tile === 'X') return '#facc15';
    return '#78350f';
  }

  // 2. INTERIOR MAPS (Houses, Shops, Inns, Toolsmiths)
  if (mapId.startsWith('INTERIOR_')) {
    if (tile === 'W') return mapId.includes('GAIA') ? '#065f46' : mapId.includes('PRAVOCA') ? '#292524' : '#451a03';
    if (tile === '.') return mapId.includes('_TOOLSMITH') ? '#334155' : mapId.includes('GAIA') ? '#cbd5e1' : mapId.includes('PRAVOCA') ? '#57361c' : '#78350f';
    if (tile === 'T') return '#92400e'; // Wooden counter or table
    if (tile === 'I') return '#38bdf8'; // Bed
    if (tile === 'B') return '#b45309'; // Bookshelf
    if (tile === 'H') return '#ea580c'; // Fireplace hearth
    if (tile === 'E') return '#dc2626'; // Blacksmith anvil forge
    if (tile === '<') return '#10b981'; // Exit door
    if (tile === 'N') return mapId.includes('GAIA') ? '#2563eb' : mapId.includes('PRAVOCA') ? '#d97706' : '#dc2626'; // Woven carpet
    if (tile === 'X') return '#facc15'; // Chest
    return '#78350f';
  }

  // 3. TOWN MAPS (Cornelia, Pravoca, Gaia)
  if (mapId.startsWith('TOWN_')) {
    if (tile === 'W') return '#334155'; // City stone rampart
    if (tile === 'M') return '#57534e'; // Mountain cliff boundary
    if (tile === '.') return mapId === 'TOWN_GAIA' ? '#cbd5e1' : mapId === 'TOWN_PRAVOCA' ? '#57534e' : '#64748b'; // City cobblestone
    if (tile === 'T') return '#15803d'; // Town green trees
    if (tile === '~') return '#38bdf8'; // Fountain / Water canal
    if (tile === 'G') return '#22c55e'; // Flower garden / Lawn
    if (tile === 'L') return '#fde047'; // Lantern light
    if (tile === 'B') return '#92400e'; // Wooden canal bridge
    if (tile === 'P') return '#38bdf8'; // Potion shop
    if (tile === 'E') return '#f97316'; // Toolsmith
    if (tile === 'I') return '#22c55e'; // Inn
    if (tile === 'H') return '#818cf8'; // House
    if (tile === 'N') return '#fde047'; // Town citizen
    if (tile === '<') return '#10b981'; // City gate exit
    if (tile === 'X') return '#facc15'; // Chest
    return '#475569';
  }

  // 4. OVERWORLD MAP (Eldoria)
  switch (tile) {
    case '.': // Green Plains / Grass
      return '#16a34a';
    case 'T': // Dense Forest
      return '#14532d';
    case 'D': // Desert Dunes
      return '#d97706';
    case 'S': // Swamp / Marsh
      return '#4d5431';
    case 'M': // Mountain Peaks
      return '#64748b';
    case '~': // Ocean / River Water
      return '#0284c7';
    case 'B': // Wooden Bridge
      return '#92400e';
    case 'G': // Wild Flower Meadow
      return '#ec4899';
    case 'C': // Town / City
      return '#facc15';
    case '0': // Caverna do Preludio
      return '#38bdf8';
    case '6': // Cidadela dos Desafios
      return '#fbbf24';
    case '1': // Santuario da Terra
      return '#22c55e';
    case '2': // Monte Gulg - Fogo
      return '#ea580c';
    case '3': // Santuario Submerso - Agua
      return '#06b6d4';
    case '4': // Torre da Miragem - Ar
      return '#a855f7';
    case '5':
    case 'F': // Templo do Caos
      return '#ef4444';
    case '<':
      return '#38bdf8';
    case '>':
      return '#a855f7';
    case 'X':
      return '#facc15';
    case '@':
      return '#ef4444';
    default:
      return '#475569';
  }
}
