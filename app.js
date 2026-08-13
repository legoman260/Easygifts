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

// Цены переведены в более "реальный" масштаб (x2.5 от исходных).
// rarity (шансы выпадения) НЕ менялись — соотношение вероятностей то же самое,
// поэтому мат.ожидание/эдж заведения относительно цены кейса остались как были.
// Цены переведены в более "реальный" масштаб. rarity (шансы выпадения) НЕ
// менялась для существующих подарков — соотношение вероятностей между ними
// то же самое. Добавлены "звёздные" призы (stars:true) — это не картинка,
// а просто мгновенное начисление звёзд, частый "безопасный" исход, чтобы
// дешёвые кейсы не прыгали сразу на дорогой подарок.
const ITEMS = [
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

// Пулы теперь собраны по ценовым уровням: минимальный возможный приз кейса
// близок к его цене (а не в разы дороже), топ-приз даёт "азарт" на ступень выше.
const CASES = [
  {id:'rgb_capsule_case', name:'RGB Capsule Case', price:25, badge:'Новый', badgeType:'new', isNew:true, pool:['stars_20','item_01','item_02','item_04','item_05','item_08']},
  {id:'star_case', name:'Star Case', price:5, isNew:false, pool:['stars_5','stars_10','item_01']},
  {id:'lite_case', name:'Lite Case', price:10, isNew:false, pool:['stars_10','stars_20','item_01','item_02']},
  {id:'regular_case', name:'Regular Case', price:35, isNew:false, pool:['stars_20','item_01','item_02','item_03','item_04']},
  {id:'farm_case', name:'Farm Case', price:45, isNew:false, pool:['item_02','item_03','item_04','item_05']},
  {id:'flex_case', name:'Flex Case', price:75, isNew:false, pool:['item_04','item_05','item_06','item_07']},
  {id:'vision_case', name:'Vision Case', price:105, isNew:false, pool:['item_05','item_06','item_07','item_08']},
  {id:'fresh_case', name:'Fresh Case', price:135, isNew:false, pool:['item_06','item_07','item_08','item_09']},
  {id:'easy_case', name:'Easy Case', price:180, isNew:false, pool:['item_07','item_08','item_09','item_10']},
  {id:'gold_case', name:'Gold Case', price:270, isNew:false, pool:['item_08','item_09','item_10','item_11','item_12']}
];

const SORTS = ['Лимитированные','Сначала дешёвые','Сначала дорогие','Новинки'];

const DEFAULT_STATE = {
  stars: 33,
  earned: 55,
  tickets: 0,
  rank: 564798,
  tab: 'home',
  sort: 0,
  inventory: [],
  history: [],
  tasks: {},        // {taskId: true} — задание засчитано и награда выдана
  caseOpens: 0,      // сколько кейсов открыто всего — для задания "Открыть 3 кейса"
  dailyClaimedAt: 0  // timestamp последнего получения ежедневной награды
};

let state = load();
let user = {name:'Игрок', photo:'assets/ui/avatar.png'};
if (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) {
  const u = tg.initDataUnsafe.user;
  user.name = u.first_name || 'Игрок';
  if (u.photo_url) user.photo = u.photo_url;
}

function load(){
  try {
    const raw = localStorage.getItem('easygift_state');
    if (!raw) return Object.assign({}, DEFAULT_STATE);
    return Object.assign({}, DEFAULT_STATE, JSON.parse(raw));
  } catch(e){ return Object.assign({}, DEFAULT_STATE); }
}
function save(){ localStorage.setItem('easygift_state', JSON.stringify(state)); }
function hap(t){ if (tg && tg.HapticFeedback){ if (t==='sel') tg.HapticFeedback.selectionChanged(); else tg.HapticFeedback.impactOccurred(t||'light'); } }
function notify(t){ if (tg && tg.HapticFeedback) tg.HapticFeedback.notificationOccurred(t); }
function itemById(id){ return ITEMS.find(function(i){ return i.id === id; }); }
// Для звёздных призов (stars:true) картинка не нужна — просто крупная звезда с числом.
function itemVisual(it, cls){
  if (it.stars) return '<div class="'+(cls||'')+' starsprize">'+STAR+'<span>'+it.price+'</span></div>';
  return img('assets/items/'+it.id+'.png', cls, it.name);
}
function img(src, cls, alt){
  return '<img class="'+(cls||'')+'" src="'+src+'" alt="'+(alt||'')+'" onerror="this.replaceWith(makePh())">';
}
function makePh(){ const d=document.createElement('div'); d.className='ph'; d.textContent='нет картинки'; return d; }
window.makePh = makePh;

function toast(text){
  const root = document.getElementById('toast');
  root.innerHTML = '<div>'+text+'</div>';
  const el = root.firstChild;
  requestAnimationFrame(function(){ el.classList.add('show'); });
  setTimeout(function(){ el.classList.remove('show'); setTimeout(function(){ root.innerHTML=''; },220); }, 1700);
}

function topbar(){
  return '<div class="topbar">'
    + '<img class="avatar" src="'+user.photo+'" alt="" onerror="this.src=\'assets/ui/avatar.png\'">'
    + '<div class="topinfo"><div class="topname">'+user.name+'</div><div class="topsub">'+state.earned+' звёзд заработано</div></div>'
    + '<div class="balance">'+STAR+'<span id="bal">'+state.stars+'</span></div>'
    + '<button class="addbtn" onclick="topUp()">+</button>'
    + '</div>';
}

function livestrip(){
  let s = '';
  for (let i=1;i<=8;i++) s += '<div class="liveitem">'+img('assets/live/live_'+i+'.png','','')+'</div>';
  return '<div class="live"><div class="livelabel"><div class="livedot"></div><span>LIVE</span></div><div class="livestrip">'+s+'</div></div>';
}

function sortbar(){
  return '<div class="sort" onclick="nextSort()">'
    + '<div><div class="sortlabel">Сортировка</div><div class="sortvalue">'+SORTS[state.sort]+'</div></div>'
    + '<div class="sortarrows"><div>▲</div><div>▼</div></div></div>';
}

function sortedCases(){
  const list = CASES.slice();
  if (state.sort === 1) list.sort(function(a,b){ return a.price-b.price; });
  if (state.sort === 2) list.sort(function(a,b){ return b.price-a.price; });
  if (state.sort === 3) list.sort(function(a,b){ return (b.isNew?1:0)-(a.isNew?1:0); });
  if (state.sort === 0) list.sort(function(a,b){ return (b.badge?1:0)-(a.badge?1:0); });
  return list;
}

function caseCard(c){
  let head = '<div class="casename">'+c.name+'</div>';
  if (c.badge) head += '<div class="badge '+c.badgeType+'">'+c.badge+'</div>';
  if (c.progress){
    const p = Math.round(c.progress.cur/c.progress.max*100);
    head += '<div class="progress"><div class="progressfill" style="width:'+p+'%"></div><div class="progresstext">'+c.progress.cur+' / '+c.progress.max+'</div></div>';
  }
  return '<div class="case" onclick="openCaseDetail(\''+c.id+'\')">'+head
    + '<div class="caseimg">'+img('assets/cases/'+c.id+'.png','',c.name)+'</div>'
    + '<div class="price">'+STAR+c.price+'</div></div>';
}

function viewHome(){
  return topbar()+livestrip()+sortbar()
    + '<div class="grid">'+sortedCases().map(caseCard).join('')+'</div>';
}

// API_BASE — адрес бэкенда, который умеет проверять подписку через Bot API
// (см. server.py). Пока не задеплоено — оставь пустым, кнопка проверки
// скажет "сервис недоступен" вместо того чтобы засчитывать подписку вслепую.
const API_BASE = ''; // например 'https://api.твойдомен.ру'
const CHANNEL_USERNAME = 'telegram'; // без @, тот же канал что в bot.py/index.html
const BOT_USERNAME = 'EasyGiftBot'; // ЗАМЕНИ на реальный @username своего бота

const TASKS = [
  {id:'sub', ico:'📢', name:'Подписаться на канал', reward:5, url:'https://t.me/'+CHANNEL_USERNAME, kind:'server'},
  {id:'invite', ico:'👥', name:'Пригласить друга', reward:13, kind:'server'},
  {id:'open3', ico:'🎁', name:'Открыть 3 кейса', reward:8, kind:'auto'},
  {id:'crash', ico:'🚀', name:'Сыграть в Краш', reward:5, kind:'auto'},
  {id:'daily', ico:'🗓', name:'Ежедневный вход', reward:3, kind:'daily'}
];

function isDailyAvailable(){
  const last = new Date(state.dailyClaimedAt);
  const now = new Date();
  return state.dailyClaimedAt === 0 || last.toDateString() !== now.toDateString();
}

function taskStatus(t){
  if (t.kind === 'daily') return isDailyAvailable() ? 'available' : 'done';
  if (t.kind === 'auto'){
    if (state.tasks[t.id]) return 'done';
    return 'locked'; // выполняется автоматически самим действием, кнопки для клика нет
  }
  // server: подписка / реферал — нужна серверная проверка
  if (state.tasks[t.id]) return 'done';
  return 'checkable';
}

function taskProgressLabel(t){
  if (t.id === 'open3') return Math.min(state.caseOpens,3)+'/3 кейсов открыто';
  return '';
}

function viewTasks(){
  let s = topbar()+'<div class="h2">Задания</div>';
  TASKS.forEach(function(t){
    const status = taskStatus(t);
    const prog = taskProgressLabel(t);
    let btnLabel = 'Выполнить';
    let btnCls = '';
    let onclick = '';
    if (status === 'done'){ btnLabel = 'Готово'; btnCls = 'done'; }
    else if (status === 'locked'){ btnLabel = 'Авто'; btnCls = 'done'; }
    else if (t.kind === 'daily'){ btnLabel = 'Забрать'; onclick = 'claimDaily()'; }
    else if (t.kind === 'server'){ btnLabel = t.id==='sub' ? 'Проверить' : 'Пригласить'; onclick = t.id==='sub' ? 'checkSub()' : 'inviteFriend()'; }
    s += '<div class="task"><div class="taskico">'+t.ico+'</div>'
      + '<div style="flex:1"><div class="taskname">'+t.name+'</div><div class="taskrew">+'+t.reward+' звёзд</div>'
      + (prog?'<div class="muted">'+prog+'</div>':'')+'</div>'
      + '<button class="taskbtn '+btnCls+'" '+(onclick?'onclick="'+onclick+'"':'')+' '+(status==='done'||status==='locked'?'disabled':'')+'>'+btnLabel+'</button></div>';
  });
  return s;
}

function grantTask(id){
  const t = TASKS.find(function(x){ return x.id===id; });
  if (!t || state.tasks[id]) return;
  state.tasks[id] = true;
  state.stars += t.reward; state.earned += t.reward;
  state.history.unshift({type:'task', text:'Задание: '+t.name, value:'+'+t.reward, date:Date.now()});
  save(); notify('success'); render();
  toast('Награда получена: +'+t.reward);
}

function claimDaily(){
  if (!isDailyAvailable()) return;
  const t = TASKS.find(function(x){ return x.id==='daily'; });
  state.dailyClaimedAt = Date.now();
  state.stars += t.reward; state.earned += t.reward;
  state.history.unshift({type:'task', text:'Ежедневная награда', value:'+'+t.reward, date:Date.now()});
  save(); notify('success'); render();
  toast('Награда получена: +'+t.reward);
}

// Проверка подписки — реальная, через бэкенд (server.py), который спрашивает
// у Telegram Bot API bot.getChatMember. Без этого бэкенда честно проверить
// подписку из браузера НЕВОЗМОЖНО (у клиента нет доступа к Bot API), поэтому
// кнопка просто открывает канал, пока API_BASE не настроен.
async function checkSub(){
  if (state.tasks.sub) return;
  if (tg && tg.openTelegramLink) tg.openTelegramLink('https://t.me/'+CHANNEL_USERNAME);
  if (!API_BASE){
    toast('Сервис проверки не настроен (см. server.py)');
    return;
  }
  toast('Проверяю подписку...');
  try {
    const initData = tg && tg.initData ? tg.initData : '';
    const res = await fetch(API_BASE+'/api/check_subscription', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify({initData: initData, channel: CHANNEL_USERNAME})
    });
    const data = await res.json();
    if (data.subscribed) grantTask('sub');
    else toast('Подписка не найдена. Подпишись и нажми ещё раз');
  } catch(e){
    toast('Не удалось проверить, попробуй позже');
  }
}

