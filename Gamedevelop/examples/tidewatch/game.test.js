import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createGame, WARDEN, START } from './game.js';

const clear = () => true;
function moveTo(game, x, z) {
  for (let i = 0; i < 4000; i++) {
    const dx = x - game.player.x,
      dz = z - game.player.z,
      distance = Math.hypot(dx, dz);
    if (distance < 0.12) return;
    game.tick(1 / 60, dx / distance, dz / distance);
  }
  assert.fail('unreachable test position');
}
function atWarden(game) {
  moveTo(game, WARDEN.x, WARDEN.z + 1.6);
}
function assertStage(game, stage) {
  assert.equal(game.player.quest, stage);
}
function downMob(game, id) {
  const m = game.mobs[id];
  moveTo(game, m.x, m.z + 2.0);
  game.select(id);
  for (let i = 0; i < 480 && m.hp; i++) {
    game.act('burst');
    game.act('strike');
    game.tick(1 / 60, 0, 0);
  }
  assert.equal(m.hp, 0);
}
test('one receipt per drop and turn-in, including a reload between defeat and pickup', () => {
  let game = createGame(clear);
  game.act('interact');
  assert.equal(game.snapshot(0).dialog, null);
  game.act('burst');
  assert.equal(game.mobs[0].hp, 36);
  atWarden(game);
  game.act('interact');
  assertStage(game, 'available');
  game.act('dismiss');
  game.act('interact', game.mobs[0]);
  assert.equal(game.snapshot(0).dialog, null);
  game.act('interact', WARDEN);
  game.act('interact');
  assertStage(game, 'active');
  downMob(game, 0);
  game = createGame(clear, JSON.parse(JSON.stringify(game.save())));
  game.act('interact');
  game.act('interact');
  assert.equal(game.player.loot, 1);
  assert.equal(game.player.xp, 22);
  downMob(game, 1);
  game.act('interact');
  assertStage(game, 'ready');
  assert.equal(game.player.level, 2);
  assert.equal(game.snapshot(0).skills[2].locked, false);
  atWarden(game);
  game.act('interact');
  game.act('interact');
  assertStage(game, 'complete');
  assert.equal(game.player.loot, 0);
  const xp = game.player.xp;
  game.act('interact');
  game.act('interact');
  assert.equal(game.player.xp, xp);
});
test('obstacles stop movement and ranged casts; unavailable heals and cooldowns change no rewards', () => {
  const g = createGame(clear);
  g.player.z = -30;
  g.act('burst');
  const hp = g.mobs[0].hp;
  const loaded = createGame(clear, g.save());
  loaded.act('burst');
  assert.equal(loaded.mobs[0].hp, hp);
  assert.ok(loaded.snapshot(0).skills.find((s) => s.id === 'burst').cooldown > 0);
  g.act('burst');
  assert.equal(g.mobs[0].hp, hp);
  const blocked = createGame((x, z) => z > -30 || z < -31);
  blocked.player.x = 0;
  blocked.player.z = -29.5;
  blocked.select(0);
  blocked.act('burst');
  assert.equal(blocked.mobs[0].hp, 36);
  for (let i = 0; i < 90; i++) blocked.tick(1 / 60, 0, -1);
  assert.ok(blocked.player.z > -30);
  blocked.player.hp = 10;
  blocked.act('heal');
  assert.equal(blocked.player.hp, 10);
});
test('death and revival retain quest progress; invalid save positions fall back to the city', () => {
  const g = createGame(clear, {
    version: 1,
    player: { ...START, level: 2, hp: 0, loot: 2, quest: 'active' },
  });
  assert.equal(g.snapshot(0).dead, true);
  g.act('strike');
  g.act('restart');
  assertStage(g, 'ready');
  assert.equal(g.player.loot, 2);
  assert.equal(g.player.hp, g.snapshot(0).maxHp);
  g.player.hp = 20;
  g.act('heal');
  assert.equal(g.player.hp, 46);
  const bad = createGame((x, z) => z < 50, {
    version: 1,
    player: { z: 600, x: 4, level: -10, quest: 'x' },
  });
  assert.equal(bad.player.z, START.z);
  assert.equal(bad.player.level, 1);
  bad.act('view');
  const range = bad.snapshot(0).viewDistance;
  assert.equal(createGame(clear, bad.save()).snapshot(0).viewDistance, range);
});
