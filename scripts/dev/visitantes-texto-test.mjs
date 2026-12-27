// Confere o texto do Rup, linha por linha, nos dois sentidos: nada inventado e nada esquecido. Não usa banco nem servidor.
// Uso: node scripts/dev/visitantes-texto-test.mjs
import { existsSync, readFileSync } from 'node:fs'
import { FALAS } from '../../lib/devo/visitantes-falas.ts'
import { falasDe, posesDe } from '../../lib/devo/visitantes-poses.ts'
import { DECORACOES, NPCS, PRESENTES } from '../../lib/devo/visitantes.ts'

const le = (f) => readFileSync(new URL(`../../docs/redesign/v3/${f}`, import.meta.url), 'utf8')
const limpa = (s) => s.replace(/\s+/g, ' ').trim()
const falhas = []
const falta = (o, t) => falhas.push(`${o}: ${t}`)

/* ---------------------------------------------------------------- Falas */
const linhas = le('RUP-DIALOGOS-VISITANTES.txt').split('\n').map(limpa).filter((l) => l && l !== '|')
const nua = (l) => limpa(l.replace(/^(Galo|Herdeiro|Jogador): ?/, '').replace(/^\d ?[—-] ?/, '').replace(/ ?(\[1\])$/, '').replace(/ ?—> Diálogo com continuação\.?$/, '').replace(/ ?\(Parte \d\)$/, '').replace(/ ?—> Diálogo com continuação\.?$/, ''))
const fonte = new Map(linhas.map((l) => [nua(l), 0]))
const usa = (t, onde) => (fonte.has(limpa(t)) ? fonte.set(limpa(t), 1) : falta(`não está no original (${onde})`, t))
const escolhas = (l, id) => l.forEach((x) => { usa(x.t, id); x.r.forEach((y) => usa(y.t, id)); if (x.segue) escolhas(x.segue, id) })
for (const [npc, f] of Object.entries(FALAS)) {
  if (f.possibilidades.length !== 10) falta(npc, `${f.possibilidades.length} possibilidades`)
  for (const p of f.possibilidades) { p.abre.forEach((x) => usa(x.t, p.id)); escolhas(p.escolhas, p.id) }
  for (const k of ['normal', 'perfeito', 'incompativel', 'semDialogo']) f[k].forEach((t) => usa(t, `${npc}.${k}`))
}
// o que sobra do original só pode ser título, ficha, nome solto ou o aviso de efeito
const TITULO = /^(House Diálogos|Guia \d|LIVRO DE|\d • |Ficha de|Nome|Classe|Traços|Gênero|Sexualidade|Pode |Possibilidade|Continuação|Negociação|Caso escolha|Reações|Presentes Normais|Presente (Perfeito|Incompatível)|Sem diálogo)/
const AVISO = /^(\d ?= ?)?\[(\+|-\d|Você (recebeu|prejudicou|transferiu|apagou))/
for (const [t, ok] of fonte) if (!ok && t && !TITULO.test(t) && !AVISO.test(t) && !/^\d$/.test(t)) falta('esquecido do original', t)
// os avisos de efeito, contados
const conta = (re) => linhas.filter((l) => re.test(l)).length
const efeitos = Object.values(FALAS).flatMap((f) => f.possibilidades).flatMap(function anda(p) { return (p.escolhas ?? p.segue ?? []).flatMap((x) => [x.e, ...anda(x)]) }).filter(Boolean)
const iguais = (o, a, b) => a !== b && falta(o, `${a} no original, ${b} aqui`)
iguais('karma 40', conta(/\+40 Karma/), efeitos.filter((x) => Math.abs(x.karma) === 40).length)
iguais('karma 50', conta(/\+50 Karma/), efeitos.filter((x) => Math.abs(x.karma) === 50).length)
iguais('-60 Essências', conta(/-60 Essências/), efeitos.filter((x) => x.essencia === -60).length)

/* ---------------------------------------------------------------- Expressões: uma por fala, e o arquivo existe */
for (const [npc, f] of Object.entries(FALAS)) for (const p of f.possibilidades) {
  const ps = posesDe(p.id)
  iguais(`expressões de ${p.id}`, falasDe(f, p.id).length, ps.length)
  for (const x of ps) if (!existsSync(new URL(`../../public/v3/${npc === 'herdeiro' ? 'herdeiro/v2/' : `gente/${npc}-`}${x}.webp`, import.meta.url))) falta(p.id, `sem o retrato ${x}`)
}

/* ---------------------------------------------------------------- Loja, classes e presentes */
const doc = limpa(le('RUP-VISITANTES-RELACIONAMENTOS.txt'))
for (const d of DECORACOES) {
  usaDoc(`${d.nome} — ${d.desc} Aumenta sua taxa de atração de NPCs com Traço ${d.atrai[0]} em +${d.atrai[1]}%. Afasta (-${d.afasta[1]}%) NPCs com Traço ${d.afasta[0]}.`, d.id)
}
for (const p of PRESENTES) {
  const fim = p.q === 'basico' || p.q === 'regular' ? `- Característica: ${p.traco}.` : p.q === 'premium' ? '- Recompensa: 30 a 50' : p.q === 'perfeito' ? `- Para: ${NPCS[p.para].nome}. - Recompensa: 70 a 110` : `- Recompensa: ${p.fixo} Essências`
  usaDoc(`${p.nome} - Descrição: ${p.desc} - Qualidade: ${{ basico: 'Básico', regular: 'Regular', premium: 'Premium', perfeito: 'Perfeito', especial: 'Especial' }[p.q]}. ${fim}`, p.id)
}
function usaDoc(t, id) { if (!doc.includes(limpa(t))) falta(`loja diferente do original (${id})`, t) }
iguais('presentes', (doc.match(/- Qualidade:/g) ?? []).length, PRESENTES.length)
iguais('decorações', (doc.match(/Aumenta sua taxa/g) ?? []).length, DECORACOES.length)
for (const n of Object.values(NPCS)) if (!doc.includes(`${n.nome} ${n.classe} `)) falta('classe diferente do original', n.nome)

falhas.forEach((f) => console.log('FAIL', f))
console.log(`\nTexto dos Visitantes: ${efeitos.length} efeitos, ${PRESENTES.length} presentes, ${DECORACOES.length} decorações, ${falhas.length} falha(s)`)
process.exit(falhas.length ? 1 : 0)
