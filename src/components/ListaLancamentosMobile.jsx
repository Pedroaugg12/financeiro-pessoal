import { useMemo, useState } from 'react'
import { diasAte, paraDate, rotuloPrazo } from '../lib/datas'
import { moeda } from '../lib/formato'
import { Modal } from './ui/Modal'
import { Icone } from './Icone'

/**
 * Lista de lançamentos com cara de app de banco: agrupada por dia, um card
 * por lançamento. Tocar no card abre um menu com as ações.
 */
export function ListaLancamentosMobile({
  lista,
  categoriaPorId,
  agruparPorDia,
  aoEditar,
  aoDuplicar,
  aoExcluir,
  aoAlternarConfirmado,
}) {
  const [aberto, setAberto] = useState(null)

  const grupos = useMemo(() => {
    if (!agruparPorDia) return [{ chave: 'todos', titulo: null, itens: lista, liquido: null }]
    const mapa = new Map()
    for (const t of lista) {
      if (!mapa.has(t.data)) mapa.set(t.data, [])
      mapa.get(t.data).push(t)
    }
    return [...mapa.entries()].map(([data, itens]) => ({
      chave: data,
      titulo: rotuloDia(data),
      itens,
      liquido: itens.reduce((s, t) => s + (t.tipo === 'receita' ? t.valor : -t.valor), 0),
    }))
  }, [lista, agruparPorDia])

  let indice = 0

  return (
    <div className="flex flex-col gap-4">
      {grupos.map((g) => (
        <section key={g.chave}>
          {g.titulo && (
            <header className="mb-1.5 flex items-baseline justify-between px-1">
              <h3 className="text-[13px] font-semibold text-fg-muted">{g.titulo}</h3>
              <span className="tnum text-[12px] font-medium text-fg-subtle">
                {g.liquido >= 0 ? '+' : '−'} {moeda(Math.abs(g.liquido)).replace('R$', '').trim()}
              </span>
            </header>
          )}

          <ul className="overflow-hidden rounded-pane border border-line bg-surface">
            {g.itens.map((t) => (
              <CardLancamento
                key={t.id}
                t={t}
                categoria={categoriaPorId.get(t.categoriaId)}
                atraso={Math.min(indice++ * 25, 300)}
                aoTocar={() => setAberto(t)}
                aoAlternarConfirmado={() => aoAlternarConfirmado(t)}
              />
            ))}
          </ul>
        </section>
      ))}

      <MenuAcoes
        t={aberto}
        categoria={aberto ? categoriaPorId.get(aberto.categoriaId) : null}
        onFechar={() => setAberto(null)}
        aoEditar={aoEditar}
        aoDuplicar={aoDuplicar}
        aoExcluir={aoExcluir}
        aoAlternarConfirmado={aoAlternarConfirmado}
      />
    </div>
  )
}

