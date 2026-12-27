import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ExternalLink, Pause, Play, RotateCcw } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioData';
import { createProjectSlabTexture, detectSoftwareWebGL } from '../utils/webgl';

interface ProjectOrbital3DProps {
  projects: PortfolioProject[];
  onInspectProject: (project: PortfolioProject) => void;
}

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();

export const ProjectOrbital3D: React.FC<ProjectOrbital3DProps> = ({
  projects,
  onInspectProject,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [dockOpen, setDockOpen] = useState(true);

  const activeIdxRef = useRef(0);
  const autoOrbitRef = useRef(true);
  const transitionGoalRef = useRef<number | null>(null);
  const onInspectRef = useRef(onInspectProject);
  const projectsRef = useRef(projects);

  activeIdxRef.current = activeIndex;
  autoOrbitRef.current = autoOrbit;
  onInspectRef.current = onInspectProject;
  projectsRef.current = projects;

  const focusProject = (index: number) => {
    const safeIdx = ((index % projects.length) + projects.length) % projects.length;
    setActiveIndex(safeIdx);
    setAutoOrbit(false);
    transitionGoalRef.current = safeIdx;
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container || projects.length === 0) return;

    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x080a0f, 1);

    const width = container.clientWidth || 960;
    const height = container.clientHeight || 540;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x080a0f, 0.04);

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 80);
    camera.position.set(0, 1.9, 8.6);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 13;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.62;

    controls.addEventListener('start', () => {
      transitionGoalRef.current = null;
    });

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    // Lighting rig
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.85);
    scene.add(hemi);
    const key = new THREE.DirectionalLight(0xfff4e6, 2.2);
    key.position.set(8, 10, 8);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x3b82f6, 1.8);
    rim.position.set(-7, 4, -8);
    scene.add(rim);

    // Subtle matte gallery floor grid disc
    const floorGeo = new THREE.CircleGeometry(14, 64);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0d12,
      roughness: 0.82,
      metalness: 0.18,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -2.2;
    scene.add(floor);

    const ringLineGeo = new THREE.TorusGeometry(4.15, 0.015, 10, 128);
    const ringLineMat = new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.9,
    });
    const orbitTrack = new THREE.Mesh(ringLineGeo, ringLineMat);
    orbitTrack.rotation.x = Math.PI / 2;
    orbitTrack.position.y = -2.18;
    scene.add(orbitTrack);

    // Center pedestal sculpture (composite titanium core)
    const centerGroup = new THREE.Group();
    const baseGeo = new THREE.CylinderGeometry(0.9, 1.15, 0.24, 32);
    const chassisMat = new THREE.MeshStandardMaterial({
      color: 0x1f2430,
      metalness: 0.88,
      roughness: 0.28,
    });
    const pedestal = new THREE.Mesh(baseGeo, chassisMat);
    pedestal.position.y = -2.08;
    centerGroup.add(pedestal);

    const centerKnotGeo = new THREE.OctahedronGeometry(0.85, 0);
    const centerGlassMat = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.1,
      roughness: 0.1,
      clearcoat: 1.0,
      transmission: isSoftwareGl ? 0 : 0.82,
      transparent: true,
      opacity: isSoftwareGl ? 0.38 : 1,
    });
    const centerKnot = new THREE.Mesh(centerKnotGeo, centerGlassMat);
    centerGroup.add(centerKnot);

    const haloGeo = new THREE.TorusGeometry(1.35, 0.025, 12, 64);
    const halo = new THREE.Mesh(haloGeo, ringLineMat);
    halo.rotation.x = Math.PI * 0.36;
    centerGroup.add(halo);
    scene.add(centerGroup);

    // Build orbiting monolith slabs for each project
    const slabGroup = new THREE.Group();
    scene.add(slabGroup);

    const displayProjects = projects.slice(0, 6);
    const orbitRadius = 4.15;
    const slabChassisGeo = new THREE.BoxGeometry(1.92, 2.52, 0.11);
    const slabFaceGeo = new THREE.PlaneGeometry(1.82, 2.42);
    const slabAccentGeo = new THREE.BoxGeometry(1.96, 0.04, 0.13);
    const maxAniso = renderer.capabilities.getMaxAnisotropy();

    const hitTargets: THREE.Mesh[] = [];
    const createdTextures: THREE.CanvasTexture[] = [];
    const createdMaterials: THREE.Material[] = [];
    const slabAnchors: Array<{ group: THREE.Group; baseAngle: number }> = [];

    displayProjects.forEach((proj, idx) => {
      const angle = (idx / displayProjects.length) * Math.PI * 2;
      const anchor = new THREE.Group();
      anchor.position.set(Math.sin(angle) * orbitRadius, 0, Math.cos(angle) * orbitRadius);
      anchor.lookAt(0, 0, 0);
      anchor.rotateY(Math.PI);

      const frame = new THREE.Mesh(slabChassisGeo, chassisMat);
      anchor.add(frame);

      const accentMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(proj.accentHex),
        emissive: new THREE.Color(proj.accentHex),
        emissiveIntensity: 0.7,
        metalness: 0.6,
        roughness: 0.2,
      });
      createdMaterials.push(accentMat);

      const bottomTrim = new THREE.Mesh(slabAccentGeo, accentMat);
      bottomTrim.position.y = -1.28;
      anchor.add(bottomTrim);

      const tex = createProjectSlabTexture(proj, idx, maxAniso);
      createdTextures.push(tex);
      const faceMat = new THREE.MeshStandardMaterial({
        map: tex,
        roughness: 0.35,
        metalness: 0.15,
      });
      createdMaterials.push(faceMat);

      const frontFace = new THREE.Mesh(slabFaceGeo, faceMat);
      frontFace.position.z = 0.058;
      frontFace.userData.projectIndex = idx;
      frontFace.layers.enable(1);
      anchor.add(frontFace);
      hitTargets.push(frontFace);

      const backFace = new THREE.Mesh(slabFaceGeo, faceMat);
      backFace.position.z = -0.058;
      backFace.rotation.y = Math.PI;
      backFace.userData.projectIndex = idx;
      backFace.layers.enable(1);
      anchor.add(backFace);
      hitTargets.push(backFace);

      slabGroup.add(anchor);
      slabAnchors.push({ group: anchor, baseAngle: angle });
    });

    // Raycasting for hover/click inspection
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let hoveredIndex: number | null = null;
    let pointerDownPos = { x: 0, y: 0 };

    const updatePointer = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        const idx = hits[0].object.userData.projectIndex as number;
        if (idx === activeIdxRef.current) {
          const p = displayProjects[idx];
          if (p) onInspectRef.current(p);
        } else {
          setActiveIndex(idx);
          setAutoOrbit(false);
          transitionGoalRef.current = idx;
        }
      }
    };

    let lastHoverCheck = 0;
    const handlePointerMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(e);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0) {
        hoveredIndex = hits[0].object.userData.projectIndex as number;
        renderer.domElement.style.cursor = 'pointer';
      } else {
        hoveredIndex = null;
        renderer.domElement.style.cursor = 'grab';
      }
    };

    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);

    const handleResize = () => {
      const w = container.clientWidth || 960;
      const h = container.clientHeight || 540;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Loop with smooth damping & software WebGL guard
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.ALREADY_SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();

      if (autoOrbitRef.current) {
        slabGroup.rotation.y += dt * 0.14;
      }

      centerKnot.rotation.y = elapsed * 0.35;
      centerKnot.rotation.x = elapsed * 0.2;
      halo.rotation.z = -elapsed * 0.25;

      // Subtle hover float and scale lift on each slab
      slabAnchors.forEach(({ group }, idx) => {
        const targetY = Math.sin(elapsed * 0.9 + idx * 1.1) * 0.14 + (hoveredIndex === idx ? 0.22 : 0);
        const targetScale = hoveredIndex === idx || idx === activeIdxRef.current ? 1.06 : 1.0;
        group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 5, dt);
        const s = THREE.MathUtils.damp(group.scale.x, targetScale, 6, dt);
        group.scale.setScalar(s);
      });

      // Smooth scripted focus camera glide when user picks a slab via dock
      if (transitionGoalRef.current !== null && slabAnchors[transitionGoalRef.current]) {
        const anchor = slabAnchors[transitionGoalRef.current].group;
        anchor.getWorldPosition(_camTargetLook);
        _camTargetPos.copy(_camTargetLook).normalize().multiplyScalar(8.4);
        _camTargetPos.y = 1.25;

        camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 4.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTargetLook.x * 0.45, 4.5, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTargetLook.y * 0.3, 4.5, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTargetLook.z * 0.45, 4.5, dt);

        if (camera.position.distanceTo(_camTargetPos) < 0.08) {
          transitionGoalRef.current = null;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      controls.dispose();

      floorGeo.dispose();
      ringLineGeo.dispose();
      baseGeo.dispose();
      centerKnotGeo.dispose();
      haloGeo.dispose();
      slabChassisGeo.dispose();
      slabFaceGeo.dispose();
      slabAccentGeo.dispose();

      floorMat.dispose();
      ringLineMat.dispose();
      chassisMat.dispose();
      centerGlassMat.dispose();
      createdTextures.forEach((t) => t.dispose());
      createdMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [projects]);

  const activeProject = projects[activeIndex] || projects[0];

  return (
    <div className="relative h-[500px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#080a0f] sm:h-[580px]">
      {/* Dedicated isolated WebGL canvas mount */}
      <div ref={mountRef} className="h-full w-full" />

      {/* Minimal top-left title cue (opaque dark backing, zero backdrop-filter over WebGL) */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-xl border border-white/10 bg-[#080a0f]/88 px-3.5 py-2 sm:left-6 sm:top-6">
        <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          Interactive Orbit
        </p>
        <p className="mt-0.5 text-sm font-semibold text-zinc-100">
          Drag to rotate · Click any slab to inspect
        </p>
      </div>

      {/* Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="absolute bottom-4 left-1/2 z-20 flex w-[min(680px,92%)] -translate-x-1/2 flex-col items-center">
        <button
          type="button"
          onClick={() => setDockOpen((v) => !v)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-t-lg rounded-b-sm border border-white/10 bg-[#0b0e14]/92 px-3 py-1 text-[11px] font-medium text-zinc-300 transition-colors hover:text-white"
        >
          {dockOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
          <span>{dockOpen ? 'Hide Controls' : 'Show Controls'}</span>
        </button>

        {dockOpen && activeProject && (
          <div className="flex w-full flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#0b0e14]/92 px-3 py-2.5 shadow-2xl sm:flex-nowrap sm:px-4">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => focusProject(activeIndex - 1)}
                aria-label="Previous project"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => focusProject(activeIndex + 1)}
                aria-label="Next project"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="min-w-0 flex-1 text-center sm:text-left">
              <p className="truncate font-display text-sm font-semibold text-white">
                {activeProject.title}
              </p>
              <p className="truncate font-mono text-[11px] tabular-nums text-zinc-400">
                0{activeIndex + 1} / 0{Math.min(projects.length, 6)} · {activeProject.language}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setAutoOrbit((v) => !v)}
                aria-label={autoOrbit ? 'Pause auto-orbit' : 'Resume auto-orbit'}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-xs font-medium text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                {autoOrbit ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                <span className="hidden sm:inline">{autoOrbit ? 'Pause' : 'Orbit'}</span>
              </button>

              <button
                type="button"
                onClick={() => focusProject(0)}
                aria-label="Reset camera view"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 text-zinc-300 transition-colors hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => onInspectProject(activeProject)}
                className="flex h-8 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
              >
                <span>Open</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