// Реферал — по-хорошему считается на сервере бота (по deep-link t.me/bot?start=ref_<id>),
// т.к. только бот видит, кто реально пришёл по чьей ссылке. Здесь просто делимся ссылкой;
// начисление награды должно приходить с сервера (см. пояснение в чате), не с клиента.
function inviteFriend(){
  const uid = (tg && tg.initDataUnsafe && tg.initDataUnsafe.user) ? tg.initDataUnsafe.user.id : '';
  const link = 'https://t.me/'+BOT_USERNAME+'?start=ref_'+uid;
  if (tg && tg.switchInlineQuery){
    tg.switchInlineQuery('Забирай подарки в Easy Gift: '+link, ['users','groups']);
  } else if (navigator.share){
    navigator.share({title:'Easy Gift', text:'Забирай подарки в Easy Gift', url:link});
  } else {
    navigator.clipboard && navigator.clipboard.writeText(link);
    toast('Ссылка скопирована');
  }
}

let crash = {running:false, mult:1, point:1, bet:10, timer:null, cashed:false};

const BOT_NAMES = ['Артём','Ксюша','Данил','Милана','Рустам','Егор','Соня','Тимур','Аня','Влад','Настя','Игорь'];
let crashPlayers = [];

function genCrashPlayers(){
  const n = 4 + Math.floor(Math.random()*3);
  const used = [];
  crashPlayers = [];
  for (let i=0;i<n;i++){
    let name;
    do { name = BOT_NAMES[Math.floor(Math.random()*BOT_NAMES.length)]; } while (used.indexOf(name)>=0);
    used.push(name);
    // у части игроков цель выше точки краха — они не успеют забрать (проиграют)
    const willBust = Math.random() < 0.35;
    const target = willBust ? crash.point + Math.random()*1.5 : 1.1 + Math.random()*(Math.max(1.2,crash.point-1.05));
    crashPlayers.push({name:name, bet:[5,10,25,50,75][Math.floor(Math.random()*5)], target:target, out:false, bust:false});
  }
}

