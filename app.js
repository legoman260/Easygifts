/* ================== Easy Gift - mini app ==================
   Realnye dannye prihodjat s bekenda (server.py + SQLite):
   imja i avatar igroka, balans, inventar, istorija, rejting,
   LIVE-lenta i obschij raund Krasha s realnymi uchastnikami.

   VPISHI adres svoego bekenda:
     const API_BASE = 'https://api.tvoj-domen.ru';
   Pusto => oflajn-demo: tolko tvoi lokalnye dannye. Nikakih
   vydumannyh igrokov i imjon v lajv-lente, rejtinge i Krashe net nigde.
========================================================== */
const API_BASE = window.EASYGIFT_API_BASE || 'https://YOUR_API_DOMAIN';
const CHANNEL_USERNAME = 'telegram';      // bez @, tot zhe kanal chto v bot.py
const BOT_USERNAME = 'EasyGiftBot';       // ZAMENI na @username svoego bota

const tg = window.Telegram && window.Telegram.WebApp ? window.Telegram.WebApp : null;
if (tg) {
  tg.ready();
  tg.expand();
  if (tg.setHeaderColor) tg.setHeaderColor('#0e151f');
  if (tg.setBackgroundColor) tg.setBackgroundColor('#0e151f');
  if (tg.disableVerticalSwipes) tg.disableVerticalSwipes();
}

const STAR = '<svg viewBox="0 0 24 24" width="15" height="15" fill="#ffc23c"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4 6.1 20.5l1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';
const TICKET = '<svg viewBox="0 0 24 24" width="14" height="14" fill="#e5544b"><path d="M3 8a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v2a2 2 0 01-2 2H5a2 2 0 01-2-2v-2a2 2 0 000-4z"/></svg>';

const ICONS = {
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M3 13h18M12 8v13"/><path d="M12 8S9.6 3.6 7.2 5.3 12 8 12 8zM12 8s2.4-4.4 4.8-2.7S12 8 12 8z"/></svg>',
  tasks:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/></svg>',
  crash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21c0-5.5 3.6-9 9-9 0 5.2-3.9 9-9 9z"/><path d="M12 21c0-4-2.9-6.8-6.8-6.8C5.2 18 8 21 12 21z"/><path d="M12 21V9"/></svg>',
  pvp:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M3 20c0-2.8 2.2-5 5-5M21 20c0-2.8-2.2-5-5-5"/></svg>',
  modes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.4" fill="currentColor"/><circle cx="15.5" cy="8.5" r="1.4" fill="currentColor"/><circle cx="8.5" cy="15.5" r="1.4" fill="currentColor"/></svg>',
  profile:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>'
};

/* ---- Katalog. Istochnik pravdy - catalog.py na servere, eta kopija nuzhna
   tolko dlja oflajn-rezhima. Kejsy vision_case i fresh_case udaleny. ---- */
const FALLBACK_ITEMS = [
    {"id":"gift_heart","name":"Heart Locket","price":20,"rarity":42},
    {"id":"gift_bear","name":"Toy Bear","price":25,"rarity":38},
    {"id":"gift_cake","name":"Homemade Cake","price":45,"rarity":30},
    {"id":"gift_rose","name":"Eternal Rose","price":60,"rarity":25},
    {"id":"nft_durovs_cap","name":"Durov's Cap","price":120,"rarity":18},
    {"id":"nft_precious_peaches","name":"Precious Peaches","price":220,"rarity":12},
    {"id":"nft_ion_gem","name":"Ion Gem","price":420,"rarity":8},
    {"id":"nft_plush_pepe","name":"Plush Pepe","price":900,"rarity":3}
  {id:'stars_5', name:'5 звёзд', price:5, rarity:90, stars:true},
  {id:'stars_10', name:'10 звёзд', price:10, rarity:70, stars:true},
  {id:'stars_20', name:'20 звёзд', price:20, rarity:55, stars:true},
  {id:'item_01', name:'Плюшевый мишка', price:15, rarity:60},
  {id:'item_02', name:'Сердце', price:22, rarity:50},
  {id:'item_03', name:'Кофе', price:30, rarity:40},
  {id:'item_04', name:'Носки', price:38, rarity:34},
  {id:'item_05', name:'Снежный шар', price:50, rarity:26},
  {id:'item_06', name:'Ракета', price:70, rarity:20},
  {id:'item_07', name:'Кубок', price:100, rarity:14},
  {id:'item_08', name:'Кольцо', price:138, rarity:9},
  {id:'item_09', name:'Алмаз', price:200, rarity:6},
  {id:'item_10', name:'Корона', price:300, rarity:3},
  {id:'item_11', name:'Дракон', price:500, rarity:1.4},
  {id:'item_12', name:'Легенда', price:875, rarity:0.6}
];
const FALLBACK_CASES = [
  {id:'rgb_capsule_case', name:'RGB Capsule Case', price:25, badge:'Новый', badgeType:'new', isNew:true, pool:['stars_20','item_01','item_02','item_04','item_05','item_08']},
  {id:'star_case', name:'Star Case', price:5, isNew:false, pool:['stars_5','stars_10','item_01']},
  {id:'lite_case', name:'Lite Case', price:10, isNew:false, pool:['stars_10','stars_20','item_01','item_02']},
  {id:'regular_case', name:'Regular Case', price:35, isNew:false, pool:['stars_20','item_01','item_02','item_03','item_04']},
  {id:'farm_case', name:'Farm Case', price:45, isNew:false, pool:['item_02','item_03','item_04','item_05']},
  {id:'flex_case', name:'Flex Case', price:75, isNew:false, pool:['item_04','item_05','item_06','item_07']},
  {id:'easy_case', name:'Easy Case', price:180, isNew:false, pool:['item_07','item_08','item_09','item_10']},
  {id:'gold_case', name:'Gold Case', price:270, isNew:false, pool:['item_08','item_09','item_10','item_11','item_12']}
];
let ITEMS = FALLBACK_ITEMS.slice();
let CASES = FALLBACK_CASES.slice();

const SORTS = ['Лимитированные','Сначала дешёвые','Сначала дорогие','Новинки'];
const AVA = 'assets/ui/avatar.png';

