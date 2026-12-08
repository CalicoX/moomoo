import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import {
  DepthOfFieldEffect,
  EffectComposer,
  EffectPass,
  RenderPass,
} from "postprocessing";

import {
  createBlankScreenMaterial,
  createScreenShaderMaterial,
  findScreenMesh,
  prepareScreenTexture,
  resolveScreenUv,
} from "./screen-material";

const MODEL_URL = "/devices/iphone-17-pro.glb";
const SCREEN_URL = "/devices/screens/total-assets.png";
const SCREEN_MATERIAL_NAME = "OLED";

/* Cache the parsed GLB + screen texture across mounts so revisits (and the
   loading veil) never re-download or re-decode the 9MB model. */
type SceneCache = {
  gltf: Promise<{ scene: THREE.Group }>;
  image: Promise<HTMLImageElement | null>;
};
let sceneCache: SceneCache | null = null;

function loadSceneAssets() {
  if (!sceneCache) {
    const draco = new DRACOLoader();
    draco.setDecoderPath("/draco/gltf/");
    const loader = new GLTFLoader();
    loader.setDRACOLoader(draco);
    const gltf = loader.loadAsync(MODEL_URL).catch((error) => {
      sceneCache = null;
      throw error;
    });
    const image = new THREE.TextureLoader()
      .loadAsync(SCREEN_URL)
      .then((tex) => tex.image as HTMLImageElement)
      .catch(() => null);
    sceneCache = { gltf, image };
  }
  return sceneCache;
}

/* Parsing the model, building the environment map and compiling shaders are
   long main-thread tasks. Lenis drives scrolling from the main thread, so any
   of them landing mid-scroll is a visible hitch. Hold each step until the page
   has been still for a moment, unless the canvas is on screen and needs it. */
const QUIET_MS = 280;
let lastScrollAt = 0;
let watchingScroll = false;
const markScroll = () => {
  lastScrollAt = performance.now();
};

function whenQuiet(task: () => void, urgent: () => boolean) {
  if (!watchingScroll) {
    watchingScroll = true;
    for (const type of ["scroll", "wheel", "touchmove"] as const) {
      window.addEventListener(type, markScroll, { passive: true });
    }
  }
  let timer = 0;
  const check = () => {
    if (urgent() || performance.now() - lastScrollAt > QUIET_MS) {
      timer = 0;
      task();
      return;
    }
    timer = window.setTimeout(check, 100);
  };
  timer = window.setTimeout(check, 0);
  return () => window.clearTimeout(timer);
}

export type DeviceSpinOptions = {
  /** Called for WebGL recovery and fatal scene errors. */
  onError?: (error: unknown) => void;
  onContextLost?: () => void;
  onContextRestored?: () => void;
  /** Mobile quality disables the expensive lens pass and glass transmission. */
  mobile?: boolean;
  /** Built for a case-study cover: never warms the home lens pass. */
  hero?: boolean;
};

/** Where the phone should stand on a cover, in canvas CSS pixels. */
export type HeroTarget = { cx: number; cy: number; height: number };

/** Live offsets on top of the cover pose. `spin` is added after blending,
 *  so a whole extra turn can play while the phone travels; `turn` is added
 *  regardless of the blend, for a turn that must finish at mix 0. */
export type HeroMotion = { yaw: number; pitch: number; roll: number; lift: number; spin: number; turn: number };

/** Where the phone currently reads on screen, in canvas CSS pixels. */
export type DevicePlacement = HeroTarget & { yaw: number; pitch: number; roll: number };

/** Full frame size and where the canvas sits inside it, in CSS pixels. */
export type DeviceFrame = { width: number; height: number; x: number; y: number };

/* Pixels a windowed (cover) canvas may spend; a phone-sized window reaches
   the 2x cap, a viewport-sized one during travel stays near today's cost. */
const FRAMED_PIXEL_BUDGET = 2_600_000;

