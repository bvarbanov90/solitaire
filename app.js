'use strict'
const {rank, suit, red, homes, columns, deal, legal, play, won, options, autoMove, hints, canFinish} = Klondike
const $ = id => document.getElementById(id)
const suits = ['spades','hearts','clubs','diamonds']
const ranks = ['A',2,3,4,5,6,7,8,9,10,'J','Q','K']
const nameOf = c => ranks[rank(c)-1] + ' of ' + suits[suit(c)]
const flip = x => x + '<g transform="rotate(180 50 70)">' + x + '</g>'
const back = `<svg viewBox="0 0 100 140" preserveAspectRatio="none" aria-hidden="true">
<g fill="none" stroke="#e6c37e">
<rect x="3" y="3" width="94" height="134" rx="5"/>
<rect x="6" y="6" width="88" height="128" rx="3" stroke-width=".6"/>
${flip(`<path d="M10 40V21L21 10H79L90 21V40M10 19V10H19M81 10H90V19M10 56L50 10 90 56M10 64L50 18 90 64" stroke-width=".8"/>
<path d="M15 37V24L24 15H38L32 21H26L21 26V30ZM85 37V24L76 15H62L68 21H74L79 26V30Z" stroke-width=".7"/>
<path d="M50 25L89 70M50 25L11 70M50 33L82 70M50 33L18 70"/>
<path fill="#eacd88" stroke="none" d="M50 4l4 5-4 5-4-5zM28 24l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5zM72 24l1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5z"/>`)}
<circle cx="50" cy="70" r="22" stroke-width=".65"/>
<circle cx="50" cy="70" r="19"/>
${Array.from({length:16},(_,i)=>`<path transform="rotate(${i*22.5} 50 70)" d="M50 56V50" stroke-width=".8"/>`).join('')}
<use href="#s0" fill="#efd28e" transform="translate(50 70) scale(1.25)"/>
</g></svg>`

function court(n) {
  const hat = n === 11 ? '<path fill="#ca3340" d="M30 36Q27 15 51 17L72 24 59 33Z"/>'
    : '<path fill="#f0bc56" d="M33 34L29 16 40 24 46 11 54 24 67 16 62 34Z"/>'
  return `<rect x="24" y="12" width="52" height="116" rx="3" fill="#fff2cf" stroke="currentColor"/>
  ${flip(`<g stroke="#192637" stroke-width="1.25" stroke-linejoin="round">
  <path fill="#213b59" d="M25 71V58L42 50H55L75 61V71"/>
  <path fill="#f6cb73" d="M30 51L34 33 61 29Q70 40 60 57L45 49 37 55Z"/>
  <path fill="#fff5d8" d="M41 30L57 31 52 39 54 49 48 56 38 50 38 46 34 45 39 39Z"/>
  <path fill="none" d="M40 38l6-1M41 40h3M39 48h5M55 38q5-3 2 4"/>
  ${n===13?'<path fill="#203047" d="M38 47L45 44 53 47 53 42 57 47 52 56 42 61 38 51 47 50Z"/>':''}
  ${hat}
  <path fill="#eab85b" d="M32 30L64 27 64 33 32 35Z"/>
  <path fill="#cf3842" d="M25 58L34 54 58 71H44ZM53 71L69 58 75 61 63 71Z"/>
  <path fill="#f3c25a" d="M32 54L37 52 62 71H55Z"/>
  <circle fill="#b72d37" cx="46" cy="31" r="2.5"/>
  </g>`)}
  <path d="M50 60L60 70 50 80 40 70Z" fill="#edbd5c" stroke="#152d48"/>`
}

