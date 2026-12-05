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
    const loader = new FBXLoader()
    loader.load(
      "/device/device.fbx",
      (object) => {
        if (!active) return
        const box = new THREE.Box3().setFromObject(object)
        const size = new THREE.Vector3()
        box.getSize(size)
        const maxDim = Math.max(size.x, size.y, size.z) || 1
        const scale = 2.85 / maxDim
        object.scale.setScalar(scale)
        setFbx(object)
      },
      undefined,
      () => {}
    )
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
          const mat = Array.isArray(mesh.material)
            ? mesh.material[0]?.clone()
            : mesh.material.clone()
          if (mat && "color" in mat) {
            const std = mat as THREE.MeshStandardMaterial
            std.color.lerp(tint, 0.48)
            std.roughness = 0.28
            std.metalness = 0.45
            mesh.material = std
          }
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

    let targetX = introW * 1.55 - gearW * 1.55
    if (lockW > 0.35) {
      targetX = THREE.MathUtils.lerp(targetX, 0, Math.min(1, (lockW - 0.35) * 2))
    }

    let targetY = Math.sin(state.clock.elapsedTime * 1.3) * 0.05 + lockW * 0.25
    let targetScale = 1.0 + lockW * 0.1

    // Smoothly lift & shrink out once #solutions (white editorial section) enters
    if (solutionsTop < vh * 0.85) {
      const exitRatio = Math.min(1, (vh * 0.85 - solutionsTop) / (vh * 0.6))
      targetY += exitRatio * 3.8
      targetScale *= 1 - exitRatio * 0.45
    }

    const targetRotY = p * Math.PI * 5 + 0.3
    const targetRotX = Math.sin(p * Math.PI * 3) * 0.28 + 0.15
    const targetRotZ = Math.cos(p * Math.PI * 2) * 0.06

    const smooth = Math.min(1, delta * 5.5)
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
      className="pointer-events-none fixed inset-0 z-5 h-[100svh] w-full overflow-hidden"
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