export type DeviceSpin = {
  setProgress: (t: number) => void;
  setViewRotation: (yaw: number, pitch: number) => void;
  setActive: (active: boolean) => void;
  /** Cover placement; `null` keeps the home choreography. */
  setHero: (target: HeroTarget | null) => void;
  /** 0 = wherever the home scene left the phone, 1 = the cover pose. */
  setHeroMix: (mix: number) => void;
  setHeroMotion: (motion: Partial<HeroMotion>) => void;
  /** Start the cover blend from a measured placement instead of the home pose. */
  setHeroFrom: (from: DevicePlacement | null) => void;
  /** Blend toward an exact measured placement instead of the cover pose. */
  setHeroPose: (pose: DevicePlacement | null) => void;
  /**
   * Treat the canvas as a window onto a larger frame (CSS pixels). Poses,
   * targets and `measure()` stay in frame coordinates and the perspective is
   * the full frame's, so shrinking the canvas around the phone never shifts it.
   */
  setFrame: (frame: DeviceFrame | null) => void;
  measure: () => DevicePlacement | null;
  resize: () => void;
  dispose: () => void;
  ready: Promise<void>;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function smoothstep(t: number) {
  const x = clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function snapOut(t: number) {
  const x = clamp(t, 0, 1);
  return 1 - (1 - x) * (1 - x) * (1 - x);
}

const FIT_Z = 2.7;
const RISE_END = 0.72;
const PAN_START = 0.42;
/** Match `.device-float-rig`: CSS `rotateX(52deg) rotateZ(32deg)` = X then Z. */
const CARD_TILT_X = (-52 * Math.PI) / 180;
const CARD_TILT_Z = (32 * Math.PI) / 180;

/** Scroll window over which the lens racks focus onto the "My Assets" card. */
const DOF_START = 0.8;
const DOF_SPAN = 0.2;
/** Blur saturates for geometry this far off the focal plane (world units). */
const DOF_FOCUS_RANGE = 0.16;
/** Soft spiral blur radius at full defocus. Keep this modest: the library's
    16-tap MAX fill (disabled below) is what used to stamp hard discs. */
const DOF_BOKEH_SCALE = 2;
/** DepthOfFieldEffect defaults to half-res; full-res keeps the 64-tap kernel
    from turning into faceted orbs when upsampled. */
const DOF_RESOLUTION_SCALE = 1;
/** The focal plane ends this far in front of the glass, where the floating
    "My Assets" card visually sits. */
const DOF_CARD_GAP = 0.06;

type DofFillPasses = {
  bokehFarFillPass: { fullscreenMaterial: { scale: number } };
  bokehNearFillPass: { fullscreenMaterial: { scale: number } };
};

/** Apply blur without the highlight-fill pass. That pass takes the MAX of 16
    golden-angle samples and paints polygonal bokeh discs onto bright pixels
    (phone UI whites + the amber halo) — the fake orb on the screen's corner. */
function applyLensBlur(effect: DepthOfFieldEffect, scale: number) {
  effect.bokehScale = scale;
  const fills = effect as DepthOfFieldEffect & DofFillPasses;
  fills.bokehFarFillPass.fullscreenMaterial.scale = 0;
  fills.bokehNearFillPass.fullscreenMaterial.scale = 0;
}

/** Cover pose: turned slightly toward the copy, the way the deck stands it. */
const HERO_YAW = (-12 * Math.PI) / 180;
const HERO_PITCH = (2 * Math.PI) / 180;
const TAU = Math.PI * 2;

/** Same angle, nearest to `around`, so a blend never takes the long way. */
function nearAngle(angle: number, around: number) {
  return around + (angle - around - TAU * Math.round((angle - around) / TAU));
}

const _look = new THREE.Vector3();
const _point = new THREE.Vector3();

function viewSize(camera: THREE.PerspectiveCamera, distance: number) {
  const visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * distance;
  return { visibleH, visibleW: visibleH * camera.aspect };
}

function tuneMaterials(root: THREE.Object3D, mobile = false) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) {
      const std = material as THREE.MeshStandardMaterial;
      if (!std?.isMeshStandardMaterial) continue;
      const name = std.name ?? "";
      std.envMapIntensity = 0.42;
      if (mobile) {
        const physical = std as THREE.MeshPhysicalMaterial;
        if ("transmission" in physical) {
          physical.transmission = 0;
          physical.thickness = 0;
          physical.ior = 1.45;
        }
      }
      if (name === "Frosted_glass") {
        std.color.set("#cfcbc4");
        std.roughness = Math.max(std.roughness, 0.48);
        std.metalness = 0;
        std.envMapIntensity = 0.22;
      } else if (name === "Anodized_aluminum") {
        std.color.set("#c8c4bc");
        std.roughness = Math.max(std.roughness, 0.32);
        std.envMapIntensity = 0.38;
      } else if (name === "Glass_tint") {
        std.roughness = Math.max(std.roughness, 0.18);
        std.envMapIntensity = 0.2;
      }
    }
  });
}

