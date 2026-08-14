const API_BASE = window.EASYGIFT_API_BASE || 'http://localhost:8080';
const STAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#ffc23c"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
const ICONS = {home:'H',tasks:'T',crash:'C',pvp:'P',modes:'M',profile:'U'};

const ITEMS = [{id:'gift_heart',name:'Heart Locket',price:20,rarity:42},{id:'gift_bear',name:'Toy Bear',price:25,rarity:38},{id:'gift_cake',name:'Homemade Cake',price:45,rarity:30},{id:'gift_rose',name:'Eternal Rose',price:60,rarity:25},{id:'nft_durovs_cap',name:"Durov's Cap",price:120,rarity:18},{id:'nft_precious_peaches',name:'Precious Peaches',price:220,rarity:12},{id:'nft_ion_gem',name:'Ion Gem',price:420,rarity:8},{id:'nft_plush_pepe',name:'Plush Pepe',price:900,rarity:3}];
const CASES = [{id:'heart_case',name:'Heart Case',price:20,pool:['gift_heart','gift_bear','gift_cake']},{id:'gift_case',name:'Gift Case',price:50,pool:['gift_bear','gift_cake','gift_rose','nft_durovs_cap']},{id:'premium_case',name:'Premium Case',price:150,pool:['gift_cake','gift_rose','nft_durovs_cap','nft_precious_peaches']},{id:'rare_case',name:'Rare NFT Case',price:300,pool:['gift_rose','nft_durovs_cap','nft_precious_peaches','nft_ion_gem']},{id:'legendary_case',name:'Legendary NFT Case',price:600,pool:['nft_precious_peaches','nft_ion_gem','nft_plush_pepe']}];

const ITEMS_BY_ID = {}; ITEMS.forEach(i => ITEMS_BY_ID[i.id] = i);
const CASES_BY_ID = {}; CASES.forEach(c => CASES_BY_ID[c.id] = c);

let state = {stars:0, earned:0, inventory:[], history:[], tasks:{}, caseOpens:0};
let ui = {tab:'home'};
let user = {id:0, name:'Player', photo:''};
let online = false;

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) { tg.ready(); tg.expand(); }

function escapeHtml(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">": "&gt;","\"":"&quot;","'":"&#39;"}[c])); }
function hap(t) { if (tg && tg.HapticFeedback) tg.HapticFeedback.impactOccurred(t || 'light'); }
function itemById(id) { return ITEMS_BY_ID[id] || {id:id, name:'?', price:0}; }
function toast(msg) { const el = document.getElementById('toast'); el.innerHTML = '<div>' + escapeHtml(msg) + '</div>'; setTimeout(() => el.innerHTML = '', 2500); }
function render() { const v = document.getElementById('view'); v.innerHTML = getView(); }
function getView() { return `<div style="padding:20px;font-family:sans-serif"><h1>Easy Gift</h1><p>Stars: ${state.stars}</p><p>Status: ${online ? 'Online' : 'Offline'}</p><div>${CASES.map(c => `<button style="padding:10px;margin:5px;background:#2f9ae0;color:white;border:0;border-radius:8px;cursor:pointer" onclick="openCase('${c.id}')">${c.name}</button>`).join('')}</div><h2>Admin</h2><button style="padding:10px;margin:5px" onclick="adminGrant()">Grant Stars</button><button style="padding:10px;margin:5px" onclick="adminBalance()">Check Balance</button></div>`; }

function openCase(caseId) {
  const c = CASES_BY_ID[caseId];
  if (state.stars < c.price) { toast('Not enough stars'); return; }
  fetch(API_BASE + '/api/case/open', {
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({userId: user.id, caseId: caseId, tgUser: user})
  }).then(r => r.json()).then(d => {
    if (d.state) state = {...state, ...d.state};
    toast('Got: ' + itemById(d.item_id).name);
    render();
  }).catch(e => toast('Error: ' + e));
}

function adminGrant() {
  const username = prompt('Username:');
  const amount = prompt('Amount:');
  if (!username || !amount) return;
  const msg = `Granted ${amount} stars to ${username}`;
  console.log(msg);
  toast(msg);
}

function adminBalance() {
  const username = prompt('Username:');
  if (!username) return;
  toast(`Balance for ${username}: check console`);
}

async function boot() {
  if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
    const u = tg.initDataUnsafe.user;
    user = {id: u.id, name: u.first_name || 'Player', photo: u.photo_url || ''};
  }
  try {
    const res = await fetch(API_BASE + '/api/sync', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({tgUser: user})
    });
    const d = await res.json();
    online = true;
    if (d.state) state = {...state, ...d.state};
    if (d.user) user = d.user;
  } catch (e) {
    online = false;
    toast('Server offline - local mode');
  }
  render();
}

boot();
