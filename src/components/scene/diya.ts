// A photographed albedo projected onto a turned brass profile. The view is
// orthographic; the height of the front edge of each ring is measured in the
// 1536px master plate. Its back faces disappear behind the photographed rim.
const vertex = `
  attribute vec3 position;
  attribute vec3 surface;
  uniform vec2 turn;
  varying vec2 uv, screenUV;
  varying vec3 normal;
  varying float blend;
  vec2 project(vec3 p){return vec2(768.0 + p.x, p.y + 0.172*p.z) / 1536.0;}
  void main(){
    vec3 world = position;
    mat2 yaw = mat2(turn.x, -turn.y, turn.y, turn.x);
    vec2 n = yaw * surface.xy;
    bool solid = dot(surface.xy, surface.xy)>0.5;
    if (solid) world.xz = yaw * position.xz;
    screenUV = project(world);
    uv = project(position);
    normal = vec3(n.x, 0., n.y);
    blend = surface.z * smoothstep(0.16,0.55,n.y) * smoothstep(0.12,0.47,surface.y);
    gl_Position=vec4(screenUV.x*2.0-1.0,1.0-screenUV.y*2.0,solid ? -world.z/512.0 : 0.98,1.0);
  }
`;
const fragment = `
  precision highp float;
  uniform sampler2D plate;
  uniform float time, form, flicker;
  varying vec2 uv, screenUV;
  varying vec3 normal;
  varying float blend;
  float grain(vec2 co){return fract(sin(dot(co, vec2(12.9898,78.233))) * 43758.54);}
  void main(){
    vec2 pos=screenUV;
    float dx=abs(pos.x-0.5);
    if (pos.y < 0.34 && dx < 0.07) {
      // Move the flame around a fixed wick, with two independent frequencies.
      float h=clamp((0.33-pos.y)/0.185,0.0,1.0);
      float mask=(1.0-smoothstep(0.025,0.065,dx))*smoothstep(0.08,0.15,pos.y);
      pos.x+=mask*h*h*(0.011*sin(3.1*time+4.0*h)+0.0045*sin(6.6*time+2.0*h));
      pos.y+=mask*h*0.009*flicker;
    }
    vec3 col=texture2D(plate,pos).rgb;
    if(blend>0.001){
      vec3 metal=texture2D(plate,uv).rgb;
      vec3 halfway=normalize(vec3(0.48*sin(time*0.43),0.0,1.0));
      float gloss=pow(max(dot(normalize(normal),halfway),0.0),48.0);
      metal*=1.0+gloss*vec3(0.15,0.12,0.07)+0.045*sin(normal.x*8.0+time*0.82);
      col=mix(col,metal,blend);
    }
    vec2 glow=(screenUV-vec2(0.5,0.235))*vec2(1.0,0.78);
    float light=1.0/(1.0+110.0*dot(glow,glow));
    col+=vec3(0.085,0.042,0.007)*light*(1.0+0.45*flicker);
    col*=1.0+(0.042*sin(time*0.7+screenUV.x*7.0)+0.035*flicker)*light;
    if(form<1.0){
      // Dissolve from the foot towards the flame in a shower of gold.
      float threshold = 0.48*(1.0-screenUV.y) + 0.43*grain(floor(screenUV*510.0)) + 0.09*dx;
      float reveal = smoothstep(threshold-0.04,threshold+0.045,form);
      vec3 sparks=vec3(1.0,0.63,0.21)*(1.0-abs(reveal*2.0-1.0));
      col=mix(vec3(0.064,0.048,0.03)+light*vec3(0.1,0.04,0.0), col, reveal) + sparks*(0.07+col.r);
    }
    gl_FragColor=vec4(col,1.0);
  }
`;

// Radius, front Y and texture blend at the top rim, lotus bowl, stem and foot.
const rings = [
  [458, 575, 0], [457, 585, 0.38], [445, 600, 0.65], [441, 612, 0.85],
  [444, 627, 1], [446, 651, 1], [446, 679, 1], [433, 705, 1], [418, 733, 1],
  [395, 762, 1], [359, 789, 1], [302, 813, 1], [247, 829, 0.85], [168, 845, 0.3],
  [125, 851, 0], [119, 868, 0.45], [143, 891, 0.6], [165, 914, 0.8],
  [163, 942, 0.88], [144, 959, 0.6], [197, 976, 0.75], [218, 992, 0.89],
  [229, 1007, 1], [265, 1050, 1], [299, 1085, 1], [323, 1110, 0.95],
  [332, 1122, 0.8], [333, 1141, 0.42], [328, 1165, 0],
];

function geometry() {
  // A backdrop quad and indexed rings share a draw call and depth buffer.
  const points = [-768,0,0,0,0,0, 768,0,0,0,0,0, -768,1536,0,0,0,0, 768,1536,0,0,0,0];
  const indices = [0,1,2,1,2,3];
  const segments = 128;
  for (let j = 0; j < rings.length; j++) {
    const [r, front, blend] = rings[j];
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments - 0.5) * Math.PI * 2;
      const x = Math.sin(angle), z = Math.cos(angle);
      const n = points.length / 6;
      points.push(x * r, front - 0.172 * r, z * r, x, z, blend);
      if (j && i) indices.push(n, n-1, n-segments-1, n-1, n-segments-2, n-segments-1);
    }
  }
  return { points: new Float32Array(points), indices: new Uint16Array(indices) };
}

export function createDiya(canvas: HTMLCanvasElement, photo: HTMLImageElement, compact: boolean) {
  const gl = canvas.getContext("webgl", { alpha: false, antialias: false, powerPreference: "low-power" });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      gl.deleteShader(shader);
      gl.deleteProgram(program);
      return null;
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return null; }
  gl.useProgram(program);
  const { points, indices } = geometry();
  const vertices = gl.createBuffer(), elements = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, vertices);
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  for (const [i, name] of ["position", "surface"].entries()) {
    const loc = gl.getAttribLocation(program, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 24, i * 12);
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo);
  gl.enable(gl.DEPTH_TEST);
  const rotation = gl.getUniformLocation(program, "turn");
  const time = gl.getUniformLocation(program, "time");
  const form = gl.getUniformLocation(program, "form");
  const flicker = gl.getUniformLocation(program, "flicker");
  const lost = () => { canvas.style.opacity = "0"; };
  canvas.addEventListener("webglcontextlost", lost);
  return {
    resize(size: number) {
      const resolution = Math.max(1, Math.min(Math.round(size * Math.min(devicePixelRatio, 1.75)), compact ? 880 : 1450));
      canvas.width = canvas.height = resolution;
      gl.viewport(0, 0, resolution, resolution);
    },
    draw(t: number, progress: number) {
      if (gl.isContextLost()) return;
      const angle = Math.sin(t * 0.29) * 0.15;
      gl.uniform2f(rotation, Math.cos(angle), Math.sin(angle));
      gl.uniform1f(time, t);
      gl.uniform1f(form, progress);
      gl.uniform1f(flicker, Math.sin(t*4.9) * 0.63 + Math.cos(t*8.7) * 0.3 + Math.sin(t*12.3) * 0.2);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      if (!canvas.style.opacity) canvas.style.opacity = "1";
    },
    dispose() {
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.style.opacity = "";
      gl.deleteTexture(texture);
      gl.deleteBuffer(vertices);
      gl.deleteBuffer(elements);
      gl.deleteProgram(program);
    },
  };
}
