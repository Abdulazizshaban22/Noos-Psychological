
'use client'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'

export default function VRPage(){
  const mountRef = useRef<HTMLDivElement>(null)

  useEffect(()=>{
    const w = window.innerWidth, h = window.innerHeight
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, w/h, 0.1, 1000)
    camera.position.set(0,1.6,3)

    const renderer = new THREE.WebGLRenderer({antialias:true})
    renderer.setSize(w,h)
    mountRef.current?.appendChild(renderer.domElement)

    // Ambient beach-like scene: sky + plane water-ish
    scene.background = new THREE.Color(0x87ceeb)
    const light = new THREE.DirectionalLight(0xffffff, 1)
    light.position.set(5,10,7)
    scene.add(light)

    const geo = new THREE.PlaneGeometry(100,100,10,10)
    const mat = new THREE.MeshStandardMaterial({color:0x3fa9f5, wireframe:false})
    const water = new THREE.Mesh(geo, mat)
    water.rotation.x = -Math.PI/2
    scene.add(water)

    const clock = new THREE.Clock()
    function animate(){
      requestAnimationFrame(animate)
      const t = clock.getElapsedTime()
      water.position.y = Math.sin(t*0.8)*0.05
      renderer.render(scene, camera)
    }
    animate()

    const onResize = ()=>{
      const w2 = window.innerWidth, h2 = window.innerHeight
      renderer.setSize(w2,h2)
      camera.aspect = w2/h2
      camera.updateProjectionMatrix()
    }
    window.addEventListener('resize', onResize)
    return ()=>{
      window.removeEventListener('resize', onResize)
      mountRef.current?.removeChild(renderer.domElement)
      renderer.dispose()
    }
  },[])

  return <main style={{height:'100vh',overflow:'hidden'}}>
    <div ref={mountRef} />
    <div style={{position:'fixed',top:20,left:20,background:'rgba(255,255,255,0.8)',padding:12,borderRadius:8}}>
      <h2>غرفة التنفّس</h2>
      <p>اتّبع نمط 4‑7‑8: اسحب نفس 4 ثوانٍ • احبس 7 • أخرج 8 — كرر 5 مرات.</p>
    </div>
  </main>
}
