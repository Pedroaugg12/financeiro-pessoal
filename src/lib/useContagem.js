import { useEffect, useRef, useState } from 'react'

/**
 * Anima um número do valor anterior até o novo (efeito "contador").
 * Dá a sensação de app vivo quando o mês ou o filtro muda.
 */
export function useContagem(alvo, duracao = 450) {
  const [valor, setValor] = useState(alvo)
  const anterior = useRef(alvo)

  useEffect(() => {
    const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const de = anterior.current
    anterior.current = alvo
    if (reduzir || de === alvo) {
      setValor(alvo)
      return
    }

    let quadro
    const inicio = performance.now()
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / duracao)
      const suave = 1 - Math.pow(1 - t, 3) // ease-out cúbico
      setValor(de + (alvo - de) * suave)
      if (t < 1) quadro = requestAnimationFrame(passo)
    }
    quadro = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(quadro)
  }, [alvo, duracao])

  return valor
}
