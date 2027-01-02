'use client';
import { useEffect, useRef } from 'react';
import type * as THREE from 'three';

/** Stylised 3D rose built from layered petals (Three.js), floating petals, mouse parallax. */
export default function RoseCanvas() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let disposed = false; let raf = 0; let cleanup = () => {};
    (async () => {
      const THREE = await import('three');
      if (disposed || !ref.current) return;
      const el = ref.current;
      const mobile = window.matchMedia('(max-width: 820px)').matches;
      const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
      const renderer = new THREE.WebGLRenderer({ antialias: !mobile, alpha: true, powerPreference: mobile ? 'low-power' : 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, mobile || saveData ? 1.5 : 2));
      el.appendChild(renderer.domElement);
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0.4, 9);
      scene.add(new THREE.AmbientLight(0xffe9ec, 1.1));
      const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 6, 6); scene.add(key);
      const rim = new THREE.PointLight(0xd4af6a, 30); rim.position.set(-5, 2, 3); scene.add(rim);
      const rose = new THREE.Group(); scene.add(rose);
      const petalMat = (c: number) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.55, clearcoat: 0.5, sheen: 1, sheenColor: new THREE.Color(0xff8fab), side: THREE.DoubleSide });
      const layers: [number, number, number, number][] = [
        [5, 0.55, 0.9, 0x8f0f35], [7, 0.85, 1.25, 0xa3123f], [9, 1.15, 1.55, 0xb3123f], [11, 1.45, 1.8, 0xc21847],
      ];
      layers.forEach(([count, radius, len, color], li) => {
        for (let i = 0; i < count; i++) {
          const geo = new THREE.SphereGeometry(1, mobile ? 16 : 24, mobile ? 12 : 18, 0, Math.PI * 0.85, 0, Math.PI * 0.62);
          const petal = new THREE.Mesh(geo, petalMat(color));
          const a = (i / count) * Math.PI * 2 + li * 0.55;
          petal.scale.set(0.72, len, 0.72);
          petal.position.set(Math.cos(a) * radius * 0.55, 1.55 - li * 0.34, Math.sin(a) * radius * 0.55);
          petal.rotation.set(Math.sin(a) * (0.55 + li * 0.28), -a + Math.PI / 2, Math.cos(a) * (0.55 + li * 0.28));
          rose.add(petal);
        }
      });
      const bud = new THREE.Mesh(new THREE.SphereGeometry(0.52, mobile ? 20 : 32, mobile ? 16 : 24), petalMat(0x7a0c2e));
      bud.scale.set(1, 1.25, 1); bud.position.y = 1.75; rose.add(bud);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.1, 3.4, 12), new THREE.MeshStandardMaterial({ color: 0x2f5d3a, roughness: 0.7 }));
      stem.position.y = -0.9; rose.add(stem);
      const leafMat = new THREE.MeshStandardMaterial({ color: 0x356b42, roughness: 0.65, side: THREE.DoubleSide });
      [-1, 1].forEach((s) => {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 0.8, 0, Math.PI * 0.5), leafMat);
        leaf.scale.set(0.9, 0.28, 0.45); leaf.position.set(s * 0.75, -1.15, 0); leaf.rotation.z = s * -0.7; rose.add(leaf);
      });
      const petals: THREE.Mesh[] = [];
      for (let i = 0; i < (mobile || saveData ? 18 : 42); i++) {
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8, 0, Math.PI, 0, Math.PI * 0.6),
          new THREE.MeshStandardMaterial({ color: i % 3 ? 0xe75480 : 0xd4af6a, roughness: 0.6, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }));
        p.position.set((Math.random() - 0.5) * 9, (Math.random() - 0.5) * 7, (Math.random() - 0.5) * 4 - 1);
        p.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
        scene.add(p); petals.push(p);
      }
      let mx = 0, my = 0;
      const onMove = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; mx = (e.clientX / window.innerWidth - 0.5); my = (e.clientY / window.innerHeight - 0.5); };
      window.addEventListener('pointermove', onMove, { passive: true });
      const resize = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); };
      resize(); window.addEventListener('resize', resize);
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const clock = new THREE.Clock();
      let visible = true;
      const tick = () => {
        raf = 0;
        if (!visible || document.hidden) return;
        const t = clock.getElapsedTime();
        if (!reduced) {
          rose.rotation.y = t * 0.35 + mx * 0.8;
          rose.rotation.x = my * 0.35;
          rose.position.y = Math.sin(t * 1.1) * 0.16;
          petals.forEach((p, i) => { p.position.y -= 0.006 + (i % 5) * 0.0015; p.rotation.x += 0.008; p.rotation.z += 0.005; if (p.position.y < -3.8) p.position.y = 3.8; });
        }
        renderer.render(scene, camera);
        if (!reduced) raf = requestAnimationFrame(tick);
      };
      const start = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(tick); };
      const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible) start(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }, { threshold: 0.02 });
      observer.observe(el);
      const onVisibility = () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else start(); };
      document.addEventListener('visibilitychange', onVisibility);
      start();
      cleanup = () => { cancelAnimationFrame(raf); observer.disconnect(); document.removeEventListener('visibilitychange', onVisibility); window.removeEventListener('pointermove', onMove); window.removeEventListener('resize', resize); renderer.dispose(); el.innerHTML = ''; };
    })();
    return () => { disposed = true; cleanup(); };
  }, []);
  return <div ref={ref} className="rose-canvas" aria-hidden="true" />;
}
