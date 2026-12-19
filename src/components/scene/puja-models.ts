import * as T from "three";
import type { ProductView } from "@/lib/product-views";

// Geometry is illustrative. Coordinates for the turned surfaces are sampled
// from the existing product photographs, never from a remote model or texture.
export type ObjectModel = {
  body: T.Group;
  elevation: number;
  floor: number;
  radius: number;
  animate?: (seconds: number, actionTime: number, lit: boolean) => void;
};

type Profile = [radius: number, y: number][];
type PhotoProfile = [radius: number, y: number, frontPixelY?: number][];
const tau = Math.PI * 2;

function place<G extends T.BufferGeometry>(parent: T.Object3D, geometry: G, material: T.Material, y = 0) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.y = y;
  parent.add(mesh);
  return mesh;
}

function turned(parent: T.Object3D, material: T.Material, profile: Profile) {
  return place(parent, new T.LatheGeometry(profile.map(([r,y]) => new T.Vector2(r, y)), 96), material);
}

function sourceSurface(parent: T.Object3D, material: T.MeshStandardMaterial, cx: number, cy: number, unit: number, rows: PhotoProfile) {
  const mesh = turned(parent, material, rows.map(([r, y]) => [r*unit, (cy-y)*unit]));
  const uv = mesh.geometry.getAttribute("uv");
  const size = (material.map!.image as HTMLImageElement).naturalWidth;
  for (let i = 0; i < uv.count; i++) {
    const angle = uv.getX(i) * tau;
    const [r, py, sample = py] = rows[i % rows.length];
    // Reflect the photographed strip around the back for seamless full turns.
    const u = Math.asin(Math.sin(angle * 2)) * 2 / Math.PI;
    uv.setXY(i, (cx + r * 0.77 * u)/size, 1 - sample/size);
  }
  return mesh;
}

function band(parent: T.Object3D, material: T.Material, r: number, height: number, thickness: number) {
  const mesh = place(parent, new T.TorusGeometry(r, thickness, 10, 96), material, height);
  mesh.rotation.x = Math.PI / 2;
}

function beads(parent: T.Object3D, material: T.Material, r: number, height: number, count: number, size: number) {
  const ring = new T.InstancedMesh(new T.SphereGeometry(size, 10, 7), material, count);
  for (let i = 0; i < count; i++) {
    const a = tau*i/count;
    ring.setMatrixAt(i, new T.Matrix4().makeTranslation(r*Math.sin(a), height, r*Math.cos(a)));
  }
  parent.add(ring);
}

function bell(source: T.MeshStandardMaterial, brass: T.Material, trim: T.Material): ObjectModel {
  const body = new T.Group();
  // pw28: the flared skirt, engraved band, spindle, and raised finial.
  sourceSurface(body, source, 193, 186, 0.01, [
    [82,354],[83,348],[77,339],[70,329],[64,310],[59,295],[56,287],
    [54,281],[48,269],[40,259],[29,253],[23,240],[18,224],[21,222],
    [21,216],[17,212],[15,204],[19,198],[20,192],[16,187],[15,151],
    [18,148],[17,141],[14,139],[15,131],[19,128],[17,122],[22,115],
    [20,106],[13,98],[16,91],[21,84],[19,77],[14,67],[13,59],
    [16,52],[10,41],[13,35],[8,29],[10,24],[8,17],[3,13],[0,12],
  ]);
  turned(body, brass, [[0,-0.73],[0.40,-0.85],[0.53,-1.08],[0.68,-1.5],[0.77,-1.68],[0.82,-1.68]]);
  band(body, trim, 0.801,-1.665,0.028);
  band(body, trim, 0.57,-1.027,0.018);
  band(body, trim, 0.409,-0.751,0.019);
  beads(body, trim, 0.586,-1.079,90,0.018);
  for (const [r,y] of [[0.205,-0.36],[0.179,-0.018],[0.173,0.40],[0.16,0.58],[0.17,0.97]]) band(body, trim, r, y, 0.016);
  const petal = new T.TorusGeometry(0.098, 0.022, 8, 28);
  for (let i=0;i<7;i++) {
    const theta=tau*i/7;
    const lobe=place(body, petal, trim, 1.17);
    lobe.scale.y=1.48;
    lobe.position.x=0.187*Math.sin(theta);
    lobe.position.z=0.187*Math.cos(theta);
    lobe.rotation.order="YXZ";
    lobe.rotation.y=theta;
    lobe.rotation.x=0.39;
  }
  const clapper = new T.Group();
  body.add(clapper);
  clapper.position.y = -0.72;
  place(clapper, new T.CylinderGeometry(0.023,0.026,0.78,16), brass,-0.37);
  place(clapper, new T.SphereGeometry(0.134,24,18), brass,-0.79);
  return {
    body, floor: -1.71, elevation: 0.08, radius: 2.03,
    animate(_, elapsed) {
      const swing = Math.sin(17*elapsed)*Math.exp(-2.45*elapsed);
      body.rotation.z = 0.34*swing;
      clapper.rotation.z = -0.8*swing;
    },
  };
}