function renderCrashPlayers(){
  return crashPlayers.map(function(p){
    let status = '<span class="muted">в игре</span>';
    if (p.out) status = '<span style="color:var(--green);font-weight:700">×'+p.target.toFixed(2)+'</span>';
    if (p.bust) status = '<span style="color:var(--red);font-weight:700">крах</span>';
    return '<div class="crashplayer"><span>'+p.name+'</span><span class="muted">'+p.bet+'★</span>'+status+'</div>';
  }).join('');
}

function viewCrash(){
  return topbar()
    + '<div class="crashbox"><div class="mult'+(crash.running?' run':'')+'" id="mult">'+crash.mult.toFixed(2)+'x</div></div>'
    + '<div class="stake">'+STAR+'<input id="bet" type="number" min="1" value="'+crash.bet+'"></div>'
    + '<div class="chipset"><div class="chip" onclick="setBet(5)">5</div><div class="chip" onclick="setBet(10)">10</div><div class="chip" onclick="setBet(25)">25</div><div class="chip" onclick="setBet(50)">50</div></div>'
    + (crash.running
        ? '<button class="btn green" onclick="cashout()">Забрать '+(crash.bet*crash.mult).toFixed(0)+'</button>'
        : '<button class="btn" onclick="startCrash()">Сделать ставку</button>')
    + '<div class="muted" style="text-align:center;margin-top:12px">Множитель растёт, забирай до краха</div>'
    + '<div class="h2" style="margin-top:16px">Игроки в раунде</div>'
    + '<div id="crashplayers">'+renderCrashPlayers()+'</div>';
}

