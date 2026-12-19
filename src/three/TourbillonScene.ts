import * as THREE from 'three';

export interface WatchVisualConfig {
  alloyColor: string;
  alloyRoughness: number;
  alloyMetalness: number;
  dialColor: string;
  dialAccent: string;
  strapColor: string;
  strapStitch: string;
  strapRoughness: number;
}

export interface WatchPoseTarget {
  rotX: number;
  rotY: number;
  rotZ: number;
  posX: number;
  posY: number;
  camZ: number;
  explode: number; // 0 = assembled, 1 = fully exploded along Z
}

function createSunrayDialTexture(baseColor: string, accentColor: string, size = 1024): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const scale = size / 1024;
  ctx.scale(scale, scale);
  const cx = 512;
  const cy = 512;

  // Radial silk sunray gradient
  const grad = ctx.createRadialGradient(cx - 110, cy - 130, 30, cx, cy, 532);
  grad.addColorStop(0, '#FFFFFF');
  grad.addColorStop(0.28, baseColor);
  grad.addColorStop(1, baseColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle metallic sunray brush strokes radiating from center
  ctx.save();
  ctx.translate(cx, cy);
  const rays = size >= 1024 ? 360 : 180;
  for (let i = 0; i < rays; i++) {
    const angle = (i / rays) * Math.PI * 2;
    const alpha = 0.015 + 0.025 * Math.abs(Math.sin(angle * 2 + 0.5));
    ctx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha * 1.4})` : `rgba(120,88,52,${alpha})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 532, Math.sin(angle) * 532);
    ctx.stroke();
  }
  ctx.restore();

  // Concentric fine guilloche circles
  ctx.strokeStyle = 'rgba(138, 108, 66, 0.10)';
  ctx.lineWidth = 1;
  for (let r = 80; r <= 430; r += 16) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Outer minute railroad track (minuterie)
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(cx, cy, 444, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, 424, 0, Math.PI * 2);
  ctx.stroke();

  for (let m = 0; m < 60; m++) {
    const a = (m / 60) * Math.PI * 2 - Math.PI / 2;
    const isFive = m % 5 === 0;
    const r0 = isFive ? 416 : 426;
    const r1 = 444;
    ctx.lineWidth = isFive ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Brand typography engraved subtly at 12 o'clock
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = accentColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 36px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('SOLARIS', cx, cy - 178);
  ctx.font = '400 15px "Manrope", sans-serif';
  ctx.globalAlpha = 0.62;
  ctx.fillText('GENÈVE · AURUM 01', cx, cy - 142);

  // Subtle framing circle around tourbillon cutout at 6 o'clock (canvas +Y = down, world -Y)
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy + 186, 128, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createLeatherTexture(baseColor: string, stitchColor: string): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const w = 512;
  const h = 512;
  const cColor = document.createElement('canvas');
  cColor.width = w;
  cColor.height = h;
  const ctx = cColor.getContext('2d')!;

  const cBump = document.createElement('canvas');
  cBump.width = w;
  cBump.height = h;
  const bCtx = cBump.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#909090';
  bCtx.fillRect(0, 0, w, h);

  // Subtle natural alligator scale tiles
  const rows = 9;
  const cols = 4;
  const cellW = w / cols;
  const cellH = h / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitterX = Math.sin(r * 7.3 + c * 3.1) * 5;
      const jitterY = Math.cos(r * 4.7 + c * 5.9) * 3;
      const x = c * cellW + 5 + jitterX;
      const y = r * cellH + 4 + jitterY;
      const rw = cellW - 10;
      const rh = cellH - 8;

      ctx.strokeStyle = 'rgba(28, 16, 8, 0.24)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x, y, rw, rh);

      bCtx.fillStyle = '#D2D2D2';
      bCtx.fillRect(x + 2, y + 2, rw - 4, rh - 4);
      bCtx.strokeStyle = '#3A3A3A';
      bCtx.lineWidth = 4;
      bCtx.strokeRect(x, y, rw, rh);
    }
  }

  // Fine ivory saddle stitching along left and right strap edges
  ctx.strokeStyle = stitchColor;
  ctx.lineWidth = 4.5;
  ctx.setLineDash([14, 12]);
  ctx.beginPath();
  ctx.moveTo(34, 0);
  ctx.lineTo(34, h);
  ctx.moveTo(w - 34, 0);
  ctx.lineTo(w - 34, h);
  ctx.stroke();

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 2.2);

  const bumpMap = new THREE.CanvasTexture(cBump);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 2.2);

  return { map, bumpMap };
}

