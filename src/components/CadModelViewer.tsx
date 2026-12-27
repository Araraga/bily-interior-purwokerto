"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { OBJLoader } from "three/examples/jsm/loaders/OBJLoader.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  Box,
  Grid3X3,
  Layers,
  Loader2,
  Maximize2,
  Minimize2,
  RotateCcw,
  RefreshCw,
  Sun,
} from "lucide-react";

interface CadModelViewerProps {
  fileUrl: string;
  format: string;
  fileName?: string;
  heightClass?: string;
}

type DisplayMode = "solid" | "wireframe" | "xray";
type LightingMode = "warm" | "daylight" | "studio";

declare global {
  interface Window {
    occtimportjs?: (opts?: {
      locateFile?: (file: string) => string;
    }) => Promise<{
      ReadStepFile: (
        buffer: Uint8Array,
        params: unknown
      ) => {
        success: boolean;
        meshes: Array<{
          name?: string;
          color?: [number, number, number];
          attributes: {
            position: { array: number[] };
            normal?: { array: number[] };
          };
          index?: { array: number[] };
        }>;
      };
    }>;
  }
}

let occtScriptPromise: Promise<void> | null = null;

function loadOcctScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.occtimportjs) return Promise.resolve();
  if (!occtScriptPromise) {
    occtScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "/wasm/occt-import-js.js";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Gagal memuat engine STEP WebAssembly."));
      document.head.appendChild(script);
    });
  }
  return occtScriptPromise;
}

