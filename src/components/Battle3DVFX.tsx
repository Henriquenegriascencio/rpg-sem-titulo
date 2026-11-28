import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export interface BattleVFXItem {
  id: number;
  type: 'attack' | 'hit' | 'heal' | 'magic' | 'smoke_puff' | 'shockwave';
  value?: string;
  x: number;
  y: number;
  startX?: number;
  startY?: number;
  attackKind?: 'melee' | 'ranged' | 'magic';
  magicKind?: string;
}

export interface BossDefeatVFXState {
  unitId: string;
  name: string;
  x: number;
  y: number;
  elev: number;
  phase: number;
  flashColor: 'white' | 'red' | 'yellow' | 'none';
  explosions: Array<{ id: number; xOffset: number; yOffset: number; size: number; delay: number; kind: 'huge' | 'small' | 'burst' }>;
}

interface Battle3DVFXProps {
  effects: BattleVFXItem[];
  bossDefeatState: BossDefeatVFXState | null;
  elevations: number[][];
  combatSpeed: '1x' | '2x';
  is3D: boolean;
  boardRef?: React.RefObject<HTMLDivElement | null>;
  cameraRigRef?: React.RefObject<HTMLDivElement | null>;
  containerRef?: React.RefObject<HTMLDivElement | null>;
  rotX?: number;
  rotZ?: number;
  cameraX?: number;
  cameraY?: number;
  zoom?: number;
  isDragging?: boolean;
}

interface ActiveAnimation {
  update: (delta: number) => boolean; // return true if finished
  cleanup: () => void;
}

