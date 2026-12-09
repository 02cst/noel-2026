import './style.css';
import { createParticleScene, COLOR_THEMES } from './particleScene.js';
import { createSoundEngine } from './audio.js';
import { generatePostcardDataURL, downloadDataURL } from './postcard.js';

const DEFAULTS = {
  to: '亲爱的朋友',
  msg: '女仆奶龙与大清奥特曼联合祝你圣诞暴富，精神状态持续领先！',
  from: 'CHENSHI',
  theme: 'cyber'
};

const MODE_LABELS = {
  elegant: '✨ 唯美粒子',
  meme: '🤡 抽象全明星',
  vortex: '🌀 螺旋星云',
  firework: '🎆 烟花爆散'
};

const DANMAKU_POOL = [
  '女仆猫耳奶龙来给你送圣诞祝福喵~',
  '大清奥特曼驾到！你相信大清也有光吗？',
  'GG Bond 男神亲临现场 😎',
  '熊大！光头强又来砍 3D 圣诞树啦！',
  '大头光头强熬夜凝视着你 👀',
  '方头海绵哆啦A梦掏出竹蜻蜓！',
  '龙袍派大星御赐你明年暴富 💸',
  '卡皮巴拉头顶橘子，情绪极其稳定 🍊',
  '东北大花袄悲伤蛙：咱必须排面！',
  '圣诞墨镜香蕉猫：Happy Happy!',
  '大黑鼻黄狗斜眼：就这？也就一般抽象',
  '点击树顶 C 位可轮换 12 位全明星！'
];

const DODGE_TAUNTS = [
  '差一点就抓到了 😝',
  '手速不行啊兄弟 💨',
  '再追我我就报警了 🏃',
  '好吧最后一次不跑了！'
];

function getChaosRank(count) {
  if (count >= 100) return '赛博真神';
  if (count >= 66) return '抽象圣人';
  if (count >= 30) return '精神领袖';
  if (count >= 10) return '整活大师';
  return '初入抽象';
}

function readParamsFromURL() {
  const params = new URLSearchParams(window.location.search);
  const rawTheme = (params.get('theme') || '').trim();
  return {
    to: (params.get('to') || '').trim() || DEFAULTS.to,
    msg: (params.get('msg') || '').trim() || DEFAULTS.msg,
    from: (params.get('from') || '').trim() || DEFAULTS.from,
    theme: COLOR_THEMES[rawTheme] ? rawTheme : DEFAULTS.theme
  };
}

function buildShareURL(data) {
  const url = new URL(window.location.href);
  url.search = '';
  if (data.to && data.to !== DEFAULTS.to) url.searchParams.set('to', data.to);
  if (data.msg && data.msg !== DEFAULTS.msg) url.searchParams.set('msg', data.msg);
  if (data.from && data.from !== DEFAULTS.from) url.searchParams.set('from', data.from);
  if (data.theme && data.theme !== DEFAULTS.theme) url.searchParams.set('theme', data.theme);
  return url.toString();
}

const cardData = readParamsFromURL();

// DOM elements
const stageEl = document.getElementById('stage');
const twistFlashEl = document.getElementById('twist-flash');
const danmakuLayer = document.getElementById('danmaku-layer');
const meritFxLayer = document.getElementById('merit-fx-layer');
const brandSubEl = document.getElementById('brand-subtitle');
const meritPill = document.getElementById('merit-pill');
const activeHeroNameEl = document.getElementById('active-hero-name');
const meritCountEl = document.getElementById('merit-count');
const meritRankEl = document.getElementById('merit-rank');
const toastEl = document.getElementById('toast');

// Bait UI
const baitPanel = document.getElementById('bait-panel');
const baitToEl = document.getElementById('bait-to-name');
const baitFromEl = document.getElementById('bait-from-name');
const btnTriggerTwist = document.getElementById('btn-trigger-twist');

