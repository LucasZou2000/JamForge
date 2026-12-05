// Original heraldry and action glyphs. All dynamic copy below is assigned as text.
const crest = `<svg class="tw-crest" viewBox="0 0 68 80" aria-hidden="true" focusable="false">
  <path fill="#192525" stroke="#241e17" stroke-width="2" d="M34 2 63 12 61 41Q59 61 34 77 9 61 7 41L5 12Z"/>
  <path fill="#bc995e" d="M34 3 62 13 59 42Q57 59 34 75 11 59 9 42L6 13Z"/>
  <path fill="#eed6a1" d="m34 3 1 4-24 9 1 25Q13 54 26 65 11 56 9 42L6 13Z"/>
  <path fill="#78603d" d="m34 75 1-6q19-13 21-29l3-23 3-4-3 29Q57 59 34 75Z"/>
  <path fill="#24434a" stroke="#1b2527" stroke-width="1.5" d="m34 9 23 8-2 23q-2 15-21 29Q15 55 13 40l-2-23Z"/>
  <path fill="#30575b" d="m34 11 20 7-2 14-18 11-20-11-1-14Z"/>
  <path fill="none" stroke="#92aaa0" stroke-width=".75" d="m34 13 18 6m-36 0 10-3m-9 26q2 10 13 19m20-20q-2 10-10 17"/>
  <path fill="#8fa9a0" d="m16 28 13-3v4l-13 3Zm23-3 13 3v4l-13-3Z"/>
  <path fill="#daba7d" d="m34 15 2 5 6 4H26l6-4Zm-6 16h12l2 3H26Zm2 3h8l2 13-6-2-6 2Z"/>
  <path fill="#f5dfab" d="m34 17 1 4 4 2h-9l3-2Zm-5 8h3v5h-3Zm5 0h4v5h-4ZM31 35h2l-2 9-2 1Z"/>
  <path fill="#213f46" d="m35 38 2 1v5l-2-1Z"/>
  <path fill="none" stroke="#c9c299" stroke-width="2.1" stroke-linecap="round" d="M18 45q5 5 10 1t10 0 10-1m-26 7q4 3 8 0t8 0 7 0"/>
  <path fill="#e8c989" d="m34 54 2 4-2 4-2-4Z"/>
</svg>`;

const glyphs = {
  journal:
    '<path d="M5 4.5h12a2 2 0 0 1 2 2V20H6a2 2 0 0 1-2-2V6a1.5 1.5 0 0 1 1-1.5Zm-.6 12.6A3 3 0 0 1 6.5 16H19M8 5v10m3.5-6.8h4m-4 3h3"/>',
  target:
    '<circle cx="12" cy="12" r="6.8"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/>',
  eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.6"/>',
  keys: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M6 9h1m3 0h1m3 0h1m3 0h.1M6 12h1m3 0h1m3 0h1m3 0h.1M8 15h8"/>',
  mouse: '<rect x="6.5" y="2.5" width="11" height="19" rx="5.5"/><path d="M12 3v6m-5 1h10"/>',
  next: '<path d="m9 5 7 7-7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  lock: '<rect x="5.5" y="10" width="13" height="11" rx="1.5"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3m-3.5 4v3"/>',
  shard: '<path d="m14 2 6 7-7 13-8-7 3-9Z"/><path d="m14 2 1 7 5 .2M8 6l7 3-2 13m-8-7 10-6"/>',
  speech: '<path d="M4 5h16v12h-9l-5 4v-4H4Z"/><path d="M8 9h8m-8 4h5"/>',
  star: '<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4Z"/><path d="M12 8v8m-4-4h8"/>',
};

function icon(name) {
  return `<svg class="tw-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${glyphs[name]}</svg>`;
}

