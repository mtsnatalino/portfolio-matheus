







import * as THREE from 'three';
import { taperedTube } from './avatar.js';
import { LOW } from './perf.js';
import { withSurfaceQueries } from './surfaceQueries.js';

// Personaliza o modelo "BONECO" (DAPENHA, CC BY 4.0) — models/avatar.glb
// As malhas vêm sem cor; aqui cada parte recebe material/cor por região,
// Personalização baseada na foto de referência: cabelo ondulado, óculos e barba curta.
// Modelo original e créditos CC BY 4.0 preservados.
const C = {
  skin: 0xc08b70,
  hoodie: 0x161a23,
  rib: 0x10141c,      // punhos, barra e bolso (canelado)
  lining: 0x252a34,   // forro do capuz
  string: 0x444750,
  aglet: 0x1d2320,
  shorts: 0x242936,
  belt: 0x111315,
  boots: 0xe9e9e4,
  brow: 0x211b19,
  eye: 0x0b0a0d,
  hair: 0x1b1818,
  hairLight: 0x322a28,
};

const skinMat = (extra = {}) => new THREE.MeshPhysicalMaterial({
  color: C.skin, roughness: 0.58, sheen: 0.4, sheenColor: 0xffb48c, sheenRoughness: 0.5,
  clearcoat: 0.06, clearcoatRoughness: 0.6, ...extra,
});
const fabric = (color) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.85, sheen: 0.3, sheenRoughness: 0.6, sheenColor: 0x626c7c,
});

// Pinta uma malha por vértice: colorOf(x, yf, z) devolve a cor de cada vértice
function paint(mesh, H, colorOf, material) {
  const pos = mesh.geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    col.set(colorOf(pos.getX(i), pos.getY(i) / H, pos.getZ(i)));
    colors.set([col.r, col.g, col.b], i * 3);
  }
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  material.color.set(0xffffff);
  material.vertexColors = true;
  mesh.material = material;
}

// "Infla" vértices ao longo da normal (dá volume de tecido); amount(x, yf) em unidades da cena
function inflate(mesh, H, amount) {
  const pos = mesh.geometry.attributes.position, nor = mesh.geometry.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const a = amount(pos.getX(i), pos.getY(i) / H);
    if (!a) continue;
    pos.setXYZ(i, pos.getX(i) + nor.getX(i) * a, pos.getY(i) + nor.getY(i) * a, pos.getZ(i) + nor.getZ(i) * a);
  }
  pos.needsUpdate = true;
  mesh.geometry.computeVertexNormals();
  mesh.geometry.computeBoundingBox();
  mesh.geometry.computeBoundingSphere();
}

