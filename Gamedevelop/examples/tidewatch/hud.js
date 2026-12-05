// Original two-ink harbor postmark. The paper edge and irregular cloud belong
// to the illustration, keeping this identity legible at the small touch size.
const crest = `<svg class="tw-crest" viewBox="0 0 68 78" aria-hidden="true" focusable="false">
  <path fill="#fff1cf" stroke="#334c50" stroke-width="1.5" d="M3 4h4q2 5 5 0h4q2 5 5 0h4q2 5 5 0h4q2 5 5 0h4q2 5 5 0h4q2 5 5 0h6v5q-5 2 0 5v4q-5 2 0 5v4q-5 2 0 5v4q-5 2 0 5v4q-5 2 0 5v4q-5 2 0 5v4q-5 2 0 5v6h-6q-2-5-5 0h-4q-2-5-5 0h-4q-2-5-5 0h-4q-2-5-5 0h-4q-2-5-5 0h-4q-2-5-5 0H3v-5q5-2 0-5v-4q5-2 0-5v-4q5-2 0-5v-4q5-2 0-5v-4q5-2 0-5v-4q5-2 0-5v-4q5-2 0-5Z"/>
  <path fill="#91c5c1" stroke="#334c50" d="M10 11h47v56H10z"/>
  <circle cx="43" cy="25" r="9.5" fill="#f4ac68"/>
  <path fill="#faf0cb" d="M11 23q3-2 5-1 3-6 8-3 2-1 4 2l5 2Zm29 11 7-2q2-5 6-3l4 2v3Z"/>
  <path fill="#507f81" d="M10 45q7-5 12-3l9-6 8 6 9-2 9 5v10H10Z"/>
  <path fill="#32585c" d="m11 52 10-3 6-3 6 1 10-1 14 5v15H11Z"/>
  <path fill="#d97352" stroke="#354c4c" d="m19 30 7-5 6 5-1 2H20Z"/>
  <path fill="#ffedc9" stroke="#354c4c" d="m22 32 7 0 1 4 2 11-13 2 3-13Z"/>
  <path fill="#c36349" d="m21 39 9-1 .7 4-10.5 2Z"/>
  <path fill="#3b5753" d="m24 32 3 0v4h-3Zm-1 13 3-.3v3l-3 .5Z"/>
  <path fill="#6cadac" d="M11 54q7-2 14 0t17 0 15-.3V66H11Z"/>
  <g fill="none" stroke="#fff0cf" stroke-linecap="round"><path d="M13 57q5-2 10-.5m13 1q5 .8 9-.8m-17 4q5-1 11 0m5 2h6"/><path d="m13 30 3-.5 1.8 1.3 2.2-2m17-11 2 1 3-1.7"/></g>
</svg>`;

const harborVignette = `<svg class="tw-vignette" viewBox="0 0 190 68" aria-hidden="true" focusable="false">
  <circle cx="140" cy="27" r="14" fill="#e39467"/>
  <path fill="#b8cdb5" d="M8 43q14-3 24-11 8-8 16-5l11 4 19-13q7-5 16 4l10 8 11-6q5-2 11 3l22 15 17-6 21 12Z"/>
  <path fill="#78a397" d="M4 49q19 1 35-8l11-5q7-2 14 1l10 4 13-5q9-5 20 1l16 8 15-3q18-3 43 8Z"/>
  <path fill="#59908a" d="M8 54q19-4 38-2t34 0 31 1 31-2 36 .5l-9 3-39 .5-57 2-49-.5Z"/>
  <path fill="#304f54" d="M117 48q8-6 16-5l3-3 5 2 8-1 9 4 14 2-2 2Z"/>
  <path fill="#fff2ce" stroke="#3b595a" stroke-width="1.5" d="m134 24 6 0 2 19-11 1Z"/>
  <path fill="#c36249" d="m132.8 32 8.2-1 .6 4-9.4 1Z"/>
  <path fill="#365254" d="M132 24h10v2h-10zm1-5h8v5h-2v-4h-4v4h-2z"/>
  <path fill="#c36249" stroke="#375254" d="m131 20 6-5 6 5Z"/>
  <path fill="#f5deab" stroke="#395959" d="m53 43 10-16 1 16Zm13-13 9 13h-9Z"/>
  <path fill="#a65440" d="m50 46 27-1-5 5-15 .5Z"/>
  <g fill="none" stroke="#647e76" stroke-width="1.4" stroke-linecap="round"><path d="M36 15q4-2 7 2 2-5 6-5m38 2q3 0 4 2 2-4 5-4"/><path d="M22 61h17m39 0 29-1m36 2 17-1"/></g>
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
  strike: `<path fill="#86bcb1" d="M2 28q15-3 22-22-2 17-11 25l-8 1 2-4Z"/><path fill="#fff2cc" stroke="#324d51" stroke-linejoin="round" stroke-width="1.7" d="m12 22 4 3Q26 18 31 4q-9 8-19 18Z"/><path d="m10 20 8 8m-5-4-7 7" fill="none" stroke="#324d51" stroke-width="3.1"/><path d="m8 29 3-3" stroke="#df9d61" stroke-width="1.5"/><path d="M4 18q7-3 9-8" fill="none" stroke="#fff0ca" stroke-width="2" stroke-linecap="round"/>`,
  burst: `<path fill="#e58e5f" stroke="#7e453d" stroke-width="1.4" stroke-linejoin="round" d="M6 28q-2-6 4-13l-.5 5Q19 13 22 3q4 5 1.5 12l6-5q-1 7-4 9l6-2q-2 11-12 14-8 3-13-3Z"/><path fill="#f9cd72" d="M11 28q-1-5 6-9l-1 4 7-9-2 11 4-3q-3 8-12 8Z"/><path fill="#fff4c8" d="m13 28 7-7-2 6 3-1-3 4-5 1Z"/><path fill="#f9d17e" d="m6 9 2.5 2.5L6 15l-1.5-3.5Zm24-5 1.5 2L29 8l.2-2Z"/>`,
  heal: `<path fill="#b7ce82" stroke="#42645c" stroke-width="1.5" d="M16 23Q7 24 4 14q10-1 13 7Zm3-5Q14 9 20 4q7 7 2 13Zm1 6q5-9 13-7-2 10-13 10Z"/><path d="M9 32q10-9 13-21m-8 13-6-6m11 8 9-5" fill="none" stroke="#42645c" stroke-linecap="round" stroke-width="1.8"/><path fill="#faf0bd" d="m7 4 1.4 3.2L12 9l-3.6 1.2L7 14l-1.4-3.8L2 9l3.6-1.8Z"/>`,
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
        <svg class="tw-bearing" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="10" fill="#fff0cb" stroke="#456862"/>
          <g data-part="needle"><path d="m12 3 4.5 13L12 13l-4.5 3Z" fill="#bf5944"/><path d="m12 3 4.5 13L12 13Z" fill="#80483f"/></g>
        </svg><span data-part="destination"></span><span class="tw-range" data-part="distance"></span>
      </div>
    </section>
    <button class="tw-quest" type="button" data-action="journal" data-part="questButton" title="打开任务手札（J）" aria-label="打开任务手札" aria-keyshortcuts="J">
      <span class="tw-quest-head">${icon('journal')}<span>委托笺</span><i></i><kbd>J</kbd></span>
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
      <div><dt>任务手札</dt><dd><span class="tw-desktop-binding">J</span><span class="tw-touch-binding">轻触委托笺</span></dd></div>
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
      <div class="tw-paper-body">${harborVignette}<h2 id="${id}-title" data-part="paperTitle"></h2><div class="tw-rule" aria-hidden="true"></div>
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