const skillArt = {
  strike: `<path d="M3 30q14-1 19-18-1 18-14 22Z" fill="#6eaaae"/><path d="m10 24 4 3L30 10l3-8-8 6Z" fill="#d8ece3" stroke="#294652" stroke-width="1.2"/><path d="m12 25 20-22-4 8-14 16Z" fill="#80acb4"/><path d="m8 20 4 2 6 6-1 3-3-3-3-3-5-3Z" fill="#e7bb77"/><path d="m10 25 3 3-6 6-3-3Z" fill="#916b49"/><path d="m5 29 3 3-2 2-3-3Z" fill="#f2cc88"/><path d="m22 4 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#eaf5dd"/>`,
  burst: `<path d="m17 2 4 9 9-6-3 9 8 2-8 5 4 9-10-4-2 9-5-9-9 6 3-11-7-3 9-4-4-8 10 4Z" fill="#d28b4c"/><path d="m18 4 4 10 6-4-4 8 6 1-8 4-3 9-4-10-7 2 5-7-4-3 7 1Z" fill="#f4ca83"/><path d="m20 8 3 9-6 11-4-9Z" fill="#ffecb3" stroke="#aa623b"/><path d="m20 9-1 10-2 8-4-8Z" fill="#eb9d51"/><path d="m3 6 3 1-1 3-2-1Zm26 19 4 1 1 5-3-2Z" fill="#efc87a"/>`,
  heal: `<path d="M4 32q5-9 14-12T29 7q1 10-7 15T6 33Z" fill="#aaccad"/><path d="M9 26Q1 22 4 12q8 1 10 10Z" fill="#93b89b" stroke="#3f706a"/><path d="m5 15 7 9" stroke="#d9e1b4"/><path d="M16 19q-4-7 .3-15 8 5 6 12Z" fill="#c1d9a5" stroke="#3f706a"/><path d="m17 7 2 8" stroke="#fff0bc"/><path d="M17 25q5-7 16-5-2 9-14 8Z" fill="#83b5a0" stroke="#3f706a"/><path d="m20 25 9-3" stroke="#ece6b4"/><path d="m28 1 1.4 4.5L34 7l-4.6 1.4L28 13l-1.4-4.6L22 7l4.6-1.5Z" fill="#fae4a5"/>`,
};

const stages = {
  available: { index: 0, objective: '与广场上的守望官交谈' },
  active: { index: 1, objective: '前往北门外，收集琥珀碎片' },
  ready: { index: 2, objective: '返回城内，将碎片交给守望官' },
  complete: { index: 3, objective: '已向守望官交付碎片' },
};

let hudCount = 0;

function slotMarkup(id) {
  return `<button type="button" class="tw-slot" data-action="${id}" hidden>
    <svg class="tw-skill-art" viewBox="0 0 36 36" aria-hidden="true" focusable="false">${skillArt[id]}</svg>
    <span class="tw-sweep" hidden></span><kbd></kbd><span class="tw-slot-lock" hidden>${icon('lock')}<small></small></span>
    <span class="tw-seconds" aria-hidden="true" hidden></span><span class="tw-slot-name"></span>
  </button>`;
}

function meterMarkup(part, label, role = 'meter') {
  return `<span class="tw-meter" data-part="${part}" role="${role}" aria-label="${label}" aria-valuemin="0"><i></i></span>`;
}