export function customizeBoneco({ meshes, H, addToHead, addToBody }) {
  // Ordem das malhas no arquivo
  const [features, boots, hemFront, eyes, hemBack, body, shorts, headArms] = meshes;
  const w = (x) => x / H; // largura relativa à altura
  const NECK = 0.735;     // abaixo disso, a malha cabeça+braços vira manga do moletom

  eyes.material = new THREE.MeshPhysicalMaterial({ color: C.eye, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.03 });
  boots.material = new THREE.MeshPhysicalMaterial({ color: C.boots, roughness: 0.6 });
  for (const m of [hemFront, hemBack, shorts]) m.material = fabric(C.shorts);
  paint(features, H, (x, yf) => {
    if (yf < 0.6) return C.belt;
    if (yf > 0.900) return C.brow;
    return C.skin;
  }, skinMat());

  // Medidas: pulso (ponta mais baixa do braço), ombros, pescoço e tronco
  const p = new THREE.Vector3();
  const hp = headArms.geometry.attributes.position, bp = body.geometry.attributes.position;
  let wristY = Infinity, shoulderY = 0;
  const neck = new THREE.Vector3(); let nNeck = 0, neckR = 0;
  const headBox = new THREE.Box3(), torso = new THREE.Box3();
  for (let i = 0; i < hp.count; i++) {
    p.fromBufferAttribute(hp, i);
    if (p.y < NECK * H) wristY = Math.min(wristY, p.y);
    if (p.y > 0.745 * H) headBox.expandByPoint(p);
    if (p.y > 0.725 * H && p.y < 0.742 * H && Math.abs(p.x) < 0.1 * H) { neck.add(p); nNeck++; }
  }
  neck.divideScalar(nNeck || 1);
  for (let i = 0; i < hp.count; i++) {
    p.fromBufferAttribute(hp, i);
    if (p.y > 0.725 * H && p.y < 0.742 * H && Math.abs(p.x) < 0.1 * H) neckR = Math.max(neckR, Math.hypot(p.x - neck.x, p.z - neck.z));
  }
  for (let i = 0; i < bp.count; i++) {
    p.fromBufferAttribute(bp, i);
    if (p.y < 0.745 * H) shoulderY = Math.max(shoulderY, p.y);
    if (p.y > 0.5 * H && p.y < 0.73 * H && Math.abs(w(p.x)) <= 0.17) torso.expandByPoint(p);
  }

  // Moletom: tronco (antiga regata) + braços inteiros como mangas compridas
  const isTop = (x, yf) => yf >= 0.28 && Math.abs(w(x)) <= 0.17;
  paint(body, H, (x, yf) => (!isTop(x, yf) ? C.skin : yf < 0.535 ? C.rib : C.hoodie), fabric(C.hoodie));
  inflate(body, H, (x, yf) => (isTop(x, yf) ? 0.022 * H * THREE.MathUtils.smoothstep(yf, 0.5, 0.52) : 0));

  const cuffY = wristY / H + 0.035;
  paint(headArms, H, (x, yf) => (yf >= NECK ? C.skin : yf < cuffY ? C.rib : C.hoodie), skinMat({ roughness: 0.7 }));
  inflate(headArms, H, (x, yf) => (yf < NECK ? 0.016 * H * (1 - THREE.MathUtils.smoothstep(yf, NECK - 0.02, NECK)) : 0));

  addToBody(buildHood(neck, neckR, shoulderY, torso, body, H));
  addToBody(buildPocket(body, torso, H));
  withSurfaceQueries([headArms, features], () => {
    addToHead(buildHair(headArms, headBox, H));
    addToHead(buildFaceDetails(headArms, features, eyes, headBox, H));
  });
}

// Capuz caído atrás do pescoço, com forro claro e cordões
function buildHood(neck, neckR, shoulderY, torso, body, H) {
  const g = new THREE.Group();
  const R = Math.min(neckR * 1.45, (torso.max.x - torso.min.x) * 0.3), tube = R * 0.3;
  const outer = fabric(C.hoodie), lining = fabric(C.lining);

  const ring = new THREE.Group();
  ring.position.set(neck.x, shoulderY + tube * 0.2, neck.z - R * 0.12);
  ring.rotation.x = 0.28; // frente mais baixa que a nuca
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(R, tube, 24, 72), outer);
  outerRing.rotation.x = Math.PI / 2;
  outerRing.scale.set(1.12, 1, 0.9);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(R * 0.86, tube * 0.55, 20, 72), lining);
  innerRing.rotation.x = Math.PI / 2;
  innerRing.position.y = tube * 0.35;
  innerRing.scale.set(1.12, 1, 0.9);
  ring.add(outerRing, innerRing);

  // Volume do capuz deitado nas costas
  const back = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), outer);
  back.scale.set(R * 1.3, R * 1.0, R * 0.7);
  back.position.set(neck.x, shoulderY - R * 0.15, neck.z - R * 1.15);
  g.add(ring, back);

  // Cordões: descem pela frente seguindo o peito
  const ray = new THREE.Raycaster();
  const front = (x, y) => {
    ray.set(new THREE.Vector3(x, y, torso.max.z + H), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(body)[0];
    return hit ? hit.point.z : torso.max.z;
  };
  const strMat = new THREE.MeshStandardMaterial({ color: C.string, roughness: 0.6 });
  const agMat = new THREE.MeshStandardMaterial({ color: C.aglet, roughness: 0.35, metalness: 0.4 });
  for (const s of [-1, 1]) {
    const x0 = neck.x + s * R * 0.42;
    const pts = [0, 0.06, 0.12, 0.17].map((d, i) => {
      const y = shoulderY - d * H;
      const x = x0 + s * (i % 2 ? 0.006 : 0) * H;
      return new THREE.Vector3(x, y, (i === 0 ? neck.z + R * 0.95 : front(x, y)) + 0.012 * H);
    });
    g.add(taperedTube(new THREE.CatmullRomCurve3(pts), 0.0055 * H, strMat));
    const end = pts[pts.length - 1];
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.0065 * H, 0.0065 * H, 0.022 * H, 14), agMat);
    tip.position.set(end.x, end.y - 0.01 * H, end.z);
    g.add(tip);
  }
  return g;
}

