import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { Plan } from '../domain/types';
import { buildHouse, type HouseModel } from './buildHouse';
import { disposeGeometries } from './shapes';
import { texture } from './textures';
import { SEASON_DAYS, sunDirection, sunPosition, type Season } from './sun';
import { makeCollider } from './collision';
import { isOutdoor } from '../domain/area';

export type CameraMode = 'orbit' | 'walk';

export interface ViewerOptions {
  showRoof: boolean;
  hour: number;
  season: Season;
}

const EYE = 1.6;
const WALK_SPEED = 1.6; // m/s

/**
 * three.js 장면 관리. React 와 분리된 순수 클래스.
 * setPlan 으로 집을 다시 만들고, setOptions 로 지붕·햇빛을 바꾼다.
 */
export class HouseViewer {
  readonly renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(45, 1, 0.05, 500);
  private controls: OrbitControls;
  private sun = new THREE.DirectionalLight('#fff6e8', 2.4);
  private hemi = new THREE.HemisphereLight('#dbe8f5', '#8d8a7c', 0.9);
  /** 실내가 너무 어둡지 않도록 보조광 (걷기 모드에서 더 밝게) */
  private fill = new THREE.AmbientLight('#fff8ef', 0.35);
  private model: HouseModel | null = null;
  private plan: Plan | null = null;
  private options: ViewerOptions = { showRoof: true, hour: 14, season: 'spring' };
  private mode: CameraMode = 'orbit';
  private raf = 0;
  private resizeObserver: ResizeObserver;
  private clock = new THREE.Clock();
  private needsRender = true;
  private framed = false;
  /** 사용자가 시점을 돌렸는지 — 안 돌렸으면 창 크기 변화에 맞춰 다시 잡는다 */
  private userOrbited = false;

  // 걷기 상태
  private keys = new Set<string>();
  private move = { forward: 0, turn: 0 };
  private yaw = 0;
  private pitch = 0;
  private blocked: ((x: number, y: number) => boolean) | null = null;
  private lookDrag: { x: number; y: number; id: number } | null = null;

