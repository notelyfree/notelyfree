import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Boxes, Eraser, Plus, RotateCcw, Save } from 'lucide-react';

interface Block {
  x: number;
  y: number;
  z: number;
  c: number;
}

interface PaletteEntry {
  name: string;
  top: string;
  side: string;
  bottom: string;
  accent: string;
  style: 'grass' | 'dirt' | 'stone' | 'sand' | 'wood' | 'leaf' | 'water' | 'brick' | 'snow' | 'glow';
  swatch: string;
}

const WORLD_KEY = 'notely.voxel.world';
const MIN_XZ = -10;
const MAX_XZ = 10;
const MIN_Y = -2;
const MAX_Y = 12;

const PALETTE: PaletteEntry[] = [
  { name: 'Grass', top: '#83d267', side: '#8c6643', bottom: '#79573a', accent: '#5f9f49', style: 'grass', swatch: '#83d267' },
  { name: 'Dirt', top: '#a1744d', side: '#966943', bottom: '#805738', accent: '#6d4c30', style: 'dirt', swatch: '#a1744d' },
  { name: 'Stone', top: '#8b939e', side: '#7f8791', bottom: '#6f7680', accent: '#606872', style: 'stone', swatch: '#8b939e' },
  { name: 'Sand', top: '#e7d5a2', side: '#ddc994', bottom: '#cbb782', accent: '#bfa975', style: 'sand', swatch: '#e7d5a2' },
  { name: 'Wood', top: '#b78957', side: '#7f552f', bottom: '#6f4929', accent: '#5e3d23', style: 'wood', swatch: '#8e6037' },
  { name: 'Leaf', top: '#62b95b', side: '#4b9b48', bottom: '#3b7d3a', accent: '#2d652f', style: 'leaf', swatch: '#62b95b' },
  { name: 'Water', top: '#55bde8', side: '#3a9dcb', bottom: '#2d82ab', accent: '#87def5', style: 'water', swatch: '#55bde8' },
  { name: 'Brick', top: '#c96c5f', side: '#b35b50', bottom: '#984a42', accent: '#7c3934', style: 'brick', swatch: '#c96c5f' },
  { name: 'Snow', top: '#eef7f8', side: '#dce9ed', bottom: '#c6d5da', accent: '#b5c9cf', style: 'snow', swatch: '#eef7f8' },
  { name: 'Glow', top: '#d7ff73', side: '#b8e74b', bottom: '#93c12e', accent: '#f2ffb8', style: 'glow', swatch: '#c9ff4d' },
];

const blockKey = (x: number, y: number, z: number) => `${x},${y},${z}`;

function block(x: number, y: number, z: number, c: number): Block {
  return { x, y, z, c };
}

function createDefaultWorld(): Block[] {
  const world = new Map<string, Block>();
  const put = (x: number, y: number, z: number, c: number) => {
    world.set(blockKey(x, y, z), block(x, y, z, c));
  };

  for (let x = -8; x <= 8; x += 1) {
    for (let z = -8; z <= 8; z += 1) {
      const edge = Math.max(Math.abs(x), Math.abs(z));
      if (edge === 8 && Math.abs(x) !== Math.abs(z) && (x + z) % 5 === 0) continue;
      const pond = x >= 3 && x <= 5 && z >= -5 && z <= -3;
      const sandRing = x >= 2 && x <= 6 && z >= -6 && z <= -2;
      const hill = x >= 4 && x <= 5 && z >= 4 && z <= 5;

      put(x, -2, z, 2);
      put(x, -1, z, pond ? 1 : 1);
      if (pond) put(x, 0, z, 6);
      else if (sandRing) put(x, 0, z, 3);
      else put(x, 0, z, 0);
      if (hill) put(x, 1, z, 0);
    }
  }

  for (let y = 1; y <= 3; y += 1) put(-4, y, -4, 4);
  for (let x = -6; x <= -2; x += 1) {
    for (let z = -6; z <= -2; z += 1) {
      if (Math.abs(x + 4) + Math.abs(z + 4) <= 3) put(x, 4, z, 5);
    }
  }
  for (let x = -5; x <= -3; x += 1) {
    for (let z = -5; z <= -3; z += 1) {
      if (x === -4 && z === -4) continue;
      put(x, 3, z, 5);
    }
  }

  put(2, 1, 2, 9);
  put(-1, 1, 4, 9);
  put(6, 1, 3, 8);
  put(6, 2, 3, 8);

  return Array.from(world.values());
}

