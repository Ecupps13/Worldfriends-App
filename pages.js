let tab = 'home';

let srv = JSON.parse(localStorage.getItem('wf_srv')) || {
  state: 'offline',
  hopped: false,
  mcUser: '',
  email: '',
  password: '',
  provider: '',
  mfaEnabled: false,
  mfaRemembered: false,
  isAdmin: true,
  session: 'Friday Nether Raid @ 7PM'
};

let edition = 'java';
let showUploadModal = false;

let items = JSON.parse(localStorage.getItem('wf_items')) || [
  { id: 1, edition: 'java', title: 'Crew SMP World', category: 'world', ver: '1.21.4', loader: 'none', desc: 'Starter base and nether hub.' },
  { id: 2, edition: 'java', title: 'Better Torches', category: 'mod', ver: '1.21.4', loader: 'fabric', desc: 'Handheld lighting for caves.' },
  { id: 3, edition: 'bedrock', title: 'Clear Glass', category: 'pack', ver: '1.21', loader: 'none', desc: 'Clean connected glass.' }
];

let wfPosts = JSON.parse(localStorage.getItem('wf_posts')) || [
  {
    id: 1,
    author: 'AlexBuilder',
    body: 'Finished the starter base roof and planted the first wheat farm!',
    mediaUrl: '',
    createdAt: '2h ago',
    comments: [{ id: 101, author: 'CreeperHunter', text: 'Looks clean!' }]
  }
];

const WF_CHANNELS = [
  { id: 'general', topic: 'Main squad chat & server talk' },
  { id: 'builds', topic: 'Base ideas, redstone & screenshots' },
  { id: 'trading', topic: 'Diamond trades, gear & raids' }
];

let chatChannel = 'general';
let chatShowDms = false;
let chatDmPartner = 'CreeperHunter';
let chatBridgeOpen = false;
let chatBridgeKey = localStorage.getItem('wf_bridge_key') || '';

let chatChannelMsgs = JSON.parse(localStorage.getItem('wf_chat_channels')) || {
  general: [{ id: 1, sender: 'AlexBuilder', text: 'Server is ready for tonight—who is hopping on?', time: '11:05 AM' }],
  builds: [{ id: 3, sender: 'RedstoneNova', text: 'Working on an auto-sorter near the storage room.', time: '10:42 AM' }],
  trading: [{ id: 4, sender: 'AlexBuilder', text: 'Trading Mending books for 12 emeralds each.', time: 'Yesterday' }]
};

let chatDmMsgs = JSON.parse(localStorage.getItem('wf_chat_dms')) || {
  CreeperHunter: [{ id: 11, sender: 'CreeperHunter', text: 'Want to scout the Nether fortress later?', time: '10:50 AM' }],
  RedstoneNova: [{ id: 12, sender: 'RedstoneNova', text: 'Check out the hopper clock by the farm!', time: 'Yesterday' }]
};

let wfStats = JSON.parse(localStorage.getItem('wf_stats')) || {
  sessions: 14,
  players: [
    { name: 'AlexBuilder', logins: 19, isOp: true },
    { name: 'CreeperHunter', logins: 15, isOp: false },
    { name: 'RedstoneNova', logins: 11, isOp: false }
  ]
};

let wfMembers = JSON.parse(localStorage.getItem('wf_members')) || [
  { id: 1, minecraft_username: 'AlexBuilder', display_name: 'Spawn Architect', is_op: true },
  { id: 2, minecraft_username: 'CreeperHunter', display_name: 'Nether Scout', is_op: false },
  { id: 3, minecraft_username: 'RedstoneNova', display_name: 'Farm Engineer', is_op: false }
];

let memberProfileId = null;
let wfConsentDecision = localStorage.getItem('wf_oauth_consent') || '';
let consentSubmitting = false, consentError = '', consentReconnect = '';
let consentInfo = {
  client_name: 'JuiceMind MCP Client',
  app_name: 'WorldFriends',
  tools: [
    { name: 'server_status', title: 'Server Status', description: 'Check SMP online state and connection info.' },
    { name: 'community_feed', title: 'Community Feed', description: 'Read and post squad updates and comments.' },
    { name: 'play_stats', title: 'Play Stats', description: 'View session counts and player login rankings.' }
  ]
};

