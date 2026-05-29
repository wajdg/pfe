import React, { useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls'

function Controls({ resetSignal }) {
  const { camera, gl } = useThree()
  const controlsRef = useRef()

  useEffect(() => {
    const controls = new OrbitControls(camera, gl.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.06
    controls.enablePan = true
    controls.enableZoom = true
    controls.autoRotate = false
    controls.minDistance = 1.5
    controls.maxDistance = 10
    controls.target.set(0, 0, 0)

    controlsRef.current = controls

    return () => controls.dispose()
  }, [camera, gl])

  useEffect(() => {
    camera.position.set(0, 1.4, 5)
    controlsRef.current?.target.set(0, 0, 0)
    controlsRef.current?.update()
  }, [resetSignal, camera])

  useFrame(() => {
    controlsRef.current?.update()
  })

  return null
}

function LoadedModel({ modelUrl, onFail }) {
  const [scene, setScene] = useState(null)

  useEffect(() => {
    let cancelled = false
    const loader = new GLTFLoader()

    setScene(null)

    loader.load(
      modelUrl,
      (gltf) => {
        if (cancelled) return

        const model = gltf.scene

        const box = new THREE.Box3().setFromObject(model)
        const size = box.getSize(new THREE.Vector3())
        const center = box.getCenter(new THREE.Vector3())
        const maxDim = Math.max(size.x, size.y, size.z) || 1

        model.position.sub(center)
        model.scale.setScalar(3.2 / maxDim)

        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true
            child.receiveShadow = true
          }
        })

        setScene(model)
      },
      undefined,
      (error) => {
        console.error('Failed to load GLB:', modelUrl, error)
        if (!cancelled) onFail()
      }
    )

    return () => {
      cancelled = true
    }
  }, [modelUrl, onFail])

  if (!scene) return null

  return <primitive object={scene} />
}

export default function ThreeViewer({ modelUrl, height = '520px' }) {
  const [failed, setFailed] = useState(false)
  const [resetSignal, setResetSignal] = useState(0)

  useEffect(() => {
    setFailed(false)
  }, [modelUrl])

  if (!modelUrl || failed) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-3xl border border-slate-200 bg-slate-50 text-center text-slate-500">
        <div>
          <p className="font-semibold text-slate-700">3D model unavailable</p>
          <p className="mt-2 text-xs break-all">{modelUrl || 'No model URL'}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl" style={{ height }}>
      <button
        type="button"
        onClick={() => setResetSignal((value) => value + 1)}
        className="absolute right-4 top-4 z-20 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100"
      >
        Reset Camera
      </button>

      <Canvas camera={{ position: [0, 1.4, 5], fov: 45 }} shadows>
        <color attach="background" args={['#f8fafc']} />

        <ambientLight intensity={1.2} />
        <directionalLight position={[5, 6, 5]} intensity={1.6} />
        <directionalLight position={[-5, 3, -4]} intensity={0.8} />

        <LoadedModel modelUrl={modelUrl} onFail={() => setFailed(true)} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.55, 0]}>
          <circleGeometry args={[3.3, 64]} />
          <meshBasicMaterial color="#e5e7eb" transparent opacity={0.45} />
        </mesh>

        <Controls resetSignal={resetSignal} />
      </Canvas>

      <div className="absolute inset-x-0 bottom-0 border-t border-slate-200 bg-white/85 px-5 py-3 text-xs text-slate-500 backdrop-blur">
        Drag to rotate · Scroll to zoom · Right click to pan
      </div>
    </div>
  )
}