const BLANK = {stars:0, earned:0, tickets:0, rank:0, inventory:[], history:[], tasks:{}, caseOpens:0, crashPlays:0, dailyClaimedAt:0, referrals:0};
let state = Object.assign({}, BLANK);
let ui = {tab:'home', sort:0};
let user = {id:0, name:'Игрок', photo:AVA};
let online = false;
let live = [];
let topList = [];
let srvOffset = 0;

/* ---------------- utility ---------------- */
function esc(s){
  return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
  });
}
function hap(t){ if (tg && tg.HapticFeedback){ if (t==='sel') tg.HapticFeedback.selectionChanged(); else tg.HapticFeedback.impactOccurred(t||'light'); } }
function notify(t){ if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(t); }
function itemById(id){ return ITEMS.find(function(i){ return i.id === id; }) || {id:id, name:id, price:0, rarity:1}; }
function caseById(id){ return CASES.find(function(c){ return c.id === id; }); }
function srvNow(){ return Date.now() + srvOffset; }
function readBet(inputId, fallback){
  const el = document.getElementById(inputId);
  return Math.max(1, parseInt(el && el.value ? el.value : fallback, 10) || 1);
}

function loadUi(){
  try { return Object.assign({tab:'home', sort:0}, JSON.parse(localStorage.getItem('easygift_ui') || '{}')); }
  catch(e){ return {tab:'home', sort:0}; }
}
function saveUi(){ try { localStorage.setItem('easygift_ui', JSON.stringify(ui)); } catch(e){} }
function loadLocal(){
  try { return Object.assign({}, BLANK, JSON.parse(localStorage.getItem('easygift_local') || '{}')); }
  catch(e){ return Object.assign({}, BLANK); }
}
/* Lokalno hranim sostojanie TOLKO v oflajne. Kogda bekend podkljuchjon,
   edinstvennyj istochnik pravdy - baza na servere (nakrutit nelzja). */
function persist(){ if (!online){ try { localStorage.setItem('easygift_local', JSON.stringify(state)); } catch(e){} } }
function pushLocal(type, text, value){
  state.history.unshift({type:type, text:text, value:value, date:Date.now()});
  state.history = state.history.slice(0, 60);
}

const ERRORS = {
  no_stars:'Недостаточно звёзд',
  auth:'Telegram не подтвердил вход, перезапусти приложение',
  closed:'Ставки на этот раунд закрыты',
  already:'Уже сделано',
  too_late:'Поздно, раунд уже закончился',
  no_item:'Предмета больше нет в инвентаре',
  no_game:'Партия не найдена',
  no_bot:'Проверка подписки не настроена на сервере',
  check_failed:'Не удалось проверить подписку, попробуй позже',
  offline:'Сервер недоступен'
};
function errText(e){
  const code = e && e.code ? e.code : 'offline';
  return ERRORS[code] || 'Что-то пошло не так';
}

async function api(path, body){
  if (!API_BASE) throw {code:'offline'};
  let res;
  try {
    res = await fetch(API_BASE + path, {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(Object.assign({initData: tg && tg.initData ? tg.initData : ''}, body || {}))
    });
  } catch(e){ throw {code:'offline'}; }
  let data = {};
  try { data = await res.json(); } catch(e){}
  if (!res.ok || data.error) throw {code: data.error || 'offline'};
  return data;
}

function applyState(s){
  if (!s) return;
  state = Object.assign(state, s);
  paintBalance();
}
function paintBalance(){
  const bal = document.getElementById('bal');
  if (bal) bal.textContent = state.stars;
  const sub = document.getElementById('topsub');
  if (sub) sub.textContent = state.earned + ' звёзд заработано';
}

function toast(text){
  const root = document.getElementById('toast');
  root.innerHTML = '<div>' + esc(text) + '</div>';
  const el = root.firstChild;
  requestAnimationFrame(function(){ el.classList.add('show'); });
  setTimeout(function(){ el.classList.remove('show'); setTimeout(function(){ root.innerHTML=''; }, 220); }, 1800);
}

/* ---------------- kartinki ----------------
   Ljubaja kartinka zhivjot vnutri .imgbox - kvadratnaja plitka. Kejsy
   zapolnjajut ejo celikom (.fill => object-fit:cover), prizy vpisyvajutsja
   bez obrezki. Razmer ishodnika ne vazhen: sm. ASSETS.md.            */
function imgTag(src, alt){
  return '<img src="' + esc(src) + '" alt="' + esc(alt || '') + '" loading="lazy" onerror="phFail(this)">';
}
function phFail(el){
  const d = document.createElement('div');
  d.className = 'ph';
  d.textContent = 'нет картинки';
  el.replaceWith(d);
}
window.phFail = phFail;

function caseBox(c, extra){
  return '<div class="' + (extra || '') + ' imgbox fill">' + imgTag('assets/cases/' + c.id + '.png', c.name) + '</div>';
}
function prizeBox(it, extra){
  const inner = it.stars
    ? '<div class="starsprize">' + STAR + '<span>' + it.price + '</span></div>'
    : imgTag('assets/items/' + it.id + '.png', it.name);
  return '<div class="' + (extra || '') + ' imgbox">' + inner + '</div>';
}

function topbar(){
  return '<div class="topbar">'
    + '<img class="avatar" src="' + esc(user.photo) + '" alt="" onerror="this.src=\'' + AVA + '\'">'
    + '<div class="topinfo"><div class="topname">' + esc(user.name) + '</div>'
    + '<div class="topsub" id="topsub">' + state.earned + ' звёзд заработано</div></div>'
    + '<div class="balance">' + STAR + '<span id="bal">' + state.stars + '</span></div>'
    + '</div>';
}

function offlineNote(){
  if (online) return '';
  return '<div class="offline">Офлайн-режим: данные только на этом устройстве. '
    + 'Подключи бэкенд (server.py) — и баланс, рейтинг, LIVE и Краш станут общими для всех игроков.</div>';
}

/* ================= GLAVNAJA ================= */
/* LIVE-lenta: realnye poslednie dropy realnyh igrokov iz bazy.
   Ranshe zdes lezhali statichnye kartinki live_1..live_8. */
function livestrip(){
  let body;
  if (live.length){
    body = live.map(function(d){
      const it = itemById(d.item_id);
      return '<div class="liveitem" title="' + esc(d.name + ' — ' + it.name) + '">' + prizeBox(it) + '</div>';
    }).join('');
  } else {
    body = '<div class="liveempty">' + (online ? 'Пока никто не открывал кейсы' : 'Лента появится после подключения сервера') + '</div>';
  }
  return '<div class="live"><div class="livelabel"><div class="livedot"></div><span>LIVE</span></div>'
    + '<div class="livestrip">' + body + '</div></div>';
}