function createBrushedMetalBump(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const y = (i / 420) * size;
    const v = 112 + Math.floor(Math.sin(i * 19.7) * 18 + Math.cos(i * 7.3) * 12);
    ctx.strokeStyle = `rgb(${v},${v},${v})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createGearGeometry(
  innerR: number,
  outerR: number,
  teeth: number,
  toothDepth: number,
  thickness: number,
  detailed = true
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.22;
    const a2 = a0 + step * 0.42;
    const a3 = a0 + step * 0.68;
    const rBase = outerR - toothDepth;
    if (i === 0) shape.moveTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    else shape.lineTo(Math.cos(a0) * rBase, Math.sin(a0) * rBase);
    shape.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * rBase, Math.sin(a3) * rBase);
  }
  shape.closePath();

  if (innerR > 0.02) {
    const hole = new THREE.Path();
    hole.absarc(0, 0, innerR, 0, Math.PI * 2, true);
    shape.holes.push(hole);
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: detailed,
    bevelThickness: 0.008,
    bevelSize: 0.008,
    bevelSegments: detailed ? 2 : 1,
    curveSegments: detailed ? 20 : 10,
  });
  geo.center();
  return geo;
}

function createWarmStudioEnv(renderer: THREE.WebGLRenderer, darkMode: boolean): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(darkMode ? '#14100D' : '#EFE6DA');

  // Overhead sunlit porcelain softbox
  const softTop = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({
      color: darkMode ? new THREE.Color(3.2, 2.7, 2.1) : new THREE.Color(2.4, 2.25, 2.05),
      side: THREE.DoubleSide,
    })
  );
  softTop.position.set(0, 8.5, 2.5);
  softTop.rotation.x = Math.PI / 2;
  envScene.add(softTop);

  // Warm muted apricot-gold side key reflector
  const warmPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(13, 10),
    new THREE.MeshBasicMaterial({
      color: darkMode ? new THREE.Color(3.1, 1.85, 1.0) : new THREE.Color(2.3, 1.55, 0.98),
      side: THREE.DoubleSide,
    })
  );
  warmPanel.position.set(9, 2.5, 4);
  warmPanel.lookAt(0, 0, 0);
  envScene.add(warmPanel);

  // Crisp alabaster white rim strip on left for razor-sharp champagne-gold bevel speculars
  const coolStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 15),
    new THREE.MeshBasicMaterial({
      color: darkMode ? new THREE.Color(3.4, 3.25, 3.0) : new THREE.Color(2.6, 2.55, 2.45),
      side: THREE.DoubleSide,
    })
  );
  coolStrip.position.set(-9, 3, 5);
  coolStrip.lookAt(0, 0, 0);
  envScene.add(coolStrip);

  // Deep obsidian contrast ribbon to carve rich specular depth across brushed gold
  const contrastBar = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 3.2),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.04, 0.03), side: THREE.DoubleSide })
  );
  contrastBar.position.set(0, -1.6, 8.5);
  contrastBar.lookAt(0, 0, 0);
  envScene.add(contrastBar);

  // Soft warm gold bounce floor
  const floorPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(22, 22),
    new THREE.MeshBasicMaterial({
      color: darkMode ? new THREE.Color(0.75, 0.52, 0.30) : new THREE.Color(1.15, 0.92, 0.68),
      side: THREE.DoubleSide,
    })
  );
  floorPanel.position.set(0, -8, 0);
  floorPanel.rotation.x = -Math.PI / 2;
  envScene.add(floorPanel);

  const envRT = pmrem.fromScene(envScene, 0.03);
  pmrem.dispose();
  return envRT.texture;
}

export class TourbillonScene {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private envTex: THREE.Texture;

  private rootGroup: THREE.Group;
  private watchPivot: THREE.Group;

  // Explodable horizontal layers (along watch local Z)
  private layerBack: THREE.Group;
  private layerCase: THREE.Group;
  private layerMovement: THREE.Group;
  private layerDial: THREE.Group;
  private layerBezel: THREE.Group;
  private layerCrystal: THREE.Group;

  // Live animated horology parts
  private tourbillonCage!: THREE.Group;
  private balanceWheel!: THREE.Group;
  private gearMain!: THREE.Mesh;
  private gearMid!: THREE.Mesh;
  private gearEscape!: THREE.Mesh;
  private crownGroup!: THREE.Group;
  private crownHitMesh!: THREE.Mesh;
  private handHour!: THREE.Group;
  private handMinute!: THREE.Group;
  private handSecond!: THREE.Group;
  private dustPoints!: THREE.Points;

  // Swappable PBR materials
  private alloyMat!: THREE.MeshStandardMaterial;
  private alloyPolishedMat!: THREE.MeshStandardMaterial;
  private dialMat!: THREE.MeshStandardMaterial;
  private strapMat!: THREE.MeshStandardMaterial;
  private dialTex: THREE.CanvasTexture | null = null;
  private strapTexMap: THREE.CanvasTexture | null = null;
  private strapTexBump: THREE.CanvasTexture | null = null;

  // Motion & interaction state
  private target: WatchPoseTarget = {
    rotX: 0.14,
    rotY: -0.34,
    rotZ: -0.06,
    posX: 0,
    posY: 0,
    camZ: 6.2,
    explode: 0,
  };
  private current: WatchPoseTarget = { ...this.target };

  private pointerX = 0;
  private pointerY = 0;
  private dragRotX = 0;
  private dragRotY = 0;
  private smoothDragX = 0;
  private smoothDragY = 0;
  private dragVelX = 0;
  private dragVelY = 0;
  private isDragging = false;
  private isWindingCrown = false;
  private crownPull = 0;
  private crownSpin = 0;
  private crownSpinTarget = 0;
  private timeOffsetMinutes = 0;
  private smoothTimeMinutes = 0;
  private raycaster = new THREE.Raycaster();
  private pointerNdc = new THREE.Vector2();
  private lastDragX = 0;
  private lastDragY = 0;
  private allowDrag = false;
  private reducedMotion = false;

  private isMobile = false;

  private rafId = 0;
  private clock = new THREE.Clock();
  private resizeObserver: ResizeObserver;

  constructor(
    container: HTMLElement,
    initialConfig: WatchVisualConfig,
    allowDrag = false,
    darkMode = true
  ) {
    this.container = container;
    this.allowDrag = allowDrag;
    this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.isMobile = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;

    const width = Math.max(container.clientWidth, 300);
    const height = Math.max(container.clientHeight, 300);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.envTex = createWarmStudioEnv(this.renderer, darkMode);
    this.scene.environment = this.envTex;

    this.camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    this.camera.position.set(0, 0, this.current.camZ);

    // Balanced studio light rig for crisp 360° golden reflections on all devices
    const keyLight = new THREE.DirectionalLight('#FFF6EA', 2.5);
    keyLight.position.set(4.5, 6.5, 6.5);
    this.scene.add(keyLight);

    const frontFill = new THREE.DirectionalLight('#F9EBD9', 1.45);
    frontFill.position.set(-5.0, 2.5, 5.5);
    this.scene.add(frontFill);

    const amberRim = new THREE.DirectionalLight('#E8A068', 2.0);
    amberRim.position.set(-4.5, 2.0, -5.5);
    this.scene.add(amberRim);

    const fillLight = new THREE.HemisphereLight('#FDF8F0', '#C9A276', 1.0);
    this.scene.add(fillLight);

    this.rootGroup = new THREE.Group();
    this.watchPivot = new THREE.Group();
    this.rootGroup.add(this.watchPivot);
    this.scene.add(this.rootGroup);

    this.layerBack = new THREE.Group();
    this.layerCase = new THREE.Group();
    this.layerMovement = new THREE.Group();
    this.layerDial = new THREE.Group();
    this.layerBezel = new THREE.Group();
    this.layerCrystal = new THREE.Group();

    this.watchPivot.add(
      this.layerBack,
      this.layerCase,
      this.layerMovement,
      this.layerDial,
      this.layerBezel,
      this.layerCrystal
    );

    this.buildMaterials(initialConfig);
    this.buildWatchGeometry();
    this.buildAmbientDust();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(container);

    window.addEventListener('pointermove', this.onWindowPointerMove, { passive: true });
    if (allowDrag) {
      this.renderer.domElement.style.cursor = 'grab';
      this.renderer.domElement.style.touchAction = 'none';
      this.renderer.domElement.addEventListener('pointerdown', this.onPointerDown);
      window.addEventListener('pointerup', this.onPointerUp);
      window.addEventListener('pointercancel', this.onPointerUp);
    }

    this.animate();
  }

  private buildMaterials(cfg: WatchVisualConfig) {
    const brushBump = this.isMobile ? null : createBrushedMetalBump();

    this.alloyMat = this.isMobile
      ? new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.alloyColor),
          metalness: cfg.alloyMetalness,
          roughness: cfg.alloyRoughness,
          envMapIntensity: 1.45,
        })
      : new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(cfg.alloyColor),
          metalness: cfg.alloyMetalness,
          roughness: cfg.alloyRoughness,
          bumpMap: brushBump,
          bumpScale: 0.004,
          clearcoat: 0.35,
          clearcoatRoughness: 0.18,
          envMapIntensity: 1.35,
        });

    this.alloyPolishedMat = this.isMobile
      ? new THREE.MeshStandardMaterial({
          color: new THREE.Color(cfg.alloyColor),
          metalness: 0.98,
          roughness: Math.max(0.08, cfg.alloyRoughness - 0.1),
          envMapIntensity: 1.65,
        })
      : new THREE.MeshPhysicalMaterial({
          color: new THREE.Color(cfg.alloyColor),
          metalness: 0.98,
          roughness: Math.max(0.08, cfg.alloyRoughness - 0.1),
          clearcoat: 0.6,
          clearcoatRoughness: 0.08,
          envMapIntensity: 1.55,
        });

    this.dialTex = createSunrayDialTexture(cfg.dialColor, cfg.dialAccent, 1024);
    this.dialTex.anisotropy = this.isMobile ? 4 : 8;
    this.dialMat = new THREE.MeshStandardMaterial({
      map: this.dialTex,
      roughness: 0.36,
      metalness: 0.16,
      envMapIntensity: 1.05,
      side: THREE.FrontSide,
    });

    const leather = createLeatherTexture(cfg.strapColor, cfg.strapStitch);
    this.strapTexMap = leather.map;
    this.strapTexBump = leather.bumpMap;
    this.strapMat = new THREE.MeshStandardMaterial({
      map: this.strapTexMap,
      bumpMap: this.strapTexBump,
      bumpScale: 0.018,
      roughness: cfg.strapRoughness,
      metalness: 0.04,
      envMapIntensity: 0.65,
    });
  }

  private buildWatchGeometry() {
    const steelMat = new THREE.MeshStandardMaterial({
      color: '#EAE5DD',
      metalness: 0.95,
      roughness: 0.14,
      envMapIntensity: 1.4,
    });

    const brassGearMat = new THREE.MeshStandardMaterial({
      color: '#D9AE62',
      metalness: 0.94,
      roughness: 0.22,
      envMapIntensity: 1.45,
    });

    const amberGoldMat = new THREE.MeshStandardMaterial({
      color: '#CE814B',
      metalness: 0.94,
      roughness: 0.18,
      envMapIntensity: 1.5,
    });

    const rubyMat = new THREE.MeshStandardMaterial({
      color: '#B8382A',
      emissive: '#58120B',
      emissiveIntensity: 0.55,
      metalness: 0.15,
      roughness: 0.12,
      envMapIntensity: 1.4,
    });

    const movementPlateMat = new THREE.MeshStandardMaterial({
      color: '#C7A977',
      metalness: 0.84,
      roughness: 0.32,
      envMapIntensity: 1.2,
    });

    const recessDarkGoldMat = new THREE.MeshStandardMaterial({
      color: '#6E5332',
      metalness: 0.78,
      roughness: 0.42,
      envMapIntensity: 1.0,
    });

    // =========================================================================
    // LAYER 0: SOLID MACHINED CASEBACK + CLEAR SAPPHIRE WINDOW + GOLDEN ROTOR
    // =========================================================================
    const backProfile = [
      new THREE.Vector2(1.24, -0.38),
      new THREE.Vector2(1.56, -0.38),
      new THREE.Vector2(1.64, -0.32),
      new THREE.Vector2(1.64, -0.25),
      new THREE.Vector2(1.44, -0.24),
      new THREE.Vector2(1.24, -0.28),
      new THREE.Vector2(1.24, -0.38),
    ];
    const radialSegs = this.isMobile ? 64 : 84;
    const curveSegs = this.isMobile ? 48 : 64;

    const backBezelGeo = new THREE.LatheGeometry(backProfile, radialSegs);
    backBezelGeo.rotateX(Math.PI / 2);
    const backBezel = new THREE.Mesh(backBezelGeo, this.alloyMat);
    this.layerBack.add(backBezel);

    // 6 precision watchmaker caseback wrench notches around rear rim (desktop only to save mobile draw calls)
    if (!this.isMobile) {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const notch = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.04), this.alloyPolishedMat);
        notch.position.set(Math.cos(a) * 1.44, Math.sin(a) * 1.44, -0.385);
        notch.rotation.z = a;
        this.layerBack.add(notch);
      }
    }

    // Crystal-clear optical exhibition window (lightweight StandardMaterial on mobile, zero heavy clearcoat overdraw)
    const backGlassMat = this.isMobile
      ? new THREE.MeshStandardMaterial({
          color: '#FFF7EB',
          roughness: 0.08,
          metalness: 0.12,
          envMapIntensity: 1.8,
          transparent: true,
          opacity: 0.14,
          depthWrite: false,
          side: THREE.BackSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: '#FFF7EB',
          roughness: 0.03,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          reflectivity: 1.0,
          envMapIntensity: 2.1,
          transparent: true,
          opacity: 0.15,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
    const backGlass = new THREE.Mesh(new THREE.CircleGeometry(1.25, radialSegs), backGlassMat);
    backGlass.position.z = -0.36;
    this.layerBack.add(backGlass);

    // Clean solid concentric golden caseback medallion (no swinging rotor)
    const rearRingOuter = new THREE.Mesh(
      new THREE.TorusGeometry(0.92, 0.025, 12, radialSegs),
      this.alloyPolishedMat
    );
    rearRingOuter.position.z = -0.26;
    this.layerBack.add(rearRingOuter);

    const rearCenterHub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.26, 0.28, 0.07, 32),
      this.alloyPolishedMat
    );
    rearCenterHub.rotation.x = Math.PI / 2;
    rearCenterHub.position.z = -0.25;
    this.layerBack.add(rearCenterHub);

    // =========================================================================
    // LAYER 1: WATERTIGHT CLOSED SCULPTED CASE MIDDLE + LUGS + CROWN + STRAPS
    // =========================================================================
    const caseProfile = [
      new THREE.Vector2(1.44, -0.26),
      new THREE.Vector2(1.64, -0.24),
      new THREE.Vector2(1.69, -0.06),
      new THREE.Vector2(1.69, 0.10),
      new THREE.Vector2(1.65, 0.22),
      new THREE.Vector2(1.52, 0.26),
      new THREE.Vector2(1.44, 0.22),
      new THREE.Vector2(1.44, -0.26),
    ];
    const caseGeo = new THREE.LatheGeometry(caseProfile, radialSegs);
    caseGeo.rotateX(Math.PI / 2);
    const caseMesh = new THREE.Mesh(caseGeo, this.alloyMat);
    this.layerCase.add(caseMesh);

    // Sculpted 4 lugs
    const lugShape = new THREE.Shape();
    lugShape.moveTo(-0.18, 0);
    lugShape.quadraticCurveTo(-0.19, 0.45, -0.11, 0.86);
    lugShape.lineTo(0.11, 0.86);
    lugShape.quadraticCurveTo(0.19, 0.45, 0.18, 0);
    lugShape.closePath();

    const lugGeo = new THREE.ExtrudeGeometry(lugShape, {
      depth: 0.26,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.03,
      bevelSegments: this.isMobile ? 2 : 3,
      curveSegments: 16,
    });
    lugGeo.center();

    const lugPositions: [number, number, number][] = [
      [-0.86, 1.72, 0.15],
      [0.86, 1.72, -0.15],
      [-0.86, -1.72, Math.PI - 0.15],
      [0.86, -1.72, Math.PI + 0.15],
    ];
    for (const [lx, ly, rz] of lugPositions) {
      const lug = new THREE.Mesh(lugGeo, this.alloyPolishedMat);
      lug.position.set(lx, ly, -0.06);
      lug.rotation.z = rz;
      lug.rotation.x = ly > 0 ? 0.18 : -0.18;
      this.layerCase.add(lug);
    }

    // Interactive fluted winding crown at 3 o'clock + warm amber cabochon (drag to set watch time!)
    this.crownGroup = new THREE.Group();
    this.crownGroup.position.set(1.78, 0, 0.0);
    const crownTube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.24, 24), this.alloyMat);
    crownTube.rotation.z = Math.PI / 2;
    crownTube.position.x = -0.02;
    this.crownGroup.add(crownTube);

    const crownBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.23, 0.22, 32), this.alloyPolishedMat);
    crownBody.rotation.z = Math.PI / 2;
    crownBody.position.x = 0.09;
    this.crownGroup.add(crownBody);

    // Fluted ridges around crown
    const ridgeCount = this.isMobile ? 14 : 18;
    const ridgeGeo = new THREE.BoxGeometry(0.21, 0.024, 0.032);
    for (let i = 0; i < ridgeCount; i++) {
      const a = (i / ridgeCount) * Math.PI * 2;
      const ridge = new THREE.Mesh(ridgeGeo, this.alloyPolishedMat);
      ridge.position.set(0.09, Math.cos(a) * 0.24, Math.sin(a) * 0.24);
      ridge.rotation.x = a;
      this.crownGroup.add(ridge);
    }

    const cabochon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 16), amberGoldMat);
    cabochon.scale.set(0.45, 1, 1);
    cabochon.position.x = 0.20;
    this.crownGroup.add(cabochon);

    // Generous invisible hit collider so grabbing the winding crown on mouse & mobile is effortless
    this.crownHitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    this.crownHitMesh.position.set(0.10, 0, 0);
    this.crownGroup.add(this.crownHitMesh);
    this.layerCase.add(this.crownGroup);

    // Sculpted arched leather straps (upper & lower)
    const buildStrapHalf = (sign: 1 | -1) => {
      const strapGroup = new THREE.Group();
      const segs = this.isMobile ? 10 : 14;
      const strapLength = 2.45;
      for (let i = 0; i < segs; i++) {
        const t = i / (segs - 1);
        const segLen = strapLength / segs;
        const w = THREE.MathUtils.lerp(1.42, 1.12, t);
        const thickness = THREE.MathUtils.lerp(0.20, 0.13, t);
        const angle = t * 0.72;
        const y = sign * (1.64 + Math.sin(angle) * 2.15);
        const z = -0.14 - (1 - Math.cos(angle)) * 1.45;

        const seg = new THREE.Mesh(
          new THREE.BoxGeometry(w, segLen * 1.25, thickness),
          this.strapMat
        );
        seg.position.set(0, y, z);
        seg.rotation.x = sign * angle;
        strapGroup.add(seg);
      }

      // Gold spring bar between lugs
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.56, 16), this.alloyPolishedMat);
      pin.rotation.z = Math.PI / 2;
      pin.position.set(0, sign * 1.76, -0.14);
      strapGroup.add(pin);

      // Gold keeper loop on lower strap
      if (sign === -1) {
        const keeper = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 0.24), this.alloyMat);
        keeper.position.set(0, -2.55, -0.42);
        keeper.rotation.x = -0.32;
        strapGroup.add(keeper);
      }
      return strapGroup;
    };
    this.layerCase.add(buildStrapHalf(1));
    this.layerCase.add(buildStrapHalf(-1));

    // =========================================================================
    // LAYER 2: MECHANICAL MOVEMENT PLATE, GEARS, RUBY JEWELS & TOURBILLON CAGE
    // =========================================================================
    // Mainplate disc with open-heart aperture at 6 o'clock (y = -0.54)
    const plateShape = new THREE.Shape();
    plateShape.absarc(0, 0, 1.42, 0, Math.PI * 2, false);
    const tourbHole = new THREE.Path();
    tourbHole.absarc(0, -0.54, 0.38, 0, Math.PI * 2, true);
    plateShape.holes.push(tourbHole);

    const plateMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(plateShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.015,
        bevelSize: 0.015,
        bevelSegments: 2,
        curveSegments: curveSegs,
      }),
      movementPlateMat
    );
    plateMesh.position.z = -0.16;
    this.layerMovement.add(plateMesh);

    // Solid machined rear movement backplate closing the tourbillon aperture from behind (ZERO see-through hole!)
    const solidBackPlate = new THREE.Mesh(
      new THREE.CylinderGeometry(1.41, 1.41, 0.04, radialSegs),
      movementPlateMat
    );
    solidBackPlate.rotation.x = Math.PI / 2;
    solidBackPlate.position.z = -0.175;
    this.layerMovement.add(solidBackPlate);

    // Deep recessed bronze-gold chamber floor directly behind the spinning tourbillon so it contrasts crisply from the front
    const tourbFloor = new THREE.Mesh(
      new THREE.CircleGeometry(0.39, 36),
      recessDarkGoldMat
    );
    tourbFloor.position.set(0, -0.54, -0.145);
    this.layerMovement.add(tourbFloor);

    // Meshing precision golden gears
    this.gearMain = new THREE.Mesh(createGearGeometry(0.24, 0.62, 28, 0.06, 0.045, true), brassGearMat);
    this.gearMain.position.set(-0.34, 0.34, 0.01);
    this.layerMovement.add(this.gearMain);

    this.gearMid = new THREE.Mesh(createGearGeometry(0.16, 0.44, 22, 0.05, 0.042, true), amberGoldMat);
    this.gearMid.position.set(0.42, 0.26, 0.02);
    this.layerMovement.add(this.gearMid);

    this.gearEscape = new THREE.Mesh(createGearGeometry(0.12, 0.32, 16, 0.045, 0.038, true), steelMat);
    this.gearEscape.position.set(0.28, -0.22, 0.025);
    this.layerMovement.add(this.gearEscape);

    // Decorative ruby pivot jewels with golden chatons
    const jewelCoords: [number, number][] = [
      [-0.34, 0.34],
      [0.42, 0.26],
      [0.28, -0.22],
      [-0.58, -0.18],
      [0.0, 0.68],
    ];
    for (const [jx, jy] of jewelCoords) {
      const chaton = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 12, 24), this.alloyPolishedMat);
      chaton.position.set(jx, jy, 0.055);
      this.layerMovement.add(chaton);

      const ruby = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), rubyMat);
      ruby.scale.set(1, 1, 0.45);
      ruby.position.set(jx, jy, 0.058);
      this.layerMovement.add(ruby);
    }

    // HERO FLYING TOURBILLON CAGE at (0, -0.54, 0.03)
    this.tourbillonCage = new THREE.Group();
    this.tourbillonCage.position.set(0, -0.54, 0.04);

    // Outer carriage ring
    const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 16, 48), this.alloyPolishedMat);
    this.tourbillonCage.add(cageRing);

    // 3 filigree radial arms
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.32, 0.026), this.alloyPolishedMat);
      arm.position.set(Math.cos(a) * 0.16, Math.sin(a) * 0.16, 0.015);
      arm.rotation.z = a - Math.PI / 2;
      this.tourbillonCage.add(arm);
    }

    // Oscillating balance wheel inside cage
    this.balanceWheel = new THREE.Group();
    const balRim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 14, 42), amberGoldMat);
    this.balanceWheel.add(balRim);
    const balBar = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.026, 0.018), steelMat);
    this.balanceWheel.add(balBar);

    // Golden balance weights around rim (desktop only — saves 8 tiny draw calls on mobile!)
    if (!this.isMobile) {
      for (let w = 0; w < 8; w++) {
        const a = (w / 8) * Math.PI * 2;
        const screw = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 8), this.alloyPolishedMat);
        screw.position.set(Math.cos(a) * 0.26, Math.sin(a) * 0.26, 0);
        this.balanceWheel.add(screw);
      }
    }

    // Center ruby jewel of tourbillon
    const centerRuby = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), rubyMat);
    centerRuby.scale.set(1, 1, 0.5);
    centerRuby.position.z = 0.03;
    this.tourbillonCage.add(this.balanceWheel, centerRuby);
    this.layerMovement.add(this.tourbillonCage);

    // Sculpted arched bridge across tourbillon
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.065, 0.032), this.alloyPolishedMat);
    bridge.position.set(0, -0.54, 0.095);
    this.layerMovement.add(bridge);
    for (const sx of [-0.38, 0.38]) {
      const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.03, 14), steelMat);
      screw.rotation.x = Math.PI / 2;
      screw.position.set(sx, -0.54, 0.11);
      this.layerMovement.add(screw);
    }

    // =========================================================================
    // LAYER 3: IVORY SUNRAY DIAL + APPLIED GOLD BATONS + SWEEPING HANDS
    // =========================================================================
    const dialShape = new THREE.Shape();
    dialShape.absarc(0, 0, 1.44, 0, Math.PI * 2, false);
    const dialCutout = new THREE.Path();
    dialCutout.absarc(0, -0.54, 0.36, 0, Math.PI * 2, true);
    dialShape.holes.push(dialCutout);

    const dialGeo = new THREE.ShapeGeometry(dialShape, radialSegs);
    // Normalize UVs cleanly into [0..1] matching our 1024x1024 sunray dial texture
    const posAttr = dialGeo.attributes.position;
    const uvs = new Float32Array(posAttr.count * 2);
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      uvs[i * 2] = x / (1.44 * 2) + 0.5;
      uvs[i * 2 + 1] = y / (1.44 * 2) + 0.5;
    }
    dialGeo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

    // Solid 3D brushed gold dial backing plate (ensures rich metallic texture & thickness from EVERY 360° back/side angle!)
    const dialBacking = new THREE.Mesh(
      new THREE.ExtrudeGeometry(dialShape, {
        depth: 0.045,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.008,
        bevelSegments: 2,
        curveSegments: radialSegs,
      }),
      this.alloyMat
    );
    dialBacking.position.z = 0.092;
    this.layerDial.add(dialBacking);

    const dialMesh = new THREE.Mesh(dialGeo, this.dialMat);
    dialMesh.position.z = 0.146;
    this.layerDial.add(dialMesh);

    // Polished golden bezel frame around the 6 o'clock tourbillon aperture
    const apertureRing = new THREE.Mesh(new THREE.TorusGeometry(0.365, 0.026, 18, 64), this.alloyPolishedMat);
    apertureRing.position.set(0, -0.54, 0.155);
    this.layerDial.add(apertureRing);

    // Applied 3D faceted champagne-gold hour markers (skip 6 o'clock where tourbillon sits)
    for (let h = 0; h < 12; h++) {
      if (h === 6) continue;
      const angle = (h / 12) * Math.PI * 2;
      const r = 1.15;
      const isQuarter = h === 0 || h === 3 || h === 9;
      if (h === 0) {
        // Double signature baton at 12 o'clock
        for (const ox of [-0.048, 0.048]) {
          const baton = new THREE.Mesh(new THREE.BoxGeometry(0.046, 0.24, 0.042), this.alloyPolishedMat);
          baton.position.set(ox, r, 0.168);
          this.layerDial.add(baton);
        }
      } else {
        const baton = new THREE.Mesh(
          new THREE.BoxGeometry(isQuarter ? 0.056 : 0.036, isQuarter ? 0.22 : 0.17, 0.038),
          this.alloyPolishedMat
        );
        baton.position.set(Math.sin(angle) * r, Math.cos(angle) * r, 0.168);
        baton.rotation.z = -angle;
        this.layerDial.add(baton);
      }
    }

    // Solid thick closed inner slanted gold rehaut ring (zero single-sided culling!)
    const rehautProfile = [
      new THREE.Vector2(1.39, 0.14),
      new THREE.Vector2(1.46, 0.14),
      new THREE.Vector2(1.46, 0.27),
      new THREE.Vector2(1.42, 0.27),
      new THREE.Vector2(1.39, 0.14),
    ];
    const rehautGeo = new THREE.LatheGeometry(rehautProfile, radialSegs);
    rehautGeo.rotateX(Math.PI / 2);
    const rehaut = new THREE.Mesh(rehautGeo, this.alloyMat);
    this.layerDial.add(rehaut);

    // Sculpted Dauphine hands
    const makeDauphineHand = (length: number, width: number, mat: THREE.Material, zPos: number) => {
      const g = new THREE.Group();
      const s = new THREE.Shape();
      s.moveTo(0, -length * 0.18);
      s.lineTo(-width, 0);
      s.lineTo(0, length);
      s.lineTo(width, 0);
      s.closePath();
      const mesh = new THREE.Mesh(
        new THREE.ExtrudeGeometry(s, {
          depth: 0.018,
          bevelEnabled: true,
          bevelThickness: 0.008,
          bevelSize: 0.006,
          bevelSegments: 2,
        }),
        mat
      );
      mesh.position.z = zPos;
      g.add(mesh);
      return g;
    };

    this.handHour = makeDauphineHand(0.76, 0.068, this.alloyPolishedMat, 0.19);
    this.handMinute = makeDauphineHand(1.12, 0.052, this.alloyPolishedMat, 0.225);

    this.handSecond = new THREE.Group();
    const secShaft = new THREE.Mesh(new THREE.BoxGeometry(0.018, 1.38, 0.012), amberGoldMat);
    secShaft.position.set(0, 0.44, 0.258);
    const secCounter = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 24), amberGoldMat);
    secCounter.position.set(0, -0.24, 0.258);
    this.handSecond.add(secShaft, secCounter);

    const pinionCap = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.09, 24), this.alloyPolishedMat);
    pinionCap.rotation.x = Math.PI / 2;
    pinionCap.position.z = 0.23;

    this.layerDial.add(this.handHour, this.handMinute, this.handSecond, pinionCap);

    // =========================================================================
    // LAYER 4: STEPPED CHAMFERED BEZEL
    // =========================================================================
    const bezelProfile = [
      new THREE.Vector2(1.41, 0.20),
      new THREE.Vector2(1.66, 0.20),
      new THREE.Vector2(1.65, 0.29),
      new THREE.Vector2(1.56, 0.36),
      new THREE.Vector2(1.43, 0.34),
      new THREE.Vector2(1.41, 0.20),
    ];
    const bezelGeo = new THREE.LatheGeometry(bezelProfile, radialSegs);
    bezelGeo.rotateX(Math.PI / 2);
    const bezelMesh = new THREE.Mesh(bezelGeo, this.alloyPolishedMat);
    this.layerBezel.add(bezelMesh);

    // =========================================================================
    // LAYER 5: DOMED ANTI-REFLECTIVE SAPPHIRE CRYSTAL (CRYSTAL-CLEAR OPTICAL GLASS)
    // =========================================================================
    const domePts: THREE.Vector2[] = [];
    const domeSteps = this.isMobile ? 10 : 22;
    for (let i = 0; i <= domeSteps; i++) {
      const t = i / domeSteps;
      const r = t * 1.44;
      const y = 0.34 + Math.cos(t * Math.PI * 0.5) * 0.14;
      domePts.push(new THREE.Vector2(r, y));
    }
    const crystalGeo = new THREE.LatheGeometry(domePts, radialSegs);
    crystalGeo.rotateX(Math.PI / 2);
    const crystalMat = this.isMobile
      ? new THREE.MeshStandardMaterial({
          color: '#FFFDF8',
          roughness: 0.06,
          metalness: 0.12,
          envMapIntensity: 1.9,
          transparent: true,
          opacity: 0.15,
          depthWrite: false,
          side: THREE.FrontSide,
        })
      : new THREE.MeshPhysicalMaterial({
          color: '#FFFDF8',
          roughness: 0.02,
          metalness: 0.08,
          clearcoat: 1.0,
          clearcoatRoughness: 0.02,
          reflectivity: 1.0,
          envMapIntensity: 2.3,
          transparent: true,
          opacity: 0.16,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
    const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
    this.layerCrystal.add(crystalMesh);

    // Fine chamfered champagne-gold sapphire gasket rim so the floating lens reads sharply
    const crystalRim = new THREE.Mesh(
      new THREE.TorusGeometry(1.44, 0.024, this.isMobile ? 10 : 16, radialSegs),
      this.alloyPolishedMat
    );
    crystalRim.position.z = 0.34;
    this.layerCrystal.add(crystalRim);
  }

  private buildAmbientDust() {
    const count = this.isMobile ? 0 : 32;
    const positions = new Float32Array(Math.max(count, 1) * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3 + 0] = (Math.random() - 0.5) * 8.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6.5;
      positions[i * 3 + 2] = -1.5 - Math.random() * 3.0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: '#CFA163',
      size: 0.042,
      transparent: true,
      opacity: count > 0 ? 0.32 : 0.0,
      depthWrite: false,
    });
    this.dustPoints = new THREE.Points(geo, mat);
    this.dustPoints.visible = count > 0;
    this.scene.add(this.dustPoints);
  }

  public setDarkMode(darkMode: boolean) {
    const nextEnv = createWarmStudioEnv(this.renderer, darkMode);
    this.envTex.dispose();
    this.envTex = nextEnv;
    this.scene.environment = this.envTex;
  }

  public setPoseTarget(next: Partial<WatchPoseTarget>) {
    this.target = { ...this.target, ...next };
  }

  public updateConfig(cfg: WatchVisualConfig) {
    const c = new THREE.Color(cfg.alloyColor);
    this.alloyMat.color.copy(c);
    this.alloyMat.roughness = cfg.alloyRoughness;
    this.alloyMat.metalness = cfg.alloyMetalness;

    this.alloyPolishedMat.color.copy(c);
    this.alloyPolishedMat.roughness = Math.max(0.08, cfg.alloyRoughness - 0.1);

    if (this.dialTex) this.dialTex.dispose();
    this.dialTex = createSunrayDialTexture(cfg.dialColor, cfg.dialAccent, 1024);
    this.dialTex.anisotropy = this.isMobile ? 4 : 8;
    this.dialMat.map = this.dialTex;
    this.dialMat.needsUpdate = true;

    if (this.strapTexMap) this.strapTexMap.dispose();
    if (this.strapTexBump) this.strapTexBump.dispose();
    const leather = createLeatherTexture(cfg.strapColor, cfg.strapStitch);
    this.strapTexMap = leather.map;
    this.strapTexBump = leather.bumpMap;
    this.strapMat.map = this.strapTexMap;
    this.strapMat.bumpMap = this.strapTexBump;
    this.strapMat.roughness = cfg.strapRoughness;
    this.strapMat.needsUpdate = true;
  }

  public resetDrag() {
    this.dragRotX = 0;
    this.dragRotY = 0;
    this.dragVelX = 0;
    this.dragVelY = 0;
  }

  private isHitCrown(e: PointerEvent): boolean {
    if (!this.crownHitMesh) return false;
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    this.pointerNdc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -((e.clientY - rect.top) / rect.height) * 2 + 1
    );
    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    return this.raycaster.intersectObject(this.crownHitMesh, false).length > 0;
  }

  private onWindowPointerMove = (e: PointerEvent) => {
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = (e.clientY / window.innerHeight) * 2 - 1;
    this.pointerX = nx;
    this.pointerY = ny;

    if (this.isWindingCrown) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      const delta = Math.abs(dy) >= Math.abs(dx) ? -dy : dx;
      this.crownSpinTarget += delta * 0.075;
      this.timeOffsetMinutes += delta * 0.9;
      return;
    }

    if (this.isDragging) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.dragVelY = dx * 0.009;
      this.dragVelX = dy * 0.007;
      this.dragRotY += this.dragVelY;
      this.dragRotX = THREE.MathUtils.clamp(this.dragRotX + this.dragVelX, -0.85, 0.85);
    } else if (this.allowDrag && !this.isMobile) {
      this.renderer.domElement.style.cursor = this.isHitCrown(e) ? 'ns-resize' : 'grab';
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
    if (this.isHitCrown(e)) {
      this.isWindingCrown = true;
      this.renderer.domElement.style.cursor = 'ns-resize';
    } else {
      this.isDragging = true;
      this.renderer.domElement.style.cursor = 'grabbing';
    }
    try {
      this.renderer.domElement.setPointerCapture(e.pointerId);
    } catch {
      // Ignore if synthetic event
    }
  };

  private onPointerUp = () => {
    if (!this.isDragging && !this.isWindingCrown) return;
    this.isDragging = false;
    this.isWindingCrown = false;
    this.renderer.domElement.style.cursor = 'grab';
  };

  private handleResize() {
    const width = Math.max(this.container.clientWidth, 280);
    const height = Math.max(this.container.clientHeight, 280);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private animate = () => {
    this.rafId = requestAnimationFrame(this.animate);
    if (document.hidden) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const t = this.clock.elapsedTime;

    // Smooth spring-like interpolation toward scroll / chapter target
    const damp = this.reducedMotion ? 1.0 : 1 - Math.exp(-5.4 * dt);
    this.current.rotX = THREE.MathUtils.lerp(this.current.rotX, this.target.rotX, damp);
    this.current.rotY = THREE.MathUtils.lerp(this.current.rotY, this.target.rotY, damp);
    this.current.rotZ = THREE.MathUtils.lerp(this.current.rotZ, this.target.rotZ, damp);
    this.current.posX = THREE.MathUtils.lerp(this.current.posX, this.target.posX, damp);
    this.current.posY = THREE.MathUtils.lerp(this.current.posY, this.target.posY, damp);
    this.current.camZ = THREE.MathUtils.lerp(this.current.camZ, this.target.camZ, damp);
    this.current.explode = THREE.MathUtils.lerp(this.current.explode, this.target.explode, damp);

    // Smooth drag inertia + exponential smoothing for buttery mobile finger rotation
    if (!this.isDragging) {
      this.dragRotY += this.dragVelY;
      this.dragRotX = THREE.MathUtils.clamp(this.dragRotX + this.dragVelX, -0.85, 0.85);
      this.dragVelX *= Math.exp(-5.0 * dt);
      this.dragVelY *= Math.exp(-5.0 * dt);
    }
    const dragDamp = this.reducedMotion ? 1.0 : 1 - Math.exp(-14.0 * dt);
    this.smoothDragX = THREE.MathUtils.lerp(this.smoothDragX, this.dragRotX, dragDamp);
    this.smoothDragY = THREE.MathUtils.lerp(this.smoothDragY, this.dragRotY, dragDamp);

    const floatY = this.reducedMotion ? 0 : Math.sin(t * 1.15) * 0.065;
    const idleSwayY = this.reducedMotion ? 0 : Math.sin(t * 0.55) * 0.06;
    const hoverX = this.reducedMotion || this.allowDrag ? 0 : this.pointerY * 0.10;
    const hoverY = this.reducedMotion || this.allowDrag ? 0 : this.pointerX * 0.16;

    this.rootGroup.position.set(this.current.posX, this.current.posY + floatY, 0);
    this.watchPivot.rotation.set(
      this.current.rotX + hoverX + this.smoothDragX,
      this.current.rotY + hoverY + idleSwayY + this.smoothDragY,
      this.current.rotZ
    );
    this.camera.position.z = this.current.camZ;
    this.camera.lookAt(0, 0, 0);

    // Scroll-scrubbed horological layer separation along local Z
    const ex = this.current.explode;
    this.layerBack.position.z = -1.15 * ex;
    this.layerCase.position.z = -0.36 * ex;
    this.layerMovement.position.z = 0.20 * ex;
    this.layerDial.position.z = 0.78 * ex;
    this.layerBezel.position.z = 1.32 * ex;
    this.layerCrystal.position.z = 1.84 * ex;

    // Smooth crown pull-out, spin, and interactive time setting
    const crownDamp = this.reducedMotion ? 1.0 : 1 - Math.exp(-12.0 * dt);
    const targetPull = this.isWindingCrown ? 0.085 : 0.0;
    this.crownPull = THREE.MathUtils.lerp(this.crownPull, targetPull, crownDamp);
    this.crownSpin = THREE.MathUtils.lerp(this.crownSpin, this.crownSpinTarget, crownDamp);
    this.smoothTimeMinutes = THREE.MathUtils.lerp(this.smoothTimeMinutes, this.timeOffsetMinutes, crownDamp);

    if (this.crownGroup) {
      this.crownGroup.position.x = 1.78 + this.crownPull;
      this.crownGroup.rotation.x = this.crownSpin;
    }

    // Live mechanical horology animation (gears also spin in sync when winding crown!)
    const windGearBoost = this.smoothTimeMinutes * 0.14;
    if (!this.reducedMotion) {
      this.tourbillonCage.rotation.z = -t * 0.48;
      this.balanceWheel.rotation.z = Math.sin(t * 12.5) * 0.65;
      this.gearMain.rotation.z = t * 0.22 - windGearBoost;
      this.gearMid.rotation.z = -t * 0.34 + windGearBoost * 1.6;
      this.gearEscape.rotation.z = t * 0.62 - windGearBoost * 2.2;
      if (this.dustPoints.visible) {
        this.dustPoints.rotation.y = t * 0.03;
        this.dustPoints.position.y = Math.sin(t * 0.4) * 0.12;
      }
    }

    // Classic 10:10 presentation time + interactive crown adjustment + live sweeping second hand
    const totalMinutes = 10 * 60 + 10 + this.smoothTimeMinutes + t / 60;
    const sec = ((t % 60) + 60) % 60;
    this.handHour.rotation.z = -(((totalMinutes / 60) % 12) / 12) * Math.PI * 2;
    this.handMinute.rotation.z = -((totalMinutes % 60) / 60) * Math.PI * 2;
    this.handSecond.rotation.z = -(sec / 60) * Math.PI * 2;

    this.renderer.render(this.scene, this.camera);
  };

  public dispose() {
    cancelAnimationFrame(this.rafId);
    this.resizeObserver.disconnect();
    window.removeEventListener('pointermove', this.onWindowPointerMove);
    if (this.allowDrag) {
      this.renderer.domElement.removeEventListener('pointerdown', this.onPointerDown);
      window.removeEventListener('pointerup', this.onPointerUp);
      window.removeEventListener('pointercancel', this.onPointerUp);
    }
    this.envTex.dispose();
    if (this.dialTex) this.dialTex.dispose();
    if (this.strapTexMap) this.strapTexMap.dispose();
    if (this.strapTexBump) this.strapTexBump.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