function face(c) {
  const n = rank(c)
  const pip = (x,y,size) => `<use href="#s${suit(c)}" transform="translate(${x} ${y}) rotate(${y>70?180:0}) scale(${size})"/>`
  const corner = `<text x="13" y="23" font-family="Georgia,serif" font-size="${n===10?20:24}" font-weight="bold" text-anchor="middle" letter-spacing="-1">${ranks[n-1]}</text>${pip(13,35,.78)}`
  let art = ''
  if (n > 10) art = court(n)
  else if (n === 1) art = pip(50,70,2.15)
  else if (n < 4) art = flip(pip(50,31,1.1)) + (n===3 ? pip(50,70,1.1) : '')
  else {
    const row = y => pip(36,y,.94) + pip(64,y,.94)
    art = flip(row(27))
    if (n >= 9) art += flip(row(56))
    else if (n >= 6) art += row(70)
    if (n===5 || n===9) art += pip(50,70,.94)
    if (n===7) art += pip(50,48,.94)
    if (n===8 || n===10) art += flip(pip(50,n===8?48:41,.94))
  }
  return `<svg viewBox="0 0 100 140" fill="currentColor" aria-hidden="true"><g class="full">${flip(corner)}${art}</g>
    <g class="compact"><text x="8" y="43" font-family="Georgia,serif" font-weight="bold" font-size="44">${ranks[n-1]}</text>${pip(76,29,1.65)}${n>10?'<g transform="translate(14 41) scale(.72)">'+court(n)+'</g>':pip(50,92,2.7)}</g></svg>`
}

const board = $('board')
const key = 'klondike-v1'
let game, original, undoStack, seconds, sound, theme
const prefs = {music:false,track:'dusk',volume:35,quick:'smart',motion:'system',autoFinish:false}
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const animate = () => prefs.motion === 'on' || (prefs.motion === 'system' && !reduced.matches)
let selection, drag, lastTap, hintIndex = 0, finishTimer
try {
  const data = JSON.parse(localStorage.getItem(key))
  if (data?.prefs) Object.assign(prefs,data.prefs)
  if (data) ({game, original, undoStack, seconds, sound, theme} = data)
} catch {}
function save() {
  try { localStorage.setItem(key, JSON.stringify({game, original, undoStack, seconds, sound, theme, prefs})) } catch {}
}
function clock() {
  return String(Math.floor(seconds/60)).padStart(2,'0') + ':' + String(seconds%60).padStart(2,'0')
}
function beep(freq=440) {
  if (sound) soundtrack.effect(freq)
}
function syncMusic() {
  soundtrack.sync(prefs.music,prefs.track,prefs.volume)
}
function updatePrefs() {
  applyPrefs()
  syncMusic()
  save()
}
function applyPrefs() {
  document.body.dataset.theme = $('theme').value = theme
  document.body.classList.toggle('muted',!sound)
  $('sound').setAttribute('aria-pressed',sound)
  $('effects').checked = sound
  $('music').setAttribute('aria-pressed',prefs.music && prefs.volume>0)
  $('track').value = prefs.music ? prefs.track : 'off'
  $('level').hidden = !prefs.music
  $('volume').value = prefs.volume
  $('quick').value = prefs.quick
  $('motion').value = prefs.motion
  $('autoFinish').checked = prefs.autoFinish
}
function start(draw) {
  if (draw) original = deal(draw)
  game = structuredClone(original)
  seconds = 0
  undoStack = []
  render(true)
}
const pileName = k => homes.includes(k) ? suits[+k[1]]+' foundation' : columns.includes(k) ? 'column '+(+k[1]+1) : k
const control = label => `role="button" tabindex="0" aria-label="${label}"`