// Chaos Dock UI
const chaosDock = document.getElementById('chaos-dock');
const plaqueToEl = document.getElementById('plaque-to');
const plaqueMsgEl = document.getElementById('plaque-msg');
const plaqueFromEl = document.getElementById('plaque-from');
const modeButtons = Array.from(document.querySelectorAll('.mode-btn'));
const themeOrbs = Array.from(document.querySelectorAll('.theme-orb'));

const btnSound = document.getElementById('btn-sound');
const soundIconEl = document.getElementById('sound-icon');
const btnPostcard = document.getElementById('btn-postcard');

const prankRowEl = document.getElementById('prank-row');
const btnDockToggle = document.getElementById('btn-dock-toggle');
const dockToggleLabel = document.getElementById('dock-toggle-label');
const btnNextHero = document.getElementById('btn-next-hero');
const btnInspect = document.getElementById('btn-inspect');
const inspectLabelEl = document.getElementById('inspect-label');
const btnClone = document.getElementById('btn-clone');
const cloneLabelEl = document.getElementById('clone-label');
const btnRedpacket = document.getElementById('btn-redpacket');
const redpacketLabel = document.getElementById('redpacket-label');
const btnDanmaku = document.getElementById('btn-danmaku');
const btnFrenzy = document.getElementById('btn-frenzy');

// Modals
const rpModal = document.getElementById('redpacket-modal');
const btnCloseRp = document.getElementById('btn-close-rp');
const btnRpOk = document.getElementById('btn-rp-ok');
const rpJokeEl = document.getElementById('rp-joke');

const postcardModal = document.getElementById('postcard-modal');
const btnClosePostcard = document.getElementById('btn-close-postcard');
const btnClosePostcard2 = document.getElementById('btn-close-postcard-2');
const postcardPreviewImg = document.getElementById('postcard-preview-img');
const btnDownloadPostcard = document.getElementById('btn-download-postcard');

// App State
let hasTwisted = false;
let chaosScore = 0;
let danmakuEnabled = false;
let danmakuTimer = null;
let heroPollTimer = null;
let dodgeCount = 0;
let rpPlaceholder = null;

const HERO_POLL_MS = 4500;

function resetHeroPolling() {
  if (heroPollTimer) clearInterval(heroPollTimer);
  if (!hasTwisted) return;
  heroPollTimer = setInterval(() => {
    if (
      !hasTwisted ||
      particleScene.getMode() === 'elegant' ||
      particleScene.isInspectMode() ||
      !rpModal.hidden ||
      !postcardModal.hidden
    ) {
      return;
    }
    particleScene.nextHero();
  }, HERO_POLL_MS);
}

let toastTimer = null;
function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('is-visible');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
}

function renderCardText() {
  baitToEl.textContent = cardData.to;
  baitFromEl.textContent = cardData.from;
  plaqueToEl.textContent = cardData.to;
  plaqueMsgEl.textContent = cardData.msg;
  plaqueFromEl.textContent = cardData.from;
  rpJokeEl.innerHTML = `其实没有什么 ¥888，只是 <strong>${cardData.from}</strong> 派女仆奶龙与大清奥特曼传话：<br />${cardData.msg}<br />（顺便明天疯狂星期四记得 V 我 50 🍗）`;
  document.title = hasTwisted
    ? `CHENSHI · 给${cardData.to}的 3D 圣诞惊喜`
    : `CHENSHI · 给${cardData.to}的 2026 圣诞星光贺卡`;
}
renderCardText();

// Sound & 3D Scene
const sound = createSoundEngine();

function updateSoundButtonUI() {
  const on = sound.isEnabled();
  btnSound.setAttribute('aria-pressed', String(on));
  soundIconEl.textContent = on ? '🔊' : '🔇';
}

function spawnFloatingQuote(x, y, text, isBig = false) {
  const el = document.createElement('div');
  el.className = `merit-pop${isBig ? ' is-big' : ''}`;
  el.textContent = text;
  el.style.left = `${x}px`;
  el.style.top = `${y}px`;
  meritFxLayer.appendChild(el);
  setTimeout(() => el.remove(), 1120);
}