export const Battle3DVFX: React.FC<Battle3DVFXProps> = ({
  effects,
  bossDefeatState,
  elevations,
  combatSpeed,
  is3D,
  boardRef,
  cameraRigRef,
  containerRef: externalContainerRef,
  rotX = 50,
  rotZ = 35,
  cameraX = 0,
  cameraY = 0,
  zoom = 1,
  isDragging = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const boardGroupRef = useRef<THREE.Group | null>(null);
  const animationsRef = useRef<ActiveAnimation[]>([]);
  const handledEffectsRef = useRef<Set<number>>(new Set());
  const speedRef = useRef<number>(1);
  const elevationsRef = useRef<number[][]>(elevations);

  // Smooth camera tracking refs
  const targetCamRef = useRef({ x: cameraX, y: cameraY, rotX, rotZ, zoom, isDragging });
  targetCamRef.current = { x: cameraX, y: cameraY, rotX, rotZ, zoom, isDragging };

  const curRotRef = useRef({ rotX, rotZ });

  speedRef.current = combatSpeed === '2x' ? 2.0 : 1.0;
  elevationsRef.current = elevations;

  // Converts grid coordinate (0..7) to Three.js board-space coordinate
  // Center of the 8x8 grid (464x464 with padding) is at 3.5, 3.5
  const gridToWorld = (gridX: number, gridY: number, elevOverride?: number) => {
    const rx = Math.max(0, Math.min(7, Math.round(gridX)));
    const ry = Math.max(0, Math.min(7, Math.round(gridY)));
    const elev = elevOverride !== undefined ? elevOverride : (elevationsRef.current[ry]?.[rx] || 0);
    return {
      x: (gridX - 3.5) * 56,
      y: (3.5 - gridY) * 56,
      z: elev * 16 + 24, // Character body center level in 3D
      groundZ: elev * 16 + 2, // Tile ground surface level in 3D
    };
  };

  // Setup Three.js WebGL Scene with Fullscreen/Container sync
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !is3D) return;

    const width = container.clientWidth || window.innerWidth || 800;
    const height = container.clientHeight || window.innerHeight || 600;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Board group that mirrors CSS 3D transformations exactly:
    // In CSS: rotateX(rotX deg) rotateZ(rotZ deg)
    // In Three.js with Euler order 'XYZ', R = R_x * R_y * R_z = R_x * R_z, matching CSS intrinsic order 100%
    const boardGroup = new THREE.Group();
    boardGroup.rotation.order = 'XYZ';
    scene.add(boardGroup);
    boardGroupRef.current = boardGroup;

    // Camera with 1100px perspective matching CSS perspective: 1100px
    const cssPerspective = 1100;
    const fov = 2 * Math.atan((height / 2) / cssPerspective) * (180 / Math.PI);
    const camera = new THREE.PerspectiveCamera(fov, width / height, 1, 4000);
    camera.position.set(0, 0, cssPerspective);
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    // Ambient and Directional Lighting for crisp 3D Shading
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(200, 300, 600);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x60a5fa, 1.5, 900);
    pointLight.position.set(0, 0, 300);
    scene.add(pointLight);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    let animationFrameId: number;
    let lastTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const rawDelta = (now - lastTime) / 1000;
      lastTime = now;
      const delta = Math.min(rawDelta, 0.1) * speedRef.current;

      // Precise board alignment locked to live DOM board element
      const boardEl = boardRef?.current;
      const containerEl = externalContainerRef?.current || containerRef.current;
      const cameraRigEl = cameraRigRef?.current;

      if (boardEl && containerEl && boardGroup) {
        const boardRect = boardEl.getBoundingClientRect();
        const containerRect = containerEl.getBoundingClientRect();

        // Exact live screen center of the board relative to container center in pixels:
        const liveCenterX = (boardRect.left + boardRect.width / 2) - (containerRect.left + containerRect.width / 2);
        const liveCenterY = (boardRect.top + boardRect.height / 2) - (containerRect.top + containerRect.height / 2);

        // Exact live zoom from camera rig or props:
        let liveZoom = targetCamRef.current.zoom;
        if (cameraRigEl && cameraRigEl.offsetWidth > 0) {
          const rigRect = cameraRigEl.getBoundingClientRect();
          liveZoom = rigRect.width / cameraRigEl.offsetWidth;
        }

        // Smooth rotation tracking
        const targetRotX = targetCamRef.current.rotX;
        const targetRotZ = targetCamRef.current.rotZ;
        const rotLerp = targetCamRef.current.isDragging ? 1.0 : Math.min(1.0, rawDelta * 16);
        curRotRef.current.rotX += (targetRotX - curRotRef.current.rotX) * rotLerp;
        curRotRef.current.rotZ += (targetRotZ - curRotRef.current.rotZ) * rotLerp;

        boardGroup.position.set(liveCenterX, -liveCenterY, 0);
        boardGroup.scale.set(liveZoom, liveZoom, liveZoom);
        boardGroup.rotation.x = -(curRotRef.current.rotX * Math.PI) / 180;
        boardGroup.rotation.z = -(curRotRef.current.rotZ * Math.PI) / 180;
      } else if (boardGroup) {
        // Fallback before refs attach
        const target = targetCamRef.current;
        boardGroup.position.set(target.x, -target.y, 0);
        boardGroup.scale.set(target.zoom, target.zoom, target.zoom);
        boardGroup.rotation.x = -(target.rotX * Math.PI) / 180;
        boardGroup.rotation.z = -(target.rotZ * Math.PI) / 180;
      }

      // Update active 3D animations
      const activeAnims = animationsRef.current;
      for (let i = activeAnims.length - 1; i >= 0; i--) {
        const anim = activeAnims[i];
        const isDone = anim.update(delta);
        if (isDone) {
          anim.cleanup();
          activeAnims.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    const updateSize = () => {
      if (!container || !renderer || !camera) return;
      const w = container.clientWidth || window.innerWidth || 800;
      const h = container.clientHeight || window.innerHeight || 600;
      camera.aspect = w / h;
      camera.fov = 2 * Math.atan((h / 2) / cssPerspective) * (180 / Math.PI);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => updateSize());
    resizeObserver.observe(container);

    window.addEventListener('resize', updateSize);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateSize);
      cancelAnimationFrame(animationFrameId);
      if (renderer.domElement && container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [is3D]);

  // -------------------------------------------------------------
  // 1. FIRE & FLARE VFX: Volumetric Fire Sphere, Ground Shockwaves & 3D Sparks
  // -------------------------------------------------------------
  const spawnFireVFX = (x: number, y: number, isFlare: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    // Glowing Core Sphere
    const coreRadius = isFlare ? 28 : 18;
    const coreGeo = new THREE.IcosahedronGeometry(coreRadius, 2);
    const coreMat = new THREE.MeshBasicMaterial({
      color: isFlare ? 0xfff0a0 : 0xff5500,
      wireframe: true,
      transparent: true,
      opacity: 0.95,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Inner White-Hot Sun
    const innerGeo = new THREE.SphereGeometry(coreRadius * 0.65, 14, 14);
    const innerMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.98,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerMesh);

    // Ground Expanding Nova Ring (positioned on tile floor)
    const ringGeo = new THREE.RingGeometry(4, isFlare ? 14 : 9, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: isFlare ? 0xffbb00 : 0xff3300,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    // Orbiting 3D Embers & Sparks Rising on Z
    const particleCount = isFlare ? 50 : 30;
    const partGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities: Array<{ vx: number; vy: number; vz: number; rotSpeed: number; radius: number; angle: number }> = [];

    for (let i = 0; i < particleCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 10 + Math.random() * (isFlare ? 32 : 18);
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.sin(angle) * radius;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      velocities.push({
        vx: (Math.random() - 0.5) * 40,
        vy: (Math.random() - 0.5) * 40,
        vz: 25 + Math.random() * 55,
        rotSpeed: 3 + Math.random() * 6,
        radius,
        angle,
      });
    }

    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: isFlare ? 0xffff55 : 0xff7722,
      size: isFlare ? 7 : 5,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(partGeo, partMat);
    group.add(particles);

    let lifetime = 0;
    const maxDuration = isFlare ? 1.15 : 0.85;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        const scaleVal = 1 + progress * (isFlare ? 1.6 : 0.9);
        coreMesh.scale.set(scaleVal, scaleVal, scaleVal);
        coreMesh.rotation.x += delta * 4.5;
        coreMesh.rotation.y += delta * 5.5;
        innerMesh.rotation.z -= delta * 3.5;

        const ringScale = 1 + progress * (isFlare ? 4.8 : 3.4);
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.9);

        const posAttr = partGeo.attributes.position as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;

        for (let i = 0; i < particleCount; i++) {
          const v = velocities[i];
          v.angle += v.rotSpeed * delta;
          const r = v.radius * (1 + progress * 0.7);
          posArr[i * 3] = Math.cos(v.angle) * r + v.vx * progress;
          posArr[i * 3 + 1] = Math.sin(v.angle) * r + v.vy * progress;
          posArr[i * 3 + 2] += v.vz * delta;
        }
        posAttr.needsUpdate = true;

        const fade = Math.max(0, 1 - Math.pow(progress, 2));
        coreMat.opacity = fade * 0.95;
        innerMat.opacity = fade * 0.98;
        partMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        coreGeo.dispose();
        coreMat.dispose();
        innerGeo.dispose();
        innerMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
        partGeo.dispose();
        partMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 2. ICE & BLIZZARD VFX: 3D Crystal Spikes Rising & Shattering into 3D Shards
  // -------------------------------------------------------------
  const spawnIceVFX = (x: number, y: number, isBlizzard: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const spikeCount = isBlizzard ? 7 : 5;
    const spikes: Array<{ mesh: THREE.Mesh; targetZ: number; currentZ: number; tiltX: number; tiltY: number }> = [];

    const spikeMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.8,
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      opacity: 0.92,
    });

    for (let i = 0; i < spikeCount; i++) {
      const height = isBlizzard ? 38 + Math.random() * 24 : 26 + Math.random() * 18;
      const radius = isBlizzard ? 7 + Math.random() * 4 : 5 + Math.random() * 3;
      const geo = new THREE.ConeGeometry(radius, height, 6);
      const mesh = new THREE.Mesh(geo, spikeMat);

      const angle = (i / spikeCount) * Math.PI * 2;
      const dist = 6 + Math.random() * 12;
      mesh.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist, -22);

      const tiltX = (Math.random() - 0.5) * 0.45;
      const tiltY = (Math.random() - 0.5) * 0.45;
      mesh.rotation.x = Math.PI / 2 + tiltX;
      mesh.rotation.y = tiltY;
      mesh.scale.set(0.1, 0.1, 0.1);

      group.add(mesh);
      spikes.push({
        mesh,
        targetZ: -10 + height / 2,
        currentZ: -22,
        tiltX,
        tiltY,
      });
    }

    // Ice Shards on Shatter
    const shardCount = isBlizzard ? 36 : 22;
    const shardGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(shardCount * 3);
    const velocities: Array<{ vx: number; vy: number; vz: number }> = [];

    for (let i = 0; i < shardCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      positions[i * 3 + 2] = Math.random() * 18;

      const angle = Math.random() * Math.PI * 2;
      const speed = 40 + Math.random() * (isBlizzard ? 75 : 50);
      velocities.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        vz: 25 + Math.random() * 55,
      });
    }

    shardGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const shardMat = new THREE.PointsMaterial({
      color: 0xe0f2fe,
      size: 5.5,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const shards = new THREE.Points(shardGeo, shardMat);
    group.add(shards);

    let lifetime = 0;
    const maxDuration = isBlizzard ? 1.05 : 0.85;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        // Spikes erupt in first 35%
        if (progress < 0.35) {
          const eruptP = progress / 0.35;
          spikes.forEach(s => {
            const scaleZ = Math.min(1, eruptP * 1.3);
            s.mesh.scale.set(scaleZ, scaleZ, scaleZ);
            s.mesh.position.z = THREE.MathUtils.lerp(-22, s.targetZ, eruptP);
          });
        } else {
          // Shatter phase
          const shatterP = (progress - 0.35) / 0.65;
          spikes.forEach(s => {
            s.mesh.scale.multiplyScalar(0.92);
            s.mesh.position.z += 8 * delta;
          });
          spikeMat.opacity = Math.max(0, (1 - shatterP) * 0.9);

          shardMat.opacity = Math.max(0, (1 - shatterP) * 1.0);
          const posAttr = shardGeo.attributes.position as THREE.BufferAttribute;
          const posArr = posAttr.array as Float32Array;

          for (let i = 0; i < shardCount; i++) {
            const v = velocities[i];
            posArr[i * 3] += v.vx * delta;
            posArr[i * 3 + 1] += v.vy * delta;
            posArr[i * 3 + 2] += v.vz * delta;
            v.vz -= 80 * delta; // Gravity along Z
          }
          posAttr.needsUpdate = true;
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        spikes.forEach(s => s.mesh.geometry.dispose());
        spikeMat.dispose();
        shardGeo.dispose();
        shardMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 3. THUNDER & THUNDAGA VFX: 3D Jagged Lightning Bolts Falling Along Z
  // -------------------------------------------------------------
  const spawnThunderVFX = (x: number, y: number, isThundaga: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const boltCount = isThundaga ? 4 : 2;
    const bolts: THREE.Line[] = [];
    const boltGeos: THREE.BufferGeometry[] = [];

    const boltMat = new THREE.LineBasicMaterial({
      color: 0xfff066,
      linewidth: 3,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    });

    for (let b = 0; b < boltCount; b++) {
      const segments = 12;
      const points: THREE.Vector3[] = [];
      const topZ = 220 + Math.random() * 40;
      const startX = (Math.random() - 0.5) * 40;
      const startY = (Math.random() - 0.5) * 40;

      for (let s = 0; s <= segments; s++) {
        const p = s / segments;
        const curZ = THREE.MathUtils.lerp(topZ, -22, p);
        const curX = THREE.MathUtils.lerp(startX, 0, p) + (s < segments ? (Math.random() - 0.5) * 22 : 0);
        const curY = THREE.MathUtils.lerp(startY, 0, p) + (s < segments ? (Math.random() - 0.5) * 22 : 0);
        points.push(new THREE.Vector3(curX, curY, curZ));
      }

      const geo = new THREE.BufferGeometry().setFromPoints(points);
      const line = new THREE.Line(geo, boltMat);
      group.add(line);
      bolts.push(line);
      boltGeos.push(geo);
    }

    // Ground Electric Rings on tile floor
    const ringGeo = new THREE.RingGeometry(3, isThundaga ? 18 : 11, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x67e8f9,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0, 0, -22);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = 0.55;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        // Flash flicker
        const flicker = Math.sin(lifetime * 45) > 0 ? 1 : 0.35;
        boltMat.opacity = Math.max(0, (1 - progress) * flicker);

        const ringScale = 1 + progress * (isThundaga ? 4.2 : 3.0);
        ringMesh.scale.set(ringScale, ringScale, 1);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.9);

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        boltGeos.forEach(g => g.dispose());
        boltMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 4. HOLY LIGHT & HEAL VFX: 3D Translucent Cylinder Light Pillar & Ascending Orbs
  // -------------------------------------------------------------
  const spawnHolyLightVFX = (x: number, y: number, isMajor: boolean = false) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    // Light Pillar Cylinder rising from tile ground
    const radius = isMajor ? 18 : 13;
    const height = 150;
    const cylGeo = new THREE.CylinderGeometry(radius * 0.9, radius * 1.1, height, 20, 1, true);
    const cylMat = new THREE.MeshBasicMaterial({
      color: isMajor ? 0x6ee7b7 : 0xfef08a,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const cylMesh = new THREE.Mesh(cylGeo, cylMat);
    cylMesh.rotation.x = Math.PI / 2; // Point along Z
    cylMesh.position.set(0, 0, height / 2 - 22);
    group.add(cylMesh);

    // Rising Glitter Particles Along Z
    const partCount = 30;
    const partGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(partCount * 3);
    const velocities: Array<{ angle: number; radius: number; rotSpeed: number; vz: number }> = [];

    for (let i = 0; i < partCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const r = Math.random() * (radius * 1.1);
      positions[i * 3] = Math.cos(angle) * r;
      positions[i * 3 + 1] = Math.sin(angle) * r;
      positions[i * 3 + 2] = -20 + Math.random() * 20;

      velocities.push({
        angle,
        radius: r,
        rotSpeed: 3 + Math.random() * 5,
        vz: 60 + Math.random() * 70,
      });
    }

    partGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const partMat = new THREE.PointsMaterial({
      color: isMajor ? 0xa7f3d0 : 0xfef08a,
      size: 5.5,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(partGeo, partMat);
    group.add(particles);

    let lifetime = 0;
    const maxDuration = 0.95;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        cylMesh.rotation.y += delta * 3;
        const scaleX = 1 + Math.sin(progress * Math.PI) * 0.3;
        cylMesh.scale.set(scaleX, 1, scaleX);

        const posAttr = partGeo.attributes.position as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;

        for (let i = 0; i < partCount; i++) {
          const v = velocities[i];
          v.angle += v.rotSpeed * delta;
          posArr[i * 3] = Math.cos(v.angle) * v.radius;
          posArr[i * 3 + 1] = Math.sin(v.angle) * v.radius;
          posArr[i * 3 + 2] += v.vz * delta;
        }
        posAttr.needsUpdate = true;

        const fade = Math.max(0, 1 - progress);
        cylMat.opacity = fade * 0.75;
        partMat.opacity = fade * 0.95;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        cylGeo.dispose();
        cylMat.dispose();
        partGeo.dispose();
        partMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 5. PHYSICAL SLASH & MELEE VFX: 3D Curved Ribbon Blades & Sparks
  // -------------------------------------------------------------
  const spawnSlashVFX = (x: number, y: number, isCritical: boolean = false, colorOverride?: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    // 3D Crescent Blade Arc Mesh
    const arcRadius = isCritical ? 28 : 20;
    const arcGeo = new THREE.TorusGeometry(arcRadius, isCritical ? 4.2 : 3.5, 8, 24, Math.PI * 0.9);
    const arcMat = new THREE.MeshBasicMaterial({
      color: colorOverride ?? (isCritical ? 0xf43f5e : 0xfde047),
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    arcMesh.rotation.x = Math.PI / 4;
    arcMesh.rotation.y = -Math.PI / 4;
    arcMesh.scale.set(0.2, 0.2, 0.2);
    group.add(arcMesh);

    let arcMesh2: THREE.Mesh | null = null;
    let arcGeo2: THREE.TorusGeometry | null = null;
    let arcMat2: THREE.MeshBasicMaterial | null = null;
    if (isCritical) {
      arcGeo2 = new THREE.TorusGeometry(24, 3.5, 8, 24, Math.PI * 0.9);
      arcMat2 = new THREE.MeshBasicMaterial({
        color: 0xfef08a,
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
      });
      arcMesh2 = new THREE.Mesh(arcGeo2, arcMat2);
      arcMesh2.rotation.x = -Math.PI / 4;
      arcMesh2.rotation.y = Math.PI / 4;
      arcMesh2.scale.set(0.2, 0.2, 0.2);
      group.add(arcMesh2);
    }

    // Directional Spark Particles
    const sparkCount = isCritical ? 28 : 14;
    const sparkGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(sparkCount * 3);
    const velocities: Array<{ vx: number; vy: number; vz: number }> = [];

    for (let i = 0; i < sparkCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const angle = (Math.random() - 0.5) * Math.PI * (isCritical ? 2 : 1);
      const speed = 42 + Math.random() * 72;
      velocities.push({
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        vz: (Math.random() - 0.2) * 50,
      });
    }

    sparkGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const sparkMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: isCritical ? 5.5 : 4.5,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    });
    const sparks = new THREE.Points(sparkGeo, sparkMat);
    group.add(sparks);

    let lifetime = 0;
    const maxDuration = isCritical ? 0.55 : 0.45;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        const arcScale = 0.2 + progress * 1.55;
        arcMesh.scale.set(arcScale, arcScale, arcScale);
        arcMesh.rotation.z += delta * 12;

        if (arcMesh2) {
          arcMesh2.scale.set(arcScale * 0.9, arcScale * 0.9, arcScale * 0.9);
          arcMesh2.rotation.z -= delta * 14;
        }

        const posAttr = sparkGeo.attributes.position as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;

        for (let i = 0; i < sparkCount; i++) {
          const v = velocities[i];
          posArr[i * 3] += v.vx * delta;
          posArr[i * 3 + 1] += v.vy * delta;
          posArr[i * 3 + 2] += v.vz * delta;
        }
        posAttr.needsUpdate = true;

        const fade = Math.max(0, 1 - progress);
        arcMat.opacity = fade * 0.95;
        if (arcMat2) arcMat2.opacity = fade * 0.9;
        sparkMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        arcGeo.dispose();
        arcMat.dispose();
        arcGeo2?.dispose();
        arcMat2?.dispose();
        sparkGeo.dispose();
        sparkMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 5B. RANGED / ENERGY PROJECTILE VFX: Flying Arrow / Magic Missile
  // -------------------------------------------------------------
  const spawnRangedProjectileVFX = (
    startX: number,
    startY: number,
    endX: number,
    endY: number,
    colorHex: number = 0xfde047
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const p0 = gridToWorld(startX, startY);
    const p1 = gridToWorld(endX, endY);
    const dx = p1.x - p0.x;
    const dy = p1.y - p0.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) {
      spawnSlashVFX(endX, endY, false, colorHex);
      return;
    }

    const group = new THREE.Group();
    group.position.set(p0.x, p0.y, p0.z + 8);
    boardGroup.add(group);

    // Arrowhead cone + shaft oriented along travel vector
    const dirAngle = Math.atan2(dy, dx);
    const arrowGroup = new THREE.Group();
    arrowGroup.rotation.z = dirAngle;

    const tipGeo = new THREE.ConeGeometry(4.5, 13, 6);
    tipGeo.rotateZ(-Math.PI / 2);
    const tipMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 1,
    });
    const tipMesh = new THREE.Mesh(tipGeo, tipMat);
    tipMesh.position.x = 12;
    arrowGroup.add(tipMesh);

    const shaftGeo = new THREE.CylinderGeometry(1.5, 1.5, 22, 6);
    shaftGeo.rotateZ(Math.PI / 2);
    const shaftMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const shaftMesh = new THREE.Mesh(shaftGeo, shaftMat);
    arrowGroup.add(shaftMesh);

    group.add(arrowGroup);

    const peakZ = Math.max(p0.z, p1.z) + 34;
    let lifetime = 0;
    const maxDuration = 0.28;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const t = Math.min(1, lifetime / maxDuration);
        const curX = THREE.MathUtils.lerp(p0.x, p1.x, t);
        const curY = THREE.MathUtils.lerp(p0.y, p1.y, t);
        const arcZ = THREE.MathUtils.lerp(p0.z + 8, p1.z + 6, t) + Math.sin(t * Math.PI) * (peakZ - Math.max(p0.z, p1.z));
        group.position.set(curX, curY, arcZ);

        if (t > 0.85) {
          const fade = (1 - t) / 0.15;
          tipMat.opacity = fade;
          shaftMat.opacity = fade;
        }
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        tipGeo.dispose();
        tipMat.dispose();
        shaftGeo.dispose();
        shaftMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5C. EARTH / SISMO VFX: Erupting Basalt Spikes & Tectonic Shockwave
  // -------------------------------------------------------------
  const spawnEarthVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const spikeGeo = new THREE.ConeGeometry(7, 32, 5);
    spikeGeo.rotateX(Math.PI / 2);
    const spikeMat = new THREE.MeshBasicMaterial({
      color: 0xb45309,
      transparent: true,
      opacity: 0.95,
    });

    const spikes: Array<{ mesh: THREE.Mesh; targetZ: number }> = [];
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const r = 12 + (i % 2) * 8;
      const mesh = new THREE.Mesh(spikeGeo, spikeMat);
      mesh.position.set(Math.cos(ang) * r, Math.sin(ang) * r, -16);
      mesh.rotation.z = ang;
      group.add(mesh);
      spikes.push({ mesh, targetZ: 14 + (i % 2) * 6 });
    }

    const ringGeo = new THREE.RingGeometry(5, 11, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.95,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = 0.85;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const rise = Math.sin(Math.min(1, progress * 1.4) * (Math.PI / 2));

        spikes.forEach(s => {
          s.mesh.position.z = THREE.MathUtils.lerp(-16, s.targetZ, rise);
        });
        const ringScale = 1 + progress * 3.0;
        ringMesh.scale.set(ringScale, ringScale, 1);

        const fade = progress > 0.65 ? Math.max(0, (1 - progress) / 0.35) : 1;
        spikeMat.opacity = fade * 0.95;
        ringMat.opacity = fade * 0.9;
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        spikeGeo.dispose();
        spikeMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5D. COMET / METEOR / VOID VFX: Descending Plasma Meteor & Crater Ring
  // -------------------------------------------------------------
  const spawnCometVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const meteorGeo = new THREE.DodecahedronGeometry(16, 0);
    const meteorMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.95,
    });
    const meteorMesh = new THREE.Mesh(meteorGeo, meteorMat);
    meteorMesh.position.set(55, 55, 165);
    group.add(meteorMesh);

    const ringGeo = new THREE.RingGeometry(6, 13, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.set(0, 0, -20);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = 0.85;
    let exploded = false;

    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        if (progress < 0.42) {
          const t = progress / 0.42;
          meteorMesh.position.set(
            THREE.MathUtils.lerp(55, 0, t),
            THREE.MathUtils.lerp(55, 0, t),
            THREE.MathUtils.lerp(165, 0, t)
          );
          meteorMesh.rotation.x += delta * 10;
          meteorMesh.rotation.y += delta * 8;
        } else {
          if (!exploded) {
            exploded = true;
            spawnExplosionVFX(x, y, 1.15);
          }
          const t = (progress - 0.42) / 0.58;
          const sc = 1 + t * 2.8;
          meteorMesh.scale.set(0.1, 0.1, 0.1);
          meteorMat.opacity = 0;
          ringMesh.scale.set(sc, sc, 1);
          ringMat.opacity = Math.max(0, (1 - t) * 0.95);
        }

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        meteorGeo.dispose();
        meteorMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 5E. VENOM / BIO / STATUS / BUFF / ARCANE 3D VFX
  // -------------------------------------------------------------
  const spawnVenomVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const orbGeo = new THREE.SphereGeometry(5, 8, 8);
    const orbMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const orbs: Array<{ mesh: THREE.Mesh; angle: number; r: number; speed: number }> = [];
    for (let i = 0; i < 8; i++) {
      const mesh = new THREE.Mesh(orbGeo, orbMat);
      const angle = (i / 8) * Math.PI * 2;
      const r = 10 + (i % 3) * 5;
      mesh.position.set(Math.cos(angle) * r, Math.sin(angle) * r, (i % 3) * 6);
      group.add(mesh);
      orbs.push({ mesh, angle, r, speed: 35 + i * 5 });
    }

    const ringGeo = new THREE.RingGeometry(8, 13, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x4ade80,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = 0.85;
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        orbs.forEach(o => {
          o.angle += delta * 4;
          o.mesh.position.x = Math.cos(o.angle) * o.r;
          o.mesh.position.y = Math.sin(o.angle) * o.r;
          o.mesh.position.z += o.speed * delta;
        });
        const rScale = 1 + progress * 1.4;
        ringMesh.scale.set(rScale, rScale, 1);
        orbMat.opacity = Math.max(0, (1 - progress) * 0.9);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.85);
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        orbGeo.dispose();
        orbMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  };

  const spawnStatusDarkVFX = (x: number, y: number, colorHex: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const torusGeo = new THREE.TorusGeometry(20, 2.2, 8, 24);
    const torusMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    group.add(torusMesh);

    const gemGeo = new THREE.OctahedronGeometry(9, 0);
    const gemMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.95,
    });
    const gemMesh = new THREE.Mesh(gemGeo, gemMat);
    gemMesh.position.z = 16;
    group.add(gemMesh);

    let lifetime = 0;
    const maxDuration = 0.8;
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        torusMesh.rotation.z += delta * 6;
        torusMesh.position.z = Math.sin(progress * Math.PI) * 14 - 8;
        gemMesh.rotation.z -= delta * 8;
        gemMesh.rotation.x += delta * 5;
        const fade = Math.max(0, 1 - progress);
        torusMat.opacity = fade * 0.95;
        gemMat.opacity = fade * 0.95;
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        torusGeo.dispose();
        torusMat.dispose();
        gemGeo.dispose();
        gemMat.dispose();
      },
    });
  };

  const spawnBuffAuraVFX = (x: number, y: number, colorHex: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.groundZ);
    boardGroup.add(group);

    const ringGeo = new THREE.TorusGeometry(20, 2.4, 8, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.position.z = 14;
    group.add(ring1, ring2);

    let lifetime = 0;
    const maxDuration = 0.85;
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        ring1.position.z = progress * 55;
        ring2.position.z = 14 + progress * 55;
        ring1.rotation.z += delta * 7;
        ring2.rotation.z -= delta * 7;
        const sc = 1.15 - progress * 0.35;
        ring1.scale.set(sc, sc, 1);
        ring2.scale.set(sc * 0.85, sc * 0.85, 1);
        ringMat.opacity = Math.max(0, (1 - progress) * 0.95);
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  };

  const spawnArcaneBurstVFX = (x: number, y: number, colorHex: number = 0x38bdf8) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const starGeo = new THREE.OctahedronGeometry(16, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      wireframe: true,
      transparent: true,
      opacity: 0.98,
      blending: THREE.AdditiveBlending,
    });
    const starMesh = new THREE.Mesh(starGeo, starMat);
    group.add(starMesh);

    const ringGeo = new THREE.RingGeometry(5, 12, 24);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.z = -20;
    group.add(ringMesh);

    let lifetime = 0;
    const maxDuration = 0.65;
    animationsRef.current.push({
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);
        const sc = 0.5 + progress * 1.9;
        starMesh.scale.set(sc, sc, sc);
        starMesh.rotation.z += delta * 10;
        starMesh.rotation.x += delta * 6;
        ringMesh.scale.set(1 + progress * 2.2, 1 + progress * 2.2, 1);
        const fade = Math.max(0, 1 - progress);
        starMat.opacity = fade;
        ringMat.opacity = fade * 0.9;
        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        starGeo.dispose();
        starMat.dispose();
        ringGeo.dispose();
        ringMat.dispose();
      },
    });
  };

  // -------------------------------------------------------------
  // 6. 3D SPHERICAL EXPLOSIONS: Boss Defeats & High-Impact Attacks
  // -------------------------------------------------------------
  const spawnExplosionVFX = (x: number, y: number, sizeMultiplier: number = 1.0) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    // Expanding Plasma Sphere
    const sphereRadius = 14 * sizeMultiplier;
    const sphereGeo = new THREE.SphereGeometry(sphereRadius, 16, 16);
    const sphereMat = new THREE.MeshBasicMaterial({
      color: 0xff3b30,
      wireframe: true,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });
    const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
    group.add(sphereMesh);

    // Shockwave Ring Expanding on Ground
    const torusGeo = new THREE.TorusGeometry(8 * sizeMultiplier, 2.5 * sizeMultiplier, 8, 24);
    const torusMat = new THREE.MeshBasicMaterial({
      color: 0xff9500,
      transparent: true,
      opacity: 0.9,
    });
    const torusMesh = new THREE.Mesh(torusGeo, torusMat);
    torusMesh.position.set(0, 0, -22);
    group.add(torusMesh);

    // Flying 3D Incandescent Shards
    const fragCount = Math.floor(28 * sizeMultiplier);
    const fragGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(fragCount * 3);
    const velocities: Array<{ vx: number; vy: number; vz: number }> = [];

    for (let i = 0; i < fragCount; i++) {
      positions[i * 3] = 0;
      positions[i * 3 + 1] = 0;
      positions[i * 3 + 2] = 0;

      const u = Math.random();
      const v = Math.random();
      const theta = u * 2.0 * Math.PI;
      const phi = Math.acos(2.0 * v - 1.0);
      const speed = (50 + Math.random() * 80) * sizeMultiplier;

      velocities.push({
        vx: speed * Math.sin(phi) * Math.cos(theta),
        vy: speed * Math.sin(phi) * Math.sin(theta),
        vz: speed * Math.cos(phi),
      });
    }

    fragGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const fragMat = new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 5 * sizeMultiplier,
      transparent: true,
      opacity: 1,
      blending: THREE.AdditiveBlending,
    });
    const fragPoints = new THREE.Points(fragGeo, fragMat);
    group.add(fragPoints);

    let lifetime = 0;
    const maxDuration = 0.65;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        // Sphere expansion
        const scaleVal = 1 + progress * 2.6;
        sphereMesh.scale.set(scaleVal, scaleVal, scaleVal);
        sphereMesh.rotation.x += delta * 5;
        sphereMesh.rotation.y += delta * 6;

        // Torus expansion
        const torusScale = 1 + progress * 3.5;
        torusMesh.scale.set(torusScale, torusScale, torusScale);

        // Debris flight
        const posAttr = fragGeo.attributes.position as THREE.BufferAttribute;
        const posArr = posAttr.array as Float32Array;

        for (let i = 0; i < fragCount; i++) {
          const vel = velocities[i];
          posArr[i * 3] += vel.vx * delta;
          posArr[i * 3 + 1] += vel.vy * delta;
          posArr[i * 3 + 2] += vel.vz * delta;
        }
        posAttr.needsUpdate = true;

        // Fade out
        const fade = Math.max(0, 1 - progress);
        sphereMat.opacity = fade * 0.95;
        torusMat.opacity = fade * 0.9;
        fragMat.opacity = fade;

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        sphereGeo.dispose();
        sphereMat.dispose();
        torusGeo.dispose();
        torusMat.dispose();
        fragGeo.dispose();
        fragMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 7. ENEMY DEFEAT 3D SMOKE PUFF
  // -------------------------------------------------------------
  const spawnSmokePuffVFX = (x: number, y: number) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const pos = gridToWorld(x, y);
    const group = new THREE.Group();
    group.position.set(pos.x, pos.y, pos.z);
    boardGroup.add(group);

    const cloudCount = 8;
    const clouds: Array<{ mesh: THREE.Mesh; vx: number; vy: number; vz: number }> = [];
    const cloudGeo = new THREE.SphereGeometry(7, 8, 8);
    const cloudMat = new THREE.MeshBasicMaterial({
      color: 0xd4d4d8,
      transparent: true,
      opacity: 0.85,
    });

    for (let i = 0; i < cloudCount; i++) {
      const mesh = new THREE.Mesh(cloudGeo, cloudMat);
      const angle = (i / cloudCount) * Math.PI * 2;
      const speed = 25 + Math.random() * 20;

      group.add(mesh);
      clouds.push({
        mesh,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        vz: 15 + Math.random() * 25,
      });
    }

    let lifetime = 0;
    const maxDuration = 0.75;

    const anim: ActiveAnimation = {
      update: (delta) => {
        lifetime += delta;
        const progress = Math.min(1, lifetime / maxDuration);

        clouds.forEach(c => {
          c.mesh.position.x += c.vx * delta;
          c.mesh.position.y += c.vy * delta;
          c.mesh.position.z += c.vz * delta;

          const scale = 1 + progress * 2.2;
          c.mesh.scale.set(scale, scale, scale);
        });

        cloudMat.opacity = Math.max(0, (1 - progress) * 0.85);

        return lifetime >= maxDuration;
      },
      cleanup: () => {
        boardGroup.remove(group);
        cloudGeo.dispose();
        cloudMat.dispose();
      },
    };

    animationsRef.current.push(anim);
  };

  // -------------------------------------------------------------
  // 6. 3D DAMAGE INDICATOR: FF6 Font, 3D Elevation, Superimposed over ALL elements
  // -------------------------------------------------------------
  const spawnDamageNumber3D = (
    gridX: number,
    gridY: number,
    value: string,
    isHealMode: boolean = false
  ) => {
    const boardGroup = boardGroupRef.current;
    if (!boardGroup) return;

    const valStr = String(value || '').trim();
    if (!valStr) return;

    const isCritical = valStr.includes('!') && !valStr.includes('BLOQ') && !valStr.includes('MISS') && !valStr.includes('FOGO') && !valStr.includes('VENENO');
    const isWeakness = valStr.includes('FRAQ');
    const isBlocked = valStr.includes('BLOQ');
    const isMiss = valStr.toLowerCase().includes('miss') || valStr.toLowerCase().includes('errou');
    const isHeal = isHealMode || valStr.startsWith('+') || valStr.includes('CURA');
    const isMp = valStr.includes('MP');
    const isPoison = valStr.includes('VENENO');
    const isBurn = valStr.includes('FOGO');

    // Clean number string (strip markers according to User Rule: no brackets, parens, percent, quotes)
    const cleanNumber = valStr
      .replace(/BLOQ!?/g, '')
      .replace(/FRAQ!?/g, '')
      .replace(/CRITICO!?/g, '')
      .replace(/CURA/g, '')
      .replace(/MP/g, '')
      .replace(/VENENO/g, '')
      .replace(/FOGO/g, '')
      .replace(/!/g, '')
      .replace(/\+/g, '')
      .replace(/[\[\]\(\)\%"']/g, '')
      .trim() || valStr;

    // Determine colors
    let mainColor = '#ffffff';
    let shadowColor = '#000000';
    let glowColor = 'rgba(255, 255, 255, 0.9)';
    let badgeText = '';
    let badgeBorderColor = '#eab308';
    let badgeBgColor = 'rgba(69, 26, 3, 0.85)';
    let badgeTextColor = '#fde047';

    if (isMiss) {
      mainColor = '#cbd5e1';
      shadowColor = '#0f172a';
      glowColor = 'rgba(203, 213, 225, 0.6)';
    } else if (isHeal) {
      mainColor = '#4ade80';
      shadowColor = '#14532d';
      glowColor = 'rgba(74, 222, 128, 1)';
    } else if (isMp) {
      mainColor = '#c084fc';
      shadowColor = '#4c1d95';
      glowColor = 'rgba(192, 132, 252, 1)';
    } else if (isCritical) {
      mainColor = '#fde047';
      shadowColor = '#78350f';
      glowColor = 'rgba(253, 224, 71, 1)';
      badgeText = '✦ CRITICO ✦';
      badgeBorderColor = '#fde047';
      badgeBgColor = 'rgba(120, 53, 15, 0.9)';
      badgeTextColor = '#fef08a';
    } else if (isWeakness) {
      mainColor = '#fb923c';
      shadowColor = '#7c2d12';
      glowColor = 'rgba(251, 146, 60, 1)';
      badgeText = '⚡ FRAQUEZA';
      badgeBorderColor = '#fb923c';
      badgeBgColor = 'rgba(124, 45, 18, 0.9)';
      badgeTextColor = '#fed7aa';
    } else if (isBlocked) {
      mainColor = '#cbd5e1';
      shadowColor = '#334155';
      glowColor = 'rgba(203, 213, 225, 0.6)';
      badgeText = '🛡 BLOQUEADO';
      badgeBorderColor = '#94a3b8';
      badgeBgColor = 'rgba(30, 41, 59, 0.9)';
      badgeTextColor = '#f1f5f9';
    } else if (isBurn) {
      mainColor = '#f87171';
      shadowColor = '#7f1d1d';
      glowColor = 'rgba(248, 113, 113, 1)';
      badgeText = 'FOGO';
      badgeBorderColor = '#ef4444';
      badgeBgColor = 'rgba(127, 29, 29, 0.9)';
      badgeTextColor = '#fee2e2';
    } else if (isPoison) {
      mainColor = '#c084fc';
      shadowColor = '#581c87';
      glowColor = 'rgba(192, 132, 252, 1)';
      badgeText = 'VENENO';
      badgeBorderColor = '#a855f7';
      badgeBgColor = 'rgba(88, 28, 135, 0.9)';
      badgeTextColor = '#f3e8ff';
    }

    // High resolution canvas for pixel perfection
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.imageSmoothingEnabled = false;

    const centerX = 192;
    const textY = badgeText ? 122 : 98;

    // Render Badge if applicable
    if (badgeText) {
      ctx.font = "bold 20px 'Final Fantasy VI SNESb', monospace";
      const badgeMetrics = ctx.measureText(badgeText);
      const bWidth = badgeMetrics.width + 24;
      const bHeight = 30;
      const bx = centerX - bWidth / 2;
      const by = 24;

      ctx.fillStyle = badgeBgColor;
      ctx.strokeStyle = badgeBorderColor;
      ctx.lineWidth = 2.5;

      // Rounded rect
      ctx.beginPath();
      ctx.roundRect(bx, by, bWidth, bHeight, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = badgeTextColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = '#000000';
      ctx.shadowBlur = 6;
      ctx.fillText(badgeText, centerX, by + bHeight / 2);
    }

    // Render Main Text with Heavy Dark Outline for Maximum Legibility
    const displayText = isMiss ? 'MISS' : isHeal ? `+${cleanNumber}` : cleanNumber;
    ctx.font = "bold 64px 'Final Fantasy VI SNESb', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // 1. Thick Outer Black Border (Contorno escuro espesso de 10px em volta de todo o numero)
    ctx.save();
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 12;
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;
    ctx.shadowColor = '#000000';
    ctx.shadowBlur = 10;
    ctx.strokeText(displayText, centerX, textY);
    ctx.strokeText(displayText, centerX, textY);
    ctx.restore();

    // 2. 8-direction Solid Black Fill Expansion (Garante preenchimento de contorno 100% opaco)
    ctx.fillStyle = '#000000';
    for (let dx = -3; dx <= 3; dx += 1.5) {
      for (let dy = -3; dy <= 3; dy += 1.5) {
        if (Math.hypot(dx, dy) >= 1.5) {
          ctx.fillText(displayText, centerX + dx, textY + dy);
        }
      }
    }

    // 3. FF6 Multi-layer 3D Extrusion Shadow (Extrusao de sombra pixelada para baixo)
    for (let s = 6; s >= 2; s--) {
      ctx.fillStyle = shadowColor;
      ctx.fillText(displayText, centerX, textY + s * 1.5);
    }

    // 4. Inner Dark Stroke for razor-sharp glyph definition
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.strokeText(displayText, centerX, textY);

    // 5. Main Colored Text with Intense Luminosity
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.fillStyle = mainColor;
    ctx.fillText(displayText, centerX, textY);
    ctx.fillText(displayText, centerX, textY);

    // 2. Sparkling Star Accents (✦ ★ ✦)
    const starColor = isHeal ? '#86efac' : isCritical ? '#fef08a' : isWeakness ? '#fed7aa' : '#ffffff';
    ctx.font = "bold 26px 'Final Fantasy VI SNESb', monospace";
    ctx.fillStyle = starColor;
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 8;
    ctx.fillText('✦', centerX - 95, textY - 25);
    ctx.fillText('★', centerX + 90, textY - 20);
    ctx.fillText('✦', centerX + 80, textY + 28);
    ctx.fillText('★', centerX - 85, textY + 25);

    // Create 3D Texture and Sprite
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.NearestFilter;
    texture.magFilter = THREE.NearestFilter;
    texture.generateMipmaps = false;

    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      transparent: true,
      opacity: 0,
      depthTest: false,   // CRITICAL: Superimposes over ANY 3D element!
      depthWrite: false,  // CRITICAL: Does not write to depth buffer
    });

    const sprite = new THREE.Sprite(spriteMat);
    sprite.renderOrder = 999999; // CRITICAL: Renders after all other meshes!

    const pos = gridToWorld(gridX, gridY);
    const startZ = pos.z + 42;
    sprite.position.set(pos.x, pos.y, startZ);

    const baseWidth = 84;
    const baseHeight = 42;
    sprite.scale.set(baseWidth * 0.4, baseHeight * 0.4, 1);

    boardGroup.add(sprite);

    let elapsed = 0;
    const duration = 1.15;

    animationsRef.current.push({
      update: (delta) => {
        elapsed += delta;
        const progress = Math.min(1, elapsed / duration);

        if (progress < 0.2) {
          // Rapid Pop up & scale burst
          const t = progress / 0.2;
          const curScale = THREE.MathUtils.lerp(0.4, 1.25, t);
          sprite.scale.set(baseWidth * curScale, baseHeight * curScale, 1);
          spriteMat.opacity = Math.min(1, t * 1.5);
          sprite.position.z = startZ + t * 30;
        } else if (progress < 0.65) {
          // Floating peak with gentle bounce
          const t = (progress - 0.2) / 0.45;
          const curScale = THREE.MathUtils.lerp(1.25, 1.0, t);
          sprite.scale.set(baseWidth * curScale, baseHeight * curScale, 1);
          spriteMat.opacity = 1;
          sprite.position.z = startZ + 30 + Math.sin(t * Math.PI) * 12 + t * 15;
        } else {
          // Smooth fade out rising upward
          const t = (progress - 0.65) / 0.35;
          spriteMat.opacity = Math.max(0, 1 - t);
          sprite.position.z = startZ + 57 + t * 18;
        }

        return progress >= 1;
      },
      cleanup: () => {
        boardGroup.remove(sprite);
        texture.dispose();
        spriteMat.dispose();
      }
    });
  };

  // Watch for new effects and trigger 3D WebGL animations
  useEffect(() => {
    if (!is3D) return;

    // Clean up handled IDs that are no longer in active effects
    const currentIds = new Set(effects.map(e => e.id));
    handledEffectsRef.current.forEach(id => {
      if (!currentIds.has(id)) {
        handledEffectsRef.current.delete(id);
      }
    });

    effects.forEach(eff => {
      if (handledEffectsRef.current.has(eff.id)) return;
      handledEffectsRef.current.add(eff.id);

      // 0. Damage Indicator (Hit) - 3D floating with FF6 Font & depth overlay
      if (eff.type === 'hit') {
        spawnDamageNumber3D(eff.x, eff.y, eff.value || '0', false);
      }
      // 1. Magic Spells & Special Techniques
      else if (eff.type === 'magic') {
        const kind = (eff.magicKind || '').toLowerCase();
        if (kind.includes('flare')) {
          spawnFireVFX(eff.x, eff.y, true);
        } else if (kind.includes('fogo') || kind.includes('brasa') || kind.includes('incendio') || kind.includes('fusao')) {
          spawnFireVFX(eff.x, eff.y, kind.includes('2') || kind.includes('fusao'));
        } else if (kind.includes('gelo') || kind.includes('nevasca') || kind.includes('geada') || kind.includes('blizzard')) {
          spawnIceVFX(eff.x, eff.y, kind.includes('nevasca') || kind.includes('gelo 2') || kind.includes('geada'));
        } else if (kind.includes('trovao') || kind.includes('trovoada') || kind.includes('relampago')) {
          spawnThunderVFX(eff.x, eff.y, kind.includes('trovao 2') || kind.includes('trovoada'));
        } else if (kind.includes('sismo') || kind.includes('terra')) {
          spawnEarthVFX(eff.x, eff.y);
        } else if (kind.includes('cometa') || kind.includes('meteoro') || kind.includes('apocalipse') || kind.includes('singularidade')) {
          spawnCometVFX(eff.x, eff.y);
        } else if (kind.includes('veneno') || kind.includes('bio') || kind.includes('poison')) {
          spawnVenomVFX(eff.x, eff.y);
        } else if (kind.includes('cura') || kind.includes('milagre') || kind.includes('remedio') || kind.includes('fade') || kind.includes('luz') || kind.includes('julgamento') || kind.includes('divina') || kind.includes('aura') || kind.includes('prece')) {
          spawnHolyLightVFX(eff.x, eff.y, true);
        } else if (kind.includes('escudo') || kind.includes('protetor') || kind.includes('baluarte')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0x3b82f6);
        } else if (kind.includes('furia')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0xef4444);
        } else if (kind.includes('pressa') || kind.includes('furacao')) {
          spawnBuffAuraVFX(eff.x, eff.y, 0x22d3ee);
        } else if (kind.includes('lentidao') || kind.includes('slow')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x3b82f6);
        } else if (kind.includes('sono') || kind.includes('sleep')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x818cf8);
        } else if (kind.includes('cegueira') || kind.includes('blind')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0x71717a);
        } else if (kind.includes('silencio') || kind.includes('silence')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0xf59e0b);
        } else if (kind.includes('desarmar') || kind.includes('break')) {
          spawnStatusDarkVFX(eff.x, eff.y, 0xf97316);
        } else if (kind.includes('corte') || kind.includes('golpe') || kind.includes('soco') || kind.includes('punho') || kind.includes('chute') || kind.includes('palma') || kind.includes('ki') || kind.includes('lamina') || kind.includes('assalto')) {
          spawnSlashVFX(eff.x, eff.y, true, 0xfacc15);
        } else if (kind.includes('sombrio') || kind.includes('sombras') || kind.includes('oculto') || kind.includes('caotico')) {
          spawnArcaneBurstVFX(eff.x, eff.y, 0xc084fc);
        } else {
          spawnArcaneBurstVFX(eff.x, eff.y, 0x38bdf8);
        }
      }
      // 2. Heal
      else if (eff.type === 'heal') {
        spawnHolyLightVFX(eff.x, eff.y, true);
        if (eff.value) {
          spawnDamageNumber3D(eff.x, eff.y, eff.value, true);
        }
      }
      // 3. Physical / Ranged / Skill Attack
      else if (eff.type === 'attack') {
        const isRanged = eff.attackKind === 'ranged';
        const isSkill = Boolean(eff.magicKind);
        if (isRanged) {
          spawnRangedProjectileVFX(
            eff.startX ?? eff.x,
            eff.startY ?? eff.y,
            eff.x,
            eff.y,
            isSkill ? 0x38bdf8 : 0xfde047
          );
        } else if (eff.attackKind === 'magic') {
          if (eff.startX !== undefined && eff.startY !== undefined && (eff.startX !== eff.x || eff.startY !== eff.y)) {
            spawnRangedProjectileVFX(eff.startX, eff.startY, eff.x, eff.y, 0xc084fc);
          } else {
            spawnSlashVFX(eff.x, eff.y, true, 0x38bdf8);
          }
        } else {
          spawnSlashVFX(eff.x, eff.y, isSkill);
        }
      }
      // 4. Shockwave
      else if (eff.type === 'shockwave') {
        spawnExplosionVFX(eff.x, eff.y, 0.7);
      }
      // 5. Normal Enemy Defeat Smoke
      else if (eff.type === 'smoke_puff') {
        spawnSmokePuffVFX(eff.x, eff.y);
      }
    });
  }, [effects, is3D]);

  // Watch for Boss Defeat Cinematic Explosions
  const bossExplosionsHandledRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    if (!is3D || !bossDefeatState) {
      bossExplosionsHandledRef.current.clear();
      return;
    }

    const { x, y, explosions } = bossDefeatState;
    explosions.forEach(exp => {
      if (bossExplosionsHandledRef.current.has(exp.id)) return;

      const timer = setTimeout(() => {
        bossExplosionsHandledRef.current.add(exp.id);
        const mult = exp.kind === 'huge' ? 1.6 : exp.kind === 'burst' ? 1.3 : 0.9;
        spawnExplosionVFX(x + (exp.xOffset / 56), y + (exp.yOffset / 56), mult);
      }, exp.delay / (combatSpeed === '2x' ? 2 : 1));

      return () => clearTimeout(timer);
    });
  }, [bossDefeatState, is3D, combatSpeed]);

  if (!is3D) return null;

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 pointer-events-none z-[190] overflow-hidden"
    />
  );
};