function makeSoftShadowMaterial() {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 128);
    g.addColorStop(0, "rgba(0,0,0,0.55)");
    g.addColorStop(0.45, "rgba(0,0,0,0.18)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  }
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.NoColorSpace;
  return new THREE.MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

function cloneSceneOwned(source: THREE.Group) {
  const root = source.clone(true);
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry = mesh.geometry.clone();
    mesh.material = Array.isArray(mesh.material)
      ? mesh.material.map((material) => material.clone())
      : mesh.material.clone();
  });
  return root;
}

function disposeObject(root: THREE.Object3D) {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    mesh.geometry.dispose();
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const material of materials) material.dispose();
  });
}

export function createDeviceSpin(
  canvas: HTMLCanvasElement,
  options: DeviceSpinOptions = {},
): DeviceSpin {
  const mobile = options.mobile ?? false;
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !mobile,
    alpha: true,
    powerPreference: mobile ? "low-power" : "high-performance",
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 2 : 1.25));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.08, 40);
  camera.up.set(0, 1, 0);
  camera.position.set(0, 0.08, 2.7);

  /* DoF + PMREM compile a pile of shaders. Building them on first paint
     freezes the sticky scroll, so both stay lazy until a frame actually
     needs them. Until then the canvas is transparent over `--paper`. */
  let composer: EffectComposer | null = null;
  let dofEffect: DepthOfFieldEffect | null = null;
  let dofPass: EffectPass | null = null;
  let pmrem: THREE.PMREMGenerator | null = null;
  let envMap: THREE.Texture | null = null;
  let disposed = false;

  const ensureEnv = () => {
    if (pmrem || disposed) return;
    pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    envMap = pmrem.fromScene(room, 0.04).texture;
    room.dispose();
    scene.environment = envMap;
    scene.environmentIntensity = 0.55;
  };

  const ensureComposer = () => {
    if (composer || disposed) return;
    // Keep the canvas transparent. A paper backdrop inside the composer
    // gets ACES + DoF and lifts the OLED blacks when focus racks forward.
    scene.background = null;
    composer = new EffectComposer(renderer, {
      frameBufferType: THREE.HalfFloatType,
      multisampling: 0,
    });
    const renderPass = new RenderPass(scene, camera);
    renderPass.clearPass.overrideClearColor = new THREE.Color(0x000000);
    renderPass.clearPass.overrideClearAlpha = 0;
    composer.addPass(renderPass);
    dofEffect = new DepthOfFieldEffect(camera, {
      focusDistance: 2.7,
      focusRange: DOF_FOCUS_RANGE,
      bokehScale: 0,
      resolutionScale: DOF_RESOLUTION_SCALE,
    });
    applyLensBlur(dofEffect, 0);
    dofPass = new EffectPass(camera, dofEffect);
    composer.addPass(dofPass);
    composer.setSize(
      Math.max(1, canvas.clientWidth),
      Math.max(1, canvas.clientHeight),
    );
  };

  const key = new THREE.DirectionalLight(0xfff1e6, 1.0);
  key.position.set(1.6, 4.2, 2.8);
  scene.add(key);

  const fill = new THREE.DirectionalLight(0xd8dee8, 0.28);
  fill.position.set(-3.2, 1.4, 2.2);
  scene.add(fill);

  const rim = new THREE.DirectionalLight(0xf2f4f8, 0.62);
  rim.position.set(-1.2, 2.8, -3.4);
  scene.add(rim);

  const rig = new THREE.Group();
  rig.rotation.order = "XYZ";
  scene.add(rig);

  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6), makeSoftShadowMaterial());
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = -0.78;
  scene.add(shadow);

  let progress = 0;
  let viewYaw = 0;
  let viewPitch = 0;
  let hero: HeroTarget | null = null;
  let heroFrom: DevicePlacement | null = null;
  let heroPose: DevicePlacement | null = null;
  let frame: DeviceFrame | null = null;
  let heroMix = options.hero ? 1 : 0;
  /* Setters only mark the pose dirty; one render runs at the end of the task,
     so a frame that moves several knobs still draws once. */
  let queued = false;
  const invalidate = () => {
    if (queued) return;
    queued = true;
    queueMicrotask(() => {
      queued = false;
      render();
    });
  };
  const frameSize = () =>
    frame
      ? { width: frame.width, height: frame.height }
      : { width: Math.max(1, canvas.clientWidth), height: Math.max(1, canvas.clientHeight) };
  const heroMotion: HeroMotion = { yaw: 0, pitch: 0, roll: 0, lift: 0, spin: 0, turn: 0 };
  let active = true;
  /** Last visibility the page reported; an on-screen canvas skips the quiet wait. */
  let wanted = false;
  const urgent = () => wanted;
  const pending = new Set<() => void>();
  const quiet = (task: () => void) => {
    const cancel = whenQuiet(() => {
      pending.delete(cancel);
      if (!disposed) task();
    }, urgent);
    pending.add(cancel);
  };
  let model: THREE.Group | null = null;
  let modelScale = 1;
  const baseSize = new THREE.Vector3(0.72, 1.47, 0.1);
  let screenTexture: THREE.Texture | null = null;
  let screenMaterial: THREE.ShaderMaterial | THREE.MeshBasicMaterial | null =
    null;
  let screenMesh: THREE.Mesh | null = null;
  // Reduced-motion pages render one sharp final frame: the lens stays open
  // and focused so the phone reads crisp in the static layout.
  const isStatic =
    canvas.closest(".device-spin")?.classList.contains("is-static") ?? false;

  const layoutModel = () => {
    if (!model) return;
    const { visibleH, visibleW } = viewSize(camera, FIT_Z);
    const portrait = camera.aspect < 0.9;
    const scale = mobile ? Math.min(visibleH * 0.84 / baseSize.y, visibleW * 0.8 / baseSize.x) : Math.min(
      (visibleH * (portrait ? 0.52 : 0.74)) / baseSize.y,
      (visibleW * (portrait ? 0.78 : 0.48)) / baseSize.x,
    );
    modelScale = scale;
    model.scale.setScalar(scale);
    rig.position.y = portrait ? -0.04 : -0.01;
    model.updateMatrixWorld(true);
  };

  const poseAt = (t: number) => {
    const portrait = camera.aspect < 0.9;
    let rx = viewPitch;
    let ry = viewYaw;
    let rz = 0;
    let px = 0;
    let py = 0;
    let camY = 0;
    let camZ = FIT_Z;
    let lookY = 0;
    let rise = 1;
    let dof = 0;
    let scale = 1;
    const { width, height } = frameSize();
    const phoneH = Math.max(1e-3, baseSize.y * modelScale);
    if (heroFrom) {
      // Rebuild the handed-over placement in this canvas, so a resized
      // canvas still shows the phone exactly where the last page left it.
      const { visibleH, visibleW } = viewSize(camera, FIT_Z);
      rx = heroFrom.pitch;
      ry = heroFrom.yaw;
      rz = heroFrom.roll;
      px = (heroFrom.cx / width - 0.5) * visibleW;
      py = (0.5 - heroFrom.cy / height) * visibleH;
      scale = ((heroFrom.height / height) * visibleH) / phoneH;
    } else if (!mobile) {
      rise = smoothstep(t / RISE_END);
      const pan = smoothstep((t - PAN_START) / (1 - PAN_START));
      const yaw = snapOut((t - 0.52) / 0.22);
      rx = lerp(CARD_TILT_X, 0, rise);
      ry = lerp(0, -Math.PI * 2, rise) + lerp(0, (-15 * Math.PI) / 180, yaw);
      rz = lerp(CARD_TILT_Z, 0, rise);
      px = lerp(portrait ? 0.1 : 0.22, portrait ? 0.3 : 0.86, pan);
      py = portrait ? -0.04 : -0.01;
      camY = portrait ? 0.06 : 0.08;
      camZ = portrait ? 2.95 : 2.7;
      lookY = py;
      // Rack focus onto the floating card's plane while the aperture opens.
      dof = isStatic ? 0 : smoothstep((t - DOF_START) / DOF_SPAN);
    }

    const target = heroPose ?? hero;
    const mix = target ? heroMix : 0;
    if (target && mix > 0) {
      // Fit the phone's full height into the cover slot, centred on it.
      const { visibleH, visibleW } = viewSize(camera, FIT_Z);
      const yawTo = heroPose ? heroPose.yaw : HERO_YAW + heroMotion.yaw;
      const lift = heroPose ? 0 : heroMotion.lift;
      ry = lerp(nearAngle(ry, yawTo), yawTo, mix);
      rx = lerp(rx, heroPose ? heroPose.pitch : HERO_PITCH + heroMotion.pitch, mix);
      rz = lerp(rz, heroPose ? heroPose.roll : heroMotion.roll, mix);
      px = lerp(px, (target.cx / width - 0.5) * visibleW, mix);
      py = lerp(py, (0.5 - target.cy / height) * visibleH + lift * visibleH, mix);
      scale = lerp(scale, ((target.height / height) * visibleH) / phoneH, mix);
      camY = lerp(camY, 0, mix);
      camZ = lerp(camZ, FIT_Z, mix);
      lookY = lerp(lookY, 0, mix);
      dof *= 1 - mix;
    }
    ry += heroMotion.spin * mix + heroMotion.turn;

    rig.rotation.set(rx, ry, rz);
    rig.position.set(px, py, 0);
    rig.scale.setScalar(scale);
    camera.position.set(0, camY, camZ);
    camera.up.set(0, 1, 0);
    _look.set(0, lookY, 0);
    camera.lookAt(_look);

    shadow.visible = !mobile && mix < 0.98;
    if (shadow.visible) {
      rig.updateMatrixWorld(true);
      const fitted = new THREE.Box3().setFromObject(rig);
      if (Number.isFinite(fitted.min.y)) {
        shadow.position.set(rig.position.x, fitted.min.y - 0.01, 0);
      }
      const contact = lerp(0.9, 0.42, rise);
      shadow.scale.setScalar(lerp(1.05, 0.72, rise) * scale);
      shadow.material.opacity = contact * 0.9 * (1 - mix);
    }

    if (dof > 0.02) {
      ensureComposer();
      if (dofEffect && dofPass) {
        const glassDist =
          camera.position.distanceTo(rig.position) - (baseSize.z * modelScale) / 2;
        dofEffect.circleOfConfusionMaterial.focusDistance =
          glassDist - DOF_CARD_GAP * dof;
        applyLensBlur(dofEffect, DOF_BOKEH_SCALE * dof);
        dofPass.enabled = true;
      }
    } else if (dofPass) {
      dofPass.enabled = false;
    }
  };

  /** Draw the OLED after DoF so UI color never goes through ACES or bokeh. */
  const renderSharpScreen = () => {
    if (!screenMesh) return;
    const hidden: THREE.Mesh[] = [];
    scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh || mesh === screenMesh || !mesh.visible) return;
      hidden.push(mesh);
      mesh.visible = false;
    });
    const prevAutoClear = renderer.autoClear;
    renderer.autoClear = false;
    renderer.setRenderTarget(null);
    renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = prevAutoClear;
    for (const mesh of hidden) mesh.visible = true;
  };

  const render = () => {
    if (disposed || !active) return false;
    try {
      poseAt(progress);
    if (composer && dofPass?.enabled) {
      // Tone-map in the material shaders so the OLED (`toneMapped: false`)
      // keeps UI color. A Composer ToneMappingEffect would ACES the screen too.
      const prevTone = renderer.toneMapping;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      composer.render();
      renderer.toneMapping = prevTone;
    } else {
      // Composer permanently sets autoClear=false. Without a manual clear,
      // the warmup pose (phone standing at the right) stays under the live pose.
      scene.background = null;
      const prevAutoClear = renderer.autoClear;
      renderer.autoClear = true;
      renderer.setClearColor(0x000000, 0);
      renderer.render(scene, camera);
      renderer.autoClear = prevAutoClear;
    }
    if (composer && dofPass?.enabled) renderSharpScreen();
    return true;
    } catch (error) {
      options.onError?.(error);
      console.error("device-spin: render failed", error);
      return false;
    }
  };

  const resize = () => {
    if (disposed) return;
    const width = Math.max(1, canvas.clientWidth);
    const height = Math.max(1, canvas.clientHeight);
    const dpr = window.devicePixelRatio || 1;
    // Keep text sharp on dense phone screens without allocating an unbounded buffer.
    if (frame) {
      renderer.setPixelRatio(Math.min(dpr, 2, Math.sqrt(FRAMED_PIXEL_BUDGET / (width * height))));
    } else {
      const pixelRatio = Math.min(dpr, mobile ? 2 : 1.25);
      renderer.setPixelRatio(mobile ? Math.min(pixelRatio, Math.sqrt(1200000 / (width * height))) : pixelRatio);
    }
    renderer.setSize(width, height, false);
    composer?.setSize(width, height);
    const full = frameSize();
    camera.aspect = full.width / full.height;
    if (frame) camera.setViewOffset(full.width, full.height, frame.x, frame.y, width, height);
    else camera.clearViewOffset();
    camera.updateProjectionMatrix();
    layoutModel();
    return render();
  };

  const applyScreen = (root: THREE.Object3D, texture: THREE.Texture) => {
    const mesh = findScreenMesh(root, SCREEN_MATERIAL_NAME);
    if (!mesh) return;

    const uv = resolveScreenUv(mesh, root);
    const material = createScreenShaderMaterial(texture);
    material.uniforms.uUvMin.value.set(uv.min[0], uv.min[1]);
    material.uniforms.uUvSpan.value.set(uv.span[0], uv.span[1]);
    mesh.material = material;
    screenMaterial = material;
    screenMesh = mesh;
  };

  const { gltf: modelPromise, image: screenPromise } = loadSceneAssets();

  let settleReady: () => void = () => {};
  let rejectReady: (error: unknown) => void = () => {};
  const ready = new Promise<void>((resolve, reject) => {
    settleReady = resolve;
    rejectReady = reject;
  });

  /** Compile the lens pass off screen so the first rack-focus frame is cheap. */
  let lensWarm = false;
  const warmLens = () => {
    if (mobile || isStatic || options.hero || lensWarm) return;
    lensWarm = true;
    ensureComposer();
    if (!composer || !dofPass || !dofEffect) return;
    try {
      poseAt(progress);
      dofPass.enabled = true;
      applyLensBlur(dofEffect, DOF_BOKEH_SCALE);
      composer.render();
      renderSharpScreen();
      // Puts the real pose and lens state back on the canvas.
      if (active) render();
    } catch (error) {
      options.onError?.(error);
    }
  };

  const firstFrame = () => {
    try {
      active = true;
      if (!resize()) throw new Error("Device first frame failed");
      active = wanted;
      canvas.dataset.ready = "1";
      settleReady();
      quiet(warmLens);
    } catch (error) {
      options.onError?.(error);
      rejectReady(error);
    }
  };

  const mountModel = (gltf: { scene: THREE.Group }, image: HTMLImageElement | null) => {

    const root = cloneSceneOwned(gltf.scene);
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = false;
      mesh.receiveShadow = false;
    });
    tuneMaterials(root, mobile);

    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    root.position.sub(center);
    // Ranguel's OLED sits on -Z with an inward normal. Turn the phone so the
    // screen faces the camera on +Z before UV detection runs.
    root.rotation.y = Math.PI;
    root.updateMatrixWorld(true);
    baseSize.copy(size);

    if (image) {
      screenTexture = prepareScreenTexture(image, renderer);
      applyScreen(root, screenTexture);
    } else {
      const mesh = findScreenMesh(root, SCREEN_MATERIAL_NAME);
      if (mesh) {
        screenMaterial = createBlankScreenMaterial();
        mesh.material = screenMaterial;
        screenMesh = mesh;
      }
    }

    model = root;
    rig.add(root);
    quiet(() => {
      ensureEnv();
      // Parallel compile keeps the link step off the main thread where supported.
      void renderer
        .compileAsync(scene, camera)
        .catch(() => {})
        .then(() => quiet(firstFrame));
    });
  };

  void Promise.all([modelPromise, screenPromise]).then(([gltf, image]) => {
    if (disposed) {
      settleReady();
      return;
    }
    quiet(() => {
      try {
        mountModel(gltf, image);
      } catch (error) {
        options.onError?.(error);
        rejectReady(error);
      }
    });
  }).catch((error) => {
    options.onError?.(error);
    console.error("device-spin: failed to load scene", error);
    rejectReady(error);
  });

  resize();

  const onContextLost = (event: Event) => {
    event.preventDefault();
    active = false;
    options.onContextLost?.();
  };
  const onContextRestored = () => {
    active = true;
    if (resize()) options.onContextRestored?.();
  };
  canvas.addEventListener("webglcontextlost", onContextLost);
  canvas.addEventListener("webglcontextrestored", onContextRestored);

  return {
    ready,
    setViewRotation(yaw: number, pitch: number) {
      const nextYaw = Number.isFinite(yaw) ? yaw : 0;
      const nextPitch = clamp(Number.isFinite(pitch) ? pitch : 0, -0.3, 0.3);
      if (nextYaw === viewYaw && nextPitch === viewPitch) return;
      viewYaw = nextYaw;
      viewPitch = nextPitch;
      invalidate();
    },
    setProgress(t: number) {
      const next = clamp(t, 0, 1);
      // Scrolling elsewhere on the page still fires this every frame (the
      // progress clamps at 0/1); skip the full DoF composer pass unless the
      // pose actually moved.
      if (next === progress) return;
      progress = next;
      invalidate();
    },
    setActive(next: boolean) {
      wanted = next;
      if (active === next) return;
      active = next;
      if (active) invalidate();
    },
    setHero(target: HeroTarget | null) {
      hero = target && target.height > 0 ? { ...target } : null;
      invalidate();
    },
    setHeroMix(mix: number) {
      const next = clamp(Number.isFinite(mix) ? mix : 0, 0, 1);
      if (next === heroMix) return;
      heroMix = next;
      invalidate();
    },
    setHeroFrom(from: DevicePlacement | null) {
      heroFrom = from && from.height > 0 ? { ...from } : null;
      invalidate();
    },
    setHeroPose(pose: DevicePlacement | null) {
      heroPose = pose && pose.height > 0 ? { ...pose } : null;
      invalidate();
    },
    setFrame(next: DeviceFrame | null) {
      const same =
        next && frame
          ? next.width === frame.width && next.height === frame.height && next.x === frame.x && next.y === frame.y
          : next === frame;
      if (same) return;
      frame = next && next.width > 0 && next.height > 0 ? { ...next } : null;
      resize();
    },
    measure() {
      if (!model || disposed) return null;
      poseAt(progress);
      rig.updateMatrixWorld(true);
      camera.updateMatrixWorld(true);
      const { height } = frameSize();
      const distance = Math.max(1e-3, camera.position.z - rig.position.z);
      const visibleH = 2 * Math.tan((camera.fov * Math.PI) / 360) * distance;
      // NDC is relative to the canvas window; shift back into the frame.
      _point.copy(rig.position).project(camera);
      const winW = Math.max(1, canvas.clientWidth);
      const winH = Math.max(1, canvas.clientHeight);
      return {
        cx: ((_point.x + 1) / 2) * winW + (frame?.x ?? 0),
        cy: ((1 - _point.y) / 2) * winH + (frame?.y ?? 0),
        height: ((baseSize.y * modelScale * rig.scale.y) / visibleH) * height,
        yaw: rig.rotation.y,
        pitch: rig.rotation.x,
        roll: rig.rotation.z,
      };
    },
    setHeroMotion(motion: Partial<HeroMotion>) {
      let changed = false;
      for (const key of ["yaw", "pitch", "roll", "lift", "spin", "turn"] as const) {
        const value = motion[key];
        if (value === undefined || !Number.isFinite(value) || value === heroMotion[key]) continue;
        heroMotion[key] = value;
        changed = true;
      }
      if (changed) invalidate();
    },
    resize,
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const cancel of pending) cancel();
      pending.clear();
      settleReady();
      delete canvas.dataset.ready;
      canvas.removeEventListener("webglcontextlost", onContextLost);
      canvas.removeEventListener("webglcontextrestored", onContextRestored);
      composer?.dispose();
      dofEffect?.dispose();
      pmrem?.dispose();
      envMap?.dispose();
      screenTexture?.dispose();
      screenMaterial?.dispose();
      const shadowMat = shadow.material as THREE.MeshBasicMaterial;
      shadowMat.map?.dispose();
      shadowMat.dispose();
      shadow.geometry.dispose();
      if (model) {
        rig.remove(model);
        disposeObject(model);
      }
      renderer.dispose();
    },
  };
}
