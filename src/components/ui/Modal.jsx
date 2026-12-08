import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Icone } from '../Icone'
import { Botao } from './Botao'

const LARGURAS = {
  sm: 'max-w-[380px]',
  md: 'max-w-[520px]',
  lg: 'max-w-[720px]',
}

export function Modal({ aberto, onFechar, titulo, descricao, largura = 'md', rodape, children }) {
  const caixaRef = useRef(null)

  useEffect(() => {
    if (!aberto) return

    const aoTeclar = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onFechar()
      }
    }

    // Trava o scroll do fundo sem deixar a página "pular" quando a barra some.
    const larguraBarra = window.innerWidth - document.documentElement.clientWidth
    const overflowAnterior = document.body.style.overflow
    const paddingAnterior = document.body.style.paddingRight
    document.body.style.overflow = 'hidden'
    if (larguraBarra > 0) document.body.style.paddingRight = `${larguraBarra}px`

    document.addEventListener('keydown', aoTeclar)

    // Foca o primeiro campo, para dar para digitar sem tocar no mouse.
    // No celular não: abrir o teclado na cara cobre metade da folha.
    const ehToque = window.matchMedia('(pointer: coarse)').matches
    const t = setTimeout(() => {
      if (ehToque) return
      const alvo = caixaRef.current?.querySelector(
        'input:not([type=hidden]):not([disabled]), select, textarea'
      )
      alvo?.focus()
    }, 30)

    return () => {
      document.removeEventListener('keydown', aoTeclar)
      document.body.style.overflow = overflowAnterior
      document.body.style.paddingRight = paddingAnterior
      clearTimeout(t)
    }
  }, [aberto, onFechar])

  if (!aberto) return null

  // No celular vira uma "folha" que sobe de baixo, com o rodapé (botões)
  // sempre visível e o conteúdo rolando no meio. No desktop segue a caixa
  // centralizada de sempre.
  return createPortal(
    <div
      className="anim-fade fixed inset-0 z-50 flex items-end justify-center bg-black/50 md:items-start md:overflow-y-auto md:p-4 md:pt-[8vh] md:pb-8"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar()
      }}
    >
      <div
        ref={caixaRef}
        role="dialog"
        aria-modal="true"
        aria-label={titulo}
        className={[
          'anim-modal pane flex w-full flex-col shadow-pop',
          'max-h-[92dvh] rounded-b-none border-b-0 md:max-h-none md:rounded-b-[var(--radius-pane)] md:border-b',
          LARGURAS[largura],
        ].join(' ')}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {/* alça de arrastar (visual) */}
        <div className="flex justify-center pt-2 md:hidden" aria-hidden="true">
          <span className="h-1 w-10 rounded-full bg-line-strong" />
        </div>

        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-4 py-3">
          <div className="min-w-0">
            <h2 className="text-[17px] font-bold text-fg md:text-[13.5px] md:font-semibold">
              {titulo}
            </h2>
            {descricao && (
              <p className="mt-0.5 text-[12.5px] text-fg-muted md:text-[11.5px]">{descricao}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="toque -mt-0.5 flex h-8 w-8 items-center justify-center rounded-full bg-surface-2 text-fg-muted transition-colors hover:text-fg md:h-auto md:w-auto md:rounded md:bg-transparent md:p-1 md:text-fg-subtle md:hover:bg-surface-2"
            aria-label="Fechar"
          >
            <Icone.X size={16} />
          </button>
        </header>

        <div
          className={`min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3.5 ${rodape ? '' : 'pb-[calc(16px+env(safe-area-inset-bottom))] md:pb-3.5'}`}
        >
          {children}
        </div>

        {rodape && (
          <footer className="flex shrink-0 items-center justify-end gap-2 border-t border-line bg-surface-2/60 px-4 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] max-md:[&>button]:h-11 max-md:[&>button]:flex-1 max-md:[&>button]:justify-center max-md:[&>button]:text-[15px] md:pb-2.5">
            {rodape}
          </footer>
        )}
      </div>
    </div>,
    document.body
  )
}

/**
 * Substitui o `window.confirm()`. Além de feio, o confirm nativo trava a aba
 * inteira e não deixa explicar as opções — o que importa aqui, porque excluir
 * uma parcela e excluir as 12 são coisas bem diferentes.
 */
export function Confirmacao({
  aberto,
  onFechar,
  onConfirmar,
  titulo,
  mensagem,
  textoConfirmar = 'Confirmar',
  destrutivo = false,
  processando = false,
  extra,
}) {
  return (
    <Modal
      aberto={aberto}
      onFechar={onFechar}
      titulo={titulo}
      largura="sm"
      rodape={
        <>
          <Botao onClick={onFechar} disabled={processando}>
            Cancelar
          </Botao>
          <Botao
            variante={destrutivo ? 'perigoSolido' : 'primario'}
            onClick={onConfirmar}
            carregando={processando}
          >
            {textoConfirmar}
          </Botao>
        </>
      }
    >
      <p className="text-[12.5px] leading-relaxed text-fg-muted">{mensagem}</p>
      {extra && <div className="mt-3">{extra}</div>}
    </Modal>
  )
}