function markup(id) {
  return `<div class="tw-field" data-part="field">
    <div class="tw-units">
      <section class="tw-player" aria-label="角色状态">
        ${crest}<div class="tw-player-card">
          <div class="tw-name-row"><h2 data-part="playerName">巡潮者</h2><span class="tw-level">等级 <b data-part="level"></b></span></div>
          <div class="tw-stat tw-health"><span aria-hidden="true">生命</span>${meterMarkup('hp', '角色生命')}<small data-part="hpValue"></small></div>
          <div class="tw-stat tw-exp"><span aria-hidden="true">经验</span>${meterMarkup('xp', '等级经验', 'progressbar')}<small data-part="xpValue"></small></div>
        </div>
      </section>
      <section class="tw-target" data-part="target" aria-label="当前目标" hidden>
        ${icon('target')}<div><div class="tw-target-name"><strong data-part="targetName"></strong><small data-part="relation"></small></div>
          <div class="tw-target-vital">${meterMarkup('targetHp', '目标生命')}<small data-part="targetValue"></small></div>
        </div>
      </section>
    </div>
    <section class="tw-locale" aria-label="当前位置与指引">
      <div class="tw-place"><i></i><h1 data-part="zone"></h1><i></i></div>
      <div class="tw-direction" data-part="direction" hidden>
        <svg class="tw-bearing" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#14292e" stroke="#ab925f"/>
          <g data-part="needle"><path d="m12 3 4.5 13L12 13l-4.5 3Z" fill="#f6d696"/><path d="m12 3 4.5 13L12 13Z" fill="#b39560"/></g>
        </svg><span data-part="destination"></span><span class="tw-range" data-part="distance"></span>
      </div>
    </section>
    <button class="tw-quest" type="button" data-action="journal" data-part="questButton" title="打开任务手札（J）" aria-label="打开任务手札" aria-keyshortcuts="J">
      <span class="tw-quest-head">${icon('journal')}<span>任务追踪</span><i></i><kbd>J</kbd></span>
      <span class="tw-quest-title"><i data-part="questMark" aria-hidden="true"></i><strong data-part="questName"></strong><span class="tw-count" data-part="count" hidden></span></span>
      <span class="tw-objective" data-part="objective"></span>
    </button>
    <div class="tw-deck">
      <div class="tw-notice" data-part="notice" aria-hidden="true" hidden></div>
      <button type="button" class="tw-interact" data-action="interact" data-part="interact" aria-keyshortcuts="E" hidden><kbd>E</kbd><span data-part="hint"></span>${icon('next')}</button>
      <div class="tw-hotbar" data-part="hotbar" role="group" aria-label="技能栏" hidden>${Object.keys(skillArt).map(slotMarkup).join('')}</div>
    </div>
    <details class="tw-help" data-part="help"><summary title="操作指南">
      <span class="tw-help-compact">${icon('keys')}操作</span><span class="tw-help-wide"><kbd>WASD</kbd> 移动 <span>${icon('mouse')} 拖动转向</span></span><i></i>
    </summary><div class="tw-help-sheet"><strong>操作指南</strong><dl>
      <div><dt>移动</dt><dd><span class="tw-desktop-binding">W A S D</span><span class="tw-touch-binding">左侧摇杆</span></dd></div>
      <div><dt>转动视角</dt><dd><span class="tw-desktop-binding">拖动鼠标</span><span class="tw-touch-binding">拖动画面</span></dd></div>
      <div class="tw-desktop-binding"><dt>拉近或拉远</dt><dd>滚轮</dd></div>
      <div><dt>选取目标</dt><dd><span class="tw-desktop-binding">单击目标 / Tab</span><span class="tw-touch-binding">轻触目标</span></dd></div>
      <div><dt>交谈或拾取</dt><dd><span class="tw-desktop-binding">E</span><span class="tw-touch-binding">轻触交互提示</span></dd></div>
      <div><dt>使用技能</dt><dd><span class="tw-desktop-binding">1 / 2 / 3</span><span class="tw-touch-binding">轻触技能栏</span></dd></div>
      <div><dt>任务手札</dt><dd><span class="tw-desktop-binding">J</span><span class="tw-touch-binding">轻触任务追踪</span></dd></div>
      <div><dt>切换视距</dt><dd><span class="tw-desktop-binding">V</span><span class="tw-touch-binding">轻触视距</span></dd></div>
    </dl></div></details>
    <div class="tw-tools" role="group" aria-label="探索操作">
      <button type="button" data-action="target" title="切换目标（Tab）" aria-label="切换目标" aria-keyshortcuts="Tab">${icon('target')}<span>目标</span><kbd>Tab</kbd></button>
      <button type="button" data-action="view" data-part="view" aria-keyshortcuts="V">${icon('eye')}<span>视距 <b data-part="viewDistance"></b></span><kbd>V</kbd></button>
    </div>
  </div>
  <span class="tw-sr-only" data-part="announcement" role="status" aria-live="polite" aria-atomic="true"></span>
  <div class="tw-scrim" data-part="scrim" hidden>
    <section class="tw-paper" role="dialog" aria-modal="true" aria-labelledby="${id}-title" aria-describedby="${id}-prose" tabindex="-1" data-part="paper">
      <div class="tw-paper-head"><span class="tw-seal" data-part="seal"></span><span data-part="paperType"></span><i></i>
        <button class="tw-close" type="button" data-part="close" aria-label="关闭">${icon('close')}</button>
      </div>
      <div class="tw-paper-body"><h2 id="${id}-title" data-part="paperTitle"></h2><div class="tw-rule" aria-hidden="true"></div>
        <p class="tw-prose" id="${id}-prose" data-part="prose"></p>
        <ol class="tw-steps" data-part="steps" hidden><li>向城内的守望官领取委托</li><li>在北门外收集琥珀碎片 <b data-part="stepCount"></b></li><li>将碎片交还守望官</li></ol>
        <div class="tw-inventory" data-part="inventory" hidden>${icon('shard')}<span>随身碎片</span><b data-part="loot"></b></div>
        <div class="tw-paper-actions"><button class="tw-primary" type="button" data-part="primary"></button><button class="tw-secondary" type="button" data-action="dismiss" data-part="secondary">稍后再说</button></div>
      </div>
    </section>
  </div>`;
}

