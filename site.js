'use strict';

const projects = document.querySelectorAll('.projects');
const cards = Array.from(document.querySelectorAll('.project'));
const view = document.querySelector('#project-view');
const content = document.querySelector('#content');
const nextProject = document.querySelector('.next');
const switchers = document.querySelectorAll('.switch button');
const closeButton = view.querySelector('.close');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = null;
let returnAddress = null;

for (const btn of switchers) {
  btn.addEventListener('click', () => {
    const list = btn.id === 'list';
    for (const grid of projects) grid.classList.toggle('is-list', list);
    for (const b of switchers) b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
  });
}

const shots = {
  home: ['Home page', 'Survivor Resources homepage with two navigation options and an illustration of two people.'],
  phone: ['Phone layout · 390 px', 'The mobile interface with the Quick Exit control near the bottom of the screen.'],
  search: ['Support groups · Huntsville area', 'The support group search filtered by location, with cost, format and group type controls.'],
  resources: ['Resource directory', 'Resource categories with the counseling tab selected.']
};
function setupGallery() {
  const buttons = content.querySelectorAll('[data-shot]');
  const image = content.querySelector('.screen');
  const link = content.querySelector('.viewer');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const which = button.dataset.shot;
      image.src = link.href = 'assets/' + which + '.png';
      image.alt = shots[which][1];
      content.querySelector('.caption').textContent = shots[which][0] + ' · December 2026';
      for (const b of buttons) b.setAttribute('aria-pressed', b === button ? 'true' : 'false');
    });
  }
}

// Each entry follows the author's relational schema. A key after a slash identifies its parent table.
const schema = {
  Game: ['GameID','Title','Genre','ReleaseDate','Platform','Description','Status'],
  Book: ['BookID','GameID/Game','BookNumber','Title','ReleaseDate','Description'],
  Chapter: ['ChapterID','BookID/Book','ChapterNumber','Title','WordCount','ReleaseDate','IsPremium'],
  Choice: ['ChoiceID','ChapterID/Chapter','ChoiceText','IsPremiumChoice','OutcomeDescription','PointValue'],
  Player: ['PlayerID','Username','Email','DateJoined','Country','DeviceType'],
  PlayerProgress: ['ProgressID','PlayerID/Player','ChapterID/Chapter','DateStarted','DateCompleted','Status'],
  Transaction: ['TransactionID','PlayerID/Player','TransactionDate','Amount','ItemPurchased','PaymentMethod'],
  PremiumCurrencyAccount: ['WalletID','PlayerID/Player','DiamondBalance','KeyBalance','LastUpdated'],
  Employee: ['EmployeeID','Name','Role','Department','HireDate','Email'],
  WritingAssignment: ['AssignmentID','EmployeeID/Employee','ChapterID/Chapter','Role','DateAssigned'],
  ExpenseCategory: ['CategoryID','CategoryName','Description'],
  Expense: ['ExpenseID','CategoryID/ExpenseCategory','Department','Description','Amount','ExpenseDate','Vendor','PaymentStatus']
};
function setupSchema() {
  const picker = content.querySelector('select');
  const fields = content.querySelector('#fields');
  for (const key of Object.keys(schema)) picker.add(new Option(key, key));
  function activate(name) {
    picker.value = name;
    fields.replaceChildren();
    schema[name].forEach((field,i) => {
      const [key, ref] = field.split('/');
      const row = document.createElement('div');
      row.className = 'field';
      row.textContent = key;
      const kind = document.createElement('span');
      if (i === 0) kind.textContent = 'Primary key';
      if (ref) {
        const button = document.createElement('button');
        kind.textContent = (name === 'PremiumCurrencyAccount' ? 'Unique foreign key · ' : 'Foreign key · ');
        button.textContent = ref;
        button.type = 'button';
        button.setAttribute('aria-label','Explore related table ' + ref);
        button.onclick = () => {activate(ref); picker.focus({preventScroll:true});};
        kind.append(button);
      }
      row.append(kind);
      fields.append(row);
    });
  }
  picker.onchange = () => activate(picker.value);
  activate('PlayerProgress');
}

const groups = document.querySelectorAll('[data-group]');
const filters = document.querySelectorAll('[data-filter]');
function filterWork(category) {
  for (const group of groups) group.hidden = category !== 'all' && group.dataset.group !== category;
  for (const button of filters) button.setAttribute('aria-pressed', button.dataset.filter === category);
}
for (const button of filters) button.onclick = () => filterWork(button.dataset.filter);

