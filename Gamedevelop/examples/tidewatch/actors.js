import * as THREE from 'three';
import {sculptHumanoid} from './actor-humanoid.js';
import {beastLegs, sculptBeast} from './actor-beast.js';

const ease = THREE.MathUtils.smoothstep;
const sides = [[1,'R'],[-1,'L']];
const states = new Set(['idle','walk','attack','cast','hit','dead']);

function envelope(t, start, peak, hold, end) {
  return ease(t,start,peak) * (1-ease(t,hold,end));
}

function humanoidPose(rig, warden, state, elapsed, clock) {
  const b = rig.named;
  const walking = state === 'walk';
  const stride = walking ? Math.sin(elapsed*9.8) : 0;
  const lift = walking ? 1-Math.cos(elapsed*19.6) : 0;
  const breath = Math.sin(clock*2.35);
  const wind = state === 'attack' ? envelope(elapsed,0,.095,.12,.23) : 0;
  const cut = state === 'attack' ? envelope(elapsed,.09,.225,.27,.49) : 0;
  const channel = state === 'cast' ? envelope(elapsed,0,.17,.27,.53) : 0;
  const release = state === 'cast' ? envelope(elapsed,.20,.33,.42,.65) : 0;
  const recoil = state === 'hit' ? envelope(elapsed,0,.06,.1,.32) : 0;
  const fall = state === 'dead' ? ease(elapsed,0,.65) : 0;
  b.Pelvis.position.copy(rig.rest.Pelvis);
  b.Pelvis.position.y += lift*.017 + breath*.004 - fall*.5;
  b.Pelvis.rotation.set(-.04*lift+.13*recoil-.13*channel+.42*fall,.084*stride,fall*.23);
  b.Spine.rotation.set(-.056*lift+.065*channel+.24*recoil-.37*fall,-.1*stride+.15*wind-.28*cut,fall*.27);
  b.Chest.rotation.set(-.025*breath-.14*cut-.24*fall,-.11*stride+.28*wind-.34*cut+.1*release,-.1*channel+.09*recoil);
  b.Head.rotation.set(.025*breath+.1*lift-.06*cut+.16*recoil-.47*fall,
    .085*Math.sin(clock*.79)+.14*stride-.12*wind+.19*cut,-.045*channel+.20*fall);
  b.Cape.rotation.set(-.05-.035*breath-.16*lift-.11*cut,.055*stride,-.035*stride);
  if (b.Braid) b.Braid.rotation.set(-.035-.10*lift-.09*recoil,.16*stride+.06*Math.sin(clock*1.5),.05*stride);

  for (const [s,side] of sides) {
    const lead = s*stride;
    const swing = Math.max(0,-lead);
    b['Thigh.'+side].rotation.set(.043+.53*lead+.085*lift+.08*cut+.98*fall,0,s*(.01+.16*fall));
    b['Knee.'+side].rotation.set(-.08-.65*swing-.07*lift-.13*cut-1.92*fall,0,0);
    b['Foot.'+side].rotation.set(.037-.21*lead+.32*swing+.74*fall,0,0);
    const carrying = warden && s===1;
    const arm = b['Arm.'+side], elbow = b['Elbow.'+side], hand = b['Hand.'+side];
    const reach = s===1 ? .91*cut-.21*wind : .14*wind-.26*cut;
    const restArm = carrying ? 0 : (s===1 ? -.10 : -.15);
    const restElbow = carrying ? .018 : (warden ? .52 : (s===1 ? .22 : .32));
    arm.rotation.set(restArm+(carrying ? -.13 : -.42)*lead+.022*breath+reach+.48*channel+.9*release+.34*recoil+.13*fall,
      s*(-.11*channel-.16*release)+.13*cut,
      s*((carrying ? 0 : .023)+.32*channel+.24*release+.09*recoil+.23*fall)
      +(s===1 ? .96*wind-.31*cut : -.18*cut));
    elbow.rotation.set(restElbow+.25*Math.max(0,-lead)+.23*wind+.12*cut+.8*channel-.2*release+.42*recoil+.83*fall,0,0);
    hand.rotation.set(.025*lead-.12*wind+.13*cut-.16*channel,0,s*.12*channel);
  }
}