function setText(node, value) {
  const text = String(value ?? '');
  if (node.textContent !== text) node.textContent = text;
}

function setAttr(node, name, value) {
  const text = String(value);
  if (node.getAttribute(name) !== text) node.setAttribute(name, text);
}

function show(node, visible) {
  if (node.hasAttribute('hidden') === visible) node.toggleAttribute('hidden', !visible);
}

function number(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.max(0, Math.round(parsed)) : 0;
}

function setMeter(meter, label, value, max) {
  const cap = Math.max(1, number(max));
  const current = Math.min(cap, number(value));
  const width = `${Math.round((1000 * current) / cap) / 10}%`;
  if (meter.firstElementChild.style.width !== width) meter.firstElementChild.style.width = width;
  setAttr(meter, 'aria-valuenow', current);
  setAttr(meter, 'aria-valuemax', cap);
  setText(label, `${current} / ${cap}`);
}

function skillNodes(button) {
  return {
    button,
    key: button.querySelector('kbd'),
    name: button.querySelector('.tw-slot-name'),
    lock: button.querySelector('.tw-slot-lock'),
    unlockLevel: button.querySelector('.tw-slot-lock small'),
    sweep: button.querySelector('.tw-sweep'),
    seconds: button.querySelector('.tw-seconds'),
  };
}

function renderSkill(nodes, skill) {
  const { button, key, name, lock, unlockLevel, sweep, seconds } = nodes;
  show(button, Boolean(skill));
  if (!skill) return;
  const cooldown = Math.max(0, Number(skill.cooldown) || 0);
  const locked = Boolean(skill.locked);
  const cooling = !locked && cooldown > 0;
  const keyLabel = String(skill.key ?? '');
  const nameLabel = String(skill.name || skill.id);
  const level = number(skill.level);
  const lockedStatus = level ? `，${level} 级解锁` : '，尚未解锁';
  const status = locked ? lockedStatus : cooling ? `，冷却 ${Math.ceil(cooldown)} 秒` : '';
  setText(name, nameLabel);
  setText(key, keyLabel);
  setAttr(button, 'aria-keyshortcuts', keyLabel);
  setAttr(button, 'aria-label', `${nameLabel}（${keyLabel}）${status}`);
  setAttr(button, 'title', `${nameLabel}（${keyLabel}）${status}`);
  if (button.disabled !== (locked || cooling)) button.disabled = locked || cooling;
  button.classList.toggle('tw-locked', locked);
  show(lock, locked);
  setText(unlockLevel, level || '');
  show(sweep, cooling);
  show(seconds, cooling);
  if (cooling) {
    const fraction = Math.min(1, cooldown / (Number(skill.total) || cooldown));
    const angle = `${Math.ceil(fraction * 72) * 5}deg`;
    if (sweep.style.getPropertyValue('--tw-angle') !== angle)
      sweep.style.setProperty('--tw-angle', angle);
    setText(seconds, Math.ceil(cooldown));
  }
}