let showMfaView = false, mfaStep = 'confirm', mfaProviderLabel = '', mfaCodeInput = '654321', mfaRememberDevice = true, mfaError = '', mfaNotice = '';
let loginFlash = '', loginError = '', creeperBoom = false;
let showForgotView = false, forgotEmail = '', forgotSent = false;
let showResetView = false, resetError = '', resetTokenActive = 'local-reset-token';
let showRegisterView = false, regEmail = '', regPassword = '', regShowOtp = false, regOtpCode = '', regError = '', regNotice = '';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const saveSrv = () => { localStorage.setItem('wf_srv', JSON.stringify(srv)); render(); };
const saveItems = () => { localStorage.setItem('wf_items', JSON.stringify(items)); render(); };
const savePosts = () => { localStorage.setItem('wf_posts', JSON.stringify(wfPosts)); render(); };
const saveChat = () => {
  localStorage.setItem('wf_chat_channels', JSON.stringify(chatChannelMsgs));
  localStorage.setItem('wf_chat_dms', JSON.stringify(chatDmMsgs));
  render();
};
const saveStats = () => { localStorage.setItem('wf_stats', JSON.stringify(wfStats)); render(); };
const saveMembers = () => { localStorage.setItem('wf_members', JSON.stringify(wfMembers)); render(); };

function startServer() {
  srv.state = 'starting';
  saveSrv();
  setTimeout(() => {
    srv.state = 'online';
    saveSrv();
  }, 4000);
}

function toggleHop() {
  srv.hopped = !srv.hopped;
  saveSrv();
}

function joinCrew() {
  const n = document.getElementById('mc-name')?.value.trim();
  if (!n) return;
  srv.mcUser = n;
  saveSrv();
}

function renderHome() {
  const statusLabel = srv.state === 'online' ? 'Online' : srv.state === 'starting' ? 'Starting...' : 'Offline';
  return `
    <div class="header">
      <div>
        <h1>WorldFriends</h1>
        <p class="subtitle">Minecraft SMP Hub</p>
      </div>
      <span class="tag">${esc(statusLabel)}</span>
    </div>

    <div class="card">
      <p class="subtitle">Java Address: <strong>WorldFriends-SMP.aternos.me</strong></p>
      <p class="subtitle">Bedrock Port: <strong>19132</strong></p>
      <div class="row" style="margin-top:10px;gap:8px;">
        <button type="button" class="btn btn-green" onclick="startServer()">Start Server</button>
        <button type="button" class="btn btn-dark" onclick="toggleHop()">${srv.hopped ? 'Hopped In ✓' : 'Hop On'}</button>
      </div>
    </div>

    <div class="card">
      <strong>Next Session</strong>
      <p class="subtitle" style="margin-top:4px;">${esc(srv.session || 'Friday Nether Raid @ 7PM')}</p>
    </div>

    <div class="card">
      <strong>Crew Profile</strong>
      <p class="subtitle" style="margin-top:4px;">Current player: <strong>${esc(srv.mcUser || 'Not joined yet')}</strong></p>
      <div class="row" style="margin-top:8px;gap:8px;">
        <input id="mc-name" type="text" placeholder="Enter Minecraft username" value="${esc(srv.mcUser)}" />
        <button type="button" class="btn btn-green" onclick="joinCrew()">Join Crew</button>
      </div>
    </div>
  `;
}

function addContent() {
  const title = document.getElementById('up-title')?.value.trim();
  const category = document.getElementById('up-cat')?.value || 'mod';
  const ver = document.getElementById('up-ver')?.value.trim() || '1.21.4';
  const loader = document.getElementById('up-loader')?.value.trim() || 'none';
  const desc = document.getElementById('up-desc')?.value.trim() || '';
  if (!title) return;

  items.unshift({
    id: Date.now(),
    edition,
    title,
    category,
    ver,
    loader,
    desc
  });
  showUploadModal = false;
  saveItems();
}