function setupTasks() {
  const form = content.querySelector('.tasks form');
  const input = form.querySelector('input');
  const list = content.querySelector('.tasks ul');
  const progress = content.querySelector('.tasks output');
  function count() {
    progress.value = list.querySelectorAll(':checked').length + ' of ' + list.children.length + ' complete';
  }
  function add(text, done = false) {
    const item = document.createElement('li');
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = done;
    box.onchange = count;
    label.append(box, ' ' + text);
    const remove = document.createElement('button');
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', 'Remove ' + text);
    remove.onclick = () => {
      const next = item.nextElementSibling || item.previousElementSibling;
      item.remove();
      count();
      (next?.querySelector('button') || input).focus({preventScroll:true});
    };
    item.append(label, remove);
    list.append(item);
    count();
  }
  add('Sketch first screen', true);
  add('Finish the edit');
  add('Rehearsal at six');
  form.onsubmit = event => {
    event.preventDefault();
    const value = input.value.trim();
    if (value) add(value);
    input.value = '';
    input.focus();
  };
}

function setupStudio() {
  const stage = content.querySelector('.stage');
  const dancers = stage.querySelectorAll('i');
  const beats = content.querySelector('.beats');
  const cue = content.querySelector('#cue');
  const tempo = content.querySelector('#tempo');
  const play = content.querySelector('#play');
  const mirror = content.querySelector('#mirror');
  const seed = [
    ['Start in a line', [50,60],[32,60],[68,60],[14,60],[86,60]],
    ['Step forward', [50,40],[32,55],[68,55],[14,66],[86,66]],
    ['Open the V', [50,25],[30,42],[70,42],[12,60],[88,60]],
    ['Hold', [50,27],[32,49],[68,49],[14,71],[86,71]],
    ['Travel left', [35,30],[20,54],[55,48],[35,76],[78,66]],
    ['Turn', [35,50],[20,70],[52,28],[55,72],[78,48]],
    ['Come together', [50,65],[30,52],[70,52],[20,30],[80,30]],
    ['Finish facing front', [50,56],[32,56],[68,56],[14,56],[86,56]]
  ];
  let sequence, beat, reflected, timer;
  function draw(index) {
    beat = index;
    cue.value = sequence[beat][0];
    cue.setAttribute('aria-label', 'Movement cue for count ' + (beat + 1));
    Array.from(beats.children).forEach((b,i) => b.setAttribute('aria-pressed', i === beat));
    dancers.forEach((dancer,i) => {
      const [x,y] = sequence[beat][i+1];
      dancer.style.left = (reflected ? 100-x : x) + '%';
      dancer.style.top = y + '%';
    });
    mirror.setAttribute('aria-pressed', reflected);
  }
  function stop() {
    clearInterval(timer);
    timer = null;
    play.textContent = 'Play';
  }
  function start() {
    clearInterval(timer);
    timer = setInterval(() => draw((beat + 1) % sequence.length), 60000 / tempo.value);
    play.textContent = 'Pause';
  }
  function reset() {
    stop();
    sequence = structuredClone(seed);
    reflected = false;
    tempo.value = tempo.defaultValue;
    tempo.nextElementSibling.value = tempo.value + ' BPM';
    draw(0);
  }
  seed.forEach((_,i) => {
    const button = document.createElement('button');
    button.textContent = i+1;
    button.onclick = () => {stop(); draw(i);};
    beats.append(button);
  });
  play.onclick = () => timer ? stop() : start();
  tempo.oninput = () => {
    tempo.nextElementSibling.value = tempo.value + ' BPM';
    if (timer) start();
  };
  cue.onfocus = stop;
  cue.oninput = () => sequence[beat][0] = cue.value;
  mirror.onclick = () => {reflected = !reflected; draw(beat);};
  content.querySelector('#restart').onclick = reset;
  function move(x,y) {
    stop();
    sequence[beat][1] = [Math.max(9,Math.min(91,x)), Math.max(20,Math.min(89,y))];
    draw(beat);
  }
  stage.onpointerdown = stop;
  stage.onclick = event => {
    if (event.detail === 0) {move(50,50); return;}
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX-bounds.left)*100/bounds.width;
    move(reflected ? 100-x : x, (event.clientY-bounds.top)*100/bounds.height);
  };
  stage.onkeydown = event => {
    const delta = {ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-3],ArrowDown:[0,3]}[event.key];
    if (!delta) return;
    event.preventDefault();
    const [x,y] = sequence[beat][1];
    move(x + delta[0]*(reflected ? -1 : 1), y+delta[1]);
  };
  reset();
  return stop;
}
let cleanup;

