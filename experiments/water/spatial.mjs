import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import { currentField } from './flow.mjs'

const vec = (...p) => new T.Vector3(...p),
  tau = 2 * Math.PI
const radial = (a, r, y) => vec(Math.sin(a) * r, y, Math.cos(a) * r)
const curve = (points) => new T.CatmullRomCurve3(points.map((p) => vec(...p)))

function floor() {
  const shader = new T.ShaderMaterial({
    vertexShader: `varying vec3 ground;
      void main(){vec4 p=modelMatrix*vec4(position,1.);ground=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
    fragmentShader: `varying vec3 ground;
      float rule(float n){return 1.-smoothstep(0.,fwidth(n)*1.1,abs(fract(n+.5)-.5));}
      void main(){
        vec2 p=ground.xz;
        float r=length(p);
        float glow=exp(-.16*pow(abs(r-2.),2.));
        float grid=max(rule(p.x*1.4),rule(p.y*1.4));
        float circle=rule(r*.56);
        float ticks=rule(atan(p.y,p.x)*28.648)*step(3.42,r)*step(r,3.64);
        float i=glow*(.26+.18*grid+.36*circle+1.5*ticks);
        vec3 bg=vec3(.0022,.008,.015)+i*vec3(.002,.047,.056);
        gl_FragColor=vec4(bg*smoothstep(.9,2.45,r),1.);
      }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(500, 500), shader)
  plane.rotation.x = -Math.PI / 2
  plane.position.y = -2.77
  return plane
}

export function cutaway(canvas) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true })
  const gl = renderer.getContext()
  if (!gl.getExtension('EXT_color_buffer_float')) {
    renderer.dispose()
    throw Error('Float color buffers needed for bloom')
  }
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.91
  renderer.info.autoReset = false
  const camera = new T.PerspectiveCamera(28, 16 / 9, 0.1, 150)
  const scene = new T.Scene()
  scene.add(floor())
  scene.background = new T.Color('#061422')
  const room = new RoomEnvironment(),
    gen = new T.PMREMGenerator(renderer)
  const env = gen.fromScene(room, 0.035)
  scene.environment = env.texture
  scene.environmentIntensity = 0.32
  gen.dispose()
  room.dispose()
  const target = new T.WebGLRenderTarget(canvas.width, canvas.height, {
    type: T.HalfFloatType,
    samples: Math.min(4, gl.getParameter(gl.MAX_SAMPLES)),
  })
  const composer = new EffectComposer(renderer, target)
  const bloom = new UnrealBloomPass(new T.Vector2(canvas.width, canvas.height), 0.05, 0.24, 1.3)
  composer.addPass(new RenderPass(scene, camera))
  composer.addPass(bloom)
  composer.addPass(new OutputPass())
  // Deterministic brushing follows the cylinder and lathe UVs.
  const values = new Uint8Array(256 * 256)
  let seed = 397
  for (let i = 0; i < values.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    values[i] = 145 + (seed >>> 26) + Math.floor(40 * Math.sin((i >> 8) * 9.1))
  }
  const brush = new T.DataTexture(values, 256, 256, T.RedFormat)
  brush.wrapS = brush.wrapT = T.RepeatWrapping
  brush.repeat.set(2, 1)
  brush.generateMipmaps = true
  brush.minFilter = T.LinearMipmapLinearFilter
  brush.magFilter = T.LinearFilter
  brush.needsUpdate = true
  const metal = (color, roughness = 0.28, metalness = 0.76) => {
    const finish = new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide })
    finish.bumpMap = brush
    finish.bumpScale = 0.006
    return finish
  }
  const shell = metal('#295263'),
    rim = metal('#9cb9be', 0.21),
    shadow = metal('#101f2c', 0.4)
  const gold = metal('#eb8c36', 0.29, 0.64),
    bronze = metal('#864327'),
    white = metal('#c8d7db', 0.19)
  const neon = new T.MeshBasicMaterial(),
    amber = new T.MeshBasicMaterial({ color: new T.Color('#ffc77d').multiplyScalar(2.4) })
  let field
  const drive = new T.Group()
  scene.add(drive)
  const pickable = []
  function add(g, m, pos, id = 'Casing', parent = scene) {
    const mesh = new T.Mesh(g, m)
    mesh.position.copy(pos)
    mesh.userData.id = id
    parent.add(mesh)
    if (id) pickable.push(mesh)
    return mesh
  }
  function ring(r, t, y, mat, start = 0, length = tau, parent = scene, id = 'Casing') {
    const mesh = add(new T.TorusGeometry(r, t, 10, 144, length), mat, vec(0, y, 0), id, parent)
    mesh.rotation.order = 'YXZ'
    mesh.rotation.x = -Math.PI / 2
    mesh.rotation.y = start
    return mesh
  }
  function disk(r, h, y, mat, id = 'Casing', parent = scene) {
    return add(new T.CylinderGeometry(r, r, h, 96), mat, vec(0, y, 0), id, parent)
  }
  // Annular turning with a machined section missing toward the observer.
  function lathe(profile, mat, cut = 0) {
    const angles = tau - 2 * cut
    const points = profile.map((p) => new T.Vector2(...p))
    add(new T.LatheGeometry(points, 144, cut, angles), mat, vec(0, 0, 0))
    if (cut) {
      for (const a of [-cut, cut]) {
        const cap = add(new T.ShapeGeometry(new T.Shape(points)), rim, vec(0, 0, 0))
        cap.rotation.y = a - Math.PI / 2
      }
    }
  }
  function bolts(r, y, n, start = 0, extent = tau) {
    const positions = Array.from({ length: n }, (_, i) => radial(start + ((i + 0.5) * extent) / n, r, y))
    for (const [radius, h, m, k, dy] of [
      [0.089, 0.018, shadow, 20, 0],
      [0.07, 0.063, white, 6, 0.035],
      [0.032, 0.004, shadow, 6, 0.068],
    ]) {
      const batch = new T.InstancedMesh(new T.CylinderGeometry(radius, radius, h, k), m, n)
      positions.forEach((p, i) => batch.setMatrixAt(i, new T.Matrix4().makeTranslation(p.x, p.y + dy, p.z)))
      batch.userData.id = 'Fastener'
      pickable.push(batch)
      scene.add(batch)
    }
  }
  // Lower bearing and inlet throat.
  for (const [r, h, y, m] of [
    [1.09, 0.16, -1.56, rim],
    [1, 0.42, -1.29, shell],
    [1.03, 0.05, -1.18, neon],
    [1.33, 0.23, -1, shadow],
    [1.73, 0.23, -0.84, shell],
    [2.26, 0.15, -0.69, rim],
    [2.43, 0.12, -0.58, shadow],
    [2.44, 0.13, -0.46, shell],
    [2.29, 0.15, -0.34, rim],
    [2.19, 0.15, -0.22, shadow],
    [1.98, 0.14, -0.11, bronze],
    [1.93, 0.09, -0.01, bronze],
  ])
    disk(r, h, y, m)
  for (const [r, t, y, m] of [
    [2.44, 0.021, -0.54, neon],
    [2.28, 0.025, -0.31, white],
    [1.98, 0.02, -0.05, amber],
    [2.13, 0.045, -0.13, neon],
    [1.88, 0.018, 0.04, bronze],
    [1.63, 0.013, 0.04, bronze],
    [1.1, 0.012, 0.04, bronze],
  ])
    ring(r, t, y, m)
  bolts(2.36, -0.39, 40)
  const cut = 1.18
  lathe(
    [
      [2.13, -0.13],
      [2.5, -0.13],
      [2.67, 0.02],
      [2.68, 0.56],
      [2.54, 0.72],
      [2.12, 0.72],
      [2.12, 0.56],
      [2.47, 0.44],
      [2.47, 0.12],
      [2.13, 0.04],
      [2.13, -0.13],
    ],
    shell,
    cut,
  )
  lathe(
    [
      [2.04, 0.72],
      [2.72, 0.72],
      [2.72, 0.87],
      [2.04, 0.87],
      [2.04, 0.72],
    ],
    rim,
    cut,
  )
  lathe(
    [
      [2.2, 0.87],
      [2.62, 0.87],
      [2.62, 0.93],
      [2.2, 0.93],
      [2.2, 0.87],
    ],
    shadow,
    cut,
  )
  lathe(
    [
      [2.66, 0.15],
      [2.7, 0.15],
      [2.7, 0.23],
      [2.66, 0.23],
    ],
    neon,
    cut,
  )
  lathe(
    [
      [2, 0.74],
      [2.06, 0.74],
      [2.06, 0.82],
      [2, 0.82],
    ],
    neon,
    cut,
  )
  bolts(2.4, 0.93, 22, cut, tau - 2 * cut)
  // Swept rotor vanes. All surfaces move about a local pivot under live shaft data.
  const blade = new T.Shape()
  blade.moveTo(0.41, -0.11)
  blade.bezierCurveTo(0.93, -0.09, 1.28, 0.16, 1.72, 0.76)
  blade.bezierCurveTo(1.49, 0.18, 1.25, -0.17, 0.49, -0.26)
  blade.closePath()
  const casting = new T.ExtrudeGeometry(blade, {
    depth: 0.37,
    bevelSize: 0.023,
    bevelThickness: 0.029,
    bevelSegments: 3,
    curveSegments: 24,
  })
  casting.rotateX(-Math.PI / 2)
  for (let i = 0; i < 10; i++) {
    const vane = add(casting, gold, vec(0, 0.085, 0), 'Impeller', drive)
    vane.rotation.y = (i * tau) / 10
    const a = (i * tau) / 10
    const sweep = new T.CubicBezierCurve3(
      vec(0.52, 0.5, 0.13),
      vec(0.93, 0.51, 0.09),
      vec(1.28, 0.55, -0.16),
      vec(1.65, 0.57, -0.67),
    )
    const t = add(new T.TubeGeometry(sweep, 36, 0.014, 6), amber, vec(0, 0, 0), 'Impeller', drive)
    t.rotation.y = a
  }
  for (const [r, h, y, m] of [
    [0.67, 0.48, 0.29, gold],
    [0.61, 0.08, 0.56, amber],
    [0.56, 0.13, 0.65, bronze],
    [0.48, 0.06, 0.73, rim],
    [0.31, 1.4, 1.4, white],
    [0.36, 0.15, 0.88, shadow],
    [0.34, 0.06, 0.98, neon],
    [0.34, 0.09, 1.67, gold],
  ])
    disk(r, h, y, m, 'Shaft', drive)
  for (let i = 0; i < 12; i++)
    add(
      new T.CylinderGeometry(0.036, 0.036, 0.66, 8),
      shadow,
      radial((i * tau) / 12, 0.293, 1.34),
      'Shaft',
      drive,
    )
  // Suspended driver in an exploded section.
  for (const [r, h, y, m] of [
    [0.62, 0.12, 1.82, shell],
    [0.85, 0.08, 1.91, rim],
    [0.92, 0.09, 2, shadow],
    [0.94, 0.043, 2.07, neon],
    [0.85, 0.35, 2.27, shell],
    [0.96, 0.09, 2.5, rim],
    [0.78, 0.07, 2.57, shadow],
    [0.59, 0.07, 2.64, shell],
    [0.39, 0.06, 2.7, gold],
    [0.26, 0.07, 2.76, white],
  ])
    disk(r, h, y, m, 'Driver')
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40
    add(new T.BoxGeometry(0.055, 0.32, 0.1), rim, radial(a, 0.85, 2.27), 'Driver').rotation.y = a
  }
  ring(0.62, 0.018, 2.69, neon)
  bolts(0.82, 2.55, 12)
  // Repeated split couplings leave windows onto the filament field.
  function route(id, path, r) {
    field.pipe(path, r, 62)
    const axis = vec(0, 1, 0)
    function sleeve(u, radius, length, m, open = false) {
      const center = path.getPointAt(u),
        direction = path.getTangentAt(u)
      const mesh = add(new T.CylinderGeometry(radius, radius, length, 64, 1, open), m, center, id)
      mesh.quaternion.setFromUnitVectors(axis, direction)
      return mesh
    }
    for (const u of [0.035, 0.21, 0.74, 0.96]) {
      sleeve(u, r + 0.086, 0.28, shell, true)
      for (const sign of [-1, 1]) sleeve(u + (sign * 0.114) / path.getLength(), r + 0.104, 0.045, rim, true)
      sleeve(u, r + 0.09, 0.027, neon, true)
    }
    for (const u of [0.35, 0.42, 0.49, 0.56, 0.63]) sleeve(u, r + 0.025, 0.025, rim, true)
    const end = id === 'Suction' ? 0 : 1
    const collar = sleeve(end, r + 0.22, 0.12, rim, true)
    const tangent = path.getTangentAt(end)
    for (let i = 0; i < 12; i++) {
      const p = radial((i * tau) / 12, r + 0.14, 0)
        .applyQuaternion(collar.quaternion)
        .add(collar.position)
      add(new T.CylinderGeometry(0.046, 0.046, 0.18, 6), shadow, p, id).quaternion.setFromUnitVectors(
        axis,
        tangent,
      )
    }
    const lip = new T.RingGeometry(r, r + 0.22, 72)
    for (const s of [-1, 1]) {
      const edge = add(lip, rim, collar.position.clone().addScaledVector(tangent, 0.06 * s), id)
      edge.quaternion.setFromUnitVectors(vec(0, 0, 1), tangent)
    }
  }
  const permanent = pickable.length
  let outletY,
    previous = []
  function prepareRoutes(height) {
    // Replace only the routes, couplings, ray targets and the shared flow effect.
    // The casting, materials, camera and motion inputs survive this operation.
    const obsolete = new Set()
    for (const mesh of [...pickable.splice(permanent), ...previous]) {
      scene.remove(mesh)
      obsolete.add(mesh.geometry)
    }
    for (const mesh of previous) obsolete.add(mesh.material)
    for (const r of obsolete) r.dispose()
    field = currentField()
    outletY = height
    route(
      'Suction',
      curve([
        [-5.78, -1.04, 0.55],
        [-4.49, -1.14, 0.42],
        [-3.12, -1.73, 0.46],
        [-1.95, -1.84, 0.61],
        [-0.72, -1.76, 0.66],
        [0, -1.7, 0.18],
        [0, -0.96, 0],
      ]),
      0.41,
    )
    route(
      'Discharge',
      curve([
        [0.43, 0.32, -2.25],
        [2.08, 0.32, -2.28],
        [3.36, 0.46, -1.96],
        [4.52, 0.7, -0.64],
        [5.68, height, 0.3],
      ]),
      0.37,
    )
    for (let i = 0; i < 10; i++) {
      const points = []
      for (let j = 0; j <= 20; j++) {
        const u = j / 20
        points.push(radial((i * tau) / 10 - u * 1.15, 0.61 + u * 1.5, 0.48 + 0.24 * Math.sin(u * Math.PI)))
      }
      field.pipe(new T.CatmullRomCurve3(points), 0.115, 10, false)
    }
    const scroll = Array.from({ length: 80 }, (_, i) => radial(-0.94 - (i / 79) * 2.4, 2.15, 0.34))
    field.pipe(new T.CatmullRomCurve3(scroll), 0.23, 24)
    for (const mesh of pickable.slice(permanent)) mesh.receiveShadow = mesh.castShadow = true
    previous = field.build()
    scene.add(...previous)
  }
  function light(color, power, position) {
    const l = new T.PointLight(color, power)
    l.position.copy(position)
    scene.add(l)
    return l
  }
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  const key = new T.DirectionalLight('#cce8ff', 3.4)
  key.position.set(-5, 6, 4)
  key.castShadow = true
  key.shadow.mapSize.set(2048, 2048)
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 })
  key.shadow.normalBias = 0.013
  scene.add(key)
  for (const mesh of pickable) mesh.receiveShadow = mesh.castShadow = true
  light('#cdeeff', 39, vec(-4, 7, 4))
  light('#f5ad65', 32, vec(4, 5, 1))
  light('#65dfff', 60, vec(-1, 3, -4))
  const source = light('#47fde0', 6, vec(0, 1.45, 1.1))
  const beacon = light('#ff9249', 5, vec(1.4, 2.1, -0.6))
  const ray = new T.Raycaster()
  function hits(x, y) {
    ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - 2 * y), camera)
    return ray.intersectObjects(pickable, false)
  }
  function project(p) {
    const ndc = p.clone().project(camera)
    return [(1 + ndc.x) / 2, (1 - ndc.y) / 2]
  }
  return {
    gl,
    hits,
    project,
    bloom,
    pick(x, y) {
      const hit = hits(x, y)[0]
      return hit && { id: hit.object.userData.id, slot: hit.instanceId }
    },
    draw(p, w, yaw) {
      if (w.outletY !== outletY) prepareRoutes(w.outletY)
      renderer.info.reset()
      camera.position.set(13.3 * Math.sin(yaw), 8.8, 13.3 * Math.cos(yaw))
      camera.lookAt(0, 0, 0)
      drive.rotation.y = p.angle
      const u = field.drive(p, w)
      source.color.copy(u.dye.value)
      source.intensity = u.power.value * 3 * u.live.value
      beacon.intensity = 5 * w.gain * p.pressure
      neon.color.copy(u.dye.value).multiplyScalar(2.3 * u.power.value * u.live.value)
      if (p.missing) neon.color.set('#cd8f4d')
      composer.render()
      return [vec(-0.28, 1.29, 0.18), vec(1.37, 0.39, 1.11), vec(2.5, 0.72, -0.78)].map(project)
    },
    stats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      ...renderer.info.memory,
    }),
    dispose() {
      const resources = new Set()
      scene.traverse((o) => {
        if (o.geometry) resources.add(o.geometry)
        if (o.material) resources.add(o.material)
        if (o.isInstancedMesh) resources.add(o)
      })
      resources.forEach((o) => o.dispose())
      key.shadow.dispose()
      brush.dispose()
      env.dispose()
      composer.passes.forEach((p) => p.dispose())
      composer.dispose()
      renderer.dispose()
    },
  }
}
