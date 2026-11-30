import { Box3, FrontSide, Vector3 } from 'three';

function buildTree(mesh) {
  mesh.updateWorldMatrix(true,false);
  const position=mesh.geometry.attributes.position,index=mesh.geometry.index;
  const triangles=[];
  for(let i=0,n=index?index.count:position.count;i<n;i+=3) {
    const points=[0,1,2].map(offset=>new Vector3().fromBufferAttribute(position,index?index.getX(i+offset):i+offset).applyMatrix4(mesh.matrixWorld));
    const box=new Box3().setFromPoints(points);
    triangles.push({points,box,center:box.getCenter(new Vector3())});
  }
  function split(items) {
    const box=new Box3();for(const triangle of items)box.union(triangle.box);
    if(items.length<=12)return{box,items};
    const size=box.getSize(new Vector3());
    const axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z';
    items.sort((a,b)=>a.center[axis]-b.center[axis]);
    const half=Math.floor(items.length/2);
    return{box,left:split(items.slice(0,half)),right:split(items.slice(half))};
  }
  const root=split(triangles),point=new Vector3();
  return ray => {
    let bestDistance=Infinity,bestPoint;
    function visit(node) {
      if(!ray.intersectBox(node.box,point) || (!node.box.containsPoint(ray.origin) && point.distanceToSquared(ray.origin)>bestDistance))return;
      if(node.items)for(const {points:[a,b,c]} of node.items) {
        if(ray.intersectTriangle(a,b,c,true,point)) {
          const distance=point.distanceToSquared(ray.origin);
          if(distance<bestDistance){bestDistance=distance;bestPoint=point.clone();}
        }
      }
      else {visit(node.left);visit(node.right);}
    }
    visit(root);
    return bestPoint?{distance:Math.sqrt(bestDistance),position:bestPoint}:null;
  };
}

// The customization only needs the nearest front-facing surface hit.
// Index the static mesh once instead of scanning every triangle for each hair vertex.
export function withSurfaceQueries(meshes, build) {
  const restore = meshes.map(mesh => {
    const original = mesh.raycast;
    let tree;
    mesh.raycast = function (raycaster, hits) {
      if (Array.isArray(this.material) || this.material.side !== FrontSide) {
        return original.call(this, raycaster, hits);
      }
      tree ??= buildTree(this);
      const hit = tree(raycaster.ray);
      if (hit && hit.distance >= raycaster.near && hit.distance <= raycaster.far) {
        hits.push({distance:hit.distance, point:hit.position, object:this});
      }
    };
    return () => { mesh.raycast = original; tree = null; };
  });
  try { return build(); } finally { restore.forEach(fn => fn()); }
}