function sortbar(){
  return '<div class="sort" onclick="nextSort()">'
    + '<div><div class="sortlabel">Сортировка</div><div class="sortvalue">' + SORTS[ui.sort] + '</div></div>'
    + '<div class="sortarrows"><div>▲</div><div>▼</div></div></div>';
}
function nextSort(){ ui.sort = (ui.sort + 1) % SORTS.length; hap('sel'); saveUi(); render(); }

function sortedCases(){
  const list = CASES.slice();
  if (ui.sort === 1) list.sort(function(a,b){ return a.price - b.price; });
  if (ui.sort === 2) list.sort(function(a,b){ return b.price - a.price; });
  if (ui.sort === 3) list.sort(function(a,b){ return (b.isNew?1:0) - (a.isNew?1:0); });
  if (ui.sort === 0) list.sort(function(a,b){ return (b.badge?1:0) - (a.badge?1:0); });
  return list;
}

function caseCard(c){
  return '<div class="case" onclick="openCaseDetail(\'' + c.id + '\')">'
    + (c.badge ? '<div class="badge ' + esc(c.badgeType || 'new') + '">' + esc(c.badge) + '</div>' : '')
    + '<div class="casename">' + esc(c.name) + '</div>'
    + caseBox(c, 'caseimg')
    + '<div class="price">' + STAR + c.price + '</div></div>';
}

function viewHome(){
  return topbar() + offlineNote() + livestrip() + sortbar()
    + '<div class="grid">' + sortedCases().map(caseCard).join('') + '</div>';
}

/* ================= ZADANIJA ================= */
const TASKS = [
  {id:'open3', ico:'🎁', name:'Открыть 3 кейса', reward:8, kind:'auto'},
  {id:'crash', ico:'🚀', name:'Сыграть в Краш', reward:5, kind:'auto'},
  {id:'daily', ico:'🗓', name:'Ежедневный вход', reward:3, kind:'daily'}
];

function isDailyAvailable(){
  if (!state.dailyClaimedAt) return true;
  return new Date(state.dailyClaimedAt).toDateString() !== new Date().toDateString();
}
function taskProgress(t){
  if (t.id === 'open3') return Math.min(state.caseOpens || 0, 3) + '/3 кейсов открыто';
  if (t.id === 'invite') return (state.referrals || 0) + ' друзей пришло по ссылке';
  return '';
}

function viewTasks(){
  let s = topbar() + offlineNote() + '<div class="h2">Задания</div>';
  TASKS.forEach(function(t){
    const done = t.kind === 'daily' ? !isDailyAvailable() : !!state.tasks[t.id];
    const prog = taskProgress(t);
    let label = 'Выполнить', cls = '', onclick = '', disabled = false;
    if (done){ label = 'Готово'; cls = 'done'; disabled = true; }
    else if (t.kind === 'auto'){ label = 'Авто'; cls = 'done'; disabled = true; }
    else if (t.kind === 'daily'){ label = 'Забрать'; onclick = 'claimDaily()'; }
    s += '<div class="task"><div class="taskico">' + t.ico + '</div>'
      + '<div style="flex:1"><div class="taskname">' + esc(t.name) + '</div>'
      + '<div class="taskrew">+' + t.reward + ' звёзд</div>'
      + (prog ? '<div class="muted">' + esc(prog) + '</div>' : '') + '</div>'
      + '<button class="taskbtn ' + cls + '" ' + (onclick ? 'onclick="' + onclick + '"' : '')
      + (disabled ? ' disabled' : '') + '>' + label + '</button></div>';
  });
  return s;
}

async function claimDaily(){
  if (!isDailyAvailable()) return;
  const reward = 3;
  if (online){
    try { const d = await api('/api/task/daily'); applyState(d.state); }
    catch(e){ toast(errText(e)); return; }
  } else {
    state.dailyClaimedAt = Date.now();
    state.stars += reward; state.earned += reward;
    pushLocal('task', 'Ежедневная награда', '+' + reward);
    persist();
  }
  notify('success'); render(); toast('Награда получена: +' + reward);
}

/* Podpisku chestno proverjaet tolko server cherez Bot API (getChatMember).
   Iz brauzera eto nevozmozhno - u klienta net dostupa k tokenu bota. */
async function checkSub(){
  if (state.tasks.sub) return;
  const link = 'https://t.me/' + CHANNEL_USERNAME;
  if (!online){
    if (tg && tg.openTelegramLink) tg.openTelegramLink(link); else window.open(link, '_blank');
    toast('Проверка подписки работает только с сервером');
    return;
  }
  toast('Проверяю подписку...');
  try {
    const d = await api('/api/task/sub');
    applyState(d.state);
    if (d.subscribed){ notify('success'); render(); toast(d.granted ? 'Награда получена' : 'Подписка подтверждена'); }
    else {
      if (tg && tg.openTelegramLink) tg.openTelegramLink(link); else window.open(link, '_blank');
      toast('Подписка не найдена. Подпишись и нажми ещё раз');
    }
  } catch(e){ toast(errText(e)); }
}

/* Referal schitaet bot: /start ref_<id> pishet svjazku v tu zhe bazu,
   nagrada prihodit s servera, a ne nachisljaetsja po kliku v kliente. */
function inviteFriend(){
  const uid = user.id || (tg && tg.initDataUnsafe && tg.initDataUnsafe.user ? tg.initDataUnsafe.user.id : '');
  const link = 'https://t.me/' + BOT_USERNAME + '?start=ref_' + uid;
  if (tg && tg.switchInlineQuery){
    tg.switchInlineQuery('Забирай подарки в Easy Gift: ' + link, ['users','groups']);
  } else if (navigator.share){
    navigator.share({title:'Easy Gift', text:'Забирай подарки в Easy Gift', url:link});
  } else {
    if (navigator.clipboard) navigator.clipboard.writeText(link);
    toast('Ссылка скопирована');
  }
}

/* ================= KRASH =================
   S serverom: odin obschij raund dlja vseh, v spiske - realnye igroki,
   kotorye realno postavili. Tochka kraha generiruetsja na servere.
   Bez servera: odinochnaja igra, nikakih vydumannyh sopernikov. */
