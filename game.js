// Each pile is ordered bottom to top. Cards are numbered 0..51, ace first.
const Klondike = (() => {
  const suit = c => Math.floor(c / 13)
  const rank = c => c % 13 + 1
  const red = c => suit(c) % 2 === 1
  const columns = Array.from({length:7}, (_, i) => 't' + i)
  const homes = ['f0','f1','f2','f3']

  function deal(draw = 1, random = Math.random) {
    const stock = Array.from({length:52}, (_, i) => i)
    for (let i = 51; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[stock[i], stock[j]] = [stock[j], stock[i]]
    }
    const g = {stock, waste:[], draw, moves:0, score:0, hidden:{}}
    for (const key of homes) g[key] = []
    columns.forEach((key, i) => {
      g.hidden[key] = i
      g[key] = stock.splice(-i - 1)
    })
    return g
  }

  function legal(g, from, i, to) {
    if (from === to || from === 'stock' || !g[from] || !Number.isInteger(i)
        || i < (g.hidden[from] ?? g[from].length - 1) || i < 0 || i >= g[from].length) return false
    const card = g[from][i]
    if (homes.includes(to))
      return i === g[from].length - 1 && to === 'f' + suit(card) && g[to].length + 1 === rank(card)
    if (!columns.includes(to)) return false
    const onto = g[to].at(-1)
    return onto === undefined ? rank(card) === 13 : red(card) !== red(onto) && rank(card) + 1 === rank(onto)
  }

  function play(g, {from, i, to}) {
    if (from === 'stock') {
      if (g.stock.length) {
        for (let n = 0; n < g.draw && g.stock.length; n++) g.waste.push(g.stock.pop())
      } else if (g.waste.length) g.stock = g.waste.splice(0).reverse()
      else return false
    } else {
      if (!legal(g, from, i, to)) return false
      g[to].push(...g[from].splice(i))
      if (homes.includes(to)) g.score += 10
      else if (homes.includes(from)) g.score -= 15
      else if (from === 'waste') g.score += 5
      if (i && i === g.hidden[from]) {
        g.hidden[from]--
        g.score += 5
      }
      g.score = Math.max(0, g.score)
    }
    g.moves++
    return true
  }

  function options(g, from, i) {
    return [...homes, ...columns].filter(to => legal(g, from, i, to))
  }

  // Preserve the order from options: foundation first, then leftmost column.
  function autoMove(g, from, i, mode = 'smart') {
    if (mode === 'off' || homes.includes(from)) return
    const to = options(g, from, i).find(k => homes.includes(k) ||
      (mode === 'smart' && (g[k].length || i > 0 || from === 'waste')))
    if (to) return {from,i,to}
  }

  function hints(g) {
    const moves = []
    for (const from of [...columns,'waste',...homes]) {
      for (let i = g.hidden[from] ?? Math.max(0, g[from].length - 1); i < g[from].length; i++) {
        for (const to of options(g, from, i)) {
          if (!i && columns.includes(from) && !g[to].length && columns.includes(to)) continue
          const priority = homes.includes(from) ? 0 : homes.includes(to) ? 4
            : i && i === g.hidden[from] ? 3 : from === 'waste' ? 2 : 1
          moves.push({from,i,to,priority})
        }
      }
    }
    if (g.stock.length || g.waste.length) moves.push({from:'stock',priority:1.5})
    return moves.sort((a,b) => b.priority - a.priority)
  }
  const won = g => homes.every(key => g[key].length === 13)
  const canFinish = g => !won(g) && !g.stock.length && !g.waste.length && columns.every(k => !g.hidden[k])
  return {deal, legal, play, options, autoMove, hints, won, canFinish, rank, suit, red, homes, columns}
})()
if (typeof module !== 'undefined') module.exports = Klondike