export default function CadModelViewer({
  fileUrl,
  format,
  fileName,
  heightClass = "h-[460px] sm:h-[560px]",
}: CadModelViewerProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [displayMode, setDisplayMode] = useState<DisplayMode>("solid");
  const [lightingMode, setLightingMode] = useState<LightingMode>("warm");
  const [autoRotate, setAutoRotate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [stats, setStats] = useState<{
    triangles: number;
    size: { x: number; y: number; z: number };
  } | null>(null);

  const controlsRef = useRef<OrbitControls | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const modelGroupRef = useRef<THREE.Group | null>(null);
  const defaultCamPosRef = useRef<THREE.Vector3>(new THREE.Vector3(3, 2.2, 3));
  const lightsRef = useRef<{
    ambient: THREE.AmbientLight;
    key: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
    rim: THREE.DirectionalLight;
    scene: THREE.Scene;
  } | null>(null);

  // Sync auto-rotate
  useEffect(() => {
    if (controlsRef.current) {
      controlsRef.current.autoRotate = autoRotate;
    }
  }, [autoRotate]);

  // Sync display mode
  useEffect(() => {
    const group = modelGroupRef.current;
    if (!group) return;
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
        mats.forEach((m) => {
          if (m instanceof THREE.MeshStandardMaterial) {
            m.wireframe = displayMode === "wireframe";
            m.transparent = displayMode === "xray";
            m.opacity = displayMode === "xray" ? 0.42 : 1;
            m.depthWrite = displayMode !== "xray";
            m.needsUpdate = true;
          }
        });
      }
    });
  }, [displayMode]);

  // Sync lighting preset
  useEffect(() => {
    const l = lightsRef.current;
    if (!l) return;
    if (lightingMode === "warm") {
      l.scene.background = new THREE.Color("#F3EFE8");
      l.ambient.color.set("#FFF7EB");
      l.ambient.intensity = 0.85;
      l.key.color.set("#FFEAD2");
      l.key.intensity = 1.45;
      l.fill.color.set("#DCE7F5");
      l.fill.intensity = 0.55;
      l.rim.intensity = 0.45;
    } else if (lightingMode === "daylight") {
      l.scene.background = new THREE.Color("#F7F9FB");
      l.ambient.color.set("#FFFFFF");
      l.ambient.intensity = 1.05;
      l.key.color.set("#FFFFFF");
      l.key.intensity = 1.5;
      l.fill.color.set("#E9F0F8");
      l.fill.intensity = 0.7;
      l.rim.intensity = 0.4;
    } else {
      l.scene.background = new THREE.Color("#1E1D1B");
      l.ambient.color.set("#DDD5C8");
      l.ambient.intensity = 0.65;
      l.key.color.set("#FFE4C4");
      l.key.intensity = 1.85;
      l.fill.color.set("#8FA8C8");
      l.fill.intensity = 0.65;
      l.rim.intensity = 0.9;
    }
  }, [lightingMode]);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let cancelled = false;
    let rafId = 0;

    setLoading(true);
    setError(null);
    setStats(null);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#F3EFE8");

    const width = host.clientWidth || 640;
    const height = host.clientHeight || 480;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.01, 5000);
    camera.position.set(3, 2.2, 3);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    host.innerHTML = "";
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.autoRotateSpeed = 1.6;
    controlsRef.current = controls;

    // Studio Lights
    const ambient = new THREE.AmbientLight("#FFF7EB", 0.85);
    scene.add(ambient);

    const key = new THREE.DirectionalLight("#FFEAD2", 1.45);
    key.position.set(5, 8, 6);
    key.castShadow = true;
    scene.add(key);

    const fill = new THREE.DirectionalLight("#DCE7F5", 0.55);
    fill.position.set(-6, 4, -4);
    scene.add(fill);

    const rim = new THREE.DirectionalLight("#FFFFFF", 0.45);
    rim.position.set(0, 5, -7);
    scene.add(rim);

    lightsRef.current = { ambient, key, fill, rim, scene };

    // Architectural subtle floor grid
    const grid = new THREE.GridHelper(6, 24, "#C5B9A7", "#DFD8CD");
    grid.position.y = 0;
    scene.add(grid);

    const modelGroup = new THREE.Group();
    modelGroupRef.current = modelGroup;
    scene.add(modelGroup);

    const defaultMaterial = () =>
      new THREE.MeshStandardMaterial({
        color: new THREE.Color("#C7A887"),
        roughness: 0.48,
        metalness: 0.08,
        side: THREE.DoubleSide,
      });

    async function loadModel() {
      try {
        const ext = (format || "").toLowerCase().replace(".", "");

        if (ext === "stl") {
          const loader = new STLLoader();
          const geometry = await loader.loadAsync(fileUrl);
          geometry.computeVertexNormals();
          const mesh = new THREE.Mesh(geometry, defaultMaterial());
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          // STL CAD files are usually Z-up; rotate to Y-up for architectural viewing
          mesh.rotation.x = -Math.PI / 2;
          modelGroup.add(mesh);
        } else if (ext === "step" || ext === "stp") {
          await loadOcctScript();
          if (!window.occtimportjs) {
            throw new Error("Engine STEP tidak tersedia di browser ini.");
          }
          const occt = await window.occtimportjs({
            locateFile: (f: string) => `/wasm/${f}`,
          });
          const resp = await fetch(fileUrl);
          if (!resp.ok) throw new Error("Gagal mengunduh file STEP.");
          const buf = new Uint8Array(await resp.arrayBuffer());
          const result = occt.ReadStepFile(buf, null);
          if (!result || !result.success || !result.meshes?.length) {
            throw new Error("File STEP tidak memiliki geometri solid yang valid.");
          }
          for (const m of result.meshes) {
            const geom = new THREE.BufferGeometry();
            geom.setAttribute(
              "position",
              new THREE.Float32BufferAttribute(m.attributes.position.array, 3)
            );
            if (m.attributes.normal?.array?.length) {
              geom.setAttribute(
                "normal",
                new THREE.Float32BufferAttribute(m.attributes.normal.array, 3)
              );
            }
            if (m.index?.array?.length) {
              geom.setIndex(m.index.array);
            }
            if (!m.attributes.normal?.array?.length) {
              geom.computeVertexNormals();
            }
            const mat = defaultMaterial();
            if (m.color && m.color.length === 3) {
              mat.color.setRGB(m.color[0], m.color[1], m.color[2]);
            }
            const mesh = new THREE.Mesh(geom, mat);
            mesh.rotation.x = -Math.PI / 2;
            modelGroup.add(mesh);
          }
        } else if (ext === "obj") {
          const loader = new OBJLoader();
          const obj = await loader.loadAsync(fileUrl);
          obj.traverse((child) => {
            if (child instanceof THREE.Mesh) {
              child.material = defaultMaterial();
            }
          });
          modelGroup.add(obj);
        } else if (ext === "glb" || ext === "gltf") {
          const loader = new GLTFLoader();
          const gltf = await loader.loadAsync(fileUrl);
          modelGroup.add(gltf.scene);
        } else {
          throw new Error(`Format .${ext} belum didukung oleh viewer.`);
        }

        if (cancelled) return;

        // Compute raw dimensions before normalization
        modelGroup.updateMatrixWorld(true);
        const rawBox = new THREE.Box3().setFromObject(modelGroup);
        const rawSize = new THREE.Vector3();
        rawBox.getSize(rawSize);

        // Count triangles
        let triangles = 0;
        modelGroup.traverse((child) => {
          if (child instanceof THREE.Mesh && child.geometry) {
            const g = child.geometry as THREE.BufferGeometry;
            if (g.index) {
              triangles += Math.round(g.index.count / 3);
            } else if (g.attributes.position) {
              triangles += Math.round(g.attributes.position.count / 3);
            }
          }
        });

        // Normalize scale to fit nicely on a 2.8-unit studio stage
        const maxDim = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
        const scale = 2.8 / maxDim;
        modelGroup.scale.setScalar(scale);
        modelGroup.updateMatrixWorld(true);

        const scaledBox = new THREE.Box3().setFromObject(modelGroup);
        const center = new THREE.Vector3();
        scaledBox.getCenter(center);

        // Sit model cleanly on y = 0 floor grid
        modelGroup.position.x -= center.x;
        modelGroup.position.z -= center.z;
        modelGroup.position.y -= scaledBox.min.y;

        const finalBox = new THREE.Box3().setFromObject(modelGroup);
        const finalCenter = new THREE.Vector3();
        finalBox.getCenter(finalCenter);

        controls.target.copy(finalCenter);
        defaultCamPosRef.current.set(
          finalCenter.x + 2.8,
          finalCenter.y + 1.9,
          finalCenter.z + 2.8
        );
        camera.position.copy(defaultCamPosRef.current);
        controls.update();

        setStats({
          triangles,
          size: {
            x: Number(rawSize.x.toFixed(1)),
            y: Number(rawSize.z.toFixed(1)),
            z: Number(rawSize.y.toFixed(1)),
          },
        });
        setLoading(false);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Gagal memuat model 3D. Periksa kembali file yang diunggah."
        );
        setLoading(false);
      }
    }

    loadModel();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(host);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      renderer.dispose();
    };
  }, [fileUrl, format]);

  const handleResetView = () => {
    if (!cameraRef.current || !controlsRef.current) return;
    cameraRef.current.position.copy(defaultCamPosRef.current);
    controlsRef.current.update();
  };

  const toggleFullscreen = async () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden rounded-3xl border border-[#1C1A17]/10 bg-[#F3EFE8] shadow-sm ${
        isFullscreen ? "h-screen w-screen rounded-none" : heightClass
      }`}
    >
      <div ref={canvasHostRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Top left badge */}
      <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C1A17]/80 px-3 py-1 text-[11px] font-semibold tracking-wider text-white uppercase backdrop-blur-md">
          <Box className="h-3.5 w-3.5 text-[#D4B08C]" />
          {format.toUpperCase()} 3D CAD
        </span>
        {fileName && (
          <span className="hidden rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-[#4A453E] backdrop-blur-md sm:inline-block">
            {fileName}
          </span>
        )}
      </div>

      {/* Bottom left stats & gesture hint */}
      {stats && !loading && !error && (
        <div className="pointer-events-none absolute bottom-4 left-4 hidden flex-col gap-1 rounded-2xl bg-white/85 px-3.5 py-2.5 text-[11px] text-[#4A453E] shadow-sm backdrop-blur-md sm:flex">
          <span className="font-semibold text-[#1C1A17]">
            Dimensi Model: {stats.size.x} × {stats.size.y} × {stats.size.z} unit
          </span>
          <span className="text-[#6E675E]">
            {stats.triangles.toLocaleString("id-ID")} segitiga · Geser untuk putar, scroll untuk zoom
          </span>
        </div>
      )}

      {/* Right Floating Toolbar */}
      <div className="absolute right-4 bottom-4 flex flex-wrap items-center gap-1.5 rounded-2xl border border-[#1C1A17]/10 bg-white/90 p-1.5 shadow-md backdrop-blur-md">
        <button
          type="button"
          onClick={() =>
            setDisplayMode((m) =>
              m === "solid" ? "wireframe" : m === "wireframe" ? "xray" : "solid"
            )
          }
          title="Ubah mode tampilan (Solid / Wireframe / X-Ray)"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#1C1A17] hover:bg-[#F2EFE8]"
        >
          {displayMode === "wireframe" ? (
            <Grid3X3 className="h-3.5 w-3.5 text-[#8B6642]" />
          ) : (
            <Layers className="h-3.5 w-3.5 text-[#8B6642]" />
          )}
          <span className="capitalize">{displayMode}</span>
        </button>

        <button
          type="button"
          onClick={() =>
            setLightingMode((l) =>
              l === "warm" ? "daylight" : l === "daylight" ? "studio" : "warm"
            )
          }
          title="Ganti pencahayaan"
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#1C1A17] hover:bg-[#F2EFE8]"
        >
          <Sun className="h-3.5 w-3.5 text-[#8B6642]" />
          <span className="hidden sm:inline">
            {lightingMode === "warm"
              ? "Hangat"
              : lightingMode === "daylight"
              ? "Terang"
              : "Gelap"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setAutoRotate((r) => !r)}
          title="Putar otomatis"
          className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-medium transition-colors ${
            autoRotate
              ? "bg-[#1C1A17] text-white"
              : "text-[#1C1A17] hover:bg-[#F2EFE8]"
          }`}
        >
          <RefreshCw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={handleResetView}
          title="Reset posisi kamera"
          className="inline-flex items-center rounded-xl px-2.5 py-1.5 text-xs text-[#1C1A17] hover:bg-[#F2EFE8]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          onClick={toggleFullscreen}
          title="Layar penuh"
          className="inline-flex items-center rounded-xl px-2.5 py-1.5 text-xs text-[#1C1A17] hover:bg-[#F2EFE8]"
        >
          {isFullscreen ? (
            <Minimize2 className="h-3.5 w-3.5" />
          ) : (
            <Maximize2 className="h-3.5 w-3.5" />
          )}
        </button>
      </div>

      {/* Loading overlay */}
      {loading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F3EFE8]/90 backdrop-blur-sm">
          <Loader2 className="h-8 w-8 animate-spin text-[#8B6642]" />
          <p className="mt-3 text-sm font-medium text-[#1C1A17]">
            Memuat model 3D ({format.toUpperCase()})...
          </p>
          <p className="mt-1 text-xs text-[#635D55]">
            Menyiapkan geometri interaktif untuk Anda
          </p>
        </div>
      )}

      {/* Error overlay */}
      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F3EFE8]/95 p-6 text-center">
          <p className="text-sm font-semibold text-red-700">{error}</p>
          <p className="mt-1 text-xs text-[#635D55]">
            Anda tetap dapat mengunduh file asli di panel spesifikasi.
          </p>
        </div>
      )}
    </div>
  );
}