function pile(k) {
  const cards = game[k]
  const col = columns.includes(k)
  const stock = k === 'stock'
  const count = cards.length
  const hidden = game.hidden[k] || 0
  const icon = homes.includes(k) ? `<svg viewBox="-11 -11 22 22"><use href="#s${k[1]}"/></svg>` :
    stock && game.waste.length ? '<svg viewBox="0 0 24 24"><use href="#refresh"/></svg>' : ''
  const compact = matchMedia("(max-width:600px)").matches
  const downGap = compact ? 31 : 19
  const upGap = Math.min(compact?54:39,((compact?735:370)-hidden*downGap)/Math.max(1,count-hidden-1))
  const offset = i => Math.min(i,hidden)*downGap + Math.max(0,i-hidden)*upGap
  const height = col && count ? offset(count-1)+140 : 140
  const stockName = count ? 'Draw from stock, '+count+' remaining' : 'Recycle waste'
  let html = `<div class="pile ${col?'column':''}" id="${k}" style="height:calc(var(--cw)*${height/100})" ${stock?control(stockName):''}>
    <div class="slot" ${!stock && !count && k!=='waste'?control('Empty '+pileName(k)):''}>${icon}</div>`
  const first = col ? 0 : Math.max(0,count-(k==='waste'?game.draw:1))
  for (let i=first; i<count; i++) {
    const c = cards[i], down = stock || i<hidden
    const top = col ? offset(i) : 0
    const active = !down && (col || i===count-1)
    const left = k==='waste' ? (i-first)*27 : 0
    html += `<div class="card ${down?'down':red(c)?'red':''}" data-i="${i}" data-id="${c}"
      style="top:calc(var(--cw)*${top/100});left:${left}%" ${active?control(nameOf(c)+', '+pileName(k)):''}>
      ${down?back:face(c)}</div>`
  }
  if (stock && count) html += `<span id="count">${count}</span>`
  return html+'</div>'
}
function clearMarks() {
  selection = null
  board.querySelectorAll('.mark,.target').forEach(el=>el.classList.remove('mark','target'))
  $('message').textContent = ''
}
// Capture the old DOM before rendering a move. Use the dragged cards' actual
// release positions so a drop only travels the short distance to its slot.
function positions(ghost) {
  if (!animate()) return null
  const cards = new Map()
  for (const root of ghost ? [board,ghost] : [board]) {
    for (const el of root.querySelectorAll('.card')) {
      cards.set(el.dataset.id,{rect:el.getBoundingClientRect(),down:el.classList.contains('down')})
    }
  }
  return {cards,stock:$('stock').getBoundingClientRect(),
    count:Number($('count')?.textContent || 0),waste:$('waste').getBoundingClientRect()}
}

function animateCards(fresh, previous) {
  const stock = $('stock').getBoundingClientRect()
  const cards = board.querySelectorAll(fresh ? '.column .card' : '.card')
  const frames = []
  for (const el of cards) {
    const old = previous?.cards.get(el.dataset.id)
    const pile = el.parentElement.id
    let origin = fresh ? stock : old?.rect
    if (!origin && pile==='waste' && game.stock.length < previous.count) origin = previous.stock
    if (!origin && pile==='stock' && !previous.count) origin = previous.waste
    if (!origin) continue
    const end = el.getBoundingClientRect()
    const x = origin.left-end.left, y = origin.top-end.top
    const flip = old && old.down !== el.classList.contains('down')
    if (Math.abs(x)+Math.abs(y) < 1 && !flip) continue
    const delay = fresh ? frames.length*16 : 0
    const from = `translate(${x}px,${y}px) rotate(${fresh ? -9 : 0}deg)`
    const keys = [{transform:from,opacity:fresh ? 0 : 1}]
    if (flip) keys.push({transform:`translate(${x*.75}px,${y*.75}px) scaleX(.06)`,offset:.25})
    keys.push({transform:'none',opacity:1})
    if (!fresh) keys.forEach(key=>key.zIndex=2)
    frames.push({el,keys,delay})
  }
  for (const {el,keys,delay} of frames) {
    el.animate(keys,{duration:fresh?300:190,delay,fill:'backwards',easing:'cubic-bezier(.22,.68,.24,1)'})
  }
}

function celebrate() {
  for (let i=0; i<32; i++) {
    const spark = document.createElement('span')
    spark.className = 'spark'
    spark.setAttribute('aria-hidden','true')
    spark.textContent = ['♦','✦','♥','♠'][i%4]
    spark.style.left = Math.random()*100+'%'
    dialog.append(spark)
    const flight = spark.animate([
      {transform:'translateY(0) rotate(0deg)',opacity:0},
      {opacity:1,offset:.2},
      {transform:`translateY(-320px) rotate(${i%2 ? 160 : -160}deg)`,opacity:0}
    ],{duration:1000+Math.random()*600,delay:Math.random()*350,fill:'both'})
    flight.onfinish = ()=>spark.remove()
  }
}

function render(fresh=false, previous=null) {
  clearMarks()
  hintIndex = 0
  lastTap = null
  const focused = document.activeElement.closest('.pile')?.id
  board.innerHTML = ['stock','waste',...homes,...columns].map(pile).join('')
  if (focused) {
    const el = $(focused)
    const target = focused==='stock' ? el : el.querySelector('[tabindex]:last-child') || el.querySelector('[tabindex]')
    target?.focus({preventScroll:true})
  }
  $('time').textContent = clock()
  $('moves').textContent = game.moves
  $('score').textContent = game.score
  $('undo').disabled = !undoStack.length
  $('hint').lastChild.nodeValue = canFinish(game) ? 'Finish' : 'Hint'
  if (animate() && (fresh || previous)) animateCards(fresh, previous)
  save()
  if (won(game)) show('won')
}

