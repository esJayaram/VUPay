'use client'
import type * as THREE from 'three'
import { useEffect, useRef, useState } from 'react'
import { Coins, ShieldCheck, Zap } from 'lucide-react'

export default function Scene() {
  const ref = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const root = ref.current!
    let done = false,
      started = false,
      visible = false,
      frame = 0,
      dispose = () => {},
      run = () => {}
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!visible) {
          cancelAnimationFrame(frame)
          return
        }
        if (started) {
          run()
          return
        }
        started = true
        import('three')
          .then((T) => {
            if (done) return
            const renderer = new T.WebGLRenderer({ antialias: true, alpha: true })
            renderer.setPixelRatio(Math.min(1.75, devicePixelRatio))
            renderer.setSize(430, 210, false)
            const scene = new T.Scene(),
              camera = new T.OrthographicCamera(-4.3, 4.3, 2.1, -2.1, 0.1, 40)
            camera.position.z = 10
            const add = (
              group: THREE.Group,
              geo: THREE.BufferGeometry,
              color: string,
              x = 0,
              y = 0,
              z = 0,
            ) => {
              const mesh = new T.Mesh(
                geo,
                new T.MeshStandardMaterial({ color, roughness: 0.24, metalness: 0.46 }),
              )
              mesh.position.set(x, y, z)
              group.add(mesh)
              return mesh
            }
            const extrude = (points: number[][]) => {
              const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)))
              return new T.ExtrudeGeometry(shape, {
                depth: 0.28,
                bevelThickness: 0.09,
                bevelSize: 0.07,
                bevelSegments: 5,
              })
            }
            const coin = new T.Group(),
              bolt = new T.Group(),
              shield = new T.Group()
            add(coin, new T.CylinderGeometry(0.81, 0.81, 0.23, 72), '#f9ac3b').rotation.x = Math.PI / 2
            add(coin, new T.TorusGeometry(0.7, 0.045, 12, 64), '#ffee9b', 0, 0, 0.13)
            add(
              coin,
              extrude([
                [-0.12, 0.37],
                [0.12, 0.37],
                [0.12, -0.37],
                [-0.12, -0.37],
              ]),
              '#ffe99b',
              0,
              0,
              0.1,
            ).scale.set(0.82, 1, 0.35)
            add(
              bolt,
              extrude([
                [0.18, 1.02],
                [-0.66, -0.1],
                [-0.03, -0.1],
                [-0.18, -1.02],
                [0.7, 0.14],
                [0.12, 0.14],
              ]),
              '#35dafa',
            )
            add(
              shield,
              extrude([
                [0, 1.19],
                [1, 0.79],
                [0.92, -0.36],
                [0.65, -0.85],
                [0, -1.3],
                [-0.65, -0.85],
                [-0.92, -0.36],
                [-1, 0.79],
              ]),
              '#09bc91',
            )
            add(
              shield,
              extrude([
                [-0.5, 0.02],
                [-0.16, -0.3],
                [0.47, 0.36],
                [0.56, 0.25],
                [-0.16, -0.51],
                [-0.62, -0.1],
              ]),
              '#d6fff2',
              0,
              0,
              0.41,
            ).scale.z = 0.44
            const groups = [coin, shield, bolt]
            groups.forEach((g, i) => {
              g.position.x = (i - 1) * 2.5
              g.rotation.set(-0.18, i === 1 ? 0.36 : -0.4, i === 0 ? -0.32 : 0.11)
              scene.add(g)
            })
            scene.add(new T.HemisphereLight(0xffffff, 0x42526f, 2.2))
            const light = new T.DirectionalLight(0xffffff, 3.6)
            light.position.set(2, 5, 6)
            scene.add(light)
            const fill = new T.DirectionalLight(0xcafff5, 3)
            fill.position.set(-6, 2, 1)
            scene.add(fill)
            root.append(renderer.domElement)
            const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
            let last = 0
            run = () => {
              if (!visible || done) return
              const now = performance.now()
              if (now - last > 32 || !last) {
                groups.forEach((g, i) => {
                  g.position.y = Math.sin(now * 0.0016 + i * 2) * 0.16
                  g.rotation.y = (i === 1 ? 0.36 : -0.4) + 0.22 * Math.sin(now * 0.001 + i)
                })
                renderer.render(scene, camera)
                last = now
              }
              if (!reduced) frame = requestAnimationFrame(run)
            }
            run()
            setReady(true)
            dispose = () => {
              scene.traverse((m) => {
                if (m instanceof T.Mesh) {
                  m.geometry.dispose()
                  m.material.dispose()
                }
              })
              renderer.dispose()
              renderer.domElement.remove()
            }
          })
          .catch(() => setReady(false))
      },
      { rootMargin: '80px' },
    )
    observer.observe(root)
    return () => {
      done = true
      observer.disconnect()
      cancelAnimationFrame(frame)
      dispose()
    }
  }, [])
  return (
    <div ref={ref} aria-hidden className="scene">
      {!ready && (
        <div className="flex gap-8">
          <Coins size={48} />
          <ShieldCheck size={76} />
          <Zap size={48} />
        </div>
      )}
    </div>
  )
}
