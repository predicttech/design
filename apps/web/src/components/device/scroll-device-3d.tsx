"use client"

import React, { Suspense, useEffect, useMemo, useRef, useState } from "react"
import { Canvas, useFrame } from "@react-three/fiber"
import { Center, ContactShadows, Environment } from "@react-three/drei"
import * as THREE from "three"
import { FBXLoader } from "three/examples/jsm/loaders/FBXLoader.js"

export type DeviceColor = "Black" | "Purple" | "White"

const COLOR_MAP: Record<DeviceColor, string> = {
  Black: "#1e2429",
  Purple: "#6b35d9",
  White: "#f0f2f4",
}

function getScrollProgress(): number {
  if (typeof window === "undefined") return 0
  const max = document.documentElement.scrollHeight - window.innerHeight
  if (max <= 0) return 0
  return Math.min(1, Math.max(0, window.scrollY / max))
}

function dwellEase(t: number): number {
  const clamped = Math.min(1, Math.max(0, (t - 0.2) / 0.6))
  return clamped * clamped * (3 - 2 * clamped)
}

function getSectionCenterY(id: string, vh: number): number {
  if (typeof document === "undefined") return 0
  const el = document.getElementById(id)
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  return Math.max(0, rect.top + window.scrollY + rect.height * 0.5 - vh * 0.5)
}

function getSectionFactor(id: string): number {
  if (typeof document === "undefined") return 0
  const el = document.getElementById(id)
  if (!el) return 0
  const rect = el.getBoundingClientRect()
  const vh = window.innerHeight || 900
  const center = rect.top + rect.height * 0.5
  // 1 when section is centered in viewport, 0 when far away
  const dist = Math.abs(center - vh * 0.5) / (vh * 0.75)
  return Math.max(0, 1 - dist)
}

let fbxCachePromise: Promise<THREE.Group> | null = null

function loadDeviceFbx(): Promise<THREE.Group> {
  if (!fbxCachePromise) {
    fbxCachePromise = fetch("/device/device-new.fbx")
      .then((res) => {
        if (!res.ok) throw new Error(`Failed to load FBX: ${res.status}`)
        return res.arrayBuffer()
      })
      .then((buffer) => {
        const loader = new FBXLoader()
        const origWarn = console.warn
        console.warn = (...args: unknown[]) => {
          const msg = typeof args[0] === "string" ? args[0] : ""
          if (
            msg.includes("THREE.FBXLoader: You are loading an asset with a Z-UP") ||
            msg.includes("THREE.FBXLoader: Orthographic cameras not supported yet")
          ) {
            return
          }
          origWarn(...args)
        }
        let object: THREE.Group
        try {
          object = loader.parse(buffer, "/device/")
        } finally {
          console.warn = origWarn
        }

        // The FBX includes a studio set. Use the device's rest pose for scroll rotation.
        const device = new THREE.Group()
        object.updateMatrixWorld(true)
        object.traverse((part) => {
          if (!(part instanceof THREE.SkinnedMesh)) return
          const mesh = new THREE.Mesh(part.geometry, part.material)
          mesh.name = part.name
          mesh.applyMatrix4(part.matrixWorld)
          device.add(mesh)
        })
        device.rotation.x = Math.PI / 2
        const box = new THREE.Box3().setFromObject(device)
        const size = new THREE.Vector3()
        box.getSize(size)
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        device.scale.setScalar(2.55 / maxDim)
        return device
      })
      .catch((err) => {
        fbxCachePromise = null
        throw err
      })
  }
  return fbxCachePromise
}

function applyColorToMaterial(
  mat: THREE.Material,
  tint: THREE.Color
): THREE.MeshStandardMaterial {
  const src = mat as THREE.MeshStandardMaterial & THREE.MeshPhongMaterial
  return new THREE.MeshStandardMaterial({
    name: src.name,
    color: /\/ (Shell|Cap)$/.test(src.name) ? tint.clone() : src.color,
    map: src.map ?? null,
    normalMap: src.normalMap ?? null,
    roughness: 0.28,
    metalness: 0.42,
    envMapIntensity: 1.15,
    transparent: src.transparent,
    opacity: src.opacity,
    side: src.side,
  })
}

