import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {registerHooks} from 'node:module';
import fs from 'node:fs';
registerHooks({resolve(specifier,context,next){if(specifier.startsWith('three/addons/'))return{url:pathToFileURL(path.resolve('vendor/three/examples/jsm',specifier.slice(13))).href,shortCircuit:true};if(specifier==='three')return{url:pathToFileURL(path.resolve('vendor/three/build/three.module.js')).href,shortCircuit:true};return next(specifier,context);}});
const THREE=await import('../vendor/three/build/three.module.js');
const {withSurfaceQueries}=await import('../js/surfaceQueries.js');
const {lazyScene}=await import('../js/lazyScene.js');
test('consultas aceleradas preservam as interseções e restauram o raycast',()=>{
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,64,48),new THREE.MeshBasicMaterial());
 mesh.position.set(.2,.3,-.1);mesh.scale.set(1,1.2,.8);mesh.updateMatrixWorld(true);
 const original=mesh.raycast;
 const rays=Array.from({length:200},(_,i)=>{const a=i*.73,b=i*.31;const origin=new THREE.Vector3(Math.cos(a)*3,Math.sin(b)*3,4);return new THREE.Raycaster(origin,mesh.position.clone().sub(origin).normalize());});
 rays.push(new THREE.Raycaster(new THREE.Vector3(0,0,4),new THREE.Vector3(0,1,0)));
 const expected=rays.map(ray=>ray.intersectObject(mesh)[0]);
 withSurfaceQueries([mesh],()=>rays.forEach((ray,i)=>{const actual=ray.intersectObject(mesh)[0];assert.equal(Boolean(actual),Boolean(expected[i]));if(actual)assert.ok(actual.point.distanceTo(expected[i].point)<1e-6);}));
 assert.equal(mesh.raycast,original);
 assert.throws(()=>withSurfaceQueries([mesh],()=>{throw new Error('stop');}),/stop/);
 assert.equal(mesh.raycast,original);
 mesh.geometry.dispose();mesh.material.dispose();
});
test('cenas secundárias só iniciam ao se aproximarem da tela, uma vez',async()=>{
 let callback,observed=false,disconnected=false,loads=0;
 globalThis.IntersectionObserver=class {constructor(fn){callback=fn;} observe(){observed=true;} disconnect(){disconnected=true;}};
 lazyScene({},()=>{loads++;});assert.ok(observed);assert.equal(loads,0);
 callback([{isIntersecting:false}]);await Promise.resolve();assert.equal(loads,0);
 callback([{isIntersecting:true}]);callback([{isIntersecting:true}]);await Promise.resolve();
 assert.equal(loads,1);assert.ok(disconnected);delete globalThis.IntersectionObserver;
});
test('avatar personalizado uma vez, com materiais e poses independentes por cena',async()=>{
 const previousFetch=globalThis.fetch,previousWindow=globalThis.window,previousProgress=globalThis.ProgressEvent;
 globalThis.window={matchMedia:()=>({matches:false})};
 globalThis.ProgressEvent=class {constructor(type,values){this.type=type;Object.assign(this,values);}};
 let downloads=0,customizations=0;
 globalThis.fetch=async()=>{downloads++;return new Response(fs.readFileSync('models/avatar.glb'));};
 try {
  const {loadGlbAvatar,MODEL_CONFIG}=await import('../js/glbAvatar.js');
  const cfg={...MODEL_CONFIG,url:'https://portfolio.test/model.glb',customize:()=>customizations++};
  const [first,second]=await Promise.all([loadGlbAvatar(cfg),loadGlbAvatar(cfg)]);
  assert.equal(downloads,1);assert.equal(customizations,1);
  const a=first.root.children[0],b=second.root.children[0];
  assert.notEqual(a,b);assert.equal(a.children[0].geometry,b.children[0].geometry);
  assert.notEqual(a.children[0].material,b.children[0].material);
  first.update({neckX:0,headX:0,neckY:.3,headY:.2,roll:0,torso:.4},0);
  assert.equal(b.rotation.y,0);assert.equal(a.rotation.y,.4);
 } finally {globalThis.fetch=previousFetch;globalThis.window=previousWindow;globalThis.ProgressEvent=previousProgress;}
});