function addChaosScore(amount, x, y, text, isBig = false) {
  chaosScore += amount;
  meritCountEl.textContent = String(chaosScore);
  meritRankEl.textContent = getChaosRank(chaosScore);
  spawnFloatingQuote(x, y, text, isBig);
}

function pickHeroQuote(heroInfo) {
  const arr = heroInfo?.quotes || ['抽象值 +1'];
  return arr[Math.floor(Math.random() * arr.length)];
}

function updateCloneButtonUI(isClone, heroInfo) {
  btnClone.classList.toggle('is-on', isClone);
  btnClone.setAttribute('aria-pressed', String(isClone));
  cloneLabelEl.textContent = isClone ? `全树${heroInfo.short}` : '整树克隆';
}

const particleScene = createParticleScene(stageEl, {
  onHeroChange: (heroInfo) => {
    activeHeroNameEl.textContent = heroInfo.name;
    updateCloneButtonUI(particleScene.isCloneMode(), heroInfo);
  },
  onInspectChange: (inspecting) => {
    btnInspect.classList.toggle('is-on', inspecting);
    btnInspect.setAttribute('aria-pressed', String(inspecting));
    inspectLabelEl.textContent = inspecting ? '退回全树' : '近景鉴赏';
  },
  onTreeTap: (x, y, kind, heroInfo) => {
    if (kind === 'elegant' || !hasTwisted) {
      sound.playAuroraHarp();
      return;
    }
    if (kind === 'topper') {
      resetHeroPolling();
      sound.playWoodenFish(true);
      const quote = pickHeroQuote(heroInfo);
      addChaosScore(10, x, y, `👑 ${heroInfo.name}：${quote}`, true);
      showToast(`树顶 C 位已切换：${heroInfo.name}`);
      if (danmakuEnabled) {
        spawnDanmakuLine(`👑 ${heroInfo.name} 登顶：${quote}`);
      }
      return;
    }
    sound.playWoodenFish(false);
    const quote = pickHeroQuote(heroInfo);
    addChaosScore(1, x, y, `${heroInfo.short}：${quote}`, false);
  }
});

// Apply initial theme from URL
function selectTheme(themeKey, notify = false) {
  if (!COLOR_THEMES[themeKey]) return;
  cardData.theme = themeKey;
  particleScene.setTheme(themeKey);
  themeOrbs.forEach((orb) => {
    orb.classList.toggle('is-active', orb.dataset.theme === themeKey);
  });
  if (notify) {
    showToast(`已切换配色：${COLOR_THEMES[themeKey].name}`);
  }
}
selectTheme(cardData.theme, false);

function selectMode(modeKey, notify = false) {
  particleScene.setMode(modeKey, modeKey === 'firework' ? 4.2 : 2.8);
  modeButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.mode === modeKey);
  });
  if (notify) {
    showToast(`形态切换：${MODE_LABELS[modeKey] || modeKey}`);
  }
}

// =========================================================================
// Danmaku Engine (Default OFF, gentle density & compact size)
// =========================================================================
const MAX_ACTIVE_DANMAKU = 5;

function spawnDanmakuLine(customText = null) {
  if (!danmakuEnabled) return;
  if (danmakuLayer.childElementCount >= MAX_ACTIVE_DANMAKU) return;
  const el = document.createElement('div');
  el.className = 'danmaku-item';
  el.textContent = customText || DANMAKU_POOL[Math.floor(Math.random() * DANMAKU_POOL.length)];
  const topPct = 10 + Math.random() * 68;
  const dur = 7.2 + Math.random() * 3.8;
  const palette = ['#ff5cb8', '#00f0ff', '#ffe066', '#5cff9d', '#ffffff', '#ff944d'];
  el.style.top = `${topPct}%`;
  el.style.color = palette[Math.floor(Math.random() * palette.length)];
  el.style.setProperty('--dur', `${dur}s`);
  danmakuLayer.appendChild(el);
  setTimeout(() => el.remove(), dur * 1000 + 200);
}