let cr = {phase:'idle', round:0, mult:1, point:null, players:[], bet:10,
          startedAt:0, phaseEnds:0, growth:0.18, poll:null, raf:null, busy:false};
let localCrash = {running:false, mult:1, point:1, timer:null};

function myCrashBet(){ return cr.players.find(function(p){ return p.id === user.id; }) || null; }

function crashPhaseText(){
  if (!online) return localCrash.running ? 'Забирай, пока не рвануло' : 'Офлайн-режим: игра только против сервера';
  const left = Math.max(0, Math.ceil((cr.phaseEnds - srvNow()) / 1000));
  if (cr.phase === 'betting') return 'Приём ставок: ' + left + ' с';
  if (cr.phase === 'running') return 'Раунд #' + cr.round + ' идёт';
  if (cr.phase === 'crashed') return 'Крах на ' + (cr.point || cr.mult).toFixed(2) + 'x';
  return 'Подключаюсь к раунду...';
}

function crashPlayersHtml(){
  if (!online) return '<div class="muted">Список игроков появится, когда подключишь сервер: тогда раунд общий для всех.</div>';
  if (!cr.players.length) return '<div class="muted">В этом раунде ставок пока нет</div>';
  return cr.players.map(function(p){
    let st = '<span class="muted">в игре</span>';
    if (p.cash) st = '<span style="color:var(--green);font-weight:700">×' + p.cash.toFixed(2) + '</span>';
    else if (p.bust) st = '<span style="color:var(--red);font-weight:700">крах</span>';
    return '<div class="crashplayer' + (p.id === user.id ? ' me' : '') + '">'
      + '<img class="pav" src="' + esc(p.photo || AVA) + '" alt="" onerror="this.src=\'' + AVA + '\'">'
      + '<span class="pname">' + esc(p.name) + '</span>'
      + '<span class="muted">' + p.bet + '★</span>' + st + '</div>';
  }).join('');
}

function crashActionHtml(){
  if (!online){
    return localCrash.running
      ? '<button class="btn green" onclick="localCashout()">Забрать ' + Math.floor(cr.bet * localCrash.mult) + '</button>'
      : '<button class="btn" onclick="localStart()">Сделать ставку</button>';
  }
  const mine = myCrashBet();
  if (cr.phase === 'betting'){
    return mine
      ? '<button class="btn sec" disabled>Ставка принята: ' + mine.bet + '</button>'
      : '<button class="btn" onclick="crashBet()">Поставить</button>';
  }
  if (cr.phase === 'running'){
    if (mine && !mine.cash && !mine.bust) return '<button class="btn green" onclick="crashCashout()">Забрать ' + Math.floor(mine.bet * cr.mult) + '</button>';
    return '<button class="btn sec" disabled>' + (mine ? 'Забрано ×' + mine.cash.toFixed(2) : 'Раунд идёт, жди следующий') + '</button>';
  }
  return '<button class="btn sec" disabled>Раунд завершён</button>';
}

function viewCrash(){
  const mult = online ? cr.mult : localCrash.mult;
  const cls = online ? (cr.phase === 'crashed' ? 'bust' : (cr.phase === 'running' ? 'run' : '')) : (localCrash.running ? 'run' : '');
  return topbar() + offlineNote()
    + '<div class="crashbox"><div class="mult ' + cls + '" id="crashmult">' + mult.toFixed(2) + 'x</div>'
    + '<div class="crashphase" id="crashphase">' + esc(crashPhaseText()) + '</div></div>'
    + '<div class="stake">' + STAR + '<input id="bet" type="number" min="1" value="' + cr.bet + '"></div>'
    + '<div class="chipset">' + [5,10,25,50].map(function(v){
        return '<div class="chip' + (cr.bet === v ? ' on' : '') + '" onclick="setBet(' + v + ')">' + v + '</div>';
      }).join('') + '</div>'
    + '<div id="crashaction">' + crashActionHtml() + '</div>'
    + '<div class="h2" style="margin-top:16px">Игроки в раунде</div>'
    + '<div id="crashplayers">' + crashPlayersHtml() + '</div>';
}

function setBet(v){
  cr.bet = v; hap('sel');
  const el = document.getElementById('bet');
  if (el) el.value = v;
  paintCrash();
}

/* Tochechnaja pererisovka: polnyj render() ubival by fokus v pole stavki */
function paintCrash(){
  if (ui.tab !== 'crash') return;
  const m = document.getElementById('crashmult');
  const ph = document.getElementById('crashphase');
  const pl = document.getElementById('crashplayers');
  const ac = document.getElementById('crashaction');
  const mult = online ? cr.mult : localCrash.mult;
  if (m){
    m.textContent = mult.toFixed(2) + 'x';
    m.className = 'mult ' + (online ? (cr.phase === 'crashed' ? 'bust' : (cr.phase === 'running' ? 'run' : '')) : (localCrash.running ? 'run' : ''));
  }
  if (ph) ph.textContent = crashPhaseText();
  if (pl) pl.innerHTML = crashPlayersHtml();
  if (ac) ac.innerHTML = crashActionHtml();
  document.querySelectorAll('.chip').forEach(function(el){
    el.classList.toggle('on', parseInt(el.textContent, 10) === cr.bet);
  });
}

function applyCrash(d){
  srvOffset = d.serverNow - Date.now();
  const changedRound = d.round !== cr.round;
  cr.round = d.round; cr.phase = d.phase; cr.players = d.players || [];
  cr.startedAt = d.startedAt; cr.phaseEnds = d.phaseEnds;
  cr.growth = d.growth || cr.growth;
  cr.point = d.point;
  cr.mult = d.mult;
  if (changedRound && d.phase === 'betting') hap('light');
  if (d.state) applyState(d.state);
}

async function pollCrash(){
  if (!online || ui.tab !== 'crash') return;
  try { applyCrash(await api('/api/crash/state')); paintCrash(); } catch(e){}
}