function CardLancamento({ t, categoria, atraso, aoTocar, aoAlternarConfirmado }) {
  const receita = t.tipo === 'receita'
  const dias = diasAte(t.data)
  const atrasado = !t.confirmado && !receita && dias < 0
  const venceLogo = !t.confirmado && !receita && dias >= 0 && dias <= 3
  const cor = categoria?.cor ?? (receita ? 'var(--app-pos)' : 'var(--app-fg-subtle)')

  let situacao
  if (t.confirmado) situacao = { texto: receita ? 'Recebido' : 'Pago', classe: 'text-pos' }
  else if (atrasado) situacao = { texto: rotuloPrazo(t.data), classe: 'text-neg font-semibold' }
  else if (venceLogo) situacao = { texto: rotuloPrazo(t.data), classe: 'text-warn font-semibold' }
  else situacao = { texto: receita ? 'A receber' : 'Pendente', classe: 'text-fg-subtle' }

  return (
    <li
      className="anim-entra border-b border-line last:border-b-0"
      style={{ animationDelay: `${atraso}ms` }}
    >
      <div className="flex items-center gap-3 px-3 py-3">
        {/* bolinha: toque marca como pago/recebido */}
        <button
          type="button"
          onClick={aoAlternarConfirmado}
          aria-label={t.confirmado ? 'Marcar como pendente' : `Marcar como ${receita ? 'recebido' : 'pago'}`}
          className="toque relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition active:scale-90"
          style={{ backgroundColor: `color-mix(in srgb, ${cor} 18%, transparent)`, color: cor }}
        >
          {receita ? <Icone.Cima size={18} strokeWidth={2} /> : <Icone.Baixo size={18} strokeWidth={2} />}
          <span
            className={[
              'absolute -right-0.5 -bottom-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full border-2 border-surface transition-colors',
              t.confirmado ? 'bg-pos text-white' : 'bg-surface-3 text-transparent',
            ].join(' ')}
          >
            <Icone.Check size={10} strokeWidth={3} />
          </span>
        </button>

        <button type="button" onClick={aoTocar} className="toque min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[15px] font-semibold text-fg">{t.descricao}</span>
            {t.recorrencia && (
              <span className="shrink-0 text-fg-subtle">
                <Icone.Repetir size={12} />
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[12.5px]">
            <span className="truncate text-fg-muted">{categoria?.nome ?? 'Sem categoria'}</span>
            {t.parcelaTotal && (
              <span className="tnum shrink-0 rounded-full bg-surface-2 px-1.5 text-[11px] font-medium text-fg-muted">
                {t.parcelaAtual}/{t.parcelaTotal}
              </span>
            )}
          </div>
        </button>

        <button type="button" onClick={aoTocar} className="toque shrink-0 text-right">
          <p className={`tnum text-[15px] font-bold ${receita ? 'text-pos' : 'text-fg'}`}>
            {receita ? '+ ' : '− '}
            {moeda(t.valor)}
          </p>
          <p className={`mt-0.5 text-[11.5px] ${situacao.classe}`}>{situacao.texto}</p>
        </button>
      </div>
    </li>
  )
}

function MenuAcoes({ t, categoria, onFechar, aoEditar, aoDuplicar, aoExcluir, aoAlternarConfirmado }) {
  if (!t) return null
  const receita = t.tipo === 'receita'

  const fazer = (fn) => () => {
    onFechar()
    fn(t)
  }

  return (
    <Modal aberto onFechar={onFechar} titulo={t.descricao} largura="sm">
      <div className="-mt-1 mb-3 flex items-baseline justify-between">
        <span className="text-[13px] text-fg-muted">
          {categoria?.nome ?? 'Sem categoria'} · {paraDate(t.data).toLocaleDateString('pt-BR')}
        </span>
        <span className={`tnum text-[17px] font-bold ${receita ? 'text-pos' : 'text-fg'}`}>
          {receita ? '+ ' : '− '}
          {moeda(t.valor)}
        </span>
      </div>

      <div className="flex flex-col overflow-hidden rounded-base border border-line">
        <ItemMenu
          icone={<Icone.Check size={18} />}
          onClick={fazer(aoAlternarConfirmado)}
          destaque={!t.confirmado}
        >
          {t.confirmado ? 'Marcar como pendente' : `Marcar como ${receita ? 'recebido' : 'pago'}`}
        </ItemMenu>
        <ItemMenu icone={<Icone.Lapis size={18} />} onClick={fazer(aoEditar)}>
          Editar
        </ItemMenu>
        <ItemMenu icone={<Icone.Copia size={18} />} onClick={fazer(aoDuplicar)}>
          Duplicar
        </ItemMenu>
        <ItemMenu icone={<Icone.Lixeira size={18} />} onClick={fazer(aoExcluir)} perigo>
          Excluir
        </ItemMenu>
      </div>
    </Modal>
  )
}

function ItemMenu({ icone, onClick, perigo, destaque, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'toque flex h-[52px] items-center gap-3 border-b border-line px-4 text-left text-[15px] font-medium last:border-b-0 active:bg-surface-2',
        perigo ? 'text-neg' : destaque ? 'text-accent' : 'text-fg',
      ].join(' ')}
    >
      {icone}
      {children}
    </button>
  )
}

const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

function rotuloDia(iso) {
  const d = diasAte(iso)
  const dt = paraDate(iso)
  const base = `${String(dt.getDate()).padStart(2, '0')} de ${MESES[dt.getMonth()]}`
  if (d === 0) return `Hoje · ${base}`
  if (d === -1) return `Ontem · ${base}`
  if (d === 1) return `Amanhã · ${base}`
  return `${DIAS[dt.getDay()]} · ${base}`
}