function renderContent() {
  const filtered = items.filter((item) => item.edition === edition);
  return `
    <div class="header">
      <div>
        <h1>Content</h1>
        <p class="subtitle">Worlds, mods, packs & skins</p>
      </div>
      <div class="row" style="gap:8px;">
        <button type="button" class="btn ${edition === 'java' ? 'btn-green' : 'btn-dark'}" onclick="edition='java';render()">Java</button>
        <button type="button" class="btn ${edition === 'bedrock' ? 'btn-green' : 'btn-dark'}" onclick="edition='bedrock';render()">Bedrock</button>
        <button type="button" class="btn btn-green" onclick="showUploadModal=!showUploadModal;render()">+ Upload</button>
      </div>
    </div>

    ${showUploadModal ? `
      <div class="card">
        <strong>Upload Content (${esc(edition)})</strong>
        <div style="display:grid;gap:8px;margin-top:8px;">
          <input id="up-title" type="text" placeholder="Title" />
          <select id="up-cat">
            <option value="mod">mod</option>
            <option value="pack">pack</option>
            <option value="skin">skin</option>
            <option value="world">world</option>
          </select>
          <input id="up-ver" type="text" placeholder="Version (e.g. 1.21.4)" value="1.21.4" />
          <input id="up-loader" type="text" placeholder="Loader (e.g. fabric, none)" value="none" />
          <input id="up-desc" type="text" placeholder="Description" />
          <div class="row" style="gap:8px;">
            <button type="button" class="btn btn-green" onclick="addContent()">Save</button>
            <button type="button" class="btn btn-dark" onclick="showUploadModal=false;render()">Cancel</button>
          </div>
        </div>
      </div>
    ` : ''}

    ${filtered.length === 0 ? `
      <div class="card"><p class="subtitle">No ${esc(edition)} items yet.</p></div>
    ` : filtered.map((item) => `
      <div class="card">
        <div class="row" style="justify-content:space-between;">
          <strong>${esc(item.title)}</strong>
          <span class="tag">${esc(item.category)} · ${esc(item.ver)}</span>
        </div>
        <p class="subtitle" style="margin-top:6px;">${esc(item.desc)}</p>
      </div>
    `).join('')}
  `;
}

function addPost() {
  const body = document.getElementById('post-body')?.value.trim();
  const mediaUrl = document.getElementById('post-media')?.value.trim() || '';
  if (!body) return;

  wfPosts.unshift({
    id: Date.now(),
    author: (srv.mcUser || 'CrewPlayer').trim(),
    body,
    mediaUrl,
    createdAt: 'Just now',
    comments: []
  });
  savePosts();
}

function deletePost(postId) {
  wfPosts = wfPosts.filter((p) => p.id !== postId);
  savePosts();
}

function addComment(postId) {
  const input = document.getElementById('comment-input-' + postId);
  const text = input?.value.trim();
  if (!text) return;
  const post = wfPosts.find((p) => p.id === postId);
  if (!post) return;
  post.comments = post.comments || [];
  post.comments.push({
    id: Date.now(),
    author: (srv.mcUser || 'CrewPlayer').trim(),
    text
  });
  savePosts();
}

function renderFeed() {
  return `
    <div class="header">
      <div>
        <h1>Community Feed</h1>
        <p class="subtitle">Photos, builds & squad updates</p>
      </div>
    </div>

    <div class="card">
      <strong>New Post</strong>
      <div style="display:grid;gap:8px;margin-top:8px;">
        <input id="post-body" type="text" placeholder="Share an update with the crew..." />
        <input id="post-media" type="text" placeholder="Optional image/video URL" />
        <button type="button" class="btn btn-green" onclick="addPost()">Post</button>
      </div>
    </div>

    ${wfPosts.map((post) => `
      <div class="card">
        <div class="row" style="justify-content:space-between;">
          <strong>${esc(post.author)}</strong>
          <span class="subtitle">${esc(post.createdAt || '')}</span>
        </div>
        <p style="margin-top:8px;">${esc(post.body)}</p>
        ${post.mediaUrl ? `<p class="subtitle" style="margin-top:6px;">Media: ${esc(post.mediaUrl)}</p>` : ''}
        <div class="row" style="margin-top:8px;justify-content:flex-end;">
          <button type="button" class="btn btn-dark" onclick="deletePost(${post.id})">Delete</button>
        </div>

        <div style="margin-top:10px;border-top:1px solid #1e293b;padding-top:8px;">
          ${(post.comments || []).map((c) => `
            <p class="subtitle" style="margin:4px 0;"><strong>${esc(c.author)}:</strong> ${esc(c.text)}</p>
          `).join('')}
          <div class="row" style="margin-top:8px;gap:6px;">
            <input id="comment-input-${post.id}" type="text" placeholder="Add a comment..." />
            <button type="button" class="btn btn-dark" onclick="addComment(${post.id})">Reply</button>
          </div>
        </div>
      </div>
    `).join('')}
  `;
}