function setBet(v){ crash.bet = v; hap('sel'); render(); }

function startCrash(){
  const input = document.getElementById('bet');
  const bet = Math.max(1, parseInt(input && input.value ? input.value : crash.bet, 10) || 1);
  if (bet > state.stars) { toast('Недостаточно звёзд'); return; }
  crash.bet = bet;
  state.stars -= bet;
  save();
  crash.running = true; crash.cashed = false; crash.mult = 1;
  crash.point = Math.max(1.01, Math.pow(Math.random(), -0.55));
  genCrashPlayers();
  render();
  crash.timer = setInterval(function(){
    crash.mult = crash.mult * 1.012 + 0.002;
    if (crash.mult >= crash.point) { bust(); return; }
    const el = document.getElementById('mult');
    if (el) el.textContent = crash.mult.toFixed(2)+'x';
    const btn = document.querySelector('.btn.green');
    if (btn) btn.textContent = 'Забрать '+(crash.bet*crash.mult).toFixed(0);
    let changed = false;
    crashPlayers.forEach(function(p){
      if (!p.out && !p.bust && crash.mult >= p.target){ p.out = true; changed = true; }
    });
    if (changed){
      const pl = document.getElementById('crashplayers');
      if (pl) pl.innerHTML = renderCrashPlayers();
    }
    if (Math.random() < 0.06) hap('light');
  }, 90);
}