function beastPose(rig, state, elapsed, clock) {
  const b = rig.named;
  const walking = state === 'walk';
  const step = walking ? Math.sin(elapsed*10.5) : 0;
  const bounce = walking ? 1-Math.cos(elapsed*21) : 0;
  const breath = Math.sin(clock*2.7);
  const stalking = state === 'attack' || state === 'cast';
  const crouch = stalking ? envelope(elapsed,0,.105,.135,.22) : 0;
  const bite = stalking ? envelope(elapsed,.09,.208,.258,.46) : 0;
  const recoil = state === 'hit' ? envelope(elapsed,0,.052,.097,.30) : 0;
  const fall = state === 'dead' ? ease(elapsed,0,.57) : 0;
  b.Haunch.position.copy(rig.rest.Haunch);
  b.Haunch.position.y += .012*bounce+.009*breath-.092*crouch-.05*bite-.32*fall;
  b.Haunch.position.z += .105*crouch-.23*bite+.07*recoil;
  b.Haunch.rotation.set(.035*bounce-.08*crouch-.14*bite+.16*recoil,.048*step,.66*fall);
  b.Thorax.rotation.set(-.035*breath+.14*crouch-.15*bite, -.09*step+.23*recoil,-.24*fall);
  b.Skull.rotation.set(.043*breath+.34*crouch-.24*bite+.2*recoil-.3*fall,
    .1*Math.sin(clock*.9)+.09*step+.12*bite, .15*recoil);
  b.Jaw.rotation.set(-.067-.06*breath-.64*crouch-.22*recoil-.37*fall,0,0);
  b.Tail.rotation.set(-.04*breath-.14*bite,.19*Math.sin(clock*2.2)+.22*step,.12*fall);
  b.TailTip.rotation.set(.10*breath,.32*Math.sin(clock*2.2-.55)+.16*step,.23*fall);
  for (const [s,side] of sides) for (const leg of beastLegs) {
    const id = leg.id+'.'+side;
    const phase = (leg.id === 'Mid' ? -1 : 1)*s*step;
    const tuck = Math.max(0,-phase);
    b[id].rotation.set(.43*phase+.18*crouch-.23*bite, .09*phase,s*(.13*tuck+.15*crouch-.38*fall));
    b['Hinge'+id].rotation.set(-.27*tuck+.13*bite,0,s*(.27*tuck-.77*fall));
    b['Toe'+id].rotation.set(-.13*phase,0,s*(.06*tuck+.36*fall));
  }
}

// Consumer owns root translation and yaw. Time is in seconds; actions start on state entry.
export function createActor(kind) {
  if (!['player','warden','beast'].includes(kind)) throw new RangeError('Unknown Tidewatch actor: '+kind);
  const isBeast = kind === 'beast';
  const {rig,mesh} = isBeast ? sculptBeast() : sculptHumanoid(kind === 'warden');
  const root = new THREE.Group();
  root.name = 'Tidewatch '+kind;
  root.add(mesh);
  const previousPose = rig.bones.map(() => new THREE.Quaternion());
  const previousPosition = new THREE.Vector3();
  let current = 'idle', elapsed = 0, clock = 0, transitioning = false, removed = false;

  function update(dt, state = 'idle') {
    if (removed) return;
    if (!states.has(state)) state = 'idle';
    if (!Number.isFinite(dt) || dt < 0) dt = 0;
    if (state !== current) {
      rig.bones.forEach((bone,i) => previousPose[i].copy(bone.quaternion));
      previousPosition.copy(rig.bones[0].position);
      current = state;
      elapsed = 0;
      transitioning = true;
    }
    elapsed += dt;
    clock += dt;
    if (isBeast) beastPose(rig,state,elapsed,clock);
    else humanoidPose(rig,kind === 'warden',state,elapsed,clock);
    if (transitioning) {
      const progress = ease(elapsed,0,state === 'hit' ? .045 : .085);
      if (progress < 1) {
        rig.bones.forEach((bone,i) => bone.quaternion.slerp(previousPose[i],1-progress));
        rig.bones[0].position.lerp(previousPosition,1-progress);
      } else transitioning = false;
    }
  }
  update(0);
  return {
    root, update,
    dispose() {
      if (removed) return;
      removed = true;
      root.removeFromParent();
      mesh.skeleton.dispose();
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
  };
}
