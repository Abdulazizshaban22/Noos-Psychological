
'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js'

export default function VRPage(){
  const mountRef = useRef<HTMLDivElement>(null)
  const [phase, setPhase] = useState<'in'|'hold'|'out'>('in')
  const [sceneName, setSceneName] = useState<'beach'|'forest'|'mountain'>('beach')
  const [countdown, setCountdown] = useState<number>(4)

  useEffect(()=>{
    const w = window.innerWidth, h = window.innerHeight
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, w/h, 0.1, 1000)
    camera.position.set(0,1.6,3)
    const renderer = new THREE.WebGLRenderer({antialias:true})
    renderer.setSize(w,h)
    renderer.xr.enabled = true
    mountRef.current?.appendChild(renderer.domElement)
    document.body.appendChild(VRButton.createButton(renderer))

    const light = new THREE.DirectionalLight(0xffffff, 1); light.position.set(5,10,7); scene.add(light)
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(200,200), new THREE.MeshStandardMaterial({color:0x3fa9f5}))
    ground.rotation.x = -Math.PI/2; scene.add(ground)
    scene.background = new THREE.Color( sceneName==='beach' ? 0x87ceeb : sceneName==='forest' ? 0x7fbf7f : 0xa5b4c3 )

    let t0 = performance.now()
    renderer.setAnimationLoop(()=>{
      const t = (performance.now()-t0)/1000
      ground.position.y = Math.sin(t*0.8)*0.05
      renderer.render(scene, camera)
    })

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
  },[sceneName])

  useEffect(()=>{
    let secs = phase==='in'?4:phase==='hold'?7:8
    setCountdown(secs)
    const timer = setInterval(()=>{
      secs -= 1; setCountdown(secs)
      if (secs<=0){
        setPhase(phase==='in'?'hold':phase==='hold'?'out':'in')
      }
      if (navigator.vibrate){
        navigator.vibrate(phase==='in'?[100]:phase==='hold'?[40,40]:[150,60,150])
      }
    },1000)
    return ()=>clearInterval(timer)
  },[phase])

  return <main style={{height:'100vh',overflow:'hidden'}}>
    <div ref={mountRef} />
    <div style={{position:'fixed',top:20,left:20,background:'rgba(255,255,255,0.85)',padding:12,borderRadius:8}}>
      <h2>غرفة تنفّس — WebXR</h2>
      <p>المرحلة: <b>{phase}</b> | العدّاد: {countdown}s</p>
      <label>المشهد: </label>
      <select value={sceneName} onChange={e=>setSceneName(e.target.value as any)}>
        <option value="beach">شاطئ</option>
        <option value="forest">غابة</option>
        <option value="mountain">جبال</option>
      </select>
    </div>
  </main>
}