function sendChatMessage() {
  const input = document.getElementById('chat-msg-input');
  const text = input?.value.trim();
  if (!text) return;
  const sender = (srv.mcUser || 'CrewPlayer').trim();
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (chatShowDms) {
    chatDmMsgs[chatDmPartner] = chatDmMsgs[chatDmPartner] || [];
    chatDmMsgs[chatDmPartner].push({ id: Date.now(), sender, text, time });
  } else {
    chatChannelMsgs[chatChannel] = chatChannelMsgs[chatChannel] || [];
    chatChannelMsgs[chatChannel].push({ id: Date.now(), sender, text, time });
  }
  saveChat();
}

function saveBridgeKey() {
  const val = document.getElementById('bridge-key-input')?.value.trim() || '';
  chatBridgeKey = val;
  localStorage.setItem('wf_bridge_key', chatBridgeKey);
  chatBridgeOpen = false;
  render();
}

function renderChat() {
  const activeChannel = WF_CHANNELS.find((c) => c.id === chatChannel) || WF_CHANNELS[0];
  const msgs = chatShowDms ? (chatDmMsgs[chatDmPartner] || []) : (chatChannelMsgs[chatChannel] || []);

  return `
    <div class="header">
      <div>
        <h1>${chatShowDms ? 'Direct Messages' : '#' + esc(activeChannel.id)}</h1>
        <p class="subtitle">${chatShowDms ? 'Chatting with ' + esc(chatDmPartner) : esc(activeChannel.topic)}</p>
      </div>
      <button type="button" class="btn btn-dark" onclick="chatBridgeOpen=!chatBridgeOpen;render()">Bridge Key</button>
    </div>

    <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:12px;">
      ${WF_CHANNELS.map((c) => `
        <button type="button" class="btn ${!chatShowDms && chatChannel === c.id ? 'btn-green' : 'btn-dark'}" onclick="chatShowDms=false;chatChannel='${c.id}';render()">#${esc(c.id)}</button>
      `).join('')}
      <button type="button" class="btn ${chatShowDms ? 'btn-green' : 'btn-dark'}" onclick="chatShowDms=true;render()">DMs</button>
    </div>

    ${chatShowDms ? `
      <div class="row" style="gap:6px;margin-bottom:12px;">
        ${['CreeperHunter', 'RedstoneNova'].map((partner) => `
          <button type="button" class="btn ${chatDmPartner === partner ? 'btn-green' : 'btn-dark'}" onclick="chatDmPartner='${partner}';render()">${esc(partner)}</button>
        `).join('')}
      </div>
    ` : ''}

    ${chatBridgeOpen ? `
      <div class="card">
        <strong>OP Bridge Key</strong>
        <div class="row" style="margin-top:8px;gap:8px;">
          <input id="bridge-key-input" type="text" placeholder="Enter bridge key" value="${esc(chatBridgeKey)}" />
          <button type="button" class="btn btn-green" onclick="saveBridgeKey()">Save</button>
        </div>
      </div>
    ` : ''}

    <div class="card">
      ${msgs.length === 0 ? `<p class="subtitle">No messages yet.</p>` : msgs.map((m) => `
        <div style="margin-bottom:8px;">
          <strong>${esc(m.sender)}</strong> <span class="subtitle">${esc(m.time || '')}</span>
          <div>${esc(m.text)}</div>
        </div>
      `).join('')}
      <div class="row" style="margin-top:10px;gap:8px;">
        <input id="chat-msg-input" type="text" placeholder="Type a message..." />
        <button type="button" class="btn btn-green" onclick="sendChatMessage()">Send</button>
      </div>
    </div>
  `;
}

function renderMembers() {
  if (memberProfileId !== null) {
    const m = wfMembers.find((x) => x.id === memberProfileId);
    if (m) {
      return `
        <div class="header">
          <div>
            <h1>${esc(m.minecraft_username)}</h1>
            <p class="subtitle">${esc(m.display_name || 'Member')}</p>
          </div>
          <button type="button" class="btn btn-dark" onclick="memberProfileId=null;render()">Back</button>
        </div>
        <div class="card">
          <p><strong>Username:</strong> ${esc(m.minecraft_username)}</p>
          <p><strong>Role:</strong> ${m.is_op ? 'Server OP' : 'Crew Member'}</p>
        </div>
      `;
    }
  }

  return `
    <div class="header">
      <div>
        <h1>Members</h1>
        <p class="subtitle">WorldFriends-SMP crew</p>
      </div>
    </div>
    ${wfMembers.map((m) => `
      <div class="card row" style="justify-content:space-between;">
        <div>
          <strong>${esc(m.minecraft_username)}</strong>
          ${m.is_op ? '<span class="tag" style="margin-left:6px;">OP</span>' : ''}
          <p class="subtitle" style="margin-top:4px;">${esc(m.display_name || '')}</p>
        </div>
        <button type="button" class="btn btn-dark" onclick="memberProfileId=${m.id};render()">Profile</button>
      </div>
    `).join('')}
  `;
}

