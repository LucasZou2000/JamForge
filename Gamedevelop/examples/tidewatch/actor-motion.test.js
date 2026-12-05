import assert from 'node:assert/strict';
import test from 'node:test';
import { Vector3 } from 'three';
import { createActor } from './actors.js';

function advance(actor, state, duration, speed = 0, frame = 1 / 60) {
  for (let left = duration; left > 1e-9; left -= frame) {
    const dt = Math.min(frame, left);
    actor.update(dt, state, speed * dt);
  }
}

test('a courier preserves the displayed pose on interruption and advances the legs through a moving cast', () => {
  const moving = createActor('player'),
    planted = createActor('player');
  try {
    for (const actor of [moving, planted]) advance(actor, 'walk', 0.29, 4.1);
    const capture = (actor) => {
      actor.root.updateMatrixWorld(true);
      return ['HandSocket.R', 'HandSocket.L', 'Head', 'Foot.R', 'Foot.L'].map((name) =>
        actor.root.getObjectByName(name).getWorldPosition(new Vector3()),
      );
    };
    for (const state of ['cast', 'hit', 'attack', 'walk', 'idle']) {
      const before = capture(moving);
      moving.update(0, state, 0);
      const after = capture(moving);
      assert.ok(
        before.every((v, i) => v.distanceTo(after[i]) < 1e-6),
        state + ' entry moved a joint',
      );
      advance(moving, state, 0.061, 4.1);
    }
    advance(moving, 'cast', 0.22, 4.1);
    advance(planted, 'cast', 0.22, 0);
    const delta = moving.root
      .getObjectByName('Thigh.R')
      .quaternion.angleTo(planted.root.getObjectByName('Thigh.R').quaternion);
    assert.ok(delta > 0.15, 'moving and stationary casts used the same lower-body pose');
  } finally {
    moving.dispose();
    planted.dispose();
  }
});

test('physical travel gives the same gait phase across 30 and 120 FPS and ignores a teleport', () => {
  const slow = createActor('player'),
    fast = createActor('player');
  try {
    for (const [actor, frame] of [
      [slow, 1 / 30],
      [fast, 1 / 120],
    ]) {
      advance(actor, 'walk', 0.6, 4.1, frame);
      advance(actor, 'attack', 0.2, 4.1, frame);
    }
    const q = (actor) => actor.root.getObjectByName('Thigh.R').quaternion;
    assert.ok(q(slow).angleTo(q(fast)) < 1e-5);
    slow.update(1 / 60, 'idle', 100);
    fast.update(1 / 60, 'idle', 0);
    assert.ok(q(slow).angleTo(q(fast)) < 1e-5);
  } finally {
    slow.dispose();
    fast.dispose();
  }
});