/** Mount the HUD above a game canvas. The controller owns simulation, keys and save data. */
export function createHUD(host, onAction) {
  const doc = host.ownerDocument;
  const root = doc.createElement('div');
  root.className = 'tw-hud';
  root.lang = 'zh-CN';
  root.innerHTML = markup(`tw-hud-${++hudCount}`);
  const addedHostClass = !host.classList.contains('tw-hud-host');
  host.classList.add('tw-hud-host');
  host.append(root);

  const parts = Object.fromEntries(
    [...root.querySelectorAll('[data-part]')].map((node) => [node.dataset.part, node]),
  );
  const slots = [...root.querySelectorAll('.tw-slot')].map(skillNodes);
  let modal = '';
  let returnFocus = null;

  function click(event) {
    const button = event.target.closest?.('button[data-action]');
    if (button && root.contains(button) && !button.disabled) onAction(button.dataset.action);
  }

  function modalKeys(event) {
    if (event.key === ' ' && event.target.closest?.('button, summary')) {
      event.stopPropagation();
      return;
    }
    if (event.key === 'Escape' && !modal && parts.help.open) {
      parts.help.open = false;
      parts.help.querySelector('summary').focus({ preventScroll: true });
      event.stopPropagation();
      return;
    }
    if (!modal || event.key !== 'Tab') return;
    const buttons = [...parts.paper.querySelectorAll('button:not([hidden])')];
    const index = buttons.indexOf(doc.activeElement);
    const next = event.shiftKey
      ? index <= 0
        ? buttons.length - 1
        : index - 1
      : (index + 1) % buttons.length;
    event.preventDefault();
    event.stopPropagation();
    buttons[next].focus({ preventScroll: true });
  }

  root.addEventListener('click', click);
  root.addEventListener('keydown', modalKeys);

  function renderModal(s, stage, questName, count) {
    const next = s.dead ? 'dead' : s.dialog ? 'dialog' : s.journal ? 'journal' : '';
    const changed = next !== modal;
    if (changed) {
      if (!modal && next) returnFocus = doc.activeElement;
      modal = next;
      parts.field.inert = Boolean(modal);
      show(parts.scrim, Boolean(modal));
      if (modal) parts.help.open = false;
      else if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    }
    if (!next) return;
    const isJournal = next === 'journal';
    const isDialog = next === 'dialog';
    const dialog = isDialog ? s.dialog : null;
    const action = dialog?.action === 'interact' ? 'interact' : 'dismiss';
    if (changed) parts.seal.innerHTML = icon(isJournal ? 'journal' : isDialog ? 'speech' : 'star');
    setText(parts.paperType, isJournal ? '任务手札' : isDialog ? '交谈' : '复苏');
    setText(parts.paperTitle, isJournal ? questName : isDialog ? dialog.title : '你已倒下');
    setText(parts.prose, isJournal ? '' : isDialog ? dialog.text : '在潮望城内复苏，继续当前的旅程。');
    show(parts.prose, !isJournal);
    show(parts.steps, isJournal);
    show(parts.inventory, isJournal && Number.isFinite(s.loot));
    show(parts.close, next !== 'dead');
    show(parts.secondary, isDialog && action !== 'dismiss');
    setAttr(parts.close, 'data-action', isJournal ? 'journal' : 'dismiss');
    setAttr(parts.primary, 'data-action', isJournal ? 'journal' : isDialog ? action : 'restart');
    setText(
      parts.primary,
      isJournal ? '合上手札' : isDialog ? dialog.label || '结束交谈' : '在城内复苏',
    );
    if (isJournal) {
      [...parts.steps.children].forEach((step, index) => {
        setAttr(
          step,
          'data-state',
          index < stage.index ? 'done' : index === stage.index ? 'current' : 'upcoming',
        );
        if (index === stage.index) setAttr(step, 'aria-current', 'step');
        else if (step.hasAttribute('aria-current')) step.removeAttribute('aria-current');
      });
      setText(parts.stepCount, count);
      setText(parts.loot, `× ${number(s.loot)}`);
    }
    if (changed) parts.primary.focus({ preventScroll: true });
  }

  function render(s) {
    const stage = stages[s.quest] || stages.available;
    const questName = s.questName || '北门巡查';
    const goal = Math.max(1, number(s.goal ?? 2));
    const obtained = stage.index >= 2 ? goal : Math.min(goal, number(s.progress));
    const count = `${obtained} / ${goal}`;
    setText(parts.playerName, s.playerName || '巡潮者');
    setText(parts.level, Math.max(1, number(s.level)));
    setMeter(parts.hp, parts.hpValue, s.hp, s.maxHp);
    setMeter(parts.xp, parts.xpValue, s.xp, s.xpNext);
    setText(parts.zone, s.zone || '潮望城');
    show(parts.target, Boolean(s.target));
    if (s.target) {
      setText(parts.targetName, s.target.name);
      setText(parts.relation, s.target.hostile ? '敌对' : '友方');
      setAttr(parts.target, 'data-hostile', Boolean(s.target.hostile));
      setMeter(parts.targetHp, parts.targetValue, s.target.hp, s.target.maxHp);
    }

    const hasDestination = Boolean(s.destination) && stage.index < 3;
    show(parts.direction, hasDestination);
    if (hasDestination) {
      setText(parts.destination, s.destination);
      setText(parts.distance, Number.isFinite(s.distance) ? `${number(s.distance)} 米` : '');
      const known = Number.isFinite(s.bearing);
      show(parts.needle.ownerSVGElement, known);
      if (known) {
        const angle = Math.round(s.bearing);
        setAttr(parts.needle, 'transform', `rotate(${angle} 12 12)`);
        const directions = ['前方', '右前方', '右侧', '右后方', '后方', '左后方', '左侧', '左前方'];
        const direction = directions[((Math.round(angle / 45) % 8) + 8) % 8];
        setAttr(
          parts.direction,
          'aria-label',
          `${s.destination}，${direction}，${parts.distance.textContent}`,
        );
        setAttr(parts.direction, 'role', 'img');
      } else {
        parts.direction.removeAttribute('aria-label');
        parts.direction.removeAttribute('role');
      }
    }

    setText(parts.questName, questName);
    setText(parts.objective, stage.objective);
    const trackedCount = stage.index === 1 || stage.index === 2;
    setAttr(
      parts.questButton,
      'aria-label',
      `打开任务手札，${questName}。${stage.objective}${trackedCount ? `，${count}` : ''}`,
    );
    setAttr(parts.questMark, 'data-complete', stage.index === 3);
    setText(parts.count, count);
    show(parts.count, trackedCount);
    setText(parts.hint, s.hint);
    show(parts.interact, Boolean(s.hint));
    const skills = Array.isArray(s.skills) ? s.skills : [];
    let hasSkill = false;
    for (const nodes of slots) {
      const skill = skills.find((entry) => entry.id === nodes.button.dataset.action);
      if (skill) hasSkill = true;
      renderSkill(nodes, skill);
    }
    show(parts.hotbar, hasSkill);
    const view = `${number(s.viewDistance)} 米`;
    setText(parts.viewDistance, view);
    setAttr(parts.view, 'aria-label', `切换视距，当前 ${view}`);
    setAttr(parts.view, 'title', `切换视距（V），当前 ${view}`);
    const message = String(s.message || '');
    setText(parts.notice, message);
    setText(parts.announcement, message);
    show(parts.notice, Boolean(message));
    renderModal(s, stage, questName, count);
  }

  function destroy() {
    root.removeEventListener('click', click);
    root.removeEventListener('keydown', modalKeys);
    root.remove();
    if (addedHostClass) host.classList.remove('tw-hud-host');
    if (modal && returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  }

  return { render, destroy };
}