function setDanmaku(next) {
  danmakuEnabled = Boolean(next);
  btnDanmaku.classList.toggle('is-on', danmakuEnabled);
  btnDanmaku.setAttribute('aria-pressed', String(danmakuEnabled));
  btnDanmaku.innerHTML = `<span>💬</span><span>弹幕 ${danmakuEnabled ? '开' : '关'}</span>`;

  if (danmakuTimer) {
    clearInterval(danmakuTimer);
    danmakuTimer = null;
  }

  if (danmakuEnabled) {
    spawnDanmakuLine(`欢迎 ${cardData.to}！12 位 3D 抽象全明星集结完毕！`);
    danmakuTimer = setInterval(() => {
      spawnDanmakuLine();
    }, 2600);
  } else {
    danmakuLayer.innerHTML = '';
  }
}

// =========================================================================
// STAGE 1 -> STAGE 2 Plot Twist!
// =========================================================================
function triggerPlotTwist() {
  if (hasTwisted) return;
  hasTwisted = true;

  sound.setEnabled(true);
  updateSoundButtonUI();
  sound.playPlotTwist();

  twistFlashEl.classList.remove('is-active');
  void twistFlashEl.offsetWidth;
  twistFlashEl.classList.add('is-active');

  document.body.classList.remove('phase-bait');
  baitPanel.hidden = true;
  chaosDock.hidden = false;
  meritPill.hidden = false;
  brandSubEl.textContent = 'NOËL · 2026 CHAOS';

  activeHeroNameEl.textContent = particleScene.getActiveHero().name;
  selectMode('meme', false);
  renderCardText();
  setDanmaku(false);
  resetHeroPolling();

  showToast('🤡 反转成功！树顶 C 位自动轮询中，点击「换C位」或树顶也可手动切换！');
}

btnTriggerTwist.addEventListener('click', triggerPlotTwist);

// =========================================================================
// Dock Controls
// =========================================================================
modeButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode;
    selectMode(mode, true);
    if (mode === 'elegant') {
      sound.playChime(880, 0, 0.08);
      sound.playChime(1174.66, 0.07, 0.07);
    } else {
      sound.playWoodenFish(false);
    }
  });
});

themeOrbs.forEach((orb) => {
  orb.addEventListener('click', () => {
    selectTheme(orb.dataset.theme, true);
    sound.playChime(659.25 + Math.random() * 260, 0, 0.06);
  });
});

btnSound.addEventListener('click', () => {
  const on = sound.toggle();
  updateSoundButtonUI();
  if (on && particleScene.isFrenzy()) {
    sound.startFrenzyBeat();
  }
  showToast(on ? '音效已开启 🔊' : '已静音 🔇');
});

// Cycle 12 Hero Apex Characters (manual click + resets auto-poll interval)
btnNextHero.addEventListener('click', () => {
  if (particleScene.getMode() === 'elegant') {
    selectMode('meme', false);
  }
  const hero = particleScene.nextHero();
  resetHeroPolling();
  sound.playWoodenFish(true);
  const quote = pickHeroQuote(hero);
  addChaosScore(10, window.innerWidth * 0.5, window.innerHeight * 0.24, `👑 ${hero.name}：${quote}`, true);
  showToast(`树顶 C 位切换：${hero.name}`);
  if (danmakuEnabled) {
    spawnDanmakuLine(`👑 ${hero.name} 闪亮登顶：${quote}`);
  }
});

// Toggle Close-up 360° Inspect Camera on Active Hero
btnInspect.addEventListener('click', () => {
  const next = !particleScene.isInspectMode();
  particleScene.setInspectMode(next);
  modeButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === particleScene.getMode()));
  sound.playChime(next ? 880 : 587.33, 0, 0.08);
  const hero = particleScene.getActiveHero();
  showToast(next ? `🔍 360° 近景鉴赏：${hero.name}（已暂停自动轮询，点「换C位」手动切换）` : '已退回 3D 圣诞树全景（恢复 C 位自动轮询）');
});