function cashout(){
  if (!crash.running) return;
  clearInterval(crash.timer);
  const win = Math.floor(crash.bet*crash.mult);
  state.stars += win; state.earned += Math.max(0, win-crash.bet);
  state.history.unshift({type:'crash', text:'Краш x'+crash.mult.toFixed(2), value:'+'+win, date:Date.now()});
  crash.running = false; crash.cashed = true;
  save(); notify('success'); render();
  toast('Забрано '+win);
  grantTask('crash');
}

function bust(){
  clearInterval(crash.timer);
  crash.running = false;
  state.history.unshift({type:'crash', text:'Краш x'+crash.point.toFixed(2), value:'-'+crash.bet, date:Date.now()});
  save(); notify('error'); render();
  const el = document.getElementById('mult');
  if (el){ el.className = 'mult bust'; el.textContent = crash.point.toFixed(2)+'x'; }
  crashPlayers.forEach(function(p){ if (!p.out) p.bust = true; });
  const pl = document.getElementById('crashplayers');
  if (pl) pl.innerHTML = renderCrashPlayers();
  toast('Крах на '+crash.point.toFixed(2)+'x');
  grantTask('crash');
}

let pvp = {side:'heads', bet:10, spinning:false, result:null};

// Орёл и решка — визуально разные грани, а не один и тот же символ,
// который просто подставлялся под выбор игрока.
function coinFace(side){
  if (side === 'heads') return '<span class="coinico">🦅</span><span class="coinlabel">ОРЁЛ</span>';
  return '<span class="coinico">Ⅰ</span><span class="coinlabel">РЕШКА</span>';
}

function viewPvp(){
  const shown = pvp.spinning ? pvp.side : (pvp.result || pvp.side);
  return topbar()
    + '<div class="h2">PVP монетка</div>'
    + '<div class="coin '+shown+(pvp.spinning?' spin':'')+'" id="coin">'+coinFace(shown)+'</div>'
    + '<div class="row" style="margin-bottom:12px">'
    + '<button class="btn '+(pvp.side==='heads'?'':'sec')+'" onclick="pickSide(\'heads\')">Орёл</button>'
    + '<button class="btn '+(pvp.side==='tails'?'':'sec')+'" onclick="pickSide(\'tails\')">Решка</button></div>'
    + '<div class="stake">'+STAR+'<input id="pvpbet" type="number" min="1" value="'+pvp.bet+'"></div>'
    + '<button class="btn" onclick="flip()" '+(pvp.spinning?'disabled':'')+'>Играть против бота</button>';
}

function pickSide(s){ pvp.side = s; pvp.result = null; hap('sel'); render(); }

function flip(){
  const input = document.getElementById('pvpbet');
  const bet = Math.max(1, parseInt(input && input.value ? input.value : pvp.bet, 10) || 1);
  if (bet > state.stars){ toast('Недостаточно звёзд'); return; }
  pvp.bet = bet; state.stars -= bet; pvp.spinning = true; pvp.result = null; save(); render();
  setTimeout(function(){
    const res = Math.random() < 0.5 ? 'heads' : 'tails';
    pvp.spinning = false; pvp.result = res;
    const coin = document.getElementById('coin');
    if (coin){ coin.className = 'coin '+res; coin.innerHTML = coinFace(res); }
    if (res === pvp.side){
      const win = bet*2;
      state.stars += win; state.earned += bet;
      state.history.unshift({type:'pvp', text:'PVP победа', value:'+'+win, date:Date.now()});
      notify('success'); save(); render(); toast('Победа, +'+win);
    } else {
      state.history.unshift({type:'pvp', text:'PVP поражение', value:'-'+bet, date:Date.now()});
      notify('error'); save(); render(); toast('Поражение');
    }
  }, 1600);
}

let mines = {active:false, bet:10, bombs:[], opened:[], mult:1, finished:false};