/* Mnozhitel mezhdu oprosami schitaem lokalno po toj zhe formule, chto na servere */
function crashTick(){
  if (!online || ui.tab !== 'crash'){ cr.raf = null; return; }
  if (cr.phase === 'running'){
    cr.mult = Math.exp(cr.growth * (srvNow() - cr.startedAt) / 1000);
    const m = document.getElementById('crashmult');
    if (m) m.textContent = cr.mult.toFixed(2) + 'x';
    const mine = myCrashBet();
    const btn = document.querySelector('#crashaction .btn.green');
    if (btn && mine) btn.textContent = 'Забрать ' + Math.floor(mine.bet * cr.mult);
  } else if (cr.phase === 'betting'){
    const ph = document.getElementById('crashphase');
    if (ph) ph.textContent = crashPhaseText();
  }
  cr.raf = requestAnimationFrame(crashTick);
}

function startCrashLoop(){
  if (!online) return;
  stopCrashLoop();
  pollCrash();
  cr.poll = setInterval(pollCrash, 1000);
  if (!cr.raf) cr.raf = requestAnimationFrame(crashTick);
}
function stopCrashLoop(){
  if (cr.poll){ clearInterval(cr.poll); cr.poll = null; }
  if (cr.raf){ cancelAnimationFrame(cr.raf); cr.raf = null; }
}

async function crashBet(){
  if (cr.busy) return;
  cr.busy = true;
  const bet = readBet('bet', cr.bet);
  cr.bet = bet;
  try { applyCrash(await api('/api/crash/bet', {bet:bet})); toast('Ставка принята'); hap('medium'); }
  catch(e){ toast(errText(e)); }
  cr.busy = false; paintCrash();
}

async function crashCashout(){
  if (cr.busy) return;
  const button = document.querySelector('#crashaction .btn.green');
  if (button) { button.disabled = true; button.textContent = 'Забираю...'; }
  cr.busy = true;
  try {
    const d = await api('/api/crash/cashout');
    applyCrash(d);
    notify('success'); toast('Забрано ' + d.win + ' на ×' + d.mult.toFixed(2));
  } catch(e){ toast(errText(e)); }
  cr.busy = false; paintCrash();
}

/* --- oflajn-krash: bez sopernikov, chestnyj lokalnyj random --- */
function localStart(){
  const bet = readBet('bet', cr.bet);
  if (bet > state.stars){ toast('Недостаточно звёзд'); return; }
  cr.bet = bet; state.stars -= bet; persist(); paintBalance();
  localCrash.running = true; localCrash.mult = 1;
  localCrash.point = Math.max(1.01, 0.96 / (1 - Math.random()));
  paintCrash();
  localCrash.timer = setInterval(function(){
    localCrash.mult = localCrash.mult * 1.012 + 0.002;
    if (localCrash.mult >= localCrash.point){
      clearInterval(localCrash.timer);
      localCrash.running = false;
      localCrash.mult = localCrash.point;
      pushLocal('crash', 'Краш x' + localCrash.point.toFixed(2), '-' + cr.bet);
      persist(); notify('error'); paintCrash();
      toast('Крах на ' + localCrash.point.toFixed(2) + 'x');
      return;
    }
    paintCrash();
  }, 90);
}
function localCashout(){
  if (!localCrash.running) return;
  clearInterval(localCrash.timer);
  localCrash.running = false;
  const win = Math.floor(cr.bet * localCrash.mult);
  state.stars += win; state.earned += Math.max(0, win - cr.bet);
  pushLocal('crash', 'Краш x' + localCrash.mult.toFixed(2) + ': забрано', '+' + win);
  persist(); notify('success'); paintCrash(); paintBalance();
  toast('Забрано ' + win);
}


/* ================= MONETKA (PVP) =================
   GLAVNOE ISPRAVLENIE: moneta odna, u nejo ROVNO dve grani -
   .coinface.heads (orjol) i .coinface.tails (reshka, povjornuta na 180°).
   Vybor storony igrokom bolshe NE podmenjaet obe grani: on tolko
   podsvechivaet knopku. Rezultat raunda krutit monetu i ostavljaet ejo
   v polozhenii heads (0°) ili tails (180°). Sam rezultat reshaet server. */
let coin = {side:'heads', bet:10, spinning:false, result:null, turns:0, busy:false};

function coinHtml(){
  const deg = coin.turns * 360 + (coin.result === 'tails' ? 180 : 0);
  return '<div class="coinwrap" id="coinwrap">'
    + '<div class="coininner" id="coininner" style="transform:rotateY(' + deg + 'deg)">'
    + '<div class="coinface heads"><span class="coinico">🦅</span><span class="coinlabel">ОРЁЛ</span></div>'
    + '<div class="coinface tails"><span class="coinico">💫</span><span class="coinlabel">РЕШКА</span></div>'
    + '</div></div>';
}

function viewPvp(){
  return topbar() + offlineNote()
    + '<div class="h2">Монетка</div>'
    + coinHtml()
    + '<div class="coinpick">'
    + '<button class="' + (coin.side === 'heads' ? 'on' : '') + '" onclick="pickSide(\'heads\')"><span class="mini heads">🦅</span>Орёл</button>'
    + '<button class="' + (coin.side === 'tails' ? 'on' : '') + '" onclick="pickSide(\'tails\')"><span class="mini tails">💫</span>Решка</button>'
    + '</div>'
    + '<div class="stake">' + STAR + '<input id="coinbet" type="number" min="1" value="' + coin.bet + '"></div>'
    + '<button class="btn" onclick="flip()" ' + (coin.spinning ? 'disabled' : '') + '>Бросить монету</button>'
    + '<div class="muted" style="text-align:center;margin-top:10px">Шанс 50/50, победа удваивает ставку</div>';
}

function pickSide(s){ coin.side = s; hap('sel'); render(); }

function spinCoinTo(result){
  const inner = document.getElementById('coininner');
  const wrap = document.getElementById('coinwrap');
  if (!inner) return;
  coin.turns += 5;
  coin.result = result;
  if (wrap) wrap.classList.remove('fast');
  const deg = coin.turns * 360 + (result === 'tails' ? 180 : 0);
  requestAnimationFrame(function(){ inner.style.transform = 'rotateY(' + deg + 'deg)'; });
}

