import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from '../utils/webgl';

// Module-level scratch objects to prevent per-frame GC allocations
const _dummy = new THREE.Object3D();
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();

export const HeroScene3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x060709, 1);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060709, 0.048);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0.4, 9.8);

    // Studio IBL environment so titanium and glass catch crisp reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Three-point warm/cool gallery lighting rig
    const hemi = new THREE.HemisphereLight(0x9fb8ff, 0x16161d, 0.9);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.4);
    keyLight.position.set(7, 8, 9);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b82f6, 2.1);
    rimLight.position.set(-8, 3, -6);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0x60a5fa, 1.4, 18, 2);
    accentPoint.position.set(2, -2, 5);
    scene.add(accentPoint);

    // Composite Hero Sculpture: Obsidian Node Core
    const sculpture = new THREE.Group();
    sculpture.position.set(width >= 1024 ? 1.6 : 0, 0.1, -1.2);
    scene.add(sculpture);

    // Shared calibrated PBR materials (varied roughness & metalness across adjacent parts)
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x2c303a,
      metalness: 0.92,
      roughness: 0.24,
    });

    const matteObsidianMat = new THREE.MeshStandardMaterial({
      color: 0x111318,
      metalness: 0.2,
      roughness: 0.72,
    });

    const silverTickMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.95,
      roughness: 0.18,
    });

    const glassCoreMat = new THREE.MeshPhysicalMaterial({
      color: 0x8fb8ff,
      metalness: 0.05,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      ior: 1.6,
      thickness: 1.4,
      transmission: isSoftwareGl ? 0 : 0.85,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 1,
    });

    // 1. Outer gimbal ring
    const outerRingGeo = new THREE.TorusGeometry(3.25, 0.055, 20, 128);
    const outerRing = new THREE.Mesh(outerRingGeo, titaniumMat);
    outerRing.rotation.x = Math.PI * 0.32;
    sculpture.add(outerRing);

    // 2. Instanced precision dial ticks along outer ring
    const tickCount = 36;
    const tickGeo = new THREE.BoxGeometry(0.03, 0.14, 0.06);
    const ticks = new THREE.InstancedMesh(tickGeo, silverTickMat, tickCount);
    for (let i = 0; i < tickCount; i++) {
      const angle = (i / tickCount) * Math.PI * 2;
      _dummy.position.set(Math.cos(angle) * 3.25, Math.sin(angle) * 3.25, 0);
      _dummy.rotation.set(0, 0, angle + Math.PI / 2);
      const major = i % 3 === 0 ? 1.4 : 0.85;
      _dummy.scale.set(1, major, 1);
      _dummy.updateMatrix();
      ticks.setMatrixAt(i, _dummy.matrix);
    }
    ticks.instanceMatrix.needsUpdate = true;
    ticks.computeBoundingSphere();
    outerRing.add(ticks);

    // 3. Inner architectural hex ring
    const innerRingGroup = new THREE.Group();
    innerRingGroup.rotation.set(-0.4, 0.6, 0.25);
    const innerRingGeo = new THREE.TorusGeometry(2.25, 0.09, 12, 6);
    const innerRing = new THREE.Mesh(innerRingGeo, matteObsidianMat);
    innerRingGroup.add(innerRing);

    const innerEdgeGeo = new THREE.EdgesGeometry(innerRingGeo, 14);
    const innerEdgeMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.45,
    });
    const innerEdges = new THREE.LineSegments(innerEdgeGeo, innerEdgeMat);
    innerRingGroup.add(innerEdges);
    sculpture.add(innerRingGroup);

    // 4. Mid brushed silver gyro ring
    const midRingGeo = new THREE.TorusGeometry(1.65, 0.032, 16, 96);
    const midRing = new THREE.Mesh(midRingGeo, silverTickMat);
    midRing.rotation.x = Math.PI * 0.5;
    sculpture.add(midRing);

    // 5. Central faceted refractive core + luminous wireframe nucleus
    const coreGeo = new THREE.IcosahedronGeometry(1.05, 0);
    const coreMesh = new THREE.Mesh(coreGeo, glassCoreMat);
    sculpture.add(coreMesh);

    const innerCoreGeo = new THREE.OctahedronGeometry(0.56, 0);
    const innerCoreEdges = new THREE.EdgesGeometry(innerCoreGeo);
    const innerCoreLineMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.9,
    });
    const innerCoreWire = new THREE.LineSegments(innerCoreEdges, innerCoreLineMat);
    sculpture.add(innerCoreWire);

    const nucleusGeo = new THREE.SphereGeometry(0.18, 24, 24);
    const nucleusMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.6,
      roughness: 0.15,
      metalness: 0.3,
    });
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    sculpture.add(nucleus);

    // 6. Orbiting satellite nodes & constellation edges ("theutkarshnode")
    const nodeCount = 24;
    const nodeSpheresGeo = new THREE.SphereGeometry(0.065, 16, 16);
    const nodeSpheres = new THREE.InstancedMesh(nodeSpheresGeo, silverTickMat, nodeCount);
    const nodeSeeds = Array.from({ length: nodeCount }, (_, i) => ({
      radius: 2.3 + (i % 4) * 0.55,
      speed: 0.08 + (i % 5) * 0.03,
      angle: (i / nodeCount) * Math.PI * 2,
      elev: ((i % 7) - 3) * 0.42,
      scale: 0.7 + (i % 3) * 0.35,
    }));
    const nodePositions = Array.from({ length: nodeCount }, () => new THREE.Vector3());
    nodeSpheres.frustumCulled = false;
    sculpture.add(nodeSpheres);

    // Dynamic constellation lines between nearby nodes
    const maxLineSegments = nodeCount * 3;
    const linePositions = new Float32Array(maxLineSegments * 2 * 3);
    const constellationGeo = new THREE.BufferGeometry();
    constellationGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    constellationGeo.setDrawRange(0, 0);
    const constellationMat = new THREE.LineBasicMaterial({
      color: 0x60a5fa,
      transparent: true,
      opacity: 0.24,
    });
    const constellationLines = new THREE.LineSegments(constellationGeo, constellationMat);
    sculpture.add(constellationLines);

    // 7. Ambient fine dust field
    const starCount = 260;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 28;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 18 - 4;
    }
    const starsGeo = new THREE.BufferGeometry();
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0xa1a1aa,
      size: 0.042,
      transparent: true,
      opacity: 0.55,
      sizeAttenuation: true,
    });
    const stars = new THREE.Points(starsGeo, starsMat);
    scene.add(stars);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Mouse parallax & scroll targets
    let pointerX = 0;
    let pointerY = 0;
    let scrollNorm = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / window.innerWidth) * 2 - 1;
      pointerY = -(e.clientY / window.innerHeight) * 2 + 1;
    };

    const handleScroll = () => {
      scrollNorm = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('scroll', handleScroll, { passive: true });

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      sculpture.position.x = w >= 1024 ? 1.65 : 0;
    };
    window.addEventListener('resize', handleResize);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost, false);

    // Render loop with software WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function updateScene(elapsed: number, dt: number) {
      const motionScale = prefersReduced ? 0.12 : 1;

      outerRing.rotation.z = elapsed * 0.11 * motionScale;
      innerRingGroup.rotation.y = elapsed * -0.18 * motionScale;
      innerRingGroup.rotation.x = -0.4 + Math.sin(elapsed * 0.25) * 0.16 * motionScale;
      midRing.rotation.z = elapsed * 0.28 * motionScale;
      midRing.rotation.y = elapsed * 0.2 * motionScale;
      coreMesh.rotation.y = elapsed * 0.24 * motionScale;
      coreMesh.rotation.x = elapsed * 0.14 * motionScale;
      innerCoreWire.rotation.y = -elapsed * 0.42 * motionScale;
      innerCoreWire.rotation.z = elapsed * 0.2 * motionScale;
      stars.rotation.y = elapsed * 0.015 * motionScale;

      // Update instanced orbiting nodes
      for (let i = 0; i < nodeCount; i++) {
        const s = nodeSeeds[i];
        const a = s.angle + elapsed * s.speed * motionScale;
        const y = s.elev + Math.sin(elapsed * 0.5 + i) * 0.22 * motionScale;
        const px = Math.cos(a) * s.radius;
        const pz = Math.sin(a) * s.radius;
        nodePositions[i].set(px, y, pz);
        _dummy.position.set(px, y, pz);
        _dummy.rotation.set(0, 0, 0);
        _dummy.scale.setScalar(s.scale);
        _dummy.updateMatrix();
        nodeSpheres.setMatrixAt(i, _dummy.matrix);
      }
      nodeSpheres.instanceMatrix.needsUpdate = true;

      // Update constellation edges between nearby nodes
      let segIndex = 0;
      const thresholdSq = 2.65 * 2.65;
      for (let i = 0; i < nodeCount && segIndex < maxLineSegments; i++) {
        _vecA.copy(nodePositions[i]);
        for (let j = i + 1; j < nodeCount && segIndex < maxLineSegments; j++) {
          _vecB.copy(nodePositions[j]);
          if (_vecA.distanceToSquared(_vecB) < thresholdSq) {
            const offset = segIndex * 6;
            linePositions[offset] = _vecA.x;
            linePositions[offset + 1] = _vecA.y;
            linePositions[offset + 2] = _vecA.z;
            linePositions[offset + 3] = _vecB.x;
            linePositions[offset + 4] = _vecB.y;
            linePositions[offset + 5] = _vecB.z;
            segIndex += 1;
          }
        }
      }
      constellationGeo.setDrawRange(0, segIndex * 2);
      constellationGeo.attributes.position.needsUpdate = true;

      // Smoothly damp camera toward pointer parallax & scroll drift
      const targetCamX = pointerX * 0.9 * motionScale;
      const targetCamY = 0.4 + pointerY * 0.55 * motionScale - scrollNorm * 0.65;
      const targetCamZ = 9.8 + scrollNorm * 1.4;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, targetCamX, 3.2, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, targetCamY, 3.2, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 3.2, dt);
      camera.lookAt(sculpture.position.x * 0.25, 0, -0.5);
    }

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
      updateScene(clock.getElapsedTime(), dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = window.requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);

      outerRingGeo.dispose();
      tickGeo.dispose();
      innerRingGeo.dispose();
      innerEdgeGeo.dispose();
      midRingGeo.dispose();
      coreGeo.dispose();
      innerCoreGeo.dispose();
      innerCoreEdges.dispose();
      nucleusGeo.dispose();
      nodeSpheresGeo.dispose();
      constellationGeo.dispose();
      starsGeo.dispose();

      titaniumMat.dispose();
      matteObsidianMat.dispose();
      silverTickMat.dispose();
      glassCoreMat.dispose();
      innerEdgeMat.dispose();
      innerCoreLineMat.dispose();
      nucleusMat.dispose();
      constellationMat.dispose();
      starsMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`pointer-events-none ${className}`} aria-hidden="true" />;
};
