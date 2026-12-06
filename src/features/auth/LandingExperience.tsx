import { useEffect, useRef, useState } from 'react'
import boardlyLogo from '../../assets/boardly-logo.png'
import '../../styles/LandingExperience.css'

declare global {
  interface Window { THREE?: any }
}

type DashboardSample = {
  month: string
  rooms: { occupied: number; vacant: number; repair: number }
  months: string[]
  rent: number[]
  rentStatus: { paid: number; due: number; overdue: number }
  kpis: { tenants: number; rooms: number; vacant: number; collected: number }
  roomMap: string[]
}

// Replace this one sample object when connecting the landing preview to real data.
const SAMPLE_DATA: DashboardSample = {
  month: 'June',
  rooms: { occupied: 9, vacant: 2, repair: 1 },
  months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  rent: [34200, 38900, 36500, 42100, 39800, 44500],
  rentStatus: { paid: 7, due: 3, overdue: 2 },
  kpis: { tenants: 9, rooms: 12, vacant: 2, collected: 44500 },
  roomMap: ['occupied', 'occupied', 'vacant', 'occupied', 'repair', 'occupied', 'occupied', 'vacant', 'occupied', 'occupied', 'occupied', 'occupied'],
}

const CDN_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'
let threePromise: Promise<any> | null = null

function loadThree() {
  if (window.THREE) return Promise.resolve(window.THREE)
  if (!threePromise) threePromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = CDN_URL
    script.async = true
    script.onload = () => window.THREE ? resolve(window.THREE) : reject(new Error('Three.js did not initialize'))
    script.onerror = () => { threePromise = null; script.remove(); reject(new Error('Three.js could not be loaded')) }
    script.crossOrigin = 'anonymous'
    document.head.appendChild(script)
  })
  return threePromise
}