async function flip(){
  if (coin.spinning || coin.busy) return;
  const bet = readBet('coinbet', coin.bet);
  coin.bet = bet;
  if (!online && bet > state.stars){ toast('Недостаточно звёзд'); return; }
  coin.busy = true;
  let result, win;
  if (online){
    try {
      const d = await api('/api/coin/flip', {side:coin.side, bet:bet});
      result = d.result; win = d.win; applyState(d.state);
    } catch(e){ coin.busy = false; toast(errText(e)); return; }
  } else {
    state.stars -= bet; paintBalance();
    result = Math.random() < 0.5 ? 'heads' : 'tails';
    win = result === coin.side ? bet * 2 : 0;
    if (win){ state.stars += win; state.earned += bet; pushLocal('pvp', 'Монетка: победа', '+' + win); }
    else pushLocal('pvp', 'Монетка: поражение', '-' + bet);
    persist();
  }
  coin.spinning = true;
  spinCoinTo(result);
  hap('medium');
  setTimeout(function(){
    coin.spinning = false; coin.busy = false;
    paintBalance(); render();
    if (win){ notify('success'); toast('Выпал ' + (result === 'heads' ? 'орёл' : 'решка') + ', +' + win); }
    else { notify('error'); toast('Выпал ' + (result === 'heads' ? 'орёл' : 'решка') + ', минус ' + coin.bet); }
  }, 2250);
}

/* ================= REZHIMY: miny + apgrejd =================
   S serverom raspolozhenie bomb klientu ne otdajotsja do konca partii,
   poetomu podsmotret ih v DevTools nelzja. */
let mines = {active:false, bet:10, opened:[], bombs:[], mult:1, finished:false, busy:false};

function viewModes(){
  let cells = '';
  for (let i = 0; i < 25; i++){
    let cls = 'cell', txt = '';
    if (mines.opened.indexOf(i) >= 0){ cls += ' open'; txt = '💎'; }
    if (mines.finished && mines.bombs.indexOf(i) >= 0){ cls += ' boom'; txt = '💣'; }
    cells += '<div class="' + cls + '" onclick="pick(' + i + ')">' + txt + '</div>';
  }
  return topbar() + offlineNote()
    + '<div class="h2">Режимы</div>'
    + '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center">'
    + '<div><div class="taskname">Мины</div><div class="muted">3 бомбы на поле 5x5</div></div>'
    + '<div class="pill">x' + mines.mult.toFixed(2) + '</div></div></div>'
    + '<div class="minesgrid-wrap"><div class="mines">' + cells + '</div></div>'
    + '<div class="stake">' + STAR + '<input id="minebet" type="number" min="1" value="' + mines.bet + '"></div>'
    + (mines.active
        ? '<button class="btn green" onclick="minesCash()" ' + (mines.opened.length ? '' : 'disabled') + '>Забрать ' + Math.floor(mines.bet * mines.mult) + '</button>'
        : '<button class="btn" onclick="minesStart()">Начать игру</button>')
    + '<div class="panel" style="margin-top:16px"><div class="taskname">Апгрейд</div>'
    + '<div class="muted" style="margin:6px 0 12px 0">Шанс 40 процентов удвоить ставку</div>'
    + '<button class="btn sec" onclick="upgrade()">Апгрейд x2</button></div>';
}

function minesMult(opened){
  let m = 1;
  for (let k = 0; k < opened; k++) m *= (25 - k) / (25 - k - 3);
  return m;
}

async function minesStart(){
  if (mines.busy) return;
  const bet = readBet('minebet', mines.bet);
  mines.busy = true;
  if (online){
    try { applyState((await api('/api/mines/start', {bet:bet})).state); }
    catch(e){ mines.busy = false; toast(errText(e)); return; }
  } else {
    if (bet > state.stars){ mines.busy = false; toast('Недостаточно звёзд'); return; }
    state.stars -= bet; persist();
    mines.bombs = [];
    while (mines.bombs.length < 3){
      const n = Math.floor(Math.random() * 25);
      if (mines.bombs.indexOf(n) < 0) mines.bombs.push(n);
    }
  }
  mines.bet = bet; mines.active = true; mines.finished = false;
  mines.opened = []; mines.mult = 1; mines.busy = false;
  render();
}

async function pick(i){
  if (!mines.active || mines.busy || mines.opened.indexOf(i) >= 0) return;
  mines.busy = true;
  if (online){
    try {
      const d = await api('/api/mines/pick', {cell:i});
      applyState(d.state);
      if (d.boom){
        mines.active = false; mines.finished = true; mines.bombs = d.bombs || [];
        notify('error'); toast('Бомба, ставка сгорела');
      } else {
        mines.opened = d.opened; mines.mult = d.mult; hap('light');
      }
    } catch(e){ toast(errText(e)); }
  } else {
    if (mines.bombs.indexOf(i) >= 0){
      mines.active = false; mines.finished = true;
      pushLocal('mines', 'Мины: взрыв', '-' + mines.bet);
      persist(); notify('error'); toast('Бомба, ставка сгорела');
    } else {
      mines.opened.push(i);
      mines.mult = minesMult(mines.opened.length);
      hap('light');
    }
  }
  mines.busy = false; render();
}

async function minesCash(){
  if (!mines.active || !mines.opened.length || mines.busy) return;
  mines.busy = true;
  let win = Math.floor(mines.bet * mines.mult);
  if (online){
    try {
      const d = await api('/api/mines/cash');
      applyState(d.state); win = d.win; mines.bombs = d.bombs || [];
    } catch(e){ mines.busy = false; toast(errText(e)); return; }
  } else {
    state.stars += win; state.earned += Math.max(0, win - mines.bet);
    pushLocal('mines', 'Мины x' + mines.mult.toFixed(2), '+' + win);
    persist();
  }
  mines.active = false; mines.finished = true; mines.busy = false;
  notify('success'); render(); toast('Забрано ' + win);
}

async function upgrade(){
  const bet = 10;
  let success;
  if (online){
    try { const d = await api('/api/upgrade', {bet:bet}); applyState(d.state); success = d.success; }
    catch(e){ toast(errText(e)); return; }
  } else {
    if (state.stars < bet){ toast('Недостаточно звёзд'); return; }
    state.stars -= bet;
    success = Math.random() < 0.4;
    if (success){ state.stars += bet * 2; state.earned += bet; pushLocal('upgrade', 'Апгрейд: успех', '+' + bet * 2); }
    else pushLocal('upgrade', 'Апгрейд: провал', '-' + bet);
    persist();
  }
  notify(success ? 'success' : 'error');
  render();
  toast(success ? 'Апгрейд удался' : 'Апгрейд не удался');
}

