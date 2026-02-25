const feedEl = document.getElementById('feed');
const momentTemplate = document.getElementById('momentTemplate');
const composerModal = document.getElementById('composerModal');
const settingsModal = document.getElementById('settingsModal');
const momentText = document.getElementById('momentText');
const charCounter = document.getElementById('charCounter');
const postMomentBtn = document.getElementById('postMomentBtn');
const notificationBadge = document.getElementById('notificationBadge');
const newContentIndicator = document.getElementById('newContentIndicator');
const activeUsersEl = document.getElementById('activeUsers');
const onlineCountEl = document.getElementById('onlineCount');
const connectionStateEl = document.getElementById('connectionState');
const settingsGrid = document.getElementById('settingsGrid');
const miniBrowserPanel = document.getElementById('miniBrowserPanel');

const storageKey = 'pulse-settings-v1';
const messageKey = 'pulse-moments-v1';

const defaultSettings = {
  compactLayout: false,
  showTimestamps: true,
  showUserList: true,
  autoScroll: true,
  soundNotifications: false,
  messageAnimations: true,
  reducedMotion: false,
  mediaPreviews: true,
  lowDataMode: false,
  sideMiniBrowser: true,
};

let settings = loadSettings();
let moments = loadMoments();
let notifications = 0;
let reconnectTick = 0;

const activeUsers = [
  { name: 'Maya', status: 'online' },
  { name: 'Jordan', status: 'online' },
  { name: 'Sam', status: 'away' },
  { name: 'Riley', status: 'online' },
];

function loadSettings() {
  const saved = localStorage.getItem(storageKey);
  if (!saved) return { ...defaultSettings };
  const parsed = JSON.parse(saved);
  return { ...defaultSettings, ...parsed };
}

function saveSettings() {
  localStorage.setItem(storageKey, JSON.stringify(settings));
}