function ChoreographedDevice({
  color,
  onFrameUpdate,
}: {
  color: DeviceColor
  onFrameUpdate?: (frame: number, deg: number) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [fbx, setFbx] = useState<THREE.Group | null>(null)
  const lastReportRef = useRef(0)

  useEffect(() => {
    let active = true
    loadDeviceFbx()
      .then((object) => {
        if (active) setFbx(object)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const cloned = useMemo(() => {
    if (!fbx) return null
    const copy = fbx.clone(true)
    const tint = new THREE.Color(COLOR_MAP[color])
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
        if (mesh.material) {
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map((m) => applyColorToMaterial(m, tint))
            : applyColorToMaterial(mesh.material, tint)
        } else {
          mesh.material = new THREE.MeshStandardMaterial({
            color: tint,
            roughness: 0.28,
            metalness: 0.42,
            envMapIntensity: 1.15,
          })
        }
      }
    })
    return copy
  }, [fbx, color])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const p = getScrollProgress()

    // DOM-anchored X choreography:
    // Section 1 (#hero): Center (0)
    // Section 2 (#intro-section): Right (+1.55)
    // Section 3 (#gear): Left (-1.55)
    // Section 4 (#drone-lock): Center (0) inside the Dome Arc
    const introW = getSectionFactor("intro-section")
    const gearW = getSectionFactor("gear")
    const lockW = getSectionFactor("drone-lock")
    const solutionsEl =
      typeof document !== "undefined" ? document.getElementById("solutions") : null
    const solutionsTop = solutionsEl ? solutionsEl.getBoundingClientRect().top : 9999
    const vh = typeof window !== "undefined" ? window.innerHeight || 900 : 900

    const isDesktop = state.size.width >= 1024
    const isMobile = state.size.width < 640
    const viewportScale = isMobile ? 0.65 : isDesktop ? 1 : 0.82

    let targetX = isDesktop ? introW * 1.55 - gearW * 1.55 : 0
    if (isDesktop && lockW > 0.35) {
      targetX = THREE.MathUtils.lerp(targetX, 0, Math.min(1, (lockW - 0.35) * 2))
    }

    let targetY = Math.sin(state.clock.elapsedTime * 1.3) * 0.05 + lockW * 0.25
    let targetScale = (1.0 + lockW * 0.1) * viewportScale

    // Smoothly lift & shrink out once #solutions (white editorial section) enters
    if (solutionsTop < vh * 0.85) {
      const exitRatio = Math.min(1, (vh * 0.85 - solutionsTop) / (vh * 0.6))
      targetY += exitRatio * 3.8
      targetScale *= 1 - exitRatio * 0.45
    }

    const scrollY = typeof window !== "undefined" ? window.scrollY : 0
    const s0 = 0
    const s1 = Math.max(s0 + 1, getSectionCenterY("intro-section", vh))
    const s2 = Math.max(s1 + 1, getSectionCenterY("gear", vh))
    const s3 = Math.max(s2 + 1, getSectionCenterY("drone-lock", vh))

    // Monotonic section-to-section rotation with dwell pauses at each section
    const r0 = 0.25
    const r1 = Math.PI * 1.15
    const r2 = Math.PI * 2
    const r3 = Math.PI * 4

    let targetRotY = r0
    if (scrollY <= s1) {
      targetRotY = THREE.MathUtils.lerp(r0, r1, dwellEase((scrollY - s0) / (s1 - s0)))
    } else if (scrollY <= s2) {
      targetRotY = THREE.MathUtils.lerp(r1, r2, dwellEase((scrollY - s1) / (s2 - s1)))
    } else {
      targetRotY = THREE.MathUtils.lerp(r2, r3, dwellEase((scrollY - s2) / (s3 - s2)))
    }

    const frontSnap = Math.min(1, Math.max(gearW, lockW) * 1.4)
    const targetRotX = THREE.MathUtils.lerp(
      Math.sin(p * Math.PI * 3) * 0.28 + 0.15,
      0,
      frontSnap
    )
    const targetRotZ = THREE.MathUtils.lerp(
      Math.cos(p * Math.PI * 2) * 0.06,
      0,
      frontSnap
    )

    const smooth = 1 - Math.exp(-delta * 6)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smooth
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      smooth
    )
    groupRef.current.rotation.z = THREE.MathUtils.lerp(
      groupRef.current.rotation.z,
      targetRotZ,
      smooth
    )
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      smooth
    )
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      targetY,
      smooth
    )
    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      smooth
    )
    groupRef.current.scale.setScalar(nextScale)

    if (onFrameUpdate && state.clock.elapsedTime - lastReportRef.current > 0.06) {
      lastReportRef.current = state.clock.elapsedTime
      const frame = Math.round(p * 350)
      const deg = Math.round(((targetRotY * 180) / Math.PI) % 360)
      onFrameUpdate(frame, deg < 0 ? deg + 360 : deg)
    }
  })

  if (!cloned) return null

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  )
}