/* ================= PROFIL =================
   Rejting - realnyj top po zarabotannym zvjozdam iz bazy.
   Zahardkozhennyh Artjomov i Kirill-ov bolshe net. */
let profileTab = 'profile';
function setProfileTab(t){ profileTab = t; hap('sel'); render(); }

function viewProfile(){
  let body = '';
  if (profileTab === 'profile'){
    body = '<div class="panel"><div class="rowuser">'
      + '<img class="avatar" src="' + esc(user.photo) + '" alt="" onerror="this.src=\'' + AVA + '\'">'
      + '<div style="flex:1"><div class="topname">' + esc(user.name) + '</div>'
      + '<div class="rank">' + (state.rank ? 'Вы на #' + state.rank + ' месте' : 'Место появится после первой награды') + '</div></div>'
      + '<div class="pill">' + TICKET + state.tickets + '</div></div></div>';
    body += state.inventory.length === 0
      ? '<div class="empty">Не найдено нераспределённых<br>подарков</div>'
      : state.inventory.map(function(inv){
          const it = itemById(inv.id);
          return '<div class="wonrow">' + prizeBox(it, 'wonimg')
            + '<div style="flex:1"><div class="taskname">' + esc(it.name) + '</div>'
            + '<div class="taskrew">' + it.price + ' звёзд</div></div>'
            + '<button class="taskbtn" onclick="sellItem(\'' + esc(inv.uid) + '\')">Продать</button></div>';
        }).join('');
  }
  if (profileTab === 'history'){
    body = state.history.length === 0
      ? '<div class="empty">История пуста</div>'
      : state.history.slice(0, 50).map(function(h){
          return '<div class="task"><div class="taskico">🕘</div>'
            + '<div style="flex:1"><div class="taskname">' + esc(h.text) + '</div>'
            + '<div class="muted">' + new Date(h.date).toLocaleString('ru-RU') + '</div></div>'
            + '<div class="pill">' + esc(h.value) + '</div></div>';
        }).join('');
  }
  if (profileTab === 'rating'){
    if (!topList.length){
      body = '<div class="empty">' + (online ? 'Рейтинг пуст: пока никто ничего не заработал' : 'Рейтинг живёт на сервере.<br>Подключи бэкенд, чтобы видеть реальных игроков') + '</div>';
    } else {
      body = topList.map(function(r, i){
        return '<div class="task' + (r.id === user.id ? '" style="border-color:var(--blue)' : '') + '">'
          + '<div class="taskico">' + (i + 1) + '</div>'
          + '<div style="flex:1"><div class="taskname">' + esc(r.name) + '</div></div>'
          + '<div class="pill">' + STAR + r.earned + '</div></div>';
      }).join('');
      if (!top.some(function(r){ return r.id === user.id; })){
        body += '<div class="task"><div class="taskico">#</div>'
          + '<div style="flex:1"><div class="taskname">' + esc(user.name) + '</div>'
          + '<div class="muted">' + (state.rank ? 'Вы на #' + state.rank + ' месте' : 'Вне рейтинга') + '</div></div>'
          + '<div class="pill">' + STAR + state.earned + '</div></div>';
      }
    }
  }
  return topbar() + offlineNote()
    + '<div class="tabs">'
    + '<button class="' + (profileTab === 'profile' ? 'on' : '') + '" onclick="setProfileTab(\'profile\')">Профиль</button>'
    + '<button class="' + (profileTab === 'history' ? 'on' : '') + '" onclick="setProfileTab(\'history\')">История</button>'
    + '<button class="' + (profileTab === 'rating' ? 'on' : '') + '" onclick="setProfileTab(\'rating\')">Рейтинг</button>'
    + '</div>' + body;
}

async function sellItem(uid){
  const idx = state.inventory.findIndex(function(i){ return i.uid === uid; });
  if (idx < 0) return;
  const it = itemById(state.inventory[idx].id);
  if (online){
    try { applyState((await api('/api/sell', {uid:uid})).state); }
    catch(e){ toast(errText(e)); return; }
  } else {
    state.inventory.splice(idx, 1);
    state.stars += it.price; state.earned += it.price;
    pushLocal('sell', 'Продажа ' + it.name, '+' + it.price);
    persist();
  }
  notify('success'); render(); toast('Продано за ' + it.price);
}
/* ================= KEJSY: kartochka i spin ================= */
function poolPreview(c){
  const list = c.pool.map(itemById).slice().sort(function(a,b){ return b.rarity - a.rarity; });
  const total = list.reduce(function(s,i){ return s + i.rarity; }, 0);
  return '<div class="poolgrid">' + list.map(function(it){
    const chance = total ? (it.rarity / total * 100) : 0;
    return '<div class="poolitem">' + prizeBox(it, 'poolimg')
      + '<div class="poolname">' + esc(it.name) + '</div>'
      + '<div class="poolprice">' + STAR + it.price + '</div>'
      + '<div class="muted" style="font-size:10px">' + (chance >= 10 ? chance.toFixed(0) : chance.toFixed(1)) + '%</div>'
      + '</div>';
  }).join('') + '</div>';
}

function openCaseDetail(id){
  const c = caseById(id);
  if (!c) return;
  document.getElementById('modal-root').innerHTML =
    '<div class="modal" onclick="if(event.target===this)closeModal()"><div class="sheet">'
    + '<div class="sheettitle">' + esc(c.name) + '</div>'
    + '<div class="roul" id="roulbox"><div class="marker"></div>'
    + '<div class="rouldim">Нажми «Открыть», чтобы крутить</div></div>'
    + '<div id="result"></div>'
    + '<div class="poollabel">Возможные призы и шансы</div>'
    + poolPreview(c)
    + '<div class="row" style="margin-top:12px" id="casebtns">'
    + '<button class="btn sec" onclick="closeModal()">Закрыть</button>'
    + '<button class="btn" onclick="spinCase(\'' + c.id + '\')" ' + (state.stars < c.price ? 'disabled' : '') + '>Открыть за ' + c.price + '</button>'
    + '</div></div></div>';
  hap('sel');
}

function localRoll(pool){
  const list = pool.map(itemById);
  const total = list.reduce(function(s,i){ return s + i.rarity; }, 0);
  let r = Math.random() * total;
  for (let i = 0; i < list.length; i++){ r -= list[i].rarity; if (r <= 0) return list[i]; }
  return list[0];
}

