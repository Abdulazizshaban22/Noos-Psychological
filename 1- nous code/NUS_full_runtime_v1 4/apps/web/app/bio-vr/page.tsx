
'use client'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { VRButton } from 'three/examples/jsm/webxr/VRButton.js'
type HrvState = {hr:number|null, rmssd:number|null, label:'calm'|'neutral'|'stressed'}
export default function BioVR(){
  const mountRef = useRef<HTMLDivElement>(null)
  const [hrv,setHrv] = useState<HrvState>({hr:null, rmssd:null, label:'neutral'})
  const [connected,setConnected] = useState(false)
  useEffect(()=>{
    const w = window.innerWidth, h = window.innerHeight
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(60, w/h, 0.1, 1000)
    camera.position.set(0,1.6,3)
    const renderer = new THREE.WebGLRenderer({antialias:true})
    renderer.setSize(w,h); renderer.xr.enabled = true
    mountRef.current?.appendChild(renderer.domElement)
    document.body.appendChild(VRButton.createButton(renderer))
    const sky = new THREE.Color(0x87ceeb), calmSky = new THREE.Color(0xbfe3ff), stressSky = new THREE.Color(0xffc9c9)
    scene.background = sky
    const light = new THREE.DirectionalLight(0xffffff, 1); light.position.set(5,10,7); scene.add(light)
    const water = new THREE.Mesh(new THREE.PlaneGeometry(200,200,30,30), new THREE.MeshStandardMaterial({color:0x3fa9f5}))
    water.rotation.x = -Math.PI/2; scene.add(water)
    const clock = new THREE.Clock()
    renderer.setAnimationLoop(()=>{
      const t = clock.getElapsedTime()
      const rmssd = hrv.rmssd ?? 40
      const amp = THREE.MathUtils.clamp((80 - rmssd)/160, 0.02, 0.25)
      const freq = THREE.MathUtils.clamp((80 - rmssd)/40, 0.5, 3.0)
      water.position.y = Math.sin(t*freq)*amp
      scene.background = hrv.label==='calm'?calmSky: hrv.label==='stressed'?stressSky: sky
      renderer.render(scene, camera)
    })
    const onResize = ()=>{ const w2 = window.innerWidth, h2 = window.innerHeight; renderer.setSize(w2,h2); camera.aspect = w2/h2; camera.updateProjectionMatrix() }
    window.addEventListener('resize', onResize)
    return ()=>{ window.removeEventListener('resize', onResize); mountRef.current?.removeChild(renderer.domElement); renderer.dispose() }
  }, [hrv.label, hrv.rmssd])
  async function connectBLE(){
    try{
      const device = await navigator.bluetooth.requestDevice({ filters:[{ services:['heart_rate'] }] })
      const server = await device.gatt!.connect()
      const service = await server.getPrimaryService('heart_rate')
      const char = await service.getCharacteristic('heart_rate_measurement')
      await char.startNotifications(); setConnected(true)
      let rrWindow:number[] = []
      char.addEventListener('characteristicvaluechanged', (ev:any)=>{
        const dv = ev.target.value as DataView
        const flags = dv.getUint8(0); let idx = 1
        const hr16 = !!(flags & 0x1)
        let hr = hr16 ? dv.getUint16(idx, true) : dv.getUint8(idx); idx += hr16?2:1
        if (flags & 0x8){ idx += 2 }
        let rrs:number[] = []
        if (flags & 0x10){ while (idx + 1 < dv.byteLength){ const rr = dv.getUint16(idx, true); idx += 2; rrs.push(rr/1024) } }
        rrWindow = rrWindow.concat(rrs).slice(-20)
        let rmssd = null
        if (rrWindow.length >= 3){
          let sumSq = 0; for (let i=1;i<rrWindow.length;i++){ const diff = (rrWindow[i]-rrWindow[i-1]); sumSq += diff*diff }
          rmssd = Math.sqrt(sumSq/(rrWindow.length-1))*1000
        }
        let label:'calm'|'neutral'|'stressed' = 'neutral'
        if (rmssd!==null){ if (rmssd >= 50) label='calm'; else if (rmssd < 30) label='stressed' }
        setHrv({hr, rmssd, label})
      })
    }catch(e){ alert('BLE error: '+(e as Error).message) }
  }
  return <main style={{height:'100vh',overflow:'hidden'}}>
    <div ref={mountRef}/>
    <div style={{position:'fixed',top:20,left:20,background:'rgba(255,255,255,0.9)',padding:12,borderRadius:10}}>
      <h2>Bio‑Adaptive VR (HRV‑Driven)</h2>
      <button onClick={connectBLE} disabled={connected} style={{padding:8}}>{connected?'متصل ✅':'اتصال بحزام القلب (BLE)'}</button>
    </div>
  </main>
}