function viewModes(){
  let cells = '';
  for (let i=0;i<25;i++){
    let cls = 'cell';
    let txt = '';
    if (mines.opened.indexOf(i) >= 0){ cls += ' open'; txt = '💎'; }
    if (!mines.active && mines.finished && mines.bombs.indexOf(i) >= 0){ cls += ' boom'; txt = '💣'; }
    cells += '<div class="'+cls+'" onclick="pick('+i+')">'+txt+'</div>';
  }
  return topbar()
    + '<div class="h2">Режимы</div>'
    + '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center"><div><div class="taskname">Мины</div><div class="muted">3 бомбы на поле 5x5</div></div><div class="pill">x'+mines.mult.toFixed(2)+'</div></div></div>'
    + '<div class="minesgrid-wrap"><div class="mines">'+cells+'</div></div>'
    + '<div class="stake">'+STAR+'<input id="minebet" type="number" min="1" value="'+mines.bet+'"></div>'
    + (mines.active
        ? '<button class="btn green" onclick="minesCash()">Забрать '+Math.floor(mines.bet*mines.mult)+'</button>'
        : '<button class="btn" onclick="minesStart()">Начать игру</button>')
    + '<div class="panel" style="margin-top:16px"><div class="taskname">Апгрейд</div><div class="muted" style="margin:6px 0 12px 0">Шанс 40 процентов удвоить ставку</div><button class="btn sec" onclick="upgrade()">Апгрейд x2</button></div>';
}

function minesStart(){
  const input = document.getElementById('minebet');
  const bet = Math.max(1, parseInt(input && input.value ? input.value : mines.bet, 10) || 1);
  if (bet > state.stars){ toast('Недостаточно звёзд'); return; }
  mines.bet = bet; state.stars -= bet;
  mines.active = true; mines.finished = false; mines.opened = []; mines.mult = 1; mines.bombs = [];
  while (mines.bombs.length < 3){
    const n = Math.floor(Math.random()*25);
    if (mines.bombs.indexOf(n) < 0) mines.bombs.push(n);
  }
  save(); render();
}

function pick(i){
  if (!mines.active) return;
  if (mines.opened.indexOf(i) >= 0) return;
  if (mines.bombs.indexOf(i) >= 0){
    mines.active = false; mines.finished = true;
    state.history.unshift({type:'mines', text:'Мины взрыв', value:'-'+mines.bet, date:Date.now()});
    save(); notify('error'); render(); toast('Бомба');
    return;
  }
  mines.opened.push(i);
  mines.mult = mines.mult * (25 - mines.opened.length + 1) / (25 - mines.opened.length + 1 - 3);
  hap('light'); render();
}

function minesCash(){
  const win = Math.floor(mines.bet*mines.mult);
  state.stars += win; state.earned += Math.max(0, win-mines.bet);
  state.history.unshift({type:'mines', text:'Мины x'+mines.mult.toFixed(2), value:'+'+win, date:Date.now()});
  mines.active = false; mines.finished = true;
  save(); notify('success'); render(); toast('Забрано '+win);
}

function upgrade(){
  const bet = 10;
  if (state.stars < bet){ toast('Недостаточно звёзд'); return; }
  state.stars -= bet;
  if (Math.random() < 0.4){
    state.stars += bet*2; state.earned += bet;
    state.history.unshift({type:'upgrade', text:'Апгрейд успех', value:'+'+bet*2, date:Date.now()});
    notify('success'); toast('Апгрейд удался');
  } else {
    state.history.unshift({type:'upgrade', text:'Апгрейд провал', value:'-'+bet, date:Date.now()});
    notify('error'); toast('Апгрейд не удался');
  }
  save(); render();
}

let profileTab = 'profile';