  constructor(private container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(this.renderer.domElement);
    this.renderer.domElement.style.touchAction = 'none';

    this.scene.background = new THREE.Color('#cfe0ef');
    this.scene.fog = new THREE.Fog('#cfe0ef', 60, 160);
    this.scene.add(this.hemi, this.fill);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.02;
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -16;
    sc.right = sc.top = 16;
    sc.near = 1;
    sc.far = 80;
    this.scene.add(this.sun, this.sun.target);

    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(150, 48).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ map: texture('grass'), roughness: 1 }),
    );
    // 잔디 텍스처 반복: 원형 UV 0..1 → 300m 지름에 맞춤
    const uv = ground.geometry.getAttribute('uv');
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 300, uv.getY(i) * 300);
    ground.position.y = -0.4;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.03;
    this.controls.minDistance = 2;
    this.controls.maxDistance = 80;
    this.controls.addEventListener('change', () => (this.needsRender = true));
    this.controls.addEventListener('start', () => (this.userOrbited = true));

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    const el = this.renderer.domElement;
    el.addEventListener('pointerdown', this.onPointerDown);
    el.addEventListener('pointermove', this.onPointerMove);
    el.addEventListener('pointerup', this.onPointerUp);
    el.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.applySun();
    this.loop();
  }

  setPlan(plan: Plan) {
    this.plan = plan;
    if (this.model) {
      this.scene.remove(this.model.group);
      disposeGeometries(this.model.group);
    }
    this.model = buildHouse(plan);
    this.model.roof.visible = this.options.showRoof && this.mode === 'orbit' ? true : this.mode === 'walk';
    this.scene.add(this.model.group);
    this.blocked = makeCollider(this.model.walls, plan.openings);
    if (!this.framed) {
      this.frame();
      this.framed = true;
    }
    this.applySun();
    this.needsRender = true;
  }

  setOptions(opts: Partial<ViewerOptions>) {
    this.options = { ...this.options, ...opts };
    if (this.model) this.model.roof.visible = this.mode === 'walk' || this.options.showRoof;
    this.applySun();
    this.needsRender = true;
  }

  /** 집 전체가 보이게 (남동쪽 위에서) */
  frame() {
    if (!this.model) return;
    this.userOrbited = false;
    const center = this.model.bounds.getCenter(new THREE.Vector3());
    const size = this.model.bounds.getSize(new THREE.Vector3());
    // 세로로 긴 화면이면 더 멀리서
    const r = Math.max(size.x, size.z, 6) * Math.max(1, 1.1 / this.camera.aspect);
    this.controls.target.set(center.x, 1.0, center.z);
    this.camera.position.set(center.x + r * 0.95, r * 0.85, center.z + r * 1.25);
    this.controls.update();
    this.needsRender = true;
  }

  /** 위에서 내려다보기 (지붕 끈 평면 확인용) */
  topView() {
    if (!this.model) return;
    const center = this.model.bounds.getCenter(new THREE.Vector3());
    const size = this.model.bounds.getSize(new THREE.Vector3());
    const r = Math.max(size.x, size.z, 6);
    this.controls.target.set(center.x, 0, center.z);
    this.camera.position.set(center.x, r * 1.6, center.z + 0.01);
    this.controls.update();
    this.userOrbited = true;
    this.needsRender = true;
  }

  setMode(mode: CameraMode) {
    if (mode === this.mode) return;
    this.mode = mode;
    // 걷기 중에는 2D 편집 단축키(W·D 등)를 끈다
    if (mode === 'walk') document.body.dataset.walking = '1';
    else delete document.body.dataset.walking;
    this.controls.enabled = mode === 'orbit';
    if (this.model) this.model.roof.visible = mode === 'walk' || this.options.showRoof;
    this.applySun();
    if (mode === 'walk') this.enterWalk();
    else {
      this.camera.fov = 45;
      this.camera.updateProjectionMatrix();
      this.frame();
    }
    this.needsRender = true;
  }

  getMode() {
    return this.mode;
  }

  /** 화면 버튼용: 앞뒤 이동(-1..1), 회전(-1..1) */
  setMove(forward: number, turn: number) {
    this.move = { forward, turn };
  }

  private enterWalk() {
    const plan = this.plan;
    if (!plan) return;
    // 시작 위치: 가장 큰 실내 공간의 한쪽 구석에서 방 안쪽을 바라봄
    const indoor = plan.rooms.filter((r) => !isOutdoor(r));
    const biggest = [...indoor].sort((a, b) => b.w * b.h - a.w * a.h)[0];
    if (!biggest) return;
    const sx = (biggest.x + biggest.w * 0.82) / 1000;
    const sz = (biggest.y + biggest.h * 0.85) / 1000;
    const tx = (biggest.x + biggest.w * 0.3) / 1000;
    const tz = (biggest.y + biggest.h * 0.3) / 1000;
    this.camera.position.set(sx, EYE, sz);
    this.yaw = Math.atan2(-(tx - sx), -(tz - sz));
    this.pitch = -0.05;
    this.camera.fov = 70;
    this.camera.updateProjectionMatrix();
    this.applyLook();
  }

  private applyLook() {
    this.camera.rotation.order = 'YXZ';
    this.camera.rotation.set(this.pitch, this.yaw, 0);
    this.needsRender = true;
  }

  private onPointerDown = (e: PointerEvent) => {
    if (this.mode !== 'walk') return;
    this.lookDrag = { x: e.clientX, y: e.clientY, id: e.pointerId };
    this.renderer.domElement.setPointerCapture(e.pointerId);
  };
  private onPointerMove = (e: PointerEvent) => {
    if (this.mode !== 'walk' || !this.lookDrag || this.lookDrag.id !== e.pointerId) return;
    const dx = e.clientX - this.lookDrag.x;
    const dy = e.clientY - this.lookDrag.y;
    this.lookDrag.x = e.clientX;
    this.lookDrag.y = e.clientY;
    this.yaw += dx * 0.004;
    this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch + dy * 0.004));
    this.applyLook();
  };
  private onPointerUp = (e: PointerEvent) => {
    if (this.lookDrag?.id === e.pointerId) this.lookDrag = null;
  };
  private onKeyDown = (e: KeyboardEvent) => {
    if (this.mode !== 'walk') return;
    const t = e.target as HTMLElement;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
    if (['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) {
      this.keys.add(e.code);
      e.preventDefault();
      e.stopPropagation();
    }
  };
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private walkStep(dt: number) {
    let forward = this.move.forward;
    let strafe = 0;
    let turn = this.move.turn;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forward += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forward -= 1;
    if (this.keys.has('KeyA')) strafe -= 1;
    if (this.keys.has('KeyD')) strafe += 1;
    if (this.keys.has('ArrowLeft')) turn -= 1;
    if (this.keys.has('ArrowRight')) turn += 1;
    if (turn) {
      this.yaw -= turn * dt * 1.6;
      this.applyLook();
    }
    if (!forward && !strafe) return;
    const sin = Math.sin(this.yaw);
    const cos = Math.cos(this.yaw);
    const dx = (-sin * forward + cos * strafe) * WALK_SPEED * dt;
    const dz = (-cos * forward - sin * strafe) * WALK_SPEED * dt;
    const p = this.camera.position;
    const ok = (x: number, z: number) => !this.blocked || !this.blocked(x * 1000, z * 1000);
    // 축별로 따로 검사해서 벽을 따라 미끄러지게
    if (ok(p.x + dx, p.z)) p.x += dx;
    if (ok(p.x, p.z + dz)) p.z += dz;
    this.needsRender = true;
  }

  private applySun() {
    const pos = sunPosition(this.options.hour, SEASON_DAYS[this.options.season]);
    const [x, y, z] = sunDirection(pos);
    const center = this.model ? this.model.bounds.getCenter(new THREE.Vector3()) : new THREE.Vector3();
    const up = Math.max(y, 0.02);
    this.sun.position.set(center.x + x * 40, up * 40, center.z + z * 40);
    this.sun.target.position.copy(center);
    // 해가 낮으면 어둡고 붉게
    const day = Math.max(0, Math.min(1, pos.elevation / 25));
    this.sun.intensity = 0.6 + 2.0 * day;
    this.sun.color.setHSL(0.08, 0.7 - 0.55 * day, 0.72 + 0.18 * day);
    this.hemi.intensity = 0.6 + 0.4 * day;
    this.fill.intensity = this.mode === 'walk' ? 0.9 : 0.3;
    const sky = new THREE.Color().setHSL(0.58, 0.45, 0.6 + 0.22 * day);
    if (pos.elevation < 8) sky.lerp(new THREE.Color('#f0b98d'), 0.35 * (1 - day));
    this.scene.background = sky;
    (this.scene.fog as THREE.Fog).color.copy(sky);
    this.needsRender = true;
  }

  private resize() {
    const w = this.container.clientWidth || 1;
    const h = this.container.clientHeight || 1;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.mode === 'orbit' && !this.userOrbited) this.frame();
    this.needsRender = true;
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    if (this.mode === 'orbit') this.controls.update();
    else this.walkStep(dt);
    if (this.needsRender) {
      this.needsRender = false;
      this.renderer.render(this.scene, this.camera);
    }
  };

  /** 현재 화면 이미지 (PNG data URL) */
  snapshot(): string {
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement.toDataURL('image/png');
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    delete document.body.dataset.walking;
    this.resizeObserver.disconnect();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.controls.dispose();
    if (this.model) disposeGeometries(this.model.group);
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}
