import * as THREE from 'three';

const rows = 49, sides = 24;
const height = .72;
const seamSide = sides / 2; // −X is the outside of this positive-Z bend.
const sample = (row, side) => row*sides+side;

export function createSleeve(mode) {
  if (mode !== 'graded' && mode !== 'rigid') throw new Error('Unknown weight assignment');
  const positions = [], colors = [], indices = [], weights = [], bones = [];
  const paint = new THREE.Color();
  for (let row = 0; row < rows; row++) {
    const y = height*(row/(rows-1)-.5);
    const taper = .082+.025*Math.exp(-Math.pow((y+.015)/.156,2))+.014*(y+.36);
    const cuff = Math.abs(y)>.303 ? .009 : 0;
    const radius = taper+cuff;
    const child = mode === 'rigid' ? Number(y<0) : 1-THREE.MathUtils.smoothstep(y,-.1575,.1575);
    for (let side = 0; side < sides; side++) {
      const angle = 2*Math.PI*side/sides;
      positions.push(radius*Math.cos(angle), y, .91*radius*Math.sin(angle));
      const cuffHem = row===2 || row===46;
      const jointBraid = [16,21,27,32].includes(row);
      const seam = Math.abs(side-seamSide)<2;
      let color = seam ? '#528b88' : '#307678';
      if (Math.abs(y)>.307) color = '#24494f';
      if (jointBraid) color = seam ? '#ecbf72' : '#d0a567';
      if (cuffHem) color = '#b98554';
      paint.set(color);
      colors.push(paint.r,paint.g,paint.b);
      bones.push(0,1,0,0);
      weights.push(1-child,child,0,0);
      if (row<rows-1) {
        const next = (side+1)%sides;
        const a=sample(row,side), b=sample(row+1,side), c=sample(row+1,next), d=sample(row,next);
        indices.push(a,b,d,b,c,d);
      }
    }
  }
  for (let side=1; side<sides-1; side++) {
    indices.push(0,side,side+1,sample(rows-1,0),sample(rows-1,side+1),sample(rows-1,side));
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(bones,4));
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({vertexColors:true,roughness:.8});
  const mesh = new THREE.SkinnedMesh(geometry,material);
  const upper = new THREE.Bone(), forearm = new THREE.Bone();
  upper.name='Upper'; upper.position.y=height*.5;
  forearm.name='Forearm'; forearm.position.y=-height*.5;
  upper.add(forearm);
  mesh.add(upper);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton([upper,forearm]));
  function pose(degrees) {
    forearm.rotation.z=THREE.MathUtils.degToRad(degrees);
    mesh.parent?.updateWorldMatrix(true,false);
    mesh.updateMatrixWorld(true);
  }
  function point(row,side) {
    return mesh.getVertexPosition(sample(row,side),new THREE.Vector3());
  }
  function metrics() {
    const vertex=geometry.attributes.position;
    const rest = (row,side) => new THREE.Vector3().fromBufferAttribute(vertex,sample(row,side));
    let maxOuterRatio=0, maxOuterEdge=0, baseline=0, edgeStart=0, maxWeightStep=0, mixedRings=0;
    for (let row=0; row<rows; row++) {
      const child = geometry.attributes.skinWeight.getY(sample(row,0));
      if (child>0 && child<1) mixedRings++;
      if (row===0) continue;
      maxWeightStep=Math.max(maxWeightStep,Math.abs(child-geometry.attributes.skinWeight.getY(sample(row-1,0))));
      const length=point(row,seamSide).distanceTo(point(row-1,seamSide));
      const original=rest(row,seamSide).distanceTo(rest(row-1,seamSide));
      if (length/original>maxOuterRatio) {
        maxOuterRatio=length/original; maxOuterEdge=length; baseline=original; edgeStart=sample(row-1,seamSide);
      }
    }
    const center=(rows-1)/2;
    const bindDiameter=rest(center,0).distanceTo(rest(center,seamSide));
    const elbowDiameter=point(center,0).distanceTo(point(center,seamSide));
    return {mixedRings,maxWeightStep,outerEdgeStartVertex:edgeStart,bindEdgeMm:baseline*1000,
      bentEdgeMm:maxOuterEdge*1000,maxOuterRatio,bindDiameterMm:bindDiameter*1000,elbowDiameterMm:elbowDiameter*1000};
  }
  return {mesh,pose,point,metrics,rows,sides,dispose() {
    mesh.removeFromParent(); mesh.skeleton.dispose(); material.dispose(); geometry.dispose();
  }};
}