function viewProfile(){
  let body = '';
  if (profileTab === 'profile'){
    body = '<div class="panel"><div class="rowuser">'
      + '<img class="avatar" src="'+user.photo+'" alt="" onerror="this.src=\'assets/ui/avatar.png\'">'
      + '<div style="flex:1"><div class="topname">'+user.name+'</div><div class="rank">Вы на #'+state.rank+' месте</div></div>'
      + '<div class="pill">'+TICKET+state.tickets+'</div></div></div>';
    if (state.inventory.length === 0){
      body += '<div class="empty">Не найдено нераспределённых<br>подарков</div>';
    } else {
      body += state.inventory.map(function(it){
        const item = itemById(it.id);
        return '<div class="wonrow">'+itemVisual(item,'')
          + '<div style="flex:1"><div class="taskname">'+item.name+'</div><div class="taskrew">'+item.price+' звёзд</div></div>'
          + '<button class="taskbtn" onclick="sellItem(\''+it.uid+'\')">Продать</button></div>';
      }).join('');
    }
  }
  if (profileTab === 'history'){
    body = state.history.length === 0
      ? '<div class="empty">История пуста</div>'
      : state.history.slice(0,50).map(function(h){
          return '<div class="task"><div class="taskico">🕘</div><div style="flex:1"><div class="taskname">'+h.text+'</div><div class="muted">'+new Date(h.date).toLocaleString('ru-RU')+'</div></div><div class="pill">'+h.value+'</div></div>';
        }).join('');
  }
  if (profileTab === 'rating'){
    const rows = [[1,'Артём',18420],[2,'Kirill',15990],[3,'Мария',12310],[4,'Denis',9870],[5,'Амина',8140]];
    body = rows.map(function(r){
      return '<div class="task"><div class="taskico">'+r[0]+'</div><div style="flex:1"><div class="taskname">'+r[1]+'</div></div><div class="pill">'+STAR+r[2]+'</div></div>';
    }).join('') + '<div class="task"><div class="taskico">#</div><div style="flex:1"><div class="taskname">'+user.name+'</div><div class="muted">Вы на #'+state.rank+' месте</div></div><div class="pill">'+STAR+state.earned+'</div></div>';
  }
  return topbar()
    + '<div class="tabs">'
    + '<button class="'+(profileTab==='profile'?'on':'')+'" onclick="setProfileTab(\'profile\')">Профиль</button>'
    + '<button class="'+(profileTab==='history'?'on':'')+'" onclick="setProfileTab(\'history\')">История</button>'
    + '<button class="'+(profileTab==='rating'?'on':'')+'" onclick="setProfileTab(\'rating\')">Рейтинг</button>'
    + '</div>' + body;
}

function setProfileTab(t){ profileTab = t; hap('sel'); render(); }

function sellItem(uid){
  const idx = state.inventory.findIndex(function(i){ return i.uid === uid; });
  if (idx < 0) return;
  const item = itemById(state.inventory[idx].id);
  state.inventory.splice(idx,1);
  state.stars += item.price; state.earned += item.price;
  state.history.unshift({type:'sell', text:'Продажа '+item.name, value:'+'+item.price, date:Date.now()});
  save(); notify('success'); render(); toast('Продано за '+item.price);
}

function rollItem(pool){
  const list = pool.map(itemById);
  const total = list.reduce(function(s,i){ return s+i.rarity; }, 0);
  let r = Math.random()*total;
  for (let i=0;i<list.length;i++){ r -= list[i].rarity; if (r <= 0) return list[i]; }
  return list[0];
}

// Шаг 1: открываем карточку кейса — сверху пустая рулетка (ещё не крутится),
// снизу список всех призов, которые могут выпасть, отсортированный от частых к редким.
function poolPreview(c){
  const list = c.pool.map(itemById).slice().sort(function(a,b){ return b.rarity-a.rarity; });
  return '<div class="poolgrid">' + list.map(function(it){
    return '<div class="poolitem">'
      + '<div class="poolimg">'+itemVisual(it,'')+'</div>'
      + '<div class="poolname">'+it.name+'</div>'
      + '<div class="poolprice">'+STAR+it.price+'</div>'
      + '</div>';
  }).join('') + '</div>';
}

function openCaseDetail(id){
  const c = CASES.find(function(x){ return x.id === id; });
  const root = document.getElementById('modal-root');
  root.innerHTML = '<div class="modal"><div class="sheet">'
    + '<div class="sheettitle">'+c.name+'</div>'
    + '<div class="roul" id="roulbox"><div class="marker"></div>'
    + '<div class="rouldim">Нажми «Открыть», чтобы крутить</div></div>'
    + '<div id="result"></div>'
    + '<div class="poollabel">Возможные призы</div>'
    + poolPreview(c)
    + '<div class="row" style="margin-top:12px">'
    + '<button class="btn sec" onclick="closeModal()">Закрыть</button>'
    + '<button class="btn" onclick="spinCase(\''+c.id+'\')" '+(state.stars<c.price?'disabled':'')+'>Открыть за '+c.price+'</button>'
    + '</div></div></div>';
  hap('sel');
}