function recordPlayerLogin() {
  const name = (srv.mcUser || 'CrewPlayer').trim();
  if (!name) return;
  const ex = wfStats.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
  if (ex) ex.logins += 1;
  else wfStats.players.push({ name, logins: 1, isOp: false });
  saveStats();
}

function renderStats() {
  const sorted = [...(wfStats.players || [])]
    .filter((p) => (p.logins || 0) > 0)
    .sort((a, b) => b.logins - a.logins || a.name.localeCompare(b.name));
  const total = sorted.reduce((s, p) => s + p.logins, 0);
  const top = sorted[0]?.logins || 0;
  const medals = ['#fbbf24', '#cbd5e1', '#b45309'];

  return `
    <div class="header">
      <div>
        <h1>Play Stats</h1>
        <p class="subtitle">Server attendance</p>
      </div>
      <div class="row" style="gap:8px;">
        <button type="button" class="btn btn-dark" onclick="wfStats.sessions=(wfStats.sessions||0)+1;saveStats()">+ Session</button>
        <button type="button" class="btn btn-green" onclick="recordPlayerLogin()">+ Log Login</button>
      </div>
    </div>

    <div class="grid" style="grid-template-columns:repeat(3,1fr);margin-bottom:14px;gap:8px;">
      <div class="card">
        <p class="subtitle">Sessions</p>
        <p style="font-size:1.4rem;font-weight:800;margin:4px 0 0;">${wfStats.sessions || 0}</p>
      </div>
      <div class="card">
        <p class="subtitle">Logins</p>
        <p style="font-size:1.4rem;font-weight:800;margin:4px 0 0;">${total}</p>
      </div>
      <div class="card">
        <p class="subtitle">Most active</p>
        <p style="font-size:1.4rem;font-weight:800;margin:4px 0 0;">${top > 0 ? esc(sorted[0].name) : '—'}</p>
      </div>
    </div>

    <div class="card">
      <strong>Leaderboard</strong>
      ${sorted.map((row, i) => {
        const share = total ? Math.round((row.logins / total) * 100) : 0;
        const width = top ? Math.max(Math.round((row.logins / top) * 100), 2) : 0;
        return `
          <div style="margin-top:12px;">
            <div class="row" style="font-size:0.88rem;justify-content:space-between;">
              <div class="row" style="gap:8px;">
                <span style="font-weight:800;color:${medals[i] || '#94a3b8'};">${i + 1}</span>
                <strong>${esc(row.name)}</strong>
                ${row.isOp ? '<span class="tag">OP</span>' : ''}
              </div>
              <span class="subtitle">${row.logins} logins · ${share}%</span>
            </div>
            <div style="height:8px;background:#0f172a;border-radius:999px;overflow:hidden;margin-top:6px;">
              <div style="height:100%;width:${width}%;background:#10b981;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function render() {
  const view = document.getElementById('view');
  if (!view) return;

  let html = '';
  if (tab === 'home') html = renderHome();
  else if (tab === 'content') html = renderContent();
  else if (tab === 'feed') html = renderFeed();
  else if (tab === 'chat') html = renderChat();
  else if (tab === 'members') html = renderMembers();
  else if (tab === 'stats') html = renderStats();
  else if (typeof renderExtras === 'function') {
    html = renderExtras(tab) || '';
  }

  if (!html) {
    html = `<div class="card"><strong>${esc(tab)}</strong><p class="subtitle" style="margin-top:6px;">View ready.</p></div>`;
  }

  view.innerHTML = html;
}

function go(next) {
  tab = next;
  loginError = '';
  loginFlash = '';
  resetError = '';
  regError = '';
  regNotice = '';
  mfaError = '';
  mfaNotice = '';
  consentError = '';
  consentReconnect = '';
  memberProfileId = null;
  showForgotView = false;
  forgotSent = false;
  showResetView = false;
  showRegisterView = false;
  showMfaView = false;
  regShowOtp = false;
  chatBridgeOpen = false;
  showUploadModal = false;

  document.querySelectorAll('.nav button').forEach((b) => b.classList.remove('active'));
  document.getElementById('tab-' + next)?.classList.add('active');
  render();
}

render();