function commit(move, dropped=null) {
  const before = structuredClone(game)
  if (!play(game,move)) return false
  undoStack.push(before)
  if (undoStack.length > 150) undoStack.shift()
  render(false, dropped || positions())
  if (prefs.autoFinish && canFinish(game)) startFinish()
  beep(won(game)?1047:homes.includes(move.to)?784:move.from==='stock'?330:523)
  return true
}
function select(from,i,targets) {
  clearMarks()
  selection = {from,i}
  $(from).querySelector(`[data-i="${i}"]`).classList.add('mark')
  for (const to of targets) $(to).lastElementChild.classList.add('target')
}
function tap(el) {
  const from = el.closest('.pile')?.id
  if (finishTimer || !from || won(game)) return
  if (from==='stock') {
    clearMarks()
    commit({from})
    return
  }
  if (selection && commit({...selection,to:from})) return
  const card = el.closest('.card')
  const i = Number(card?.dataset.i)
  if (!card || !card.hasAttribute('tabindex')) return clearMarks()
  const repeat = selection?.from===from && selection.i===i
  const now = performance.now()
  if (repeat && lastTap?.from===from && lastTap.i===i && now-lastTap.time<450) {
    const move = autoMove(game,from,i,prefs.quick)
    if (move && commit(move)) return
  }
  lastTap = {from,i,time:now}
  if (repeat) return clearMarks()
  const targets = options(game,from,i)
  select(from,i,targets)
  if (!targets.length) $('message').textContent = 'No moves for this card'
}