function DashboardCards({ opened }: { opened: boolean }) {
  const totalRooms = SAMPLE_DATA.rooms.occupied + SAMPLE_DATA.rooms.vacant + SAMPLE_DATA.rooms.repair
  const occupancy = Math.round(SAMPLE_DATA.rooms.occupied / totalRooms * 100)
  const rentMax = Math.max(...SAMPLE_DATA.rent)
  const tenantTotal = SAMPLE_DATA.rentStatus.paid + SAMPLE_DATA.rentStatus.due + SAMPLE_DATA.rentStatus.overdue
  const [counts, setCounts] = useState({ tenants: 0, rooms: 0, vacant: 0, collected: 0 })
  useEffect(() => {
    if (!opened) return
    const target = SAMPLE_DATA.kpis
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCounts(target)
      return
    }
    const start = performance.now()
    let frame = 0
    const tick = (now: number) => {
      const progress = Math.min((now - start) / 700, 1)
      const eased = 1 - (1 - progress) ** 3
      setCounts({ tenants: Math.round(target.tenants * eased), rooms: Math.round(target.rooms * eased), vacant: Math.round(target.vacant * eased), collected: Math.round(target.collected * eased) })
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [opened])
  return <div className="laptop-cards" aria-label="Boardly dashboard sample data" aria-hidden={!opened}>
    <article className="laptop-card occupancy-card"><header><div><small>ROOMS</small><h2>Room occupancy</h2></div><span className="sample-chip">SAMPLE</span></header>
      <div className="occupancy-content"><div className="donut-chart" style={{ background: `conic-gradient(#49d5be 0 ${SAMPLE_DATA.rooms.occupied / totalRooms * 100}%, #579bff ${SAMPLE_DATA.rooms.occupied / totalRooms * 100}% ${(SAMPLE_DATA.rooms.occupied + SAMPLE_DATA.rooms.vacant) / totalRooms * 100}%, #f4b656 ${(SAMPLE_DATA.rooms.occupied + SAMPLE_DATA.rooms.vacant) / totalRooms * 100}% 100%)` }}><div><strong>{occupancy}%</strong><small>occupied</small></div></div>
        <ul className="chart-legend"><li><i className="teal-dot" />Occupied <b>{SAMPLE_DATA.rooms.occupied}</b></li><li><i className="blue-dot" />Vacant <b>{SAMPLE_DATA.rooms.vacant}</b></li><li><i className="amber-dot" />Repair <b>{SAMPLE_DATA.rooms.repair}</b></li></ul></div>
    </article>
    <article className="laptop-card rent-chart-card"><header><div><small>INCOME</small><h2>Rent collected</h2></div><span className="sample-chip">SAMPLE</span></header><strong className="card-total">₱{SAMPLE_DATA.rent.at(-1)?.toLocaleString()}</strong>
      <div className="bar-chart" role="img" aria-label={`Rent collected for six months: ${SAMPLE_DATA.rent.map((value, index) => `${SAMPLE_DATA.months[index]} ₱${value.toLocaleString()}`).join(', ')}`}>
        {SAMPLE_DATA.rent.map((value, index) => <div className="bar-column" key={SAMPLE_DATA.months[index]}><span>{(value / 1000).toFixed(0)}k</span><i className={index === SAMPLE_DATA.rent.length - 1 ? 'latest' : ''} style={{ height: `${Math.max(value / rentMax * 100, 8)}%` }} /><small>{SAMPLE_DATA.months[index]}</small></div>)}
      </div>
    </article>
    <article className="laptop-card status-card"><header><div><small>THIS MONTH</small><h2>Rent status</h2></div><span className="sample-chip">SAMPLE</span><span className="status-month">{SAMPLE_DATA.month}</span></header>
      <div className="stacked-rent" role="img" aria-label={`${SAMPLE_DATA.rentStatus.paid} paid, ${SAMPLE_DATA.rentStatus.due} due soon, ${SAMPLE_DATA.rentStatus.overdue} overdue tenants`}><i style={{ width: `${SAMPLE_DATA.rentStatus.paid / tenantTotal * 100}%` }} /><i style={{ width: `${SAMPLE_DATA.rentStatus.due / tenantTotal * 100}%` }} /><i style={{ width: `${SAMPLE_DATA.rentStatus.overdue / tenantTotal * 100}%` }} /></div>
      <ul className="status-legend"><li><i className="teal-dot" />Paid <b>{SAMPLE_DATA.rentStatus.paid}</b></li><li><i className="amber-dot" />Due soon <b>{SAMPLE_DATA.rentStatus.due}</b></li><li><i className="coral-dot" />Overdue <b>{SAMPLE_DATA.rentStatus.overdue}</b></li></ul>
    </article>
    <article className="laptop-card rooms-card"><header><div><small>PROPERTY SNAPSHOT</small><h2>Tenants and rooms</h2></div><span className="sample-chip">SAMPLE</span></header>
      <div className="kpi-row"><div><strong>{counts.tenants}</strong><small>Tenants</small></div><div><strong>{counts.rooms}</strong><small>Rooms</small></div><div><strong>{counts.vacant}</strong><small>Vacant</small></div><div><strong>₱{(counts.collected / 1000).toFixed(1)}k</strong><small>Collected</small></div></div>
      <div className="room-map" role="img" aria-label="12-room sample map">{SAMPLE_DATA.roomMap.map((status, index) => <span className={`room-tile ${status}`} key={index} title={`Room ${index + 1}: ${status}`}><small>{String(index + 1).padStart(2, '0')}</small><i /></span>)}</div>
      <div className="room-map-legend"><span><i className="teal-dot" />Occupied</span><span><i className="blue-dot" />Vacant</span><span><i className="amber-dot" />Repair</span></div>
    </article>
  </div>
}

export default function LandingExperience() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pointerRef = useRef({ x: 0, y: 0 })
  const openedRef = useRef(false)
  const redrawScreenRef = useRef<((isOpen: boolean) => void) | null>(null)
  const [opened, setOpened] = useState(false)
  const [sceneError, setSceneError] = useState(false)

  useEffect(() => {
    let disposed = false
    let frame = 0
    let renderer: any
    let cleanup: () => void = () => {}
    void loadThree().then((THREE) => {
      if (disposed || !canvasRef.current) return
      const canvas = canvasRef.current
      const scene = new THREE.Scene()
      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100)
      camera.position.set(0, 3.4, 8.8)
      camera.lookAt(0, 1, 0)
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
      renderer.outputEncoding = THREE.sRGBEncoding
      renderer.setClearColor(0x000000, 0)
      scene.add(new THREE.HemisphereLight(0xc3fcff, 0x11172d, 1.6))
      const keyLight = new THREE.DirectionalLight(0xffffff, 2.4); keyLight.position.set(-3, 6, 5); scene.add(keyLight)
      const rimLight = new THREE.PointLight(0x24d8c1, 30, 12); rimLight.position.set(0, 1, -2); scene.add(rimLight)
      const laptop = new THREE.Group(); scene.add(laptop)
      const metal = new THREE.MeshStandardMaterial({ color: 0x8796a5, metalness: 0.86, roughness: 0.28 })
      const darkMetal = new THREE.MeshStandardMaterial({ color: 0x273544, metalness: 0.72, roughness: 0.36 })
      const keyMat = new THREE.MeshStandardMaterial({ color: 0x101c2a, metalness: 0.25, roughness: 0.56 })
      const roundedShape = (width: number, height: number, radius: number) => {
        const x0 = -width / 2, x1 = width / 2, y0 = -height / 2, y1 = height / 2
        const shape = new THREE.Shape()
        shape.moveTo(x0 + radius, y0); shape.lineTo(x1 - radius, y0); shape.absarc(x1 - radius, y0 + radius, radius, -Math.PI / 2, 0)
        shape.lineTo(x1, y1 - radius); shape.absarc(x1 - radius, y1 - radius, radius, 0, Math.PI / 2)
        shape.lineTo(x0 + radius, y1); shape.absarc(x0 + radius, y1 - radius, radius, Math.PI / 2, Math.PI)
        shape.lineTo(x0, y0 + radius); shape.absarc(x0 + radius, y0 + radius, radius, Math.PI, Math.PI * 1.5)
        shape.closePath()
        return shape
      }
      const baseGeometry = new THREE.ExtrudeGeometry(roundedShape(4.15, 2.75, 0.13), { depth: 0.11, bevelEnabled: true, bevelSegments: 3, bevelThickness: 0.025, bevelSize: 0.035, curveSegments: 8 })
      baseGeometry.rotateX(-Math.PI / 2)
      const base = new THREE.Mesh(baseGeometry, metal)
      base.position.y = -0.055; laptop.add(base)
      const bevel = new THREE.Mesh(new THREE.BoxGeometry(4.05, 0.055, 2.65), darkMetal); bevel.position.set(0, -0.085, 0); laptop.add(bevel)
      const keyboard = new THREE.Group(); keyboard.position.set(0, 0.09, 0.19); laptop.add(keyboard)
      for (let row = 0; row < 4; row++) for (let col = 0; col < 13; col++) {
        const key = new THREE.Mesh(new THREE.BoxGeometry(0.205, 0.035, 0.19), keyMat)
        key.position.set(-1.29 + col * 0.215, 0, -0.48 + row * 0.22); keyboard.add(key)
      }
      const trackpad = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.018, 0.66), new THREE.MeshStandardMaterial({ color: 0x6f7f8d, metalness: 0.65, roughness: 0.38 }))
      trackpad.position.set(0, 0.09, 0.91); laptop.add(trackpad)
      const hinge = new THREE.Group(); hinge.position.set(0, 0.08, -1.26); laptop.add(hinge)
      const lidGeometry = new THREE.ExtrudeGeometry(roundedShape(4.05, 2.43, 0.11), { depth: 0.13, bevelEnabled: true, bevelSegments: 3, bevelThickness: 0.018, bevelSize: 0.025, curveSegments: 8 })
      const lid = new THREE.Mesh(lidGeometry, metal); lid.position.set(0, 1.22, -0.065); hinge.add(lid)
      const screenMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff })
      const screen = new THREE.Mesh(new THREE.PlaneGeometry(3.76, 2.15), screenMaterial); screen.position.set(0, 1.22, 0.086); hinge.add(screen)
      const screenCanvas = document.createElement('canvas'); screenCanvas.width = 1200; screenCanvas.height = 680
      const ctx = screenCanvas.getContext('2d')!
      const texture = new THREE.CanvasTexture(screenCanvas); texture.encoding = THREE.sRGBEncoding; screenMaterial.map = texture
      const logoImage = new Image()
      logoImage.src = boardlyLogo
      const drawScreen = (isOpen: boolean) => {
        const gradient = ctx.createLinearGradient(0, 0, 1200, 680); gradient.addColorStop(0, '#101f36'); gradient.addColorStop(1, '#0e3039')
        ctx.fillStyle = gradient; ctx.fillRect(0, 0, 1200, 680)
        if (logoImage.complete && logoImage.naturalWidth) ctx.drawImage(logoImage, 45, 14, 155, 155)
        if (isOpen) {
          ctx.fillStyle = '#93a9bb'; ctx.font = '24px Arial'; ctx.fillText('OWNER DASHBOARD  /  MAPLE HOUSE', 56, 174)
          const roomTotal = SAMPLE_DATA.rooms.occupied + SAMPLE_DATA.rooms.vacant + SAMPLE_DATA.rooms.repair
          const metrics = [['OCCUPANCY', `${Math.round(SAMPLE_DATA.rooms.occupied / roomTotal * 100)}%`], ['RENT COLLECTED', `₱${SAMPLE_DATA.rent.at(-1)?.toLocaleString()}`], ['VACANT ROOMS', String(SAMPLE_DATA.rooms.vacant)]]
          metrics.forEach(([label, value], index) => { const x = 56 + index * 360; ctx.fillStyle = '#1a3348'; ctx.fillRect(x, 205, 326, 155); ctx.fillStyle = '#9cb4c4'; ctx.font = '20px Arial'; ctx.fillText(label, x + 26, 247); ctx.fillStyle = '#f1fbff'; ctx.font = '700 48px Arial'; ctx.fillText(value, x + 26, 318) })
          ctx.fillStyle = '#49d5be'; ctx.font = '24px Arial'; ctx.fillText(`${SAMPLE_DATA.kpis.rooms} rooms  ·  ${SAMPLE_DATA.kpis.tenants} tenants  ·  Sample data`, 58, 424)
          ctx.fillStyle = '#a8bfce'; ctx.font = '22px Arial'; ctx.fillText('Your property at a glance', 58, 495)
          for (let i = 0; i < 8; i++) { ctx.fillStyle = i === 3 ? '#579bff' : '#49d5be'; const h = 50 + ((i * 29 + 28) % 95); ctx.fillRect(60 + i * 95, 630 - h, 48, h) }
        } else {
          ctx.fillStyle = '#d4e5ed'; ctx.font = '28px Arial'; ctx.fillText('A clearer view of your boarding house', 58, 160)
          ctx.fillStyle = '#49d5be'; ctx.beginPath(); ctx.arc(600, 350, 68, 0, Math.PI * 2); ctx.fill()
          ctx.fillStyle = '#102735'; ctx.beginPath(); ctx.moveTo(582, 313); ctx.lineTo(582, 387); ctx.lineTo(640, 350); ctx.closePath(); ctx.fill()
          ctx.fillStyle = '#9db4c1'; ctx.font = '24px Arial'; ctx.textAlign = 'center'; ctx.fillText('Click to open your dashboard', 600, 485); ctx.textAlign = 'left'
        }
        texture.needsUpdate = true
      }
      redrawScreenRef.current = drawScreen
      logoImage.onload = () => drawScreen(openedRef.current)
      drawScreen(openedRef.current)
      const hitTargets = [base, lid, screen]
      const raycaster = new THREE.Raycaster()
      const mouse = new THREE.Vector2()
      const resize = () => { const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return; renderer.setSize(rect.width, rect.height, false); camera.aspect = rect.width / rect.height; camera.updateProjectionMatrix() }
      const pointer = (event: PointerEvent) => { const rect = canvas.getBoundingClientRect(); mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1; pointerRef.current = { x: mouse.x, y: mouse.y }; raycaster.setFromCamera(mouse, camera); canvas.style.cursor = raycaster.intersectObjects(hitTargets, true).length ? 'pointer' : 'grab' }
      const click = (event: PointerEvent) => { const rect = canvas.getBoundingClientRect(); mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1; mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1; raycaster.setFromCamera(mouse, camera); if (raycaster.intersectObjects(hitTargets, true).length) setOpened((value) => !value) }
      const observer = new ResizeObserver(resize); observer.observe(canvas); resize()
      canvas.addEventListener('pointermove', pointer); canvas.addEventListener('pointerdown', click)
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      const start = performance.now()
      const animate = (now: number) => {
        const seconds = (now - start) / 1000
        if (!reduced) { laptop.position.y = Math.sin(seconds * 0.8) * 0.12; const targetY = openedRef.current ? 0 : pointerRef.current.x * 0.11 - 0.1 + Math.sin(seconds * 0.42) * 0.035; laptop.rotation.y += (targetY - laptop.rotation.y) * 0.025; laptop.rotation.x += ((openedRef.current ? 0 : -pointerRef.current.y * 0.045) - laptop.rotation.x) * 0.025 }
        laptop.scale.setScalar(canvas.matches(':hover') ? 1.035 : 1)
        renderer.render(scene, camera); frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
      cleanup = () => { cancelAnimationFrame(frame); observer.disconnect(); canvas.removeEventListener('pointermove', pointer); canvas.removeEventListener('pointerdown', click); texture.dispose(); scene.traverse((object: any) => { object.geometry?.dispose(); if (Array.isArray(object.material)) object.material.forEach((material: any) => material.dispose()); else object.material?.dispose() }); renderer.dispose(); redrawScreenRef.current = null }
    }).catch(() => { if (!disposed) setSceneError(true) })
    return () => { disposed = true; cleanup() }
  }, [])

  useEffect(() => {
    // Repaint the canvas texture after state changes without rebuilding the scene.
    const canvas = canvasRef.current
    if (!canvas) return
    openedRef.current = opened
    redrawScreenRef.current?.(opened)
  }, [opened])

  return <section id="home" className={`laptop-landing${opened ? ' dashboard-open' : ''}`} aria-labelledby="laptop-landing-title">
    <div className="landing-intro"><span className="landing-kicker"><i /> BOARDING-HOUSE MANAGEMENT, MADE CLEAR</span><h1 id="laptop-landing-title">Your property, <em>at a glance.</em></h1><p>Rooms, tenants, and rent in one simple workspace.</p></div>
    <div className="laptop-stage">
      <div className="teal-halo" aria-hidden="true" />
      <div className="sparkle-field" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
      <span className="click-hint">{opened ? 'DASHBOARD PREVIEW' : 'CLICK THE LAPTOP'}</span>
      <canvas ref={canvasRef} className="laptop-canvas" role="button" tabIndex={0} aria-label={opened ? 'Close the sample dashboard' : 'Open the sample dashboard'} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setOpened((value) => !value) } }} />
      {sceneError && <div className="scene-fallback"><strong>Boardly dashboard preview</strong><p>Open the sample dashboard below.</p></div>}
      <DashboardCards opened={opened} />
      <svg className="connector-lines" viewBox="0 0 1000 560" aria-hidden="true"><path d="M420 220 C330 155 245 135 195 108"/><path d="M580 220 C675 152 755 130 805 105"/><path d="M420 355 C325 410 250 431 195 454"/><path d="M580 355 C675 412 755 435 805 458"/></svg>
    </div>
  </section>
}
