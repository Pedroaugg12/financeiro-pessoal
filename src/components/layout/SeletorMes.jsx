import { mesAtual, navegarMes, rotuloMes } from '../../lib/datas'
import { Icone } from '../Icone'

export function SeletorMes({ mes, aoMudar, grande = false }) {
  const ehMesAtual = mes === mesAtual()

  if (grande) {
    // Versão do celular: pílula larga, alvos de toque grandes.
    return (
      <div className="flex w-full max-w-[360px] items-center gap-2">
        <button
          type="button"
          onClick={() => aoMudar(navegarMes(mes, -1))}
          className="toque flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-fg-muted transition active:scale-90"
          aria-label="Mês anterior"
        >
          <Icone.Esquerda size={18} />
        </button>

        <div className="flex min-w-0 flex-1 flex-col items-center leading-tight">
          <span key={mes} className="anim-pop-in text-[15.5px] font-semibold text-fg">
            {rotuloMes(mes)}
          </span>
          {!ehMesAtual && (
            <button
              type="button"
              onClick={() => aoMudar(mesAtual())}
              className="text-[11.5px] font-medium text-accent"
            >
              Voltar para hoje
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => aoMudar(navegarMes(mes, 1))}
          className="toque flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-2 text-fg-muted transition active:scale-90"
          aria-label="Próximo mês"
        >
          <Icone.Direita size={18} />
        </button>
      </div>
    )
  }

  return (
    <div className="inline-flex h-8 items-center overflow-hidden rounded-base border border-line bg-surface">
      <button
        type="button"
        onClick={() => aoMudar(navegarMes(mes, -1))}
        className="flex h-full w-7 items-center justify-center text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
        aria-label="Mês anterior"
      >
        <Icone.Esquerda size={14} />
      </button>

      <span className="flex h-full min-w-[124px] items-center justify-center border-x border-line px-2 text-[12.5px] font-medium text-fg">
        {rotuloMes(mes)}
      </span>

      <button
        type="button"
        onClick={() => aoMudar(navegarMes(mes, 1))}
        className="flex h-full w-7 items-center justify-center text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
        aria-label="Próximo mês"
      >
        <Icone.Direita size={14} />
      </button>

      {!ehMesAtual && (
        <button
          type="button"
          onClick={() => aoMudar(mesAtual())}
          className="h-full border-l border-line px-2 text-[11.5px] text-accent transition-colors hover:bg-accent-soft"
          title="Voltar para o mês atual"
        >
          Hoje
        </button>
      )}
    </div>
  )
}