// Mobile dock collapse / expand handle
btnDockToggle.addEventListener('click', () => {
  const collapsed = chaosDock.classList.toggle('is-collapsed');
  btnDockToggle.setAttribute('aria-expanded', String(!collapsed));
  dockToggleLabel.textContent = collapsed ? '展开控制台 ▴' : '收起面板 ▾';
});

// Toggle Clone Army Mode (96 desktop / 60 mobile)
btnClone.addEventListener('click', () => {
  const next = !particleScene.isCloneMode();
  particleScene.setCloneMode(next);
  const hero = particleScene.getActiveHero();
  const count = particleScene.getSlotCount();
  if (next && particleScene.getMode() === 'elegant') {
    selectMode('meme', false);
  }
  // Keep mode button synced
  modeButtons.forEach((b) => b.classList.toggle('is-active', b.dataset.mode === particleScene.getMode()));
  updateCloneButtonUI(next, hero);
  sound.playPlotTwist();

  if (next) {
    addChaosScore(20, window.innerWidth * 0.5, window.innerHeight * 0.45, `👯 ${count} 只「${hero.name}」克隆军团集结！`, true);
    showToast(`已开启整树克隆：满树 ${count} 只 ${hero.name}！`);
    if (danmakuEnabled) {
      spawnDanmakuLine(`👯 警告！${count} 只 3D ${hero.name} 占领了圣诞树！`);
    }
  } else {
    showToast('已切回 12 位全明星混排模式');
  }
});

// Toggle Danmaku
btnDanmaku.addEventListener('click', () => {
  setDanmaku(!danmakuEnabled);
  showToast(danmakuEnabled ? '抽象弹幕已开启 💬' : '抽象弹幕已关闭');
});

// Toggle Frenzy Mode
btnFrenzy.addEventListener('click', () => {
  const next = !particleScene.isFrenzy();
  particleScene.setFrenzy(next);
  document.body.classList.toggle('is-frenzy', next);
  btnFrenzy.classList.toggle('is-on', next);
  btnFrenzy.setAttribute('aria-pressed', String(next));
  btnFrenzy.innerHTML = next ? '<span>🔥</span><span>正在发癫!</span>' : '<span>⚡</span><span>一键发癫</span>';

  if (next) {
    if (particleScene.getMode() === 'elegant') {
      selectMode('meme', false);
    }
    sound.startFrenzyBeat();
    if (danmakuEnabled) {
      spawnDanmakuLine('⚡⚡⚡ 发癫模式启动！12 位 3D 巨头全员起飞！');
    }
    showToast('⚡ 发癫涡轮已启动！精神状态彻底起飞！');
  } else {
    sound.stopFrenzyBeat();
    showToast('已恢复冷静（勉强）');
  }
});

// =========================================================================
// Runaway Fake ¥888 Red Packet Prank (safely reparented to document.body)
// =========================================================================
function dodgeRedPacket() {
  const taunt = DODGE_TAUNTS[Math.min(dodgeCount, DODGE_TAUNTS.length - 1)];
  dodgeCount++;
  sound.playDodgeBoing();

  if (btnRedpacket.parentElement !== document.body) {
    rpPlaceholder = document.createElement('span');
    rpPlaceholder.className = 'prank-btn prank-placeholder';
    rpPlaceholder.textContent = '红包逃跑中…';
    prankRowEl.insertBefore(rpPlaceholder, btnRedpacket);
    document.body.appendChild(btnRedpacket);
  }

  btnRedpacket.classList.add('is-escaped');
  redpacketLabel.textContent = taunt;

  const btnW = Math.min(188, window.innerWidth - 40);
  const padX = 16;
  const maxX = Math.max(padX + 12, window.innerWidth - btnW - padX);
  const hudBottom = meritPill && !meritPill.hidden
    ? meritPill.getBoundingClientRect().bottom + 14
    : 92;
  const dockTop = chaosDock && !chaosDock.hidden
    ? chaosDock.getBoundingClientRect().top - 64
    : window.innerHeight - 230;
  const minY = Math.max(88, hudBottom);
  const maxY = Math.max(minY + 36, dockTop);

  const nextX = padX + Math.random() * (maxX - padX);
  const nextY = minY + Math.random() * (maxY - minY);
  btnRedpacket.style.left = `${nextX}px`;
  btnRedpacket.style.top = `${nextY}px`;

  spawnFloatingQuote(Math.min(window.innerWidth - 70, Math.max(70, nextX + 75)), nextY - 14, taunt, false);
}

