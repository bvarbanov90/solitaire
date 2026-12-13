const test = require('node:test')
const assert = require('node:assert/strict')
const {deal, play, legal, autoMove, hints, won, canFinish, columns, homes} = require('./game')

test('deals 52 different cards with one exposed per column', () => {
  const g = deal()
  const all = [...columns,...homes,'stock','waste'].flatMap(k=>g[k])
  assert.deepEqual(all.sort((a,b)=>a-b), Array.from({length:52},(_,i)=>i))
  assert.equal(g.stock.length,24)
  columns.forEach((k,i)=>{
    assert.equal(g[k].length,i+1)
    assert.equal(g.hidden[k],i)
  })
})
test('recycles in the same order and can draw a short group', () => {
  for (const draw of [1,3]) {
    const g = deal(draw)
    const stock = g.stock.slice()
    for (let i=0;i<24/draw;i++) play(g,{from:'stock'})
    assert.deepEqual(g.stock,[])
    play(g,{from:'stock'})
    assert.deepEqual(g.stock,stock)
    g.stock = [4,7]
    play(g,{from:'stock'})
    assert.equal(g.waste.length,Math.min(draw,2))
  }
})
test('alternating runs, hidden cards, kings, and automatic reveal', () => {
  const g = deal()
  g.t0=[6]
  g.t1=[11,18,4]
  g.t2=[45]
  g.t3=[]
  g.hidden.t2=g.hidden.t3=0
  assert.equal(legal(g,'t1',0,'t3'),false)
  assert.equal(legal(g,'t1',1,'t3'),false)
  assert.equal(legal(g,'t1',1,'t2'),false)
  assert.equal(legal(g,'t1',2,'t0'),false)
  assert.ok(play(g,{from:'t1',i:1,to:'t0'}))
  assert.deepEqual(g.t0,[6,18,4])
  assert.equal(g.hidden.t1,0)
  assert.equal(g.score,5)
  g.t1=[12,24]
  assert.ok(legal(g,'t1',0,'t3'))
})
test('only top cards build foundations by suit, starting from aces', () => {
  const g=deal()
  g.waste=[1,0]
  assert.equal(legal(g,'waste',0,'f0'),false)
  assert.equal(legal(g,'waste',1,'f1'),false)
  assert.ok(play(g,{from:'waste',i:1,to:'f0'}))
  assert.ok(play(g,{from:'waste',i:0,to:'f0'}))
  g.t0=[15]
  assert.ok(play(g,{from:'f0',i:1,to:'t0'}))
  assert.deepEqual(g.t0,[15,1])
})
test('a complete seeded deal can be played to victory using suggested moves', () => {
  let x=7
  const g=deal(1,()=> ((x=Math.imul(x,1664525)+1013904223>>>0)/4294967296))
  for(let i=0;i<240 && !won(g);i++) {
    assert.ok(play(g,hints(g)[0]))
  }
  assert.ok(won(g))
})
test('finish becomes available with all cards exposed in the tableau', () => {
  const g=deal()
  assert.equal(canFinish(g),false)
  g.stock=[]
  columns.forEach(k=>{g[k]=[];g.hidden[k]=0})
  homes.forEach((k,j)=>{
    g[k]=Array.from({length:12},(_,i)=>13*j+i)
    g[columns[j]]=[13*j+12]
  })
  assert.ok(canFinish(g))
  for(let i=0;i<4;i++) assert.ok(play(g,hints(g)[0]))
  assert.ok(won(g))
  assert.equal(canFinish(g),false)
})

test('smart move prefers a foundation, and respects foundation-only and off', () => {
  const g = deal()
  g.waste = [0]
  g.t0 = [14]
  assert.deepEqual(autoMove(g,'waste',0),{from:'waste',i:0,to:'f0'})
  assert.equal(autoMove(g,'waste',0,'foundations').to,'f0')
  assert.equal(autoMove(g,'waste',0,'off'),undefined)
  g.waste = [1]
  g.t0 = [15]
  assert.equal(autoMove(g,'waste',0,'foundations'),undefined)
  assert.equal(autoMove(g,'waste',0).to,'t0')
})

test('smart move transfers a run without moving hidden cards or displacing a foundation', () => {
  const g = deal()
  g.t0 = [6]
  g.t1 = [12,18,4]
  g.f0 = [0]
  g.t2 = [14]
  g.hidden.t2 = 0
  assert.equal(autoMove(g,'t1',0),undefined)
  assert.equal(autoMove(g,'f0',0),undefined)
  assert.ok(play(g,autoMove(g,'t1',1)))
  assert.deepEqual(g.t0,[6,18,4])
  assert.equal(g.hidden.t1,0)
})

test('smart move fills gaps with kings but avoids moving entire columns between gaps', () => {
  const g = deal()
  g.t0 = []
  g.waste = [12]
  assert.ok(play(g,autoMove(g,'waste',0)))
  g.t1 = []
  g.hidden.t1 = 0
  assert.equal(autoMove(g,'t0',0),undefined)
})