export function ShowcaseDevice3D({
  color = "Black",
  activeIndex = 0,
}: {
  color?: DeviceColor
  activeIndex?: number
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="pointer-events-none h-full w-full">
      {mounted && (
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.2, 5.6], fov: 36 }}
          gl={{ alpha: true, antialias: true }}
          style={{ background: "transparent", pointerEvents: "none" }}
        >
          <ambientLight intensity={0.95} />
          <directionalLight position={[6, 8, 6]} intensity={1.5} castShadow />
          <directionalLight position={[-6, -3, -4]} intensity={0.6} color="#6b35d9" />
          <Suspense fallback={null}>
            <ShowcaseMesh color={color} activeIndex={activeIndex} />
            <Environment preset="studio" />
            <ContactShadows
              position={[0, -1.5, 0]}
              opacity={0.22}
              scale={8}
              blur={2.8}
            />
          </Suspense>
        </Canvas>
      )}
    </div>
  )
}

function ShowcaseMesh({
  color,
  activeIndex,
}: {
  color: DeviceColor
  activeIndex: number
}) {
  const groupRef = useRef<THREE.Group>(null)
  const [fbx, setFbx] = useState<THREE.Group | null>(null)

  useEffect(() => {
    let active = true
    loadDeviceFbx()
      .then((object) => {
        if (active) setFbx(object)
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const cloned = useMemo(() => {
    if (!fbx) return null
    const copy = fbx.clone(true)
    const tint = new THREE.Color(COLOR_MAP[color])
    copy.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh
        mesh.castShadow = true
        mesh.receiveShadow = true
        if (mesh.material) {
          mesh.material = Array.isArray(mesh.material)
            ? mesh.material.map((m) => applyColorToMaterial(m, tint))
            : applyColorToMaterial(mesh.material, tint)
        } else {
          mesh.material = new THREE.MeshStandardMaterial({
            color: tint,
            roughness: 0.28,
            metalness: 0.42,
            envMapIntensity: 1.15,
          })
        }
      }
    })
    return copy
  }, [fbx, color])

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const isDesktop = state.size.width >= 1024
    const isMobile = state.size.width < 640
    const targetX = isDesktop ? 1.15 : 0
    const targetScale = isMobile ? 0.72 : isDesktop ? 1 : 0.88
    const targetRotY = activeIndex * (Math.PI / 3) + 0.35
    const targetRotX = activeIndex % 2 === 0 ? 0.12 : -0.08
    const smooth = 1 - Math.exp(-delta * 5)
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetX,
      smooth
    )
    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      smooth
    )
    groupRef.current.scale.setScalar(nextScale)
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      smooth
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      smooth
    )
  })

  if (!cloned) return null

  return (
    <group ref={groupRef}>
      <Center>
        <primitive object={cloned} />
      </Center>
    </group>
  )
}

export function ScrollDeviceOverlay({
  color = "Black",
  onFrameUpdate,
}: {
  color?: DeviceColor
  onFrameUpdate?: (frame: number, deg: number) => void
}) {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 top-[112px] z-5 h-[calc(100svh-112px)] w-full overflow-hidden"
      aria-hidden="true"
    >
      <div className="size-full bg-transparent">
        {mounted && (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [0, 0.25, 5.4], fov: 36 }}
            gl={{ alpha: true, antialias: true }}
            style={{ background: "transparent", pointerEvents: "none" }}
          >
            <ambientLight intensity={0.95} />
            <directionalLight position={[6, 8, 6]} intensity={1.5} castShadow />
            <directionalLight position={[-6, -3, -4]} intensity={0.6} color="#6b35d9" />
            <Suspense fallback={null}>
              <ChoreographedDevice color={color} onFrameUpdate={onFrameUpdate} />
              <Environment preset="studio" />
              <ContactShadows
                position={[0, -1.7, 0]}
                opacity={0.22}
                scale={9}
                blur={2.8}
              />
            </Suspense>
          </Canvas>
        )}
      </div>
    </div>
  )
}