// Bolso canguru: retalho que acompanha a barriga, um pouco mais escuro
function buildPocket(body, torso, H) {
  const yTop = 0.6 * H, yBot = 0.54 * H;
  const halfTop = (torso.max.x - torso.min.x) * 0.3, halfBot = (torso.max.x - torso.min.x) * 0.38;
  const geo = new THREE.PlaneGeometry(1, 1, 24, 12);
  const pos = geo.attributes.position;
  const ray = new THREE.Raycaster();
  const cx = (torso.min.x + torso.max.x) / 2;
  for (let i = 0; i < pos.count; i++) {
    const u = pos.getX(i) + 0.5, v = pos.getY(i) + 0.5; // 0..1
    const y = yBot + v * (yTop - yBot);
    const half = halfBot + (halfTop - halfBot) * v;
    const x = cx + (u - 0.5) * 2 * half;
    ray.set(new THREE.Vector3(x, y, torso.max.z + H), new THREE.Vector3(0, 0, -1));
    const hit = ray.intersectObject(body)[0];
    pos.setXYZ(i, x, y, (hit ? hit.point.z : torso.max.z) + 0.006 * H);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, fabric(C.rib));
}

// Gerador determinístico: a aparência fica idêntica em todas as cenas.
function seeded(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Cabelo curto ondulado, com topete baixo penteado para o lado.
// +Z = frente. A geometria acompanha a cabeça original, sem uma cúpula alta.
function buildHair(headMesh, headBox, H) {
  const group = new THREE.Group();
  const center = headBox.getCenter(new THREE.Vector3());
  const half = headBox.getSize(new THREE.Vector3()).multiplyScalar(0.5);
  half.x *= 0.84; // a caixa inclui as orelhas; não usar toda essa largura como couro cabeludo
  const ray = new THREE.Raycaster();
  headMesh.updateMatrixWorld(true);
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff,
    vertexColors: true, roughness: 0.79, metalness: 0, side: THREE.DoubleSide });
  const dark = new THREE.Color(0x151314), light = new THREE.Color(0x39302d);
  const color = new THREE.Color();
  const rings = LOW ? 36 : 58, sectors = LOW ? 100 : 180;
  const vertices = [], colors = [], indices = [];
  const TAU = Math.PI * 2;
  const clamp = THREE.MathUtils.clamp, smooth = THREE.MathUtils.smoothstep;
  function sample(phi, t) {
    const front = Math.sin(phi), side = Math.cos(phi);
    // Testa livre, contorno irregular nas têmporas e nuca um pouco mais baixa.
    const limit = 1.23 - 0.105*front + 0.28*Math.max(0,-front)
      + 0.047*Math.sin(5*phi+0.7)*Math.max(0,front)
      + 0.018*Math.sin(11*phi+1.1);
    const theta = limit*t;
    const d = new THREE.Vector3(Math.sin(theta)*side,Math.cos(theta),Math.sin(theta)*front);
    const dir = d.clone().multiply(half).normalize();
    ray.set(center.clone().addScaledVector(dir,H),dir.clone().negate());
    const hit = ray.intersectObject(headMesh)[0];
    const p = hit ? hit.point.clone() : center.clone().add(d.clone().multiply(half));
    const edge = 1-smooth(t,0.84,1);
    const crown = smooth(d.y,0.20,0.90);
    const frontTop = Math.exp(-((d.x+0.25)**2/0.58+(d.z-0.57)**2/0.33));
    // Mechas largas e curvas, com sulcos finos dentro de cada mecha.
    const sweep = d.x-0.55*d.z+0.37*d.z*d.z+0.058*Math.sin(6*d.z+2*d.x);
    const phase = TAU*5.2*sweep+0.50*Math.sin(5*d.x-3*d.z);
    const ridge = (0.5+0.5*Math.cos(phase))**1.6;
    const fine = 0.5+0.5*Math.cos(phase*3+0.5*Math.sin(7*d.z));
    const wave = 0.5+0.5*Math.sin(phase*0.46+4*d.z);
    const relief = (0.0016+0.0054*crown+0.0027*frontTop)*ridge;
    const thickness = 0.0015 + edge*(0.0045+0.0035*crown+0.0028*wave+relief+0.0008*fine);
    p.addScaledVector(dir,H*thickness);
    // A frente sobe apenas um pouco: sem pico vertical nem franja longa.
    p.y += H*edge*(0.005*crown+0.010*frontTop);
    p.x += H*edge*0.005*frontTop;
    // Variações discretas de tom tornam as mechas visíveis sob luz suave.
    color.copy(dark).lerp(light,clamp(0.10+edge*(0.48*ridge+0.12*fine+0.08*wave),0,0.8));
    return p;
  }
  for(let i=0;i<=rings;i++) {
    const t=Math.max(0.0001,i/rings);
    for(let j=0;j<=sectors;j++) {
      const p=sample(j/sectors*TAU,t);
      vertices.push(p.x,p.y,p.z); colors.push(color.r,color.g,color.b);
    }
  }
  for(let i=0;i<rings;i++) for(let j=0;j<sectors;j++) {
    const a=i*(sectors+1)+j,b=a+sectors+1;
    indices.push(a,a+1,b,a+1,b+1,b);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setIndex(indices); geo.computeVertexNormals();
  const normals=geo.attributes.normal, n=new THREE.Vector3(), m=new THREE.Vector3();
  for(let i=0;i<=rings;i++) {
    const a=i*(sectors+1),b=a+sectors;
    n.fromBufferAttribute(normals,a);m.fromBufferAttribute(normals,b);n.add(m).normalize();
    normals.setXYZ(a,n.x,n.y,n.z);normals.setXYZ(b,n.x,n.y,n.z);
  }
  normals.needsUpdate=true;geo.computeBoundingSphere();
  group.add(new THREE.Mesh(geo,mat));
  return group;
}

