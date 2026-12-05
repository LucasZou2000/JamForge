// Pure gameplay rules. The renderer supplies a collision query and consumes effect events.
export const WARDEN = { x: 3, z: 10 };
export const START = { x: 0, z: 14 };
export const SKILLS = [
  { id: 'strike', name: '潮刃', key: '1', range: 3.3, total: 0.75, power: 13, level: 1 },
  { id: 'burst', name: '星火', key: '2', range: 13, total: 2.8, power: 20, level: 1 },
  { id: 'heal', name: '回春', key: '3', total: 7, power: 26, level: 2 },
];
const LAIRS = [
  [0, -35],
  [-7, -42],
  [6, -49],
];
const stages = ['available', 'active', 'ready', 'complete'];
const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const finite = (n, fallback) => (Number.isFinite(n) ? n : fallback);
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const maxHp = (level) => 65 + level * 12;
const xpNext = (level) => 40 + (level - 1) * 28;

export function createGame(canStand, saved = null) {
  const player = { ...START, yaw: 0, hp: maxHp(1), level: 1, xp: 0, loot: 0, quest: 'available' };
  function freshMob(i) {
    const [x, z] = LAIRS[i];
    return {
      id: i,
      x,
      z,
      yaw: i * 1.3,
      hp: 36,
      maxHp: 36,
      attackIn: 0.9,
      action: 0,
      hit: 0,
      drop: false,
      fallen: 0,
      respawn: 0,
      aggro: false,
      moving: false,
    };
  }
  const mobs = LAIRS.map((_, i) => freshMob(i));
  let viewDistance = 95;
  if (saved?.version === 1 && saved.player) {
    const p = saved.player;
    player.level = clamp(Math.trunc(finite(p.level, 1)), 1, 99);
    player.hp = clamp(finite(p.hp, maxHp(player.level)), 0, maxHp(player.level));
    player.xp = clamp(Math.trunc(finite(p.xp, 0)), 0, xpNext(player.level) - 1);
    player.loot = clamp(Math.trunc(finite(p.loot, 0)), 0, 9999);
    player.quest = stages.includes(p.quest) ? p.quest : 'available';
    if (player.quest === 'active' || player.quest === 'ready')
      player.quest = player.loot >= 2 ? 'ready' : 'active';
    if (Number.isFinite(p.x) && Number.isFinite(p.z) && canStand(p.x, p.z, 0.36)) {
      player.x = p.x;
      player.z = p.z;
    }
    player.yaw = finite(p.yaw, 0);
    if ([55, 95, 145].includes(saved.viewDistance)) viewDistance = saved.viewDistance;
    for (const m of mobs) {
      const was = Array.isArray(saved.mobs) && saved.mobs[m.id];
      if (!was || !Number.isFinite(was.hp)) continue;
      m.hp = clamp(was.hp, 0, m.maxHp);
      if (Number.isFinite(was.x) && Number.isFinite(was.z) && canStand(was.x, was.z, 0.4)) {
        m.x = was.x;
        m.z = was.z;
      }
      m.drop = !m.hp && was.drop === true;
      m.respawn = !m.hp && !m.drop ? clamp(finite(was.respawn, 24), 0, 26) : 0;
      m.attackIn = clamp(finite(was.attackIn, m.attackIn), 0, 1.65);
      if (!m.hp) m.fallen = 2;
    }
  }
  let targetId = null,
    dialog = null,
    journal = false,
    actionTime = 0,
    playerPose = 'idle',
    tookHit = 0;
  let message = '',
    messageLeft = 0,
    revision = 0;
  const cooldowns = Object.fromEntries(SKILLS.map((s) => [
    s.id, saved?.version === 1 ? clamp(finite(saved.cooldowns?.[s.id], 0), 0, s.total) : 0,
  ]));
  const effects = [];
  function say(text) {
    message = text;
    messageLeft = 3.5;
  }
  function changed() {
    revision++;
  }
  function liveTarget() {
    return targetId === null ? null : mobs[targetId];
  }
  function nearest(items, point = player) {
    return items.reduce((a, b) => (!a || distance(b, point) < distance(a, point) ? b : a), null);
  }
  function fragment() {
    return nearest(mobs.filter((m) => m.drop));
  }
  function interactable() {
    const item = fragment();
    return canInteract(item) ? item : canInteract(WARDEN) ? WARDEN : null;
  }
  function canInteract(object) {
    if (object === WARDEN) return distance(player, WARDEN) < 3.1;
    return object?.drop && distance(player, object) < 2.7;
  }
  function lineClear(a, b) {
    const steps = Math.ceil(distance(a, b) / 0.8);
    for (let i = 1; i < steps; i++) {
      const t = i / steps;
      if (!canStand(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, 0.12)) return false;
    }
    return true;
  }
  function move(body, dx, dz, radius) {
    const x = body.x,
      z = body.z;
    if (canStand(x + dx, z + dz, radius)) {
      body.x += dx;
      body.z += dz;
    } else if (dx && canStand(x + dx, z, radius)) body.x += dx;
    else if (dz && canStand(x, z + dz, radius)) body.z += dz;
    return x !== body.x || z !== body.z;
  }
  function grant(amount) {
    player.xp += amount;
    let leveled = false;
    while (player.xp >= xpNext(player.level)) {
      player.xp -= xpNext(player.level);
      player.level++;
      player.hp = maxHp(player.level);
      leveled = true;
    }
    if (leveled) effects.push({ type: 'level', x: player.x, z: player.z });
    return leveled;
  }
  function cast(id) {
    const skill = SKILLS.find((s) => s.id === id);
    if (player.level < skill.level) {
      say('达到 2 级后解锁回春');
      return;
    }
    if (cooldowns[id] > 0) return;
    if (id === 'heal') {
      if (player.hp >= maxHp(player.level)) {
        say('生命已满');
        return;
      }
      player.hp = Math.min(maxHp(player.level), player.hp + skill.power);
      effects.push({ type: 'heal', x: player.x, z: player.z });
      say('回春恢复了生命');
    } else {
      let m = liveTarget();
      if (!m || !m.hp) m = nearest(mobs.filter((b) => b.hp > 0));
      if (!m || distance(m, player) > skill.range) {
        say('目标超出' + skill.name + '范围');
        return;
      }
      if (!lineClear(player, m)) {
        say('与目标之间有障碍');
        return;
      }
      targetId = m.id;
      player.yaw = Math.atan2(player.x - m.x, player.z - m.z);
      m.hp = Math.max(0, m.hp - skill.power - (player.level - 1) * 3);
      m.hit = 0.28;
      m.aggro = true;
      effects.push({ type: id, x: m.x, z: m.z, fromX: player.x, fromZ: player.z });
      if (!m.hp) {
        m.drop = true;
        m.aggro = false;
        m.fallen = 0;
        const level = grant(22);
        say(level ? '升至 ' + player.level + ' 级 · 靠近碎片按 E 拾取' : '琥珀兽倒下 · 经验 +22');
      }
    }
    cooldowns[id] = skill.total;
    actionTime = 0.42;
    playerPose = id === 'strike' ? 'attack' : 'cast';
    changed();
  }
  function interact(nearby = interactable()) {
    if (!canInteract(nearby)) {
      dialog = null;
      say('靠近守望官或掉落物再交互');
      return;
    }
    if (nearby !== WARDEN) {
      nearby.drop = false;
      nearby.respawn = 26;
      player.loot++;
      if (player.quest === 'active' && player.loot >= 2) player.quest = 'ready';
      say(player.quest === 'ready' ? '碎片已齐 · 返回潮望城' : '拾取琥珀碎片 ×1');
      changed();
      return;
    }
    if (dialog) {
      dialog = null;
      if (player.quest === 'available') {
        player.quest = player.loot >= 2 ? 'ready' : 'active';
        say('已接受「北门巡查」');
      } else if (player.quest === 'ready') {
        player.loot -= 2;
        player.quest = 'complete';
        const leveled = grant(35);
        say('北门巡查完成 · 经验 +35' + (leveled ? ' · 等级提升' : ''));
      }
      changed();
      return;
    }
    const texts = {
      available: ['北门外的琥珀兽正靠近城道。带回两枚琥珀碎片，我会替你记下这次巡查。', '接受巡查'],
      active: ['沿北门大路进入琥珀荒原。击败琥珀兽后，靠近发光的碎片拾取。', '继续巡查'],
      ready: ['这些碎片足够了。把它们交给我，北门的巡查就可以结案。', '交付两枚碎片'],
      complete: ['路标已重新点亮。巡潮者，城门永远为你敞开。', '告别'],
    };
    const [text, label] = texts[player.quest];
    dialog = { title: '守望官', text, label, action: 'interact' };
    journal = false;
  }
  function act(id, picked) {
    if (id === 'view') {
      viewDistance = viewDistance === 55 ? 95 : viewDistance === 95 ? 145 : 55;
      changed();
      return;
    }
    if (id === 'dismiss') {
      dialog = null;
      journal = false;
      return;
    }
    if (player.hp <= 0) {
      if (id === 'restart' || id === 'interact') {
        Object.assign(player, START, { hp: maxHp(player.level), yaw: 0 });
        dialog = null;
        targetId = null;
        actionTime = tookHit = 0;
        playerPose = 'idle';
        changed();
        say('已在潮望城苏醒');
      }
      return;
    }
    if (id === 'journal') {
      journal = !journal;
      dialog = null;
      return;
    }
    if (id === 'interact') {
      journal = false;
      interact(picked);
      return;
    }
    if (dialog || journal) return;
    if (id === 'target') {
      const choices = mobs
        .filter((m) => m.hp && distance(player, m) < Math.min(28, viewDistance))
        .sort((a, b) => distance(a, player) - distance(b, player));
      const current = choices.findIndex((m) => m.id === targetId);
      targetId = choices.length ? choices[(current + 1) % choices.length].id : null;
    } else if (SKILLS.some((s) => s.id === id)) cast(id);
  }
  function tick(dt, dx, dz) {
    messageLeft -= dt;
    actionTime -= dt;
    tookHit -= dt;
    for (const s of SKILLS) cooldowns[s.id] = Math.max(0, cooldowns[s.id] - dt);
    let walking = false;
    if (player.hp && !dialog && !journal && (dx || dz)) {
      walking = move(player, dx * 6.1 * dt, dz * 6.1 * dt, 0.36);
      if (walking && actionTime <= 0) player.yaw = Math.atan2(-dx, -dz);
    }
    if (actionTime <= 0) playerPose = walking ? 'walk' : tookHit > 0 ? 'hit' : 'idle';
    for (const m of mobs) {
      m.moving = false;
      m.action -= dt;
      m.hit -= dt;
      if (!m.hp) {
        m.fallen += dt;
        if (!m.drop && (m.respawn -= dt) <= 0 && distance(player, m) > 14) Object.assign(m, freshMob(m.id));
        continue;
      }
      const [homeX, homeZ] = LAIRS[m.id],
        home = { x: homeX, z: homeZ };
      const range = distance(m, player);
      if (!m.aggro && player.hp && range < 7.5 && lineClear(m, player)) m.aggro = true;
      if (!player.hp || player.z > -13 || distance(m, home) > 14 || range > 18) m.aggro = false;
      const goal = m.aggro ? player : home,
        gap = distance(m, goal);
      const stop = m.aggro ? 1.55 : 0.12;
      if (gap > stop) {
        const step = Math.min(gap - stop, dt * (m.aggro ? 3.1 : 2.3));
        m.moving = move(m, ((goal.x - m.x) / gap) * step, ((goal.z - m.z) / gap) * step, 0.4);
        if (m.moving) m.yaw = Math.atan2(m.x - goal.x, m.z - goal.z);
      }
      if (m.aggro && range < 2.35 && lineClear(m, player)) {
        m.attackIn -= dt;
        if (m.attackIn <= 0) {
          m.attackIn = 1.65;
          m.action = 0.38;
          tookHit = 0.2;
          player.hp = Math.max(0, player.hp - 7);
          effects.push({ type: 'hurt', x: player.x, z: player.z });
          if (!player.hp) {
            dialog = null;
            journal = false;
          }
          changed();
        }
      }
    }
  }
  function snapshot(cameraYaw) {
    const any = interactable(),
      target = liveTarget();
    let dest = WARDEN,
      name = '守望官';
    if (player.quest === 'active') {
      dest = fragment() || nearest(mobs.filter((m) => m.hp));
      name = dest?.drop ? '琥珀碎片' : '琥珀兽';
    }
    const angle = dest ? Math.atan2(dest.x - player.x, player.z - dest.z) + cameraYaw : 0;
    return {
      ...player,
      maxHp: maxHp(player.level),
      xpNext: xpNext(player.level),
      progress: player.quest === 'complete' ? 2 : Math.min(player.loot, 2),
      goal: 2,
      zone: player.z > -9 ? '潮望城' : '琥珀荒原',
      target: target?.hp ? { name: '琥珀兽', hp: target.hp, maxHp: target.maxHp, hostile: true } : null,
      hint: any === WARDEN ? '与守望官交谈' : any ? '拾取琥珀碎片' : '',
      message: messageLeft > 0 ? message : '',
      skills: SKILLS.map((s) => ({ ...s, cooldown: cooldowns[s.id], locked: player.level < s.level })),
      bearing: (Math.atan2(Math.sin(angle), Math.cos(angle)) * 180) / Math.PI,
      destination: player.quest === 'complete' || !dest ? '' : name,
      distance: dest ? distance(player, dest) : 0,
      viewDistance,
      journal,
      dialog,
      dead: !player.hp,
    };
  }
  function save() {
    return {
      version: 1,
      player: { ...player },
      viewDistance,
      cooldowns: { ...cooldowns },
      mobs: mobs.map(({ x, z, hp, drop, respawn, attackIn }) => ({ x, z, hp, drop, respawn, attackIn })),
    };
  }
  return {
    player,
    mobs,
    effects,
    tick,
    act,
    snapshot,
    save,
    get targetId() {
      return targetId;
    },
    get pose() {
      return !player.hp ? 'dead' : playerPose;
    },
    get revision() {
      return revision;
    },
    select(id) {
      if (mobs[id]?.hp && distance(mobs[id], player) <= viewDistance) targetId = id;
    },
  };
}