function readSavedWorld(): Block[] | null {
  try {
    const raw = window.localStorage.getItem(WORLD_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed) || parsed.length === 0 || parsed.length > 4000) return null;
    const blocks = parsed.filter(
      (entry): entry is Block =>
        typeof entry === 'object' &&
        entry !== null &&
        Number.isInteger((entry as Block).x) &&
        Number.isInteger((entry as Block).y) &&
        Number.isInteger((entry as Block).z) &&
        Number.isInteger((entry as Block).c) &&
        (entry as Block).c >= 0 &&
        (entry as Block).c < PALETTE.length,
    );
    if (blocks.length === 0) return null;
    const unique = new Map<string, Block>();
    blocks.forEach((item) => unique.set(blockKey(item.x, item.y, item.z), item));
    return Array.from(unique.values());
  } catch {
    return null;
  }
}

function makeTexture(base: string, accent: string, style: PaletteEntry['style'], face: 'top' | 'side' | 'bottom'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 32;
  canvas.height = 32;
  const context = canvas.getContext('2d');
  if (!context) return new THREE.CanvasTexture(canvas);

  context.fillStyle = base;
  context.fillRect(0, 0, 32, 32);

  const seed = style.charCodeAt(0) + face.charCodeAt(0);
  const pseudo = (index: number) => ((index * 73 + seed * 17) % 31) / 31;

  for (let index = 0; index < 42; index += 1) {
    const x = Math.floor(pseudo(index) * 30) + 1;
    const y = Math.floor(pseudo(index + 7) * 30) + 1;
    context.fillStyle = index % 3 === 0 ? accent : base;
    context.globalAlpha = index % 3 === 0 ? 0.35 : 0.18;
    context.fillRect(x, y, 2, 2);
  }
  context.globalAlpha = 1;

  if (style === 'grass' && face === 'side') {
    context.fillStyle = '#6eb353';
    context.fillRect(0, 0, 32, 8);
    for (let x = 0; x < 32; x += 4) {
      context.fillStyle = x % 8 === 0 ? '#83c968' : '#5c9d48';
      context.fillRect(x, 5 + (x % 3), 4, 4);
    }
  }

  if (style === 'grass' && face === 'top') {
    context.fillStyle = '#5d9f48';
    for (let index = 0; index < 16; index += 1) {
      const x = Math.floor(pseudo(index + 14) * 28) + 2;
      const y = Math.floor(pseudo(index + 21) * 28) + 2;
      context.fillRect(x, y, 2, 3);
    }
  }

  if (style === 'wood' && face === 'side') {
    context.strokeStyle = '#5b3b22';
    context.lineWidth = 2;
    for (let x = 6; x < 32; x += 9) {
      context.beginPath();
      context.moveTo(x, 0);
      context.lineTo(x + 2, 32);
      context.stroke();
    }
  }

  if (style === 'wood' && face === 'top') {
    context.strokeStyle = '#80522f';
    context.lineWidth = 2;
    [5, 10, 15].forEach((inset) => context.strokeRect(inset, inset, 32 - inset * 2, 32 - inset * 2));
  }

  if (style === 'brick') {
    context.strokeStyle = '#7e3e36';
    context.lineWidth = 2;
    for (let y = 0; y <= 32; y += 11) {
      context.beginPath();
      context.moveTo(0, y);
      context.lineTo(32, y);
      context.stroke();
    }
    for (let row = 0; row < 3; row += 1) {
      const offset = row % 2 === 0 ? 0 : 8;
      for (let x = offset; x <= 32; x += 16) {
        context.beginPath();
        context.moveTo(x, row * 11);
        context.lineTo(x, row * 11 + 11);
        context.stroke();
      }
    }
  }

  if (style === 'water' && face === 'top') {
    context.strokeStyle = '#a6ebff';
    context.globalAlpha = 0.5;
    context.lineWidth = 2;
    for (let y = 6; y < 32; y += 9) {
      context.beginPath();
      context.moveTo(0, y);
      context.bezierCurveTo(8, y - 3, 12, y + 3, 20, y);
      context.bezierCurveTo(26, y - 2, 29, y + 1, 32, y);
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  if (style === 'glow') {
    context.fillStyle = '#f5ffc4';
    for (let index = 0; index < 9; index += 1) {
      context.fillRect(3 + index * 3, 4 + ((index * 7) % 23), 2, 2);
    }
  }

  context.strokeStyle = 'rgba(15, 24, 17, 0.34)';
  context.lineWidth = 2;
  context.strokeRect(1, 1, 30, 30);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestMipmapNearestFilter;
  texture.needsUpdate = true;
  return texture;
}

export default function VoxelSandbox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [initialWorld] = useState<Block[]>(() => readSavedWorld() ?? createDefaultWorld());
  const worldRef = useRef<Block[]>(initialWorld);
  const [selectedColor, setSelectedColor] = useState(0);
  const [mode, setMode] = useState<'build' | 'erase'>('build');
  const [blockCount, setBlockCount] = useState(initialWorld.length);
  const [savedLabel, setSavedLabel] = useState(readSavedWorld() ? 'Loaded from this device' : 'New local world');
  const [confirmReset, setConfirmReset] = useState(false);
  const modeRef = useRef(mode);
  const colorRef = useRef(selectedColor);
  const saveNowRef = useRef<() => void>(() => undefined);
  const resetWorldRef = useRef<() => void>(() => undefined);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    colorRef.current = selectedColor;
  }, [selectedColor]);

  useEffect(() => {
    if (!confirmReset) return;
    const timer = window.setTimeout(() => setConfirmReset(false), 2800);
    return () => window.clearTimeout(timer);
  }, [confirmReset]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#0b1220');
    scene.fog = new THREE.FogExp2('#0b1220', 0.018);

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);
    camera.position.set(18, 16, 22);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 500);
    renderer.domElement.className = 'voxel-canvas';
    renderer.domElement.setAttribute('aria-label', 'Interactive 3D block world');
    renderer.domElement.setAttribute('role', 'img');
    renderer.domElement.tabIndex = 0;
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.8, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = false;
    controls.minDistance = 8;
    controls.maxDistance = 38;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.rotateSpeed = 0.8;
    controls.zoomSpeed = 0.85;

    const ambient = new THREE.HemisphereLight(0xc8e8ff, 0x3c2c20, 1.75);
    scene.add(ambient);
    const sunlight = new THREE.DirectionalLight(0xffe2b4, 2.4);
    sunlight.position.set(12, 22, 8);
    scene.add(sunlight);
    const rim = new THREE.DirectionalLight(0x5ee7ff, 0.85);
    rim.position.set(-16, 8, -14);
    scene.add(rim);

    const starsGeometry = new THREE.BufferGeometry();
    const starPositions: number[] = [];
    for (let index = 0; index < 150; index += 1) {
      const angle = (index * 2.39996) % (Math.PI * 2);
      const radius = 20 + (index % 9) * 2.2;
      starPositions.push(Math.cos(angle) * radius, 10 + (index % 8) * 2.1, Math.sin(angle) * radius);
    }
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(
      starsGeometry,
      new THREE.PointsMaterial({ color: 0xc9ff4d, size: 0.12, transparent: true, opacity: 0.7, sizeAttenuation: true }),
    );
    scene.add(stars);

    const grid = new THREE.GridHelper(28, 28, 0x284637, 0x18261f);
    grid.position.y = -2.52;
    scene.add(grid);

    const cloudMaterial = new THREE.MeshBasicMaterial({ color: 0xd8efff, transparent: true, opacity: 0.16 });
    const cloudGeometry = new THREE.BoxGeometry(1, 1, 1);
    const clouds = new THREE.Group();
    [
      [-9, 9, -4, 4, 1, 2],
      [7, 10, -8, 3, 1, 2],
      [8, 8, 7, 5, 1, 1.5],
      [-11, 7, 8, 3, 1, 1],
    ].forEach(([x, y, z, width, height, depth]) => {
      const cloud = new THREE.Mesh(cloudGeometry, cloudMaterial);
      cloud.position.set(x, y, z);
      cloud.scale.set(width, height, depth);
      clouds.add(cloud);
    });
    scene.add(clouds);

    const blockGeometry = new THREE.BoxGeometry(0.98, 0.98, 0.98);
    const textureCache = new Map<string, THREE.CanvasTexture>();
    const materials = PALETTE.map((entry) => {
      const make = (face: 'top' | 'side' | 'bottom', base: string) => {
        const key = `${entry.style}-${face}-${base}`;
        if (!textureCache.has(key)) textureCache.set(key, makeTexture(base, entry.accent, entry.style, face));
        return new THREE.MeshLambertMaterial({
          map: textureCache.get(key),
          emissive: entry.style === 'glow' ? new THREE.Color('#7d9d20') : new THREE.Color('#000000'),
          emissiveIntensity: entry.style === 'glow' ? 0.45 : 0,
        });
      };
      const top = make('top', entry.top);
      const side = make('side', entry.side);
      const bottom = make('bottom', entry.bottom);
      return [side, side, top, bottom, side, side] as THREE.Material[];
    });

    const worldGroup = new THREE.Group();
    scene.add(worldGroup);
    let raycastMeshes: THREE.InstancedMesh[] = [];

    const outlineMaterial = new THREE.MeshBasicMaterial({
      color: 0xc9ff4d,
      wireframe: true,
      transparent: true,
      opacity: 0.9,
      depthTest: false,
    });
    const outline = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 1.05), outlineMaterial);
    outline.visible = false;
    outline.renderOrder = 999;
    scene.add(outline);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const pointerDown = { x: 0, y: 0, button: 0, active: false };
    let saveTimer: number | undefined;

    const saveNow = () => {
      try {
        window.localStorage.setItem(WORLD_KEY, JSON.stringify(worldRef.current));
        setSavedLabel('Saved just now');
      } catch {
        setSavedLabel('Could not save');
      }
    };

    const scheduleSave = () => {
      setSavedLabel('Saving…');
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(saveNow, 420);
    };

    const rebuildWorld = () => {
      raycastMeshes.forEach((mesh) => mesh.dispose());
      worldGroup.clear();
      raycastMeshes = [];
      const byColor = new Map<number, Block[]>();
      worldRef.current.forEach((item) => {
        const list = byColor.get(item.c) ?? [];
        list.push(item);
        byColor.set(item.c, list);
      });

      const matrix = new THREE.Matrix4();
      byColor.forEach((blocks, colorIndex) => {
        const mesh = new THREE.InstancedMesh(blockGeometry, materials[colorIndex] ?? materials[0], blocks.length);
        blocks.forEach((item, index) => {
          matrix.makeTranslation(item.x, item.y, item.z);
          mesh.setMatrixAt(index, matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
        mesh.userData.blocks = blocks;
        mesh.frustumCulled = false;
        worldGroup.add(mesh);
        raycastMeshes.push(mesh);
      });

      setBlockCount(worldRef.current.length);
    };

    const commitWorld = (next: Block[]) => {
      worldRef.current = next;
      rebuildWorld();
      scheduleSave();
    };

    const updateHover = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastMeshes, false);
      const hit = hits[0];
      if (!hit || hit.instanceId === undefined) {
        outline.visible = false;
        return;
      }
      const blocks = hit.object.userData.blocks as Block[];
      const target = blocks[hit.instanceId];
      if (!target) {
        outline.visible = false;
        return;
      }
      outline.position.set(target.x, target.y, target.z);
      outline.visible = true;
      outlineMaterial.color.set(modeRef.current === 'erase' ? '#ff4aa2' : '#c9ff4d');
    };

    const modifyWorld = (event: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(raycastMeshes, false);
      const hit = hits[0];
      if (!hit || hit.instanceId === undefined) return;

      const blocks = hit.object.userData.blocks as Block[];
      const target = blocks[hit.instanceId];
      if (!target) return;

      const shouldErase = modeRef.current === 'erase' || event.button === 2 || event.shiftKey;
      if (shouldErase) {
        const key = blockKey(target.x, target.y, target.z);
        const next = worldRef.current.filter((item) => blockKey(item.x, item.y, item.z) !== key);
        commitWorld(next);
        outline.visible = false;
        return;
      }

      const normal = hit.face?.normal;
      if (!normal) return;
      const nextPosition = {
        x: target.x + Math.round(normal.x),
        y: target.y + Math.round(normal.y),
        z: target.z + Math.round(normal.z),
      };
      if (
        nextPosition.x < MIN_XZ ||
        nextPosition.x > MAX_XZ ||
        nextPosition.z < MIN_XZ ||
        nextPosition.z > MAX_XZ ||
        nextPosition.y < MIN_Y ||
        nextPosition.y > MAX_Y
      ) {
        return;
      }
      if (worldRef.current.some((item) => item.x === nextPosition.x && item.y === nextPosition.y && item.z === nextPosition.z)) return;
      commitWorld([...worldRef.current, { ...nextPosition, c: colorRef.current }]);
      outline.position.set(nextPosition.x, nextPosition.y, nextPosition.z);
      outline.visible = true;
    };

    const onPointerDown = (event: PointerEvent) => {
      pointerDown.x = event.clientX;
      pointerDown.y = event.clientY;
      pointerDown.button = event.button;
      pointerDown.active = true;
      renderer.domElement.setPointerCapture(event.pointerId);
      updateHover(event);
    };

    const onPointerMove = (event: PointerEvent) => {
      updateHover(event);
    };

    const onPointerUp = (event: PointerEvent) => {
      if (!pointerDown.active) return;
      const dx = event.clientX - pointerDown.x;
      const dy = event.clientY - pointerDown.y;
      pointerDown.active = false;
      if (Math.hypot(dx, dy) < 7) modifyWorld(event);
      updateHover(event);
    };

    const onPointerLeave = () => {
      outline.visible = false;
    };

    const onContextMenu = (event: MouseEvent) => {
      event.preventDefault();
    };

    const onResize = () => {
      const width = container.clientWidth || 800;
      const height = container.clientHeight || 500;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('pointerleave', onPointerLeave);
    renderer.domElement.addEventListener('contextmenu', onContextMenu);

    rebuildWorld();
    saveNowRef.current = saveNow;
    resetWorldRef.current = () => {
      commitWorld(createDefaultWorld());
      setSavedLabel('World reset');
    };

    let animationFrame = 0;
    const animate = (time: number) => {
      const seconds = time / 1000;
      clouds.position.x = Math.sin(seconds * 0.04) * 1.3;
      clouds.position.z = Math.cos(seconds * 0.03) * 0.8;
      stars.rotation.y = seconds * 0.006;
      const pulse = 1 + Math.sin(seconds * 4) * 0.06;
      outline.scale.setScalar(pulse);
      controls.update();
      renderer.render(scene, camera);
      animationFrame = window.requestAnimationFrame(animate);
    };
    animationFrame = window.requestAnimationFrame(animate);

    return () => {
      if (saveTimer) window.clearTimeout(saveTimer);
      window.cancelAnimationFrame(animationFrame);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      controls.dispose();
      raycastMeshes.forEach((mesh) => mesh.dispose());
      blockGeometry.dispose();
      materials.flat().forEach((material) => material.dispose());
      textureCache.forEach((texture) => texture.dispose());
      cloudGeometry.dispose();
      cloudMaterial.dispose();
      starsGeometry.dispose();
      stars.material.dispose();
      outline.geometry.dispose();
      outlineMaterial.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) container.removeChild(renderer.domElement);
    };
  }, [initialWorld]);

  return (
    <div className="voxel-game">
      <div className="voxel-canvas-wrap" ref={containerRef} />

      <div className="voxel-hud">
        <div className="voxel-hud__top">
          <div>
            <span className="voxel-eyebrow">BLOCKWORLD / LOCAL SAVE</span>
            <strong>{blockCount.toLocaleString()} blocks</strong>
          </div>
          <span className="voxel-save-label">{savedLabel}</span>
        </div>

        <div className="voxel-toolbar">
          <div className="voxel-mode-tabs">
            <button type="button" className={mode === 'build' ? 'is-active' : ''} onClick={() => setMode('build')}>
              <Plus size={14} /> Build
            </button>
            <button type="button" className={mode === 'erase' ? 'is-active' : ''} onClick={() => setMode('erase')}>
              <Eraser size={14} /> Erase
            </button>
          </div>

          <div className="voxel-actions">
            <button type="button" onClick={() => saveNowRef.current()} aria-label="Save world">
              <Save size={14} /> <span>Save</span>
            </button>
            <button
              type="button"
              className={confirmReset ? 'is-confirming' : ''}
              onClick={() => {
                if (confirmReset) {
                  resetWorldRef.current();
                  setConfirmReset(false);
                } else {
                  setConfirmReset(true);
                }
              }}
              aria-label="Reset world"
            >
              {confirmReset ? <span>Confirm?</span> : <><RotateCcw size={14} /> <span>Reset</span></>}
            </button>
          </div>
        </div>

        <div className="voxel-palette" aria-label="Block palette">
          {PALETTE.map((entry, index) => (
            <button
              type="button"
              key={entry.name}
              className={selectedColor === index ? 'is-active' : ''}
              style={{ '--swatch': entry.swatch } as React.CSSProperties}
              onClick={() => {
                setSelectedColor(index);
                setMode('build');
              }}
              aria-label={`${entry.name} block`}
              title={entry.name}
            />
          ))}
        </div>

        <div className="voxel-hud__foot">
          <Boxes size={14} />
          <span>Drag to orbit · scroll or pinch to zoom · click to place · shift-click / right-click to erase</span>
        </div>
      </div>

      <div className="voxel-corner-label">ISLAND 01 / SEED 0824</div>
    </div>
  );
}