// Place a patch of the corresponding powder or flower directly on a curved
// surface. The three colours below use three distinct areas of pw29.
function patch(parent: T.Object3D, material: T.Material, x: number, y: number, rx: number, ry: number) {
  const sphere = new T.SphereGeometry(1,32,18);
  const uv = sphere.getAttribute("uv"), pos = sphere.getAttribute("position");
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (x+rx*pos.getX(i))/378, 1-(y+ry*pos.getZ(i))/378);
  return place(parent, sphere, material);
}

function thali(source: T.MeshStandardMaterial, brass: T.Material, trim: T.Material): ObjectModel {
  const body = new T.Group();
  turned(body, brass, [[0,-0.32],[1.3,-0.32],[1.42,-0.30],[1.56,-0.23],[1.71,-0.06],[1.72,0.0],[1.68,0.025],[1.57,-0.135],[1.43,-0.25],[0,-0.25]]);
  for (const [r,h,d] of [[1.71,0.005,0.024],[1.64,-0.015,0.012],[1.46,-0.215,0.018],[1.36,-0.243,0.012],[1.30,-0.24,0.009]]) band(body,trim,r,h,d);
  beads(body,trim,1.665,0.015,156,0.022);
  // Mirror a clean area of the upper rim of the source photo along the lip.
  const lip = turned(body,source,[[1.43,-0.238],[1.54,-0.144],[1.65,0.01]]);
  const lipUV=lip.geometry.getAttribute("uv");
  for (let i=0;i<lipUV.count;i++) {
    const x = 185+39*Math.asin(Math.sin(lipUV.getX(i)*tau*4));
    const y = 88 - (i%3)*6.4 + 0.0018*(x-185)**2;
    lipUV.setXY(i,x/378,1-y/378);
  }
  const powders = new T.MeshStandardMaterial({ map: source.map, color: 0xe4c8b6, roughness: 1, metalness: 0 });
  const occlusion = new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:'varying vec2 p; void main(){p=uv-0.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 p; void main(){gl_FragColor=vec4(0.11,0.04,0.,0.65*(1.0-smoothstep(0.17,0.49,length(p))));}',
  });
  for (const [x,z,diameter] of [[-0.70,0.005,1.32],[0.67,-0.045,1.32],[-0.06,-0.86,1.32],[-0.04,0.95,0.94]]) {
    const contact=place(body,new T.PlaneGeometry(diameter,diameter),occlusion);
    contact.rotation.x=-Math.PI/2;
    contact.position.set(x+0.04,-0.248,z+0.02);
  }
  for (const [x,z,u,v] of [[-0.70,0.005,113,172],[0.67,-0.045,259,168],[-0.06,-0.86,181,130]]) {
    const cup=new T.Group();
    body.add(cup);
    cup.position.set(x,-0.247,z);
    turned(cup,brass,[[0,0],[0.32,0],[0.34,0.03],[0.32,0.08],[0.4,0.19],[0.47,0.47],[0.45,0.49],[0.41,0.34],[0,0.21]]);
    for (const [r,h] of [[0.33,0.042],[0.38,0.173],[0.455,0.42],[0.46,0.48]]) band(cup,trim,r,h,0.014);
    beads(cup,trim,0.41,0.263,48,0.022);
    const powder=patch(cup,powders,u,v,31,19);
    powder.scale.set(0.434,0.16,0.434);
    powder.position.y=0.38;
  }
  const flower=new T.Group();
  flower.position.set(-0.04,-0.19,0.95);
  body.add(flower);
  for(let i=0;i<9;i++) {
    const a=tau*i/9;
    const petal=patch(flower,powders,166,231,10,12);
    petal.scale.set(0.124,0.044,0.239);
    petal.position.set(0.248*Math.sin(a),0.047+(i%2)*0.014,0.248*Math.cos(a));
    petal.rotation.order="YXZ";
    petal.rotation.set(-0.21-0.14*(i%3),a,0.05);
  }
  const center=patch(flower,powders,188,251,10,8);
  center.scale.set(0.126,0.092,0.126);
  center.position.y=0.108;
  beads(flower,trim,0.119,0.145,18,0.019);
  return {body, floor:-0.34, elevation:0.82, radius:2.06};
}

