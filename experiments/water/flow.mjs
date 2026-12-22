import * as T from 'three'

// Keep flow legible at a fixed intensity when pressure modulation is unavailable.
function pressureLighting(pressure, gain) {
  if (!Number.isFinite(pressure)) return { power: gain, beacon: 0 }
  return { power: gain * (0.16 + 1.6 * pressure), beacon: 5 * gain * pressure }
}

// A reusable specialist effect. The tube and filament sets share arc distance,
// signed travel, pressure radiance and an explicit quality switch.
export function currentField() {
  const uniforms = {
    distanceMoved: { value: 0 },
    power: { value: 1 },
    dye: { value: new T.Color() },
    live: { value: 1 },
  }
  const skin = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `varying vec2 coord;varying vec3 N,E;attribute float lengthAlong;
      void main(){
        coord=vec2(lengthAlong,uv.y*6.283185);
        N=normalMatrix*normal;
        vec4 m=modelViewMatrix*vec4(position,1.);
        E=-m.xyz;
        gl_Position=projectionMatrix*m;
      }`,
    fragmentShader: `varying vec2 coord;varying vec3 N,E;
      uniform vec3 dye;uniform float distanceMoved,power,live;
      void main(){
        float s=coord.x-distanceMoved;
        float a=coord.y*16.+2.*sin(s*1.9+3.*coord.y)+s*3.;
        float rim=pow(max(0.,1.-abs(dot(normalize(N),normalize(E)))),2.);
        float curl=pow(.5+.5*cos(a),7.);
        float ribbon=pow(.5+.5*sin(4.8*s+coord.y*4.),8.);
        float I=.04+.29*curl+.19*ribbon+.7*rim;
        vec3 glass=vec3(.035,.087,.14)*(.34+3.3*rim);
        gl_FragColor=vec4(glass+dye*power*I*live,1.);
      }`,
  })
  const streaks = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `attribute float arc,seed; varying vec2 uvFlow;
      void main(){uvFlow=vec2(arc,seed);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 uvFlow; uniform float distanceMoved,power,live; uniform vec3 dye;
      void main(){
        float s=uvFlow.x-distanceMoved;
        float n=uvFlow.y;
        float trail=fract(.52*s+17.81*n);
        float bead=pow(1.-abs(2.*fract(1.4*s+n*23.)-1.),16.);
        float k=.04+.95*pow(trail,5.)+bead*1.5;
        gl_FragColor=vec4((dye+vec3(.17)*k)*power*k,live);
      }`,
  })
  const lines = [],
    arcs = [],
    seeds = []
  const tubes = []
  function pipe(curve, radius, count, wall = true) {
    const len = curve.getLength(),
      steps = Math.ceil(len * 25)
    if (wall) {
      const g = new T.TubeGeometry(curve, steps, radius, 48, false)
      const uv = g.getAttribute('uv')
      g.setAttribute(
        'lengthAlong',
        new T.Float32BufferAttribute(
          Array.from({ length: uv.count }, (_, i) => uv.getX(i) * len),
          1,
        ),
      )
      tubes.push(new T.Mesh(g, skin))
    }
    const { normals, binormals } = curve.computeFrenetFrames(steps, false)
    const points = curve.getSpacedPoints(steps)
    for (let i = 0; i < count; i++) {
      const seed = (i * 0.61803399) % 1,
        r = radius * (0.2 + 0.78 * Math.sqrt((i * 0.75243 + 0.1) % 1))
      for (let j = 0; j <= steps; j++) {
        const s = (j * len) / steps,
          a = seed * 2 * Math.PI + s * 0.82 + 0.6 * Math.sin(2 * s + seed * 8)
        const p = points[j]
          .clone()
          .addScaledVector(normals[j], r * Math.cos(a))
          .addScaledVector(binormals[j], r * Math.sin(a))
        for (let k = 0; k < (j === 0 || j === steps ? 1 : 2); k++) {
          lines.push(...p.toArray())
          arcs.push(s)
          seeds.push(seed)
        }
      }
    }
  }
  function build() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(lines, 3))
    g.setAttribute('arc', new T.Float32BufferAttribute(arcs, 1))
    g.setAttribute('seed', new T.Float32BufferAttribute(seeds, 1))
    return [...tubes, new T.LineSegments(g, streaks)]
  }
  function drive(p, w) {
    uniforms.distanceMoved.value = p.travel * 0.012
    uniforms.live.value = p.missing || p.flow.value === 0 ? 0 : 1
    const lighting = pressureLighting(p.pressure, w.gain)
    uniforms.power.value = lighting.power
    const dye = uniforms.dye.value.set(w.tint)
    if (p.flow.value < 0) dye.set('#688bfd')
    else dye.lerp(new T.Color('#32ffef'), 0.72)
    return { ...uniforms, beacon: lighting.beacon }
  }
  return { pipe, build, drive }
}