function loadMoments() {
  const saved = localStorage.getItem(messageKey);
  if (saved) return JSON.parse(saved);

  return [
    {
      id: crypto.randomUUID(),
      user: { name: 'PULSE Team', handle: '@pulse', avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120' },
      text: 'Welcome to PULSE. Chronology is truth. Post your first moment.',
      pulses: 18,
      pulsed: false,
      timestamp: Date.now() - 20 * 60 * 1000,
    },
  ];
}

function persistMoments() {
  const trimmed = moments.slice(0, 100);
  moments = trimmed;
  localStorage.setItem(messageKey, JSON.stringify(trimmed));
}

function renderMoments() {
  feedEl.innerHTML = '';

  moments
    .sort((a, b) => b.timestamp - a.timestamp)
    .forEach((moment) => {
      const node = momentTemplate.content.cloneNode(true);
      node.querySelector('.avatar').src = moment.user.avatar;
      node.querySelector('.display').textContent = moment.user.name;
      node.querySelector('.meta').textContent = `${moment.user.handle} · ${timeAgo(moment.timestamp)}`;
      node.querySelector('.moment-text').textContent = moment.text;
      node.querySelector('.stamp').textContent = new Date(moment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const pulseBtn = node.querySelector('.pulse-btn');
      const pulseCount = pulseBtn.querySelector('span');
      pulseCount.textContent = moment.pulses;
      if (moment.pulsed) pulseBtn.classList.add('pulsed');

      pulseBtn.addEventListener('click', () => {
        moment.pulsed = !moment.pulsed;
        moment.pulses += moment.pulsed ? 1 : -1;
        notifications += moment.pulsed ? 1 : 0;
        pulseCount.textContent = moment.pulses;
        pulseBtn.classList.toggle('pulsed', moment.pulsed);
        notificationBadge.textContent = String(notifications);
        persistMoments();
      });

      node.querySelector('.copy-btn').addEventListener('click', async () => {
        await navigator.clipboard.writeText(moment.text);
      });

      node.querySelector('.reply-btn').addEventListener('click', () => {
        momentText.value = `@${moment.user.handle.replace('@', '')} `;
        charCounter.textContent = `${momentText.value.length} / 500`;
        composerModal.showModal();
      });

      feedEl.appendChild(node);
    });
}

function renderUsers() {
  activeUsersEl.innerHTML = '';
  activeUsers.forEach((user) => {
    const li = document.createElement('li');
    li.textContent = user.name;
    const marker = document.createElement('span');
    marker.textContent = user.status;
    li.appendChild(marker);
    activeUsersEl.appendChild(li);
  });
  onlineCountEl.textContent = String(activeUsers.filter((u) => u.status === 'online').length);
}

function timeAgo(ms) {
  const sec = Math.floor((Date.now() - ms) / 1000);
  if (sec < 60) return `${sec}s`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

function applySettings() {
  document.body.classList.toggle('compact', settings.compactLayout);
  document.body.classList.toggle('hide-timestamps', !settings.showTimestamps);
  document.body.classList.toggle('hide-user-list', !settings.showUserList);
  document.body.classList.toggle('reduced-motion', settings.reducedMotion || !settings.messageAnimations);
  document.body.classList.toggle('low-data', settings.lowDataMode || !settings.mediaPreviews);
  miniBrowserPanel.style.display = settings.sideMiniBrowser ? 'block' : 'none';
}

function renderSettings() {
  settingsGrid.innerHTML = '';
  const entries = [
    ['compactLayout', 'Compact layout'],
    ['showTimestamps', 'Show timestamps'],
    ['showUserList', 'Show active user list'],
    ['autoScroll', 'Auto-scroll on new moments'],
    ['soundNotifications', 'Sound notifications'],
    ['messageAnimations', 'Message animations'],
    ['reducedMotion', 'Reduced motion'],
    ['mediaPreviews', 'Media previews'],
    ['lowDataMode', 'Low data mode'],
    ['sideMiniBrowser', 'Enable side mini browser'],
  ];

  entries.forEach(([key, label]) => {
    const row = document.createElement('label');
    row.className = 'toggle';
    row.innerHTML = `<span>${label}</span><input type="checkbox" ${settings[key] ? 'checked' : ''} />`;
    row.querySelector('input').addEventListener('change', (e) => {
      settings[key] = e.target.checked;
      saveSettings();
      applySettings();
    });
    settingsGrid.appendChild(row);
  });
}

function postMoment(text) {
  moments.unshift({
    id: crypto.randomUUID(),
    user: { name: 'Alex Carter', handle: '@alexc', avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120' },
    text,
    pulses: 0,
    pulsed: false,
    timestamp: Date.now(),
  });
  persistMoments();
  renderMoments();

  newContentIndicator.hidden = false;
  newContentIndicator.textContent = '1 new moment';
  if (settings.autoScroll) window.scrollTo({ top: 0, behavior: settings.reducedMotion ? 'auto' : 'smooth' });
}

function simulateConnectionState() {
  setInterval(() => {
    reconnectTick += 1;
    const cycle = reconnectTick % 8;

    if (cycle === 0) {
      connectionStateEl.textContent = 'Reconnecting…';
      connectionStateEl.style.color = '#f59e0b';
    } else if (cycle === 1) {
      connectionStateEl.textContent = 'Connected';
      connectionStateEl.style.color = '#00d4aa';
    }
  }, 8000);
}

function setupEvents() {
  const openComposer = () => composerModal.showModal();
  document.getElementById('createMomentOpen').addEventListener('click', openComposer);
  document.getElementById('createMomentInline').addEventListener('click', openComposer);
  document.getElementById('createMomentMobile').addEventListener('click', openComposer);

  momentText.addEventListener('input', () => {
    charCounter.textContent = `${momentText.value.length} / 500`;
  });

  postMomentBtn.addEventListener('click', (e) => {
    e.preventDefault();
    const text = momentText.value.trim();
    if (!text) return;
    postMoment(text);
    momentText.value = '';
    charCounter.textContent = '0 / 500';
    composerModal.close();
  });

  const openSettings = () => settingsModal.showModal();
  document.getElementById('settingsBtn').addEventListener('click', openSettings);
  document.getElementById('openSettingsBtn').addEventListener('click', openSettings);

  document.getElementById('toggleBrowser').addEventListener('click', () => {
    const frame = document.getElementById('browserFrame');
    frame.style.display = frame.style.display === 'none' ? 'block' : 'none';
  });

  document.getElementById('loadBrowserUrl').addEventListener('click', () => {
    const input = document.getElementById('browserUrl');
    const url = input.value.trim();
    if (!url) return;
    const target = url.startsWith('http') ? url : `https://${url}`;
    document.getElementById('browserFrame').src = target;
  });

  newContentIndicator.addEventListener('click', () => {
    newContentIndicator.hidden = true;
  });

  window.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      document.querySelector('.search')?.focus();
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'n') {
      event.preventDefault();
      openComposer();
    }
  });
}

applySettings();
renderSettings();
renderMoments();
renderUsers();
simulateConnectionState();
setupEvents();