// Шаг 2: собственно спин — тот же алгоритм выбора приза (rollItem), что и раньше.
function spinCase(id){
  const c = CASES.find(function(x){ return x.id === id; });
  if (state.stars < c.price){ toast('Недостаточно звёзд'); return; }
  state.stars -= c.price;
  state.caseOpens = (state.caseOpens||0) + 1;
  save();
  const won = rollItem(c.pool);
  const strip = [];
  for (let i=0;i<40;i++) strip.push(rollItem(c.pool));
  strip[35] = won;
  const box = document.getElementById('roulbox');
  box.innerHTML = '<div class="marker"></div><div class="roulline" id="roulline">'
    + strip.map(function(it){ return '<div class="roulitem">'+itemVisual(it,'')+'</div>'; }).join('')
    + '</div>';
  hap('medium');
  const line = document.getElementById('roulline');
  const offset = 35*106 + 48 - (Math.min(window.innerWidth,640)/2);
  requestAnimationFrame(function(){ line.style.transform = 'translateX(-'+offset+'px)'; });
  setTimeout(function(){
    state.inventory.unshift({uid:String(Date.now())+Math.random(), id:won.id});
    state.history.unshift({type:'case', text:c.name+': '+won.name, value:'+'+won.price, date:Date.now()});
    save(); notify('success');
    document.getElementById('result').innerHTML =
      '<div class="wonrow">'+itemVisual(won,'')
      + '<div style="flex:1"><div class="taskname">'+won.name+'</div><div class="taskrew">'+won.price+' звёзд</div></div></div>'
      + '<div class="row"><button class="btn sec" onclick="closeModal()">Забрать</button>'
      + '<button class="btn" onclick="quickSell(\''+won.id+'\')">Продать за '+won.price+'</button></div>';
    const bal = document.getElementById('bal');
    if (bal) bal.textContent = state.stars;
    if (state.caseOpens >= 3) grantTask('open3');
  }, 4400);
}

function quickSell(id){
  const item = itemById(id);
  const idx = state.inventory.findIndex(function(i){ return i.id === id; });
  if (idx >= 0) state.inventory.splice(idx,1);
  state.stars += item.price; state.earned += item.price;
  save(); closeModal(); toast('Продано за '+item.price);
}

function closeModal(){ document.getElementById('modal-root').innerHTML = ''; render(); }

function nextSort(){ state.sort = (state.sort+1)%SORTS.length; hap('sel'); save(); render(); }
function topUp(){ openStarsBot(); }
function openStarsBot(){
  if (tg && tg.openTelegramLink) tg.openTelegramLink('https://t.me/PremiumBot');
  else window.open('https://t.me/PremiumBot','_blank');
}

const TABS = [
  {id:'home', label:'Главная', icon:'home'},
  {id:'tasks', label:'Задания', icon:'tasks'},
  {id:'crash', label:'Краш', icon:'crash'},
  {id:'pvp', label:'PVP', icon:'pvp'},
  {id:'modes', label:'Режимы', icon:'modes'},
  {id:'profile', label:'Профиль', icon:'profile'}
];

function tabbar(){
  return '<div class="tabinner">'+TABS.map(function(t){
    return '<button class="tab '+(state.tab===t.id?'active':'')+'" onclick="go(\''+t.id+'\')">'+ICONS[t.icon]+'<span>'+t.label+'</span></button>';
  }).join('')+'</div>';
}

function go(id){
  if (crash.running) return;
  state.tab = id; hap('sel'); save(); render();
  window.scrollTo(0,0);
}

function render(){
  const v = document.getElementById('view');
  if (state.tab === 'home') v.innerHTML = viewHome();
  if (state.tab === 'tasks') v.innerHTML = viewTasks();
  if (state.tab === 'crash') v.innerHTML = viewCrash();
  if (state.tab === 'pvp') v.innerHTML = viewPvp();
  if (state.tab === 'modes') v.innerHTML = viewModes();
  if (state.tab === 'profile') v.innerHTML = viewProfile();
  document.getElementById('tabbar').innerHTML = tabbar();
}

render();
