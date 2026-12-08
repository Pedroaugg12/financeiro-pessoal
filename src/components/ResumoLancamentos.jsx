import { moeda } from '../lib/formato'
import { useContagem } from '../lib/useContagem'
import { Icone } from './Icone'

/**
 * Resumo do que está na tela (mês + filtros): receitas, despesas e resultado.
 * Fica no topo da aba Lançamentos, onde dá para ver sem rolar a lista toda.
 */
export function ResumoLancamentos({ totais, quantidade, temFiltro }) {
  const resultado = useContagem(totais.saldo)
  const receitas = useContagem(totais.receitas)
  const despesas = useContagem(totais.despesas)

  const positivo = totais.saldo >= 0
  const maior = Math.max(totais.receitas, totais.despesas, 1)
  const rotulo = temFiltro ? 'Resultado do filtro' : 'Resultado do mês'

  return (
    <>
      {/* ------------------------------------------------ celular: card herói */}
      <section
        className={[
          'relative overflow-hidden rounded-pane border p-4 md:hidden',
          positivo ? 'border-pos/25 bg-pos-soft' : 'border-neg/25 bg-neg-soft',
        ].join(' ')}
      >
        <p className="text-[12.5px] font-semibold text-fg-muted">{rotulo}</p>
        <p
          className={`tnum mt-0.5 text-[30px] leading-tight font-bold tracking-tight ${positivo ? 'text-pos' : 'text-neg'}`}
        >
          {moeda(resultado)}
        </p>
        <p className="mt-0.5 text-[12px] text-fg-muted">
          {quantidade} {quantidade === 1 ? 'lançamento' : 'lançamentos'}
          {totais.pendentes > 0 && ` · ${totais.pendentes} pendente${totais.pendentes > 1 ? 's' : ''}`}
        </p>

        <div className="mt-3.5 grid grid-cols-2 gap-2.5">
          <MiniTotal
            rotulo="Receitas"
            valor={receitas}
            proporcao={totais.receitas / maior}
            tom="pos"
            icone={<Icone.Cima size={13} strokeWidth={2.2} />}
          />
          <MiniTotal
            rotulo="Despesas"
            valor={despesas}
            proporcao={totais.despesas / maior}
            tom="neg"
            icone={<Icone.Baixo size={13} strokeWidth={2.2} />}
          />
        </div>
      </section>

      {/* --------------------------------------------------- desktop: 4 cards */}
      <section className="hidden grid-cols-4 gap-3 md:grid">
        <CardDesktop rotulo="Receitas" valor={receitas} tom="text-pos" />
        <CardDesktop rotulo="Despesas" valor={despesas} tom="text-neg" />
        <CardDesktop
          rotulo={rotulo}
          valor={resultado}
          tom={positivo ? 'text-pos' : 'text-neg'}
          destaque
        />
        <div className="pane px-3.5 py-3">
          <p className="text-[10.5px] font-medium tracking-wide text-fg-muted uppercase">
            Pendentes
          </p>
          <p className="tnum mt-1 text-[18px] font-semibold text-fg">{totais.pendentes}</p>
          <p className="tnum mt-0.5 text-[11.5px] text-fg-muted">
            {moeda(totais.aPagar)} a pagar · {moeda(totais.aReceber)} a receber
          </p>
        </div>
      </section>
    </>
  )
}

function MiniTotal({ rotulo, valor, proporcao, tom, icone }) {
  return (
    <div className="rounded-base bg-surface/70 px-3 py-2.5">
      <div className="flex items-center gap-1.5">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full ${tom === 'pos' ? 'bg-pos text-white' : 'bg-neg text-white'}`}
        >
          {icone}
        </span>
        <span className="text-[12px] font-medium text-fg-muted">{rotulo}</span>
      </div>
      <p className={`tnum mt-1 text-[16px] font-bold ${tom === 'pos' ? 'text-pos' : 'text-neg'}`}>
        {moeda(valor)}
      </p>
      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-surface-3">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${tom === 'pos' ? 'bg-pos' : 'bg-neg'}`}
          style={{ width: `${Math.round(proporcao * 100)}%` }}
        />
      </div>
    </div>
  )
}

function CardDesktop({ rotulo, valor, tom, destaque = false }) {
  return (
    <div className={`pane px-3.5 py-3 ${destaque ? 'ring-1 ring-line-strong' : ''}`}>
      <p className="text-[10.5px] font-medium tracking-wide text-fg-muted uppercase">{rotulo}</p>
      <p className={`tnum mt-1 text-[18px] font-semibold ${tom}`}>{moeda(valor)}</p>
    </div>
  )
}
