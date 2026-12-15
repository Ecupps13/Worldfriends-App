let wfLogs = [
  '[11:02:14] [Server thread/INFO]: Starting minecraft server version 1.21.4',
  '[11:02:19] [Server thread/INFO]: Preparing level "WorldFriends_SMP"',
  '[11:02:25] [Server thread/INFO]: Done (6.12s)! For help, type "help"',
  '[11:04:10] [Server thread/INFO]: AlexBuilder joined the game',
  '[11:08:42] [Server thread/INFO]: CreeperHunter earned [We Need to Go Deeper]'
];

let wfGoals = JSON.parse(localStorage.getItem('wf_goals')) || [
  { id: 1, title: 'Build Spawn Trading Hall', progress: 100, done: true },
  { id: 2, title: 'Link All Bases via Nether Ice Highway', progress: 65, done: false },
  { id: 3, title: 'Defeat the Ender Dragon Together', progress: 100, done: true },
  { id: 4, title: 'Collect All 16 Wool Colors for Beacon Plaza', progress: 40, done: false }
];

let wfPlayers = JSON.parse(localStorage.getItem('wf_players')) || [
  { name: 'AlexBuilder', sessions: 14, chats: 128, hours: 32, op: true, banned: false },
  { name: 'CreeperHunter', sessions: 12, chats: 95, hours: 27, op: false, banned: false },
  { name: 'RedstoneNova', sessions: 9, chats: 74, hours: 19, op: false, banned: false }
];

let wfPins = JSON.parse(localStorage.getItem('wf_pins')) || [
  { id: 1, name: 'Spawn Town & Portal', dim: 'Overworld', coords: 'X: 0, Y: 72, Z: 0', note: 'Main community hub' },
  { id: 2, name: 'Blaze Farm Fortress', dim: 'Nether', coords: 'X: -140, Y: 64, Z: 88', note: 'Follow blue ice tunnel' },
  { id: 3, name: 'End Stronghold', dim: 'Overworld', coords: 'X: 1240, Y: 34, Z: -890', note: 'Portal room lit' }
];

function renderExtras(tab) {
  if (tab === 'logs') {
    return `
      <div class="header">
        <div><h1>Server Logs</h1><p class="subtitle">Read-only Aternos console feed (OP view)</p></div>
        <button class="btn btn-dark" onclick="wfLogs.push('['+new Date().toLocaleTimeString()+'] [Server thread/INFO]: Ping OK (20.0 TPS)');render()">Refresh</button>
      </div>
      <div class="card" style="background:#050811;font-family:monospace;font-size:0.8rem;line-height:1.6;color:#a7f3d0;">
        ${wfLogs.map(l => `<div>${l}</div>`).join('')}
      </div>`;
  }

  if (tab === 'achievements') {
    return `
      <div class="header"><div><h1>Achievement Tracker</h1><p class="subtitle">Shared community goals & server milestones</p></div></div>
      ${wfGoals.map((g, i) => `
        <div class="card">
          <div class="row">
            <strong>${g.done ? '🏆' : '🎯'} ${g.title}</strong>
            <button class="btn ${g.done ? 'btn-green' : 'btn-dark'}" onclick="toggleGoal(${i})">${g.done ? 'Completed' : g.progress + '%'}</button>
          </div>
          <div style="background:#0f172a;height:8px;border-radius:99px;margin-top:10px;overflow:hidden;">
            <div style="background:#10b981;height:100%;width:${g.done ? 100 : g.progress}%;"></div>
          </div>
        </div>`).join('')}`;
  }

  if (tab === 'leaderboard') {
    const ranked = [...wfPlayers].sort((a, b) => (b.hours + b.sessions) - (a.hours + a.sessions));
    return `
      <div class="header"><div><h1>Player Leaderboard</h1><p class="subtitle">Ranked by attendance, chat activity & playtime</p></div></div>
      ${ranked.map((p, idx) => `
        <div class="card row">
          <div><strong>#${idx + 1} ${p.name}</strong> ${p.op ? '<span class="tag">OP</span>' : ''}</div>
          <span class="subtitle">${p.sessions} sessions • ${p.chats} msgs • ${p.hours}h</span>
        </div>`).join('')}`;
  }

  if (tab === 'admin') {
    return `
      <div class="header"><div><h1>Admin Dashboard</h1><p class="subtitle">Permissions, moderation & access logs</p></div></div>
      <div class="card">
        <strong>Member Permissions & Moderation</strong>
        ${wfPlayers.map((p, i) => `
          <div class="row" style="margin-top:10px;padding-top:10px;border-top:1px solid #334155;">
            <span>${p.name} ${p.banned ? '<span class="pill off">Muted</span>' : ''}</span>
            <div class="row">
              <button class="btn ${p.op ? 'btn-green' : 'btn-dark'}" onclick="toggleOp(${i})">${p.op ? 'OP: ON' : 'OP: OFF'}</button>
              <button class="btn btn-dark" onclick="toggleBan(${i})">${p.banned ? 'Unmute' : 'Mute'}</button>
            </div>
          </div>`).join('')}
      </div>
      <div class="card">
        <strong>Recent Access Logs</strong>
        <p class="subtitle" style="margin-top:6px;">• AlexBuilder started server (Today, 11:02 AM)<br>• CreeperHunter uploaded world backup (Yesterday)</p>
      </div>`;
  }

  if (tab === 'map') {
    return `
      <div class="header"><div><h1>Server Map</h1><p class="subtitle">World landmarks & coordinates</p></div></div>
      <div class="card">
        <div class="row">
          <input id="pin-name" placeholder="Landmark name" style="flex:1" />
          <input id="pin-coords" placeholder="X, Y, Z" style="flex:1" />
          <button class="btn btn-green" onclick="addPin()">+ Pin</button>
        </div>
      </div>
      <div class="grid">
        ${wfPins.map(p => `
          <div class="card">
            <span class="tag">${p.dim}</span>
            <h3 style="margin:8px 0 4px;">${p.name}</h3>
            <code>${p.coords}</code>
            <p class="subtitle" style="margin-top:6px;">${p.note}</p>
          </div>`).join('')}
      </div>`;
  }
  return null;
}

function toggleGoal(i) { wfGoals[i].done = !wfGoals[i].done; localStorage.setItem('wf_goals', JSON.stringify(wfGoals)); render(); }
function toggleOp(i) { wfPlayers[i].op = !wfPlayers[i].op; localStorage.setItem('wf_players', JSON.stringify(wfPlayers)); render(); }
function toggleBan(i) { wfPlayers[i].banned = !wfPlayers[i].banned; localStorage.setItem('wf_players', JSON.stringify(wfPlayers)); render(); }
function addPin() {
  const name = document.getElementById('pin-name').value.trim();
  const coords = document.getElementById('pin-coords').value.trim();
  if (!name || !coords) return;
  wfPins.unshift({ id: Date.now(), name, dim: 'Overworld', coords, note: 'Added by crew' });
  localStorage.setItem('wf_pins', JSON.stringify(wfPins));
  render();
}