import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { config } from "../experience.config";
export function Moon({ reduced }: { reduced: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }
    const el = host.current!;
    let disposed = false,
      frame = 0,
      texture: THREE.Texture | undefined,
      heightMap: THREE.Texture | undefined;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    renderer.setClearColor(0, 0);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene(),
      camera = new THREE.PerspectiveCamera(30, 1, 0.1, 20);
    camera.position.z = 4.1;
    const geometry = new THREE.SphereGeometry(1, 64, 48);
    const material = new THREE.MeshStandardMaterial({
      roughness: 1,
      bumpScale: 0.018,
      color: "#e1e5ef",
    });
    const sphere = new THREE.Mesh(geometry, material);
    sphere.rotation.y = -Math.PI / 2;
    sphere.rotation.z = 0.12;
    scene.add(sphere);
    scene.add(new THREE.AmbientLight("#cad5ef", 1.8));
    const light = new THREE.DirectionalLight("#fff7e9", 2.5);
    light.position.set(-1.5, 2, 8);
    scene.add(light);
    const resize = new ResizeObserver(() => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      renderer.render(scene, camera);
    });
    resize.observe(el);
    const render = (t: number) => {
      if (disposed) return;
      if (!reduced)
        sphere.rotation.y =
          -Math.PI / 2 +
          Math.sin(t * 0.000008) * 0.025 * config.animationIntensity;
      renderer.render(scene, camera);
      if (!reduced) frame = requestAnimationFrame(render);
    };
    new THREE.TextureLoader().load(
      config.assets.moonTexture,
      (t) => {
        if (disposed) {
          t.dispose();
          return;
        }
        texture = t;
        t.colorSpace = THREE.SRGBColorSpace;
        material.map = t;
        material.needsUpdate = true;
        setReady(true);
        render(0);
      },
      undefined,
      () => setReady(false),
    );
    new THREE.TextureLoader().load(
      config.assets.moonHeight,
      (t) => {
        if (disposed) {
          t.dispose();
          return;
        }
        heightMap = t;
        material.bumpMap = t;
        material.needsUpdate = true;
        renderer.render(scene, camera);
      },
      undefined,
      () => {},
    );
    const visibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden && texture) render(performance.now());
    };
    const lost = (e: Event) => {
      e.preventDefault();
      setReady(false);
      cancelAnimationFrame(frame);
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      texture?.dispose();
      heightMap?.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced]);
  return (
    <>
      <div className="moon-halo" />
      <div className="moon-fallback" style={{ opacity: ready ? 0 : 1 }}>
        <img
          src={config.assets.moonFallback}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
        />
      </div>
      <div
        ref={host}
        className="moon-webgl"
        style={{ opacity: ready ? 1 : 0 }}
      />
    </>
  );
}