function lamp(source: T.MeshStandardMaterial, brass: T.Material, trim: T.Material, photo: HTMLImageElement): ObjectModel {
  const body = new T.Group();
  // pw31: follow the original oil lamp's stepped foot and broad lotus lip.
  sourceSurface(body,source,188,194,0.012,[
    [81,321,322],[85,318,321],[84,309,315],[81,308,311],[78,299,307],
    [62,280,292],[53,260,277],[48,246,264],[46,236,255],[50,227,249],
    [70,217,238],[83,209,230],[98,196,222],[108,180,210],[110,168,201],
    [117,158,193],[129,156,188],[132,152,184],[132,147,179],
  ]);
  turned(body,brass,[[1.58,0.556],[1.47,0.593],[1.26,0.52],[1.16,0.28],[0.83,-0.014],[0,-0.14]]);
  band(body,trim,1.005,-1.449,0.029);
  band(body,trim,0.605,-0.411,0.026);
  band(body,trim,1.569,0.557,0.025);
  band(body,trim,1.25,0.51,0.017);
  const rim=new T.SphereGeometry(1,16,10);
  for (let i=0; i<36; i++) {
    const a=tau*i/36;
    const leaf=place(body,rim,trim,0.539);
    leaf.position.set(1.433*Math.sin(a),0.559,1.433*Math.cos(a));
    leaf.rotation.y=a;
    leaf.scale.set(0.103,0.035,0.18);
  }
  const oil=new T.MeshStandardMaterial({color:0x8a490c,metalness:0.76,roughness:0.14});
  place(body,new T.CylinderGeometry(1.219,1.17,0.04,96),oil,0.368);
  const wick=place(body,new T.CylinderGeometry(0.032,0.053,0.36,12),new T.MeshStandardMaterial({color:0x271306}),0.508);
  wick.position.z=1.21;
  wick.rotation.x=0.57;
  // Sample the flame from the Oil Lamp photo, feathering the crop for blending.
  const crop=document.createElement("canvas");
  crop.width=96; crop.height=198;
  const ctx=crop.getContext("2d")!;
  ctx.drawImage(photo,157,56,47,102,0,0,96,198);
  ctx.globalCompositeOperation="destination-in";
  ctx.scale(1,2.06);
  const fade=ctx.createRadialGradient(48,48,31,48,48,48);
  fade.addColorStop(0,"#fff"); fade.addColorStop(1,"#fff0");
  ctx.fillStyle=fade;
  ctx.fillRect(0,0,96,96);
  const map=new T.CanvasTexture(crop);
  map.colorSpace=T.SRGBColorSpace;
  const flame=new T.Sprite(new T.SpriteMaterial({map,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}));
  flame.position.set(0,1.17,1.31);
  const light=new T.PointLight(0xffa03d, 2.1, 4.2);
  light.position.set(0,1,1.18);
  body.add(light,flame);
  return {
    body, floor:-1.54, elevation:0.235, radius:2.02,
    animate(seconds,_,lit) {
      const glow = 0.055*Math.sin(7.5*seconds)+0.025*Math.sin(11.4*seconds);
      light.intensity=lit ? 1.9+glow*4 : 0;
      flame.visible=lit;
      flame.material.rotation=glow;
      flame.scale.set(0.57+glow*0.3,1.26+glow,1);
    },
  };
}

export function makeProductModel(kind: ProductView["kind"], photo: HTMLImageElement): ObjectModel {
  const texture = new T.Texture(photo);
  texture.colorSpace = T.SRGBColorSpace;
  texture.needsUpdate = true;
  const source = new T.MeshStandardMaterial({ map:texture, metalness:0.48, roughness:0.36, side:T.DoubleSide });
  const brass = new T.MeshStandardMaterial({ color:0xc78934, metalness:0.89, roughness:0.32, side:T.DoubleSide });
  const trim = new T.MeshStandardMaterial({ color:0xffcb6a, metalness:0.93, roughness:0.22 });
  if (kind === "bell") return bell(source,brass,trim);
  if (kind === "thali") return thali(source,brass,trim);
  return lamp(source,brass,trim,photo);
}