function route() {
  cleanup?.();
  cleanup = null;
  const index = cards.findIndex(a => a.hash === location.hash);
  if (index < 0) {
    if (view.open) {
      view.close();
      content.replaceChildren();
      if (current) current.focus({preventScroll:true});
      current = null;
    }
    return;
  }
  const card = cards[index];
  const name = card.hash.slice(1);
  const group = card.closest('[data-group]');
  if (group.hidden) filterWork('all');
  const shown = cards.filter(a => !a.closest('[data-group]').hidden);
  const next = shown[(shown.indexOf(card) + 1) % shown.length];
  view.querySelector('.crumb').textContent = group.querySelector('.group-title').lastChild.textContent;
  const source = document.getElementById('case-' + name);
  content.replaceChildren(source.content.cloneNode(true));
  if (name === 'survivor-resources') setupGallery();
  if (name === 'pixelate') setupSchema();
  if (name === 'tasks') setupTasks();
  if (name === 'eightcount') cleanup = setupStudio();
  nextProject.href = next.hash;
  nextProject.textContent = 'Next · ' + next.querySelector('h4').textContent;
  if (!view.open) {
    current = card;
    view.showModal();
  }
  view.scrollTop = 0;
  closeButton.focus({preventScroll:true});
}
function ordinary(event) {
  return !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey && event.button === 0;
}
for (const link of cards) {
  link.addEventListener('click', event => {
    if (!ordinary(event)) return;
    event.preventDefault();
    returnAddress = location.pathname + location.search + location.hash;
    history.pushState({work:true}, '', link.hash);
    route();
  });
}
view.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!ordinary(event) || !link || !cards.some(card => card.hash === link.hash)) return;
  event.preventDefault();
  history.replaceState(history.state, '', link.hash);
  route();
});
function closeProject() {
  if (history.state?.work && returnAddress) {
    history.back();
  } else {
    history.replaceState(null,'','#work');
    route();
    document.querySelector('#work').scrollIntoView({behavior:'instant'});
  }
}
view.addEventListener('cancel', e => {e.preventDefault(); closeProject();});
view.addEventListener('click', e => {
  if (e.target !== view) return;
  const area = view.getBoundingClientRect();
  if (e.clientX < area.left || e.clientX > area.right || e.clientY < area.top || e.clientY > area.bottom) closeProject();
});
closeButton.onclick = content.parentNode.querySelector('[data-close]').onclick = closeProject;
window.addEventListener('hashchange',route);
route();

// Decorative point field for the Analytics Challenge cover, independent of the results chart.
const canvas = document.querySelector('.fico-cover canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const colors=['#6884ff','#8295ff','#9bbcfd','#e0deff','#ffad7f','#ff754d'];
function surface(phase=0){
  ctx.clearRect(0,0,W,H);
  for(let j=0;j<59;j++){
    let v=j/58;
    for(let i=0;i<118;i++){
      const u=i/117, x=u*W;
      const y= H*(.68 + v*.5 + Math.sin(u*6.65 - 1.7*v + .3+phase)*(.143+v*.065) - (.38 - .22*v)*u - .23*Math.exp(-(((u-.965)-.24*v)**2)/.043));
      const key = Math.sin(2.7*u + 1.85*v - 1.25 +phase);
      let c=Math.min(5,Math.max(0,Math.floor((key+.6)*2.1 + 1.8*Math.sin(v*3.8))));
      if (v>.68) c=1;
      ctx.beginPath();ctx.fillStyle=colors[c];ctx.globalAlpha=.98-.51*v;
      ctx.arc(x,y,1.5+(1-v)*1.45+.25*Math.cos(i/3),0,2*Math.PI);
      ctx.fill();
    }
  }
  ctx.globalAlpha=1;
}
surface();
const analytics = canvas.closest('.project');
let frame;
analytics.addEventListener('pointerenter', e=>{
  if(reduced.matches || e.pointerType==='touch') return;
  const start=performance.now();
  cancelAnimationFrame(frame);
  let last=-100;
  const wave=now=>{
    const t=Math.min(1,(now-start)/1400);
    if(now-last>=37 || t===1){surface(.34*Math.sin(t*Math.PI));last=now;}
    if(t<1) frame=requestAnimationFrame(wave);
  };
  frame=requestAnimationFrame(wave);
});