// Óculos metálicos redondos, sorriso discreto, bigode e barba curta no queixo.
function buildFaceDetails(headMesh, features, eyes, headBox, H) {
  const g=new THREE.Group(), ray=new THREE.Raycaster(), rand=seeded(217);
  const cx=headBox.getCenter(new THREE.Vector3()).x;
  const eyePos=eyes.geometry.attributes.position;
  let eyeY=0, eyeZ=-Infinity, eyeX=0;
  for(let i=0;i<eyePos.count;i++) {
    eyeX+=Math.abs(eyePos.getX(i)-cx); eyeY+=eyePos.getY(i); eyeZ=Math.max(eyeZ,eyePos.getZ(i));
  }
  eyeY/=eyePos.count;eyeX/=eyePos.count;
  const metal=new THREE.MeshStandardMaterial({color:0xa2a1a0,metalness:0.75,roughness:0.27});
  const beardMat=new THREE.MeshStandardMaterial({color:0x2b211e,roughness:0.95});
  const smileMat=new THREE.MeshStandardMaterial({color:0x653c35,roughness:0.85});
  const toothMat=new THREE.MeshStandardMaterial({color:0xf3eee6,roughness:0.55});
  // Usar a superfície real da cabeça para que os detalhes acompanhem o rosto.
  function surface(x,y,offset=0,includeFeatures=false) {
    ray.set(new THREE.Vector3(x,y,headBox.max.z+H),new THREE.Vector3(0,0,-1));
    const hits=includeFeatures?ray.intersectObjects([headMesh,features]):ray.intersectObject(headMesh);
    return hits.length ? new THREE.Vector3(x,y,hits[0].point.z+offset) : null;
  }
  function tube(points,radius,mat,closed=false) {
    if(points.length<2)return;
    const curve=new THREE.CatmullRomCurve3(points,closed);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(12,points.length*2),radius,8,closed),mat));
  }
  // Armação fina sem lentes opacas, preservando os olhos estilizados do modelo.
  const rx=eyeX*0.88, ry=H*0.041;
  const rimZ=(x)=>eyeZ+H*0.021-H*0.010*Math.pow(Math.abs(x-cx)/(eyeX+rx),2);
  const rimY=eyeY-H*0.001;
  for(const side of [-1,1]) {
    const ex=cx+side*eyeX, pts=[];
    for(let j=0;j<64;j++) {
      const a=j/64*Math.PI*2,x=ex+rx*Math.cos(a),y=rimY+ry*Math.sin(a);
      pts.push(new THREE.Vector3(x,y,rimZ(x)));
    }
    tube(pts,H*0.00155,metal,true);
    const outerX=ex+side*rx;
    tube([new THREE.Vector3(outerX,rimY+ry*0.34,rimZ(outerX)),
          new THREE.Vector3(cx+side*H*0.102,rimY+ry*0.32,eyeZ+H*0.006),
          new THREE.Vector3(cx+side*H*0.114,rimY+ry*0.24,eyeZ-H*0.055),
          new THREE.Vector3(cx+side*H*0.116,rimY+ry*0.02,eyeZ-H*0.092)],H*0.00135,metal);
  }
  const gap=eyeX-rx;
  tube([-1,-0.5,0,0.5,1].map(t=>new THREE.Vector3(cx+t*gap,rimY+ry*(0.24+0.17*(1-t*t)),eyeZ+H*0.022)),H*0.0015,metal);
  // Sorriso acompanha a superfície, com uma pequena faixa clara de dentes.
  const mouthY=eyeY-H*0.080, mouthW=H*0.043, mouthPts=[], teeth=[];
  for(let i=0;i<=20;i++) {
    const t=i/10-1, x=cx+t*mouthW, y=mouthY+H*0.012*t*t;
    const p=surface(x,y,H*0.0018);if(p)mouthPts.push(p);
    if(Math.abs(t)<0.83){const q=surface(x,y+H*0.0022,H*0.003);if(q)teeth.push(q);}
  }
  tube(mouthPts,H*0.0048,smileMat);tube(teeth,H*0.0027,toothMat);
  // Bigode curto, dividido ao centro, e barba discreta seguindo o maxilar.
  const strands=LOW?65:145;
  const stubble=new THREE.InstancedMesh(new THREE.CylinderGeometry(0.72,1,1,5),beardMat,strands);
  const dummy=new THREE.Object3D(), axis=new THREE.Vector3(0,1,0);
  let nStrands=0;
  for(let i=0;i<strands;i++) {
    const s=i%2?-1:1, t=rand(), isMustache=i<strands*0.44;
    let x,y,dx,dy;
    if(isMustache){
      x=cx+s*H*(0.006+0.037*t); y=mouthY+H*(0.020-0.009*t*t+(rand()-0.5)*0.008);
      dx=s*H*0.003;dy=-H*(0.004+rand()*0.004);
    } else {
      const u=rand(); x=cx+s*H*(0.006+0.076*u);
      y=headBox.min.y+H*(0.007+0.046*u*u+rand()*0.008);
      dx=s*H*0.0015;dy=H*(0.003+rand()*0.004);
    }
    const a=surface(x,y,H*0.0014), b=surface(x+dx,y+dy,H*0.0014);
    if(a&&b){
      const d=b.clone().sub(a), radius=H*(0.00085+rand()*0.0004);
      dummy.position.copy(a).lerp(b,0.5);
      dummy.quaternion.setFromUnitVectors(axis,d.clone().normalize());
      dummy.scale.set(radius,d.length(),radius);dummy.updateMatrix();
      stubble.setMatrixAt(nStrands++,dummy.matrix);
    }
  }
  stubble.count=nStrands;stubble.instanceMatrix.needsUpdate=true;
  g.add(stubble);
  // Argolas prateadas nas duas orelhas, com inclinações espelhadas.
  const ringGeometry=new THREE.TorusGeometry(H*0.007,H*0.0014,8,24);
  for(const side of [-1,1]) {
    const ear=surface(cx+side*H*0.126,eyeY-H*0.046,H*0.003,true);
    if(ear){
      const ring=new THREE.Mesh(ringGeometry,metal);
      ring.position.copy(ear);ring.rotation.y=side*0.36;g.add(ring);
    }
  }
  return g;
}




