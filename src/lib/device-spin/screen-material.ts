import * as THREE from "three";

export type UvBounds = { min: [number, number]; span: [number, number] };

export function prepareScreenTexture(
  image: HTMLImageElement,
  renderer: THREE.WebGLRenderer,
) {
  const texture = new THREE.Texture(image);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createScreenShaderMaterial(texture: THREE.Texture) {
  return new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: {
      map: { value: texture },
      uRepeat: { value: new THREE.Vector2(1, 1) },
      uOffset: { value: new THREE.Vector2(0, 0) },
      uLetterbox: { value: new THREE.Color("#0a0a0c") },
      uUvMin: { value: new THREE.Vector2(0, 0) },
      uUvSpan: { value: new THREE.Vector2(1, 1) },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    toneMapped: false,
    fragmentShader: /* glsl */ `
      uniform sampler2D map;
      uniform vec2 uRepeat;
      uniform vec2 uOffset;
      uniform vec3 uLetterbox;
      uniform vec2 uUvMin;
      uniform vec2 uUvSpan;
      varying vec2 vUv;

      void main() {
        vec2 base = (vUv - uUvMin) / uUvSpan;
        vec2 uv = base * uRepeat + uOffset;
        vec4 sampled = texture2D(map, clamp(uv, 0.0, 1.0));
        bvec2 lo = lessThan(uv, vec2(0.0));
        bvec2 hi = greaterThan(uv, vec2(1.0));
        float outside = float(any(lo) || any(hi));
        gl_FragColor = mix(sampled, vec4(uLetterbox, 1.0), outside);
        #include <colorspace_fragment>
      }
    `,
  });
}

export function createBlankScreenMaterial() {
  return new THREE.MeshBasicMaterial({ color: "#0a0a0c", toneMapped: false });
}

export function composeInset(
  fit: { repeat: [number, number]; offset: [number, number] },
  visibleFraction: [number, number],
) {
  const axis = (r: number, o: number, vis: number): [number, number] => {
    const scale = r / vis;
    return [scale, o - ((1 - vis) / 2) * scale];
  };
  const [rx, ox] = axis(fit.repeat[0], fit.offset[0], visibleFraction[0]);
  const [ry, oy] = axis(fit.repeat[1], fit.offset[1], visibleFraction[1]);
  return { repeat: [rx, ry] as [number, number], offset: [ox, oy] as [number, number] };
}

export function findScreenMesh(
  root: THREE.Object3D,
  materialName: string,
): THREE.Mesh | null {
  let found: THREE.Mesh | null = null;
  root.traverse((obj) => {
    if (found) return;
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh) return;
    const materials = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    if (materials.some((material) => material?.name === materialName)) found = mesh;
  });
  return found;
}

function screenUvBounds(uv: ArrayLike<number>, count: number): UvBounds {
  if (count === 0) return { min: [0, 0], span: [1, 1] };

  let uMin = Infinity;
  let uMax = -Infinity;
  let vMin = Infinity;
  let vMax = -Infinity;
  for (let i = 0; i < count; i += 1) {
    const u = uv[i * 2];
    const v = uv[i * 2 + 1];
    if (u < uMin) uMin = u;
    if (u > uMax) uMax = u;
    if (v < vMin) vMin = v;
    if (v > vMax) vMax = v;
  }

  const uSpan = uMax - uMin;
  const vSpan = vMax - vMin;
  if (!(uSpan > 0) || !(vSpan > 0)) {
    return { min: [0, 0], span: [1, 1] };
  }
  return { min: [uMin, vMin], span: [uSpan, vSpan] };
}

function geometryUvBounds(geometry: THREE.BufferGeometry): UvBounds {
  const uv = geometry.getAttribute("uv");
  if (!uv) return { min: [0, 0], span: [1, 1] };
  return screenUvBounds(uv.array as ArrayLike<number>, uv.count);
}

function flipUvBoundsV(bounds: UvBounds): UvBounds {
  return {
    min: [bounds.min[0], bounds.min[1] + bounds.span[1]],
    span: [bounds.span[0], -bounds.span[1]],
  };
}

function flipUvBoundsU(bounds: UvBounds): UvBounds {
  return {
    min: [bounds.min[0] + bounds.span[0], bounds.min[1]],
    span: [-bounds.span[0], bounds.span[1]],
  };
}

function screenUvRunsUp(
  mesh: THREE.Mesh,
  modelRoot: THREE.Object3D,
): boolean {
  const uv = mesh.geometry.getAttribute("uv");
  const position = mesh.geometry.getAttribute("position");
  if (!uv || !position) return true;

  let lo = 0;
  let hi = 0;
  for (let i = 1; i < uv.count; i += 1) {
    if (uv.getY(i) < uv.getY(lo)) lo = i;
    if (uv.getY(i) > uv.getY(hi)) hi = i;
  }

  mesh.updateWorldMatrix(true, false);
  modelRoot.updateWorldMatrix(true, false);
  const relative = new THREE.Matrix4()
    .copy(modelRoot.matrixWorld)
    .invert()
    .multiply(mesh.matrixWorld);

  const at = (index: number) =>
    new THREE.Vector3().fromBufferAttribute(position, index).applyMatrix4(relative);

  return at(hi).y >= at(lo).y;
}

function screenFacesViewer(mesh: THREE.Mesh, modelRoot: THREE.Object3D): boolean {
  const normal = mesh.geometry.getAttribute("normal");
  if (!normal) return true;

  mesh.updateWorldMatrix(true, false);
  modelRoot.updateWorldMatrix(true, false);
  const relative = new THREE.Matrix4()
    .copy(modelRoot.matrixWorld)
    .invert()
    .multiply(mesh.matrixWorld);

  const accumulated = new THREE.Vector3();
  const sampled = Math.min(normal.count, 32);
  const one = new THREE.Vector3();
  for (let i = 0; i < sampled; i += 1) {
    accumulated.add(one.fromBufferAttribute(normal, i));
  }

  accumulated.normalize().transformDirection(mesh.matrixWorld);
  return accumulated.z >= 0;
}

export function resolveScreenUv(mesh: THREE.Mesh, modelRoot: THREE.Object3D): UvBounds {
  let bounds = geometryUvBounds(mesh.geometry);
  if (!screenUvRunsUp(mesh, modelRoot)) bounds = flipUvBoundsV(bounds);
  if (!screenFacesViewer(mesh, modelRoot)) bounds = flipUvBoundsU(bounds);
  return bounds;
}