function cancelDrag() {
  drag?.ghost?.remove()
  board.querySelectorAll('.faded').forEach(el=>el.classList.remove('faded'))
  drag = null
}
board.addEventListener('pointerdown', e => {
  if (drag || finishTimer || e.button!==0 || !e.isPrimary || won(game)) return
  const el = e.target.closest('.card[tabindex]')
  if (!el) return
  const from = el.parentElement.id
  drag = {el,from,i:+el.dataset.i,x:e.clientX,y:e.clientY,id:e.pointerId}
  el.setPointerCapture(e.pointerId)
})
board.addEventListener('pointermove', e=>{
  if (!drag || drag.id!==e.pointerId) return
  const {x,y,el,from,i} = drag
  const dx=e.clientX-x, dy=e.clientY-y
  if (!drag.ghost) {
    if (Math.hypot(dx,dy)<6) return
    clearMarks()
    const ghost = document.createElement('div')
    const pos = el.getBoundingClientRect()
    ghost.className = 'drag'
    ghost.style.left = pos.left+'px'
    ghost.style.top = pos.top+'px'
    ghost.style.width = pos.width+'px'
    for (let c=el; c; c=c.nextElementSibling) {
      const copy = c.cloneNode(true)
      copy.style.top = (c.getBoundingClientRect().top-pos.top)+'px'
      copy.style.left = '0'
      ghost.append(copy)
      c.classList.add('faded')
    }
    document.body.append(ghost)
    drag.ghost = ghost
    select(from,i,options(game,from,i))
  }
  drag.ghost.style.transform = `translate(${dx}px,${dy}px)`
})
board.addEventListener('pointerup', e=>{
  if (!drag || drag.id!==e.pointerId) return
  const {from,i,ghost} = drag
  const dropped = ghost && positions(ghost)
  cancelDrag()
  if (!ghost) return
  clearMarks()
  const to = document.elementFromPoint(e.clientX,e.clientY)?.closest('.pile')?.id
  commit({from,i,to},dropped)
  // A browser may dispatch a click after a cancelled drop.
  suppressUntil = performance.now()+80
})
let suppressUntil = 0
board.addEventListener('pointercancel',()=>{ cancelDrag(); clearMarks() })
board.addEventListener('click',e=>{ if (performance.now()>=suppressUntil) tap(e.target) })
board.addEventListener('keydown',e=>{
  if (e.key==='Enter' || e.key===' ') {
    e.preventDefault()
    tap(e.target)
  }
})
function stopFinish() {
  clearInterval(finishTimer)
  finishTimer = null
}
function startFinish() {
  if (finishTimer || !canFinish(game)) return
  finishTimer = setInterval(()=>{
    const next = hints(game).find(m=>homes.includes(m.to))
    if (!next || !commit(next) || won(game)) stopFinish()
  },animate()?210:90)
}
$('hint').onclick = () => {
  if (finishTimer || won(game)) return
  clearMarks()
  if (canFinish(game)) return startFinish()
  const moves = hints(game)
  if (!moves.length) {
    $('message').textContent = 'No moves left. Try undo or a new game.'
    return
  }
  const {from,i,to} = moves[hintIndex++ % moves.length]
  if (from==='stock') {
    $('stock').classList.add('mark')
    $('message').textContent = game.stock.length ? 'Draw from the deck' : 'Recycle the deck'
  } else {
    select(from,i,[to])
    $('message').textContent = 'Move '+nameOf(game[from][i])+' to '+pileName(to)
  }
}
$('undo').onclick = () => {
  if (!undoStack.length) return
  stopFinish()
  cancelDrag()
  game = undoStack.pop()
  render(false,positions())
  beep(294)
}
const dialog = document.querySelector('dialog')
function show(mode) {
  stopFinish()
  clearMarks()
  $('title').textContent = {prefs:'Settings',deal:'New game',won:'You won!'}[mode]
  $('prefs').hidden = mode!=='prefs'
  $('deals').hidden = mode==='prefs'
  $('detail').textContent = mode==='won' ? game.score+' points in '+game.moves+' moves · '+clock() :
    'Choose how many cards to draw. Starting a game replaces this deal.'
  dialog.querySelectorAll('.spark').forEach(el=>el.remove())
  dialog.showModal()
  dialog.scrollTop = 0
  if (mode==='won' && animate()) celebrate()
}
$('settings').onclick = ()=>show('prefs')
$('new').onclick = ()=>show('deal')
$('close').onclick = ()=>dialog.close()
$('sound').onclick = $('effects').onchange = ()=>{
  sound=!sound
  updatePrefs()
  beep()
}
$('music').onclick = ()=>{
  prefs.music = !prefs.music || !prefs.volume
  if (!prefs.volume) prefs.volume = 35
  updatePrefs()
}
$('track').onchange = e=>{
  prefs.music = e.target.value !== 'off'
  if (prefs.music) {
    prefs.track = e.target.value
    if (!prefs.volume) prefs.volume = 35
  }
  updatePrefs()
}
$('volume').oninput = e=>{
  prefs.volume = Number(e.target.value)
  updatePrefs()
}
for (const id of ['motion','quick','autoFinish']) {
  $(id).onchange = e=>{
    prefs[id] = id==='autoFinish' ? e.target.checked : e.target.value
    if (id==='autoFinish' && prefs.autoFinish && canFinish(game))
      dialog.addEventListener('close',()=>{ if (prefs.autoFinish) startFinish() },{once:true})
    save()
  }
}
// Browsers require a gesture before resuming a saved soundtrack.
let interacted = false
function firstGesture() {
  if (interacted) return
  interacted = true
  syncMusic()
}
document.addEventListener('click',firstGesture,{capture:true,once:true})
document.addEventListener('keydown',firstGesture,{capture:true,once:true})
document.addEventListener('visibilitychange',()=>{ if (interacted) syncMusic() })
addEventListener('pagehide',soundtrack.stop)
addEventListener('pageshow',()=>{ if (interacted) syncMusic() })
$('theme').onchange = e=>{theme=e.target.value;applyPrefs();save()}
$('deals').onclick = e=>{
  const button = e.target.closest('button')
  if (button) {
    dialog.close()
    start(Number(button.dataset.draw))
  }
}
document.addEventListener('keydown',e=>{
  if (dialog.open || drag) return
  if (e.key==='Escape') {stopFinish();clearMarks()}
  if (e.key.toLowerCase()==='h') $('hint').click()
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase()==='z') {
    e.preventDefault()
    $('undo').click()
  }
})
setInterval(()=>{
  if (game.moves && !document.hidden && !dialog.open && !won(game)) {
    seconds++
    $('time').textContent = clock()
    if (seconds%10===0) save()
  }
},1000)
matchMedia('(max-width:600px)').addEventListener('change',()=>{cancelDrag();render()})
addEventListener('pagehide',save)
sound ??= true
theme ??= 'green'
applyPrefs()
if (game) render()
else start(1)