let spinning = false;

/* Priz opredeljaet SERVER (odnim zaprosom, do animacii), klient tolko
   krasivo domatyvaet lentu do nego. Podkrutit rezultat iz brauzera nelzja. */
async function spinCase(id){
  const c = caseById(id);
  if (!c || spinning) return;
  if (state.stars < c.price){ toast('Недостаточно звёзд'); return; }
  spinning = true;
  const btns = document.getElementById('casebtns');
  if (btns) btns.querySelectorAll('button').forEach(function(b){ b.disabled = true; });

  let won;
  if (online){
    try { const d = await api('/api/case/open', {case_id:c.id}); won = itemById(d.item_id); applyState(d.state); }
    catch(e){ spinning = false; if (btns) btns.querySelectorAll('button').forEach(function(b){ b.disabled = false; }); toast(errText(e)); return; }
  } else {
    state.stars -= c.price;
    state.caseOpens = (state.caseOpens || 0) + 1;
    won = localRoll(c.pool);
    if (won.stars){ state.stars += won.price; state.earned += won.price; }
    else state.inventory.unshift({uid:String(Date.now()) + Math.random(), id:won.id});
    pushLocal('case', c.name + ': ' + won.name, '+' + won.price);
    persist(); paintBalance();
  }

  const WIN_INDEX = 35, CELL = 96, GAP = 10, STEP = CELL + GAP;
  const strip = [];
  for (let i = 0; i < 42; i++) strip.push(localRoll(c.pool));
  strip[WIN_INDEX] = won;
  const box = document.getElementById('roulbox');
  box.innerHTML = '<div class="marker"></div><div class="roulline" id="roulline">'
    + strip.map(function(it){ return '<div class="roulitem">' + prizeBox(it) + '</div>'; }).join('')
    + '</div>';
  hap('medium');
  const line = document.getElementById('roulline');
  const jitter = (Math.random() - 0.5) * (CELL * 0.5);
  const offset = 10 + WIN_INDEX * STEP + CELL / 2 - box.clientWidth / 2 + jitter;
  requestAnimationFrame(function(){
    line.classList.add('go');
    line.style.transform = 'translateX(-' + offset + 'px)';
  });

  setTimeout(function(){
    spinning = false;
    notify('success');
    const res = document.getElementById('result');
    if (res){
      res.innerHTML = '<div class="wonrow">' + prizeBox(won, 'wonimg')
        + '<div style="flex:1"><div class="taskname">' + esc(won.name) + '</div>'
        + '<div class="taskrew">' + (won.stars ? 'зачислено на баланс' : won.price + ' звёзд') + '</div></div></div>';
    }
    if (btns){
      btns.innerHTML = '<button class="btn sec" onclick="closeModal()">Забрать</button>'
        + '<button class="btn" onclick="spinCase(\'' + c.id + '\')" ' + (state.stars < c.price ? 'disabled' : '') + '>Ещё за ' + c.price + '</button>';
    }
    paintBalance();
    refreshFeed();
  }, 4400);
}

function closeModal(){
  if (spinning) return;
  document.getElementById('modal-root').innerHTML = '';
  render();
}

function topUp(){
  const link = 'https://t.me/' + BOT_USERNAME;
  if (tg && tg.openTelegramLink) tg.openTelegramLink(link); else window.open(link, '_blank');
}

/* ================= NAVIGACIJA I START ================= */
const TABS = [
  {id:'home', label:'Главная', icon:'home'},
  {id:'tasks', label:'Задания', icon:'tasks'},
  {id:'crash', label:'Краш', icon:'crash'},
  {id:'pvp', label:'Монетка', icon:'pvp'},
  {id:'modes', label:'Режимы', icon:'modes'},
  {id:'profile', label:'Профиль', icon:'profile'}
];

function tabbar(){
  return '<div class="tabinner">' + TABS.map(function(t){
    return '<button class="tab ' + (ui.tab === t.id ? 'active' : '') + '" onclick="go(\'' + t.id + '\')">'
      + ICONS[t.icon] + '<span>' + t.label + '</span></button>';
  }).join('') + '</div>';
}

function go(id){
  if (mines.active && id !== 'modes'){ toast('Сначала забери или доиграй мины'); return; }
  if (!online && localCrash.running){ toast('Сначала забери ставку'); return; }
  ui.tab = id; hap('sel'); saveUi(); render();
  window.scrollTo(0, 0);
}

const VIEWS = {home:viewHome, tasks:viewTasks, crash:viewCrash, pvp:viewPvp, modes:viewModes, profile:viewProfile};

function render(){
  const view = VIEWS[ui.tab] || viewHome;
  document.getElementById('view').innerHTML = view();
  document.getElementById('tabbar').innerHTML = tabbar();
  if (ui.tab === 'crash') startCrashLoop(); else stopCrashLoop();
}

async function refreshFeed(){
  if (!online) return;
  try {
    const d = await api('/api/feed');
    live = d.live || []; topList = d.top || [];
    srvOffset = d.serverNow - Date.now();
    applyState(d.state);
    if (ui.tab === 'home' || ui.tab === 'profile') render();
  } catch(e){}
}

async function boot(){
  ui = loadUi();
  if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user){
    const u = tg.initDataUnsafe.user;
    user.id = u.id;
    user.name = [u.first_name, u.last_name].filter(Boolean).join(' ') || (u.username ? '@' + u.username : 'Игрок');
    if (u.photo_url) user.photo = u.photo_url;
  }
  state = loadLocal();
  render();

  if (!API_BASE){ toast('Бэкенд не подключён: играешь в офлайн-демо'); return; }
  try {
    const d = await api('/api/sync');
    online = true;
    srvOffset = d.serverNow - Date.now();
    if (d.catalog){ ITEMS = d.catalog.items; CASES = d.catalog.cases; }
    if (d.user){
      user.id = d.user.id;
      user.name = d.user.name || user.name;
      if (d.user.photo) user.photo = d.user.photo;
    }
    live = d.live || []; topList = d.top || [];
    state = Object.assign({}, BLANK, d.state);
    render();
    setInterval(function(){ if (ui.tab !== 'crash') refreshFeed(); }, 10000);
  } catch(e){
    online = false;
    render();
    toast('Сервер недоступен, включён офлайн-режим');
  }
}

boot();
