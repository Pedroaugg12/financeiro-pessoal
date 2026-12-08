import { useEffect, useRef, useState } from 'react'
import { BarraLateral, PAGINAS } from './BarraLateral'
import { SeletorMes } from './SeletorMes'
import { Icone } from '../Icone'
import { Botao } from '../ui/Botao'

const CHAVE_RECOLHIDA = 'fin.menuRecolhido'

/** Rótulos curtos para caber na barra inferior do celular. */
const ROTULO_CURTO = {
  inicio: 'Início',
  lancamentos: 'Lançamentos',
  categorias: 'Categorias',
  configuracoes: 'Ajustes',
}

export function Shell({
  pagina,
  aoNavegar,
  mes,
  aoMudarMes,
  mostrarSeletorMes = true,
  saldo,
  email,
  aoSair,
  contadorPendentes,
  tema,
  aoAlternarTema,
  salvando,
  acoes,
  aoNovo,
  children,
}) {
  const [recolhida, setRecolhida] = useState(
    () => localStorage.getItem(CHAVE_RECOLHIDA) === '1'
  )
  const mainRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(CHAVE_RECOLHIDA, recolhida ? '1' : '0')
  }, [recolhida])

  // Ao trocar de aba, volta para o topo, como em qualquer app.
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [pagina])

  const paginaAtual = PAGINAS.find((p) => p.id === pagina)

  return (
    <div className="flex h-dvh overflow-hidden bg-bg">
      {/* menu fixo — desktop */}
      <div className="hidden shrink-0 md:block">
        <BarraLateral
          pagina={pagina}
          aoNavegar={aoNavegar}
          recolhida={recolhida}
          aoAlternarRecolhida={() => setRecolhida((v) => !v)}
          saldo={saldo}
          email={email}
          aoSair={aoSair}
          contadorPendentes={contadorPendentes}
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* topo */}
        <header className="topo-app flex shrink-0 items-center gap-2 border-b border-line bg-surface/85 px-4 backdrop-blur-xl md:h-11 md:bg-surface md:px-3 md:backdrop-blur-none">
          <h1 className="truncate text-[22px] font-bold tracking-tight text-fg md:text-[13px] md:font-semibold md:tracking-normal">
            {paginaAtual?.rotulo}
          </h1>

          {salvando && (
            <span className="flex items-center gap-1.5 text-[11.5px] text-fg-subtle">
              <Icone.Carregando size={12} />
              <span className="hidden sm:inline">Salvando</span>
            </span>
          )}

          <div className="ml-auto flex items-center gap-1.5">
            {mostrarSeletorMes && (
              <div className="hidden md:block">
                <SeletorMes mes={mes} aoMudar={aoMudarMes} />
              </div>
            )}

            <div className="hidden md:block">{acoes}</div>

            <button
              type="button"
              onClick={aoAlternarTema}
              className="toque flex h-10 w-10 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg md:h-auto md:w-auto md:rounded-base md:p-1.5"
              title={tema === 'dark' ? 'Mudar para tema claro' : 'Mudar para tema escuro'}
            >
              {tema === 'dark' ? <Icone.Sol size={18} /> : <Icone.Lua size={18} />}
            </button>
          </div>
        </header>

        {/* seletor de mês no celular */}
        {mostrarSeletorMes && (
          <div className="flex shrink-0 items-center justify-center border-b border-line bg-surface/85 px-4 py-2 backdrop-blur-xl md:hidden">
            <SeletorMes mes={mes} aoMudar={aoMudarMes} grande />
          </div>
        )}

        <main ref={mainRef} className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div
            key={pagina}
            className="anim-pagina mx-auto w-full max-w-[1600px] p-3 pb-[calc(96px+env(safe-area-inset-bottom))] md:p-4"
          >
            {children}
          </div>
        </main>
      </div>

      {/* barra de abas — celular */}
      <BarraInferior
        pagina={pagina}
        aoNavegar={aoNavegar}
        aoNovo={aoNovo}
        contadorPendentes={contadorPendentes}
      />
    </div>
  )
}

function BarraInferior({ pagina, aoNavegar, aoNovo, contadorPendentes }) {
  const [esquerda, direita] = [PAGINAS.slice(0, 2), PAGINAS.slice(2)]

  const aba = (p) => {
    const IconePagina = p.icone
    const ativo = pagina === p.id
    const badge = p.id === 'lancamentos' && contadorPendentes > 0 ? contadorPendentes : null
    return (
      <button
        key={p.id}
        type="button"
        onClick={() => aoNavegar(p.id)}
        aria-current={ativo ? 'page' : undefined}
        className={[
          'toque relative flex flex-1 flex-col items-center justify-center gap-1 pt-2 pb-1.5',
          'text-[10.5px] font-semibold transition-colors',
          ativo ? 'text-accent' : 'text-fg-subtle',
        ].join(' ')}
      >
        <span
          className={[
            'flex h-7 w-12 items-center justify-center rounded-full transition-all duration-200',
            ativo ? 'bg-accent-soft' : '',
          ].join(' ')}
        >
          <IconePagina size={20} strokeWidth={ativo ? 2 : 1.7} />
        </span>
        {ROTULO_CURTO[p.id]}
        {badge !== null && (
          <span className="tnum absolute top-1 left-1/2 ml-2 min-w-[17px] rounded-full bg-neg px-1 text-center text-[10px] leading-[17px] font-bold text-white">
            {badge}
          </span>
        )}
      </button>
    )
  }

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
      aria-label="Navegação principal"
    >
      <div className="flex items-stretch">
        {esquerda.map(aba)}

        <div className="flex w-[72px] shrink-0 items-start justify-center">
          <button
            type="button"
            onClick={aoNovo}
            aria-label="Novo lançamento"
            className="toque -mt-5 flex h-14 w-14 items-center justify-center rounded-full bg-accent text-accent-fg shadow-fab transition-transform active:scale-90"
          >
            <Icone.Mais size={26} strokeWidth={2.2} />
          </button>
        </div>

        {direita.map(aba)}
      </div>
    </nav>
  )
}

/** Botão de ação principal do topo (desktop). */
export function AcaoPrincipal({ onClick, children = 'Novo lançamento' }) {
  return (
    <Botao variante="primario" onClick={onClick} iconeEsq={<Icone.Mais size={13} />}>
      {children}
    </Botao>
  )
}