function resetRedPacketPosition() {
  btnRedpacket.classList.remove('is-escaped');
  btnRedpacket.style.left = '';
  btnRedpacket.style.top = '';
  redpacketLabel.textContent = '领 ¥888 红包';
  if (rpPlaceholder && rpPlaceholder.parentElement === prankRowEl) {
    prankRowEl.insertBefore(btnRedpacket, rpPlaceholder);
    rpPlaceholder.remove();
    rpPlaceholder = null;
  }
}

btnRedpacket.addEventListener('click', () => {
  if (dodgeCount < 4) {
    dodgeRedPacket();
    return;
  }
  dodgeCount = 0;
  resetRedPacketPosition();
  sound.playRedPacketReveal();
  rpModal.hidden = false;
});

function closeRpModal(grantBonus = false) {
  rpModal.hidden = true;
  if (grantBonus) {
    sound.playWoodenFish(true);
    addChaosScore(66, window.innerWidth * 0.5, window.innerHeight * 0.45, '接受整蛊 抽象值 +66!', true);
    if (danmakuEnabled) {
      spawnDanmakuLine(`🎉 ${cardData.to} 喜提 ¥0.00 精神巨款！`);
    }
  }
}

btnCloseRp.addEventListener('click', () => closeRpModal(false));
btnRpOk.addEventListener('click', () => closeRpModal(true));
rpModal.addEventListener('click', (e) => {
  if (e.target === rpModal) closeRpModal(false);
});

// =========================================================================
// Postcard Export Modal
// =========================================================================
let latestPostcardDataUrl = '';

btnPostcard.addEventListener('click', () => {
  const webglCanvas = particleScene.captureFrame();
  const themeInfo = COLOR_THEMES[particleScene.getTheme()];
  const modeKey = particleScene.getMode();
  const hero = particleScene.getActiveHero();
  latestPostcardDataUrl = generatePostcardDataURL(
    webglCanvas,
    { ...cardData, title: hasTwisted ? 'CHENSHI · 3D 抽象全明星 2026' : 'CHENSHI · NOËL 2026' },
    themeInfo,
    {
      modeLabel: particleScene.isCloneMode() ? `👯 全树克隆 · ${hero.name}` : MODE_LABELS[modeKey],
      heroName: hasTwisted ? hero.name : '',
      meritCount: chaosScore,
      meritRank: getChaosRank(chaosScore)
    }
  );
  postcardPreviewImg.src = latestPostcardDataUrl;
  postcardModal.hidden = false;
});

function closePostcardModal() {
  postcardModal.hidden = true;
}
btnClosePostcard.addEventListener('click', closePostcardModal);
btnClosePostcard2.addEventListener('click', closePostcardModal);
postcardModal.addEventListener('click', (e) => {
  if (e.target === postcardModal) closePostcardModal();
});

btnDownloadPostcard.addEventListener('click', () => {
  if (!latestPostcardDataUrl) return;
  const safeName = (cardData.to || 'friend').replace(/[^\w\u4e00-\u9fa5-]+/g, '-');
  downloadDataURL(latestPostcardDataUrl, `noel-3d-${safeName}-2026.png`);
  showToast('高清明信片 PNG 已开始下载 📸');
});

// Customize UI removed from public page (URL params ?to=&msg=&from=&theme= remain supported privately)

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!rpModal.hidden) closeRpModal(false);
    if (!postcardModal.hidden) closePostcardModal();
  }
});
