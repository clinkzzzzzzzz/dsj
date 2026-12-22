import * as T from 'three'
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js'
import { blade, cache, canvas2d } from './drawing.mjs'
import { flatten, dashes } from './curves.mjs'

function geometry(points, width, dash) {
  const vertices = []
  if (width) {
    const style = SVGLoader.getStrokeStyle(width, '#ffffff', 'round', 'round')
    for (const part of dash ? dashes(points, dash) : [points]) {
      if (part.length > 1)
        SVGLoader.pointsToStrokeWithBuffers(
          part.map((p) => new T.Vector2(...p)),
          style,
          8,
          0.00001,
          vertices,
          null,
          null,
          vertices.length / 3,
        )
    }
  } else {
    const loop = points.map((p) => new T.Vector2(...p))
    for (const tri of T.ShapeUtils.triangulateShape(loop, [])) {
      for (const i of tri) vertices.push(loop[i].x, loop[i].y, 0)
    }
  }
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3))
  return g
}
function material(ink, write, ref) {
  // Match sRGB stop interpolation explicitly. The diagram draws in authored order.
  const rgba = (hex) =>
    new T.Vector4(...[1, 3, 5, 7].map((i) => parseInt(hex.slice(i, i + 2) || 'ff', 16) / 255))
  const stops = ink.colors ?? [ink]
  return new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    stencilWrite: !!ref,
    stencilRef: ref,
    stencilFunc: write ? T.AlwaysStencilFunc : T.EqualStencilFunc,
    stencilZPass: write ? T.ReplaceStencilOp : T.KeepStencilOp,
    colorWrite: !write,
    uniforms: {
      colors: { value: Array.from({ length: 4 }, (_, i) => rgba(stops[i] ?? stops.at(-1))) },
      n: { value: stops.length - 1 },
      axis: { value: new T.Vector4(...(ink.from ?? [0, 0]), ...(ink.to ?? [1, 0])) },
    },
    vertexShader: `varying vec2 p;
      void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 p; uniform vec4 colors[4],axis; uniform float n;
      void main(){ vec2 v=axis.zw-axis.xy;
        float f=n*clamp(dot(p-axis.xy,v)/dot(v,v),0.,1.);
        int i=min(2,int(f));gl_FragColor=mix(colors[i],colors[i+1],f-float(i)); }`,
  })
}
export function planar(canvas, overlay) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, stencil: true, alpha: false })
  const gl = renderer.getContext()
  if (gl.getParameter(gl.STENCIL_BITS) < 2) {
    renderer.dispose()
    throw Error('Two independent tank clips require a stencil buffer')
  }
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(0, 1600, 0, 900, 0.1, 100)
  camera.position.z = 10
  const labels = canvas2d(overlay)
  const curves = cache((_, d, k) => flatten(d, 0.2 / k))
  const geometries = cache(
    (_, d, k, width, dash) => geometry(curves.get(k + d, d, k), width, dash),
    (g) => g.dispose(),
  )
  const paints = cache(
    (_, ...args) => material(...args),
    (m) => m.dispose(),
  )
  const pool = [],
    ids = [],
    matrix = new T.Object3D()
  const rotors = new T.InstancedMesh(
    geometry(flatten(blade, 0.04), 0),
    new T.MeshBasicMaterial({ side: T.DoubleSide, depthTest: false, transparent: true }),
    6 * 128,
  )
  rotors.renderOrder = 1e6
  rotors.frustumCulled = false
  scene.add(rotors)
  let n, active, masks, zoom
  function path(t, d, ink, width, dash, write = false) {
    const k = zoom * t.s
    const g = geometries.get([k, d, width, dash].join('|'), d, k, width, dash)
    const m = paints.get(JSON.stringify([ink, write, active]), ink, write, active)
    if (!pool[n]) {
      const mesh = new T.Mesh(g, m)
      mesh.renderOrder = n
      mesh.frustumCulled = false
      scene.add(mesh)
      pool.push(mesh)
    }
    const obj = pool[n++]
    obj.visible = true
    obj.geometry = g
    obj.material = m
    obj.position.set(t.x, t.y, 0)
    obj.rotation.z = t.a
    obj.scale.setScalar(t.s)
  }
  function face(t, id, ink, angle) {
    for (let i = 0; i < 6; i++) {
      matrix.position.set(t.x, t.y, 0)
      matrix.rotation.z = t.a + angle + (i * Math.PI) / 3
      matrix.scale.setScalar(t.s)
      matrix.updateMatrix()
      rotors.setMatrixAt(ids.length, matrix.matrix)
      rotors.setColorAt(ids.length, new T.Color(ink))
      ids.push(id)
    }
  }
  return {
    path,
    face,
    text: labels.text,
    gl,
    clip(t, d, draw) {
      active = ++masks
      path(t, d, '#ffffff', 0, null, true)
      draw()
      active = 0
    },
    begin(view) {
      const { x, y, k } = view
      zoom = k
      camera.left = x
      camera.top = y
      camera.right = x + canvas.width / k
      camera.bottom = y + canvas.height / k
      camera.updateProjectionMatrix()
      labels.begin(view)
      n = active = masks = ids.length = 0
    },
    end() {
      for (let i = n; i < pool.length; i++) pool[i].visible = false
      rotors.count = ids.length
      rotors.instanceMatrix.needsUpdate = true
      if (rotors.instanceColor) rotors.instanceColor.needsUpdate = true
      rotors.boundingSphere = null
      renderer.render(scene, camera)
      labels.end()
      for (const c of [geometries, paints, curves]) c.sweep()
    },
    pick(x, y) {
      const ray = new T.Raycaster()
      ray.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), camera)
      const hit = ray.intersectObject(rotors)[0]
      return hit && { id: ids[hit.instanceId], slot: hit.instanceId }
    },
    stats: () => ({ calls: renderer.info.render.calls, ...renderer.info.memory, slots: ids.length }),
    dispose() {
      for (const c of [geometries, paints, curves]) c.sweep(true)
      rotors.dispose()
      rotors.geometry.dispose()
      rotors.material.dispose()
      labels.dispose()
      renderer.dispose()
    },
  }
}
