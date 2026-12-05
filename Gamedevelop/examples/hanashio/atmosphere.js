import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function silhouette(points,front,color) {
  const shape=new T.Shape();shape.moveTo(points[0][0],-3);
  shape.lineTo(...points[0]);
  for(let i=1;i<points.length-1;i++){
    const a=points[i],b=points[i+1];shape.quadraticCurveTo(a[0],a[1],(a[0]+b[0])/2,(a[1]+b[1])/2);
  }
  shape.lineTo(...points.at(-1));
  shape.lineTo(points.at(-1)[0],-3);shape.closePath();
  const mesh=new T.Mesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color,side:T.DoubleSide}));
  mesh.position.z=front;return mesh;
}
export function createDistance() {
  const root=new T.Group();
  root.add(silhouette([[-53,-.5],[-46,1.6],[-41,2.3],[-37,3.2],[-33,3.3],[-29,5.0],[-25,4.5],[-20,3.05],[-16,2.9],[-13,1.6],[-6,-.8]],-28,0x9dbbb6));
  root.add(silhouette([[-32,-1],[-29,1.1],[-23,1.4],[-19,2.6],[-15,2.4],[-11,.7],[-6,.1],[-3,-1]],-21,0x84a99f));
  root.add(silhouette([[1,-.7],[6,.1],[10,1.2],[12,2.25],[15,2.35],[17,3.7],[21,3.5],[26,2.5],[30,1.4],[38,-.7]],-30,0xb3c8be));
  const cloudParts=[];
  function cloud(x,y,z,sx,sy,sz,tilt){
    const g=new T.SphereGeometry(1,16,10);g.scale(sx,sy,sz);g.rotateZ(tilt);g.translate(x,y,z);cloudParts.push(g);
  }
  for(const [cx,cy,cz,s] of [[-16,8,-35,1.2],[9,10,-44,1.35],[-41,8,-18,1]]){
    for(const [x,y,a,b] of [[-3,0,2.8,.45],[-1.7,.35,2,1],[.2,.7,1.55,1.35],[1.6,.35,1.9,.9],[3,0,2.4,.4]]){
      cloud(cx+x*s,cy+y*s,cz,a*s,b*s,.7*s,.07);
    }
  }
  const clouds=new T.Mesh(mergeGeometries(cloudParts),new T.MeshBasicMaterial({color:0xfff7df}));cloudParts.forEach(g=>g.dispose());root.add(clouds);
  return root;
}
function fish() {
  const g=new T.Group(), body=new T.SphereGeometry(1,12,8);
  const shape=(color,s,x,y,z)=>{const m=new T.Mesh(body,new T.MeshStandardMaterial({color,roughness:.94}));m.scale.set(...s);m.position.set(x,y,z);g.add(m);return m};
  shape(0xefcf9f,[.104,.024,.28],0,0,0);
  shape(0xe77845,[.081,.013,.068],-.014,.020,.09);
  shape(0xd7663d,[.061,.009,.055],.015,.021,-.055);
  shape(0xe1ac79,[.070,.010,.075],0,.004,-.26);
  shape(0xe8ca97,[.057,.009,.056],-.084,0,.035).rotation.y=.52;
  shape(0xe8ca97,[.057,.009,.056],.084,0,.035).rotation.y=-.52;return g;
}
export function createLife(){
  const root=new T.Group(),koi=[fish(),fish()];root.add(...koi);
  const shape=new T.Shape();shape.moveTo(0,-.09);shape.bezierCurveTo(-.072,-.043,-.075,.075,-.021,.103);shape.lineTo(0,.079);shape.lineTo(.024,.102);shape.bezierCurveTo(.079,.057,.062,-.038,0,-.09);
  const petals=new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:0xffb5bf,side:T.DoubleSide}),32);
  petals.frustumCulled=false;root.add(petals);
  const matrix=new T.Object3D();
  return {root,update(t){
    koi.forEach((k,i)=>{const a=.41*t+i*2.4,z=2.8+.85*Math.sin(a),x=1.92+.28*Math.cos(a)+.25*Math.sin(z);
      k.position.set(x,-.603+i*.002,z);k.rotation.y=Math.atan2(-.28*Math.sin(a)+.25*Math.cos(z)*.85*Math.cos(a),.85*Math.cos(a));k.scale.setScalar(1-i*.23)});
    for(let i=0;i<petals.count;i++){
      const age=(t*(.065+.008*(i%4))+i*.61803399)%1,angle=i*11.74;
      matrix.position.set(-5.4+1.8*Math.cos(angle)+3.6*age+.23*Math.sin(t+angle),.1+4.3*(1-age),-2.2+2*Math.sin(angle)+2.9*age+.26*Math.cos(angle+t*.8));
      matrix.rotation.set(t*(.55+i%3*.13)+angle,age*7+angle,angle+age*2);
      matrix.scale.setScalar((.4+.24*(i%3))*Math.min(1,age*12,(1-age)*13));matrix.updateMatrix();petals.setMatrixAt(i,matrix.matrix);
    }
    petals.instanceMatrix.needsUpdate=true;
  }};
}
