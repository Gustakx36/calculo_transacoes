import { useCallback, useEffect, useState } from "react";

/**
 * Temas disponíveis (na ordem do seletor / ciclo).
 * O `label` aparece na tela de Configurações e o `swatch` dá a prévia.
 */
export const TEMAS = [
  { id: "dark", label: "Dark", swatch: ["#06080b", "#34d39a", "#38e0ff"] },
  { id: "light", label: "White", swatch: ["#f5f7fb", "#0fae74", "#0e8fc9"] },
  { id: "dracula", label: "Dracula", swatch: ["#282a36", "#bd93f9", "#50fa7b"] },
  { id: "purple", label: "Purple", swatch: ["#1b1033", "#a855f7", "#ff5d9e"] },
];

const TEMA_PADRAO = "dark";
const CHAVE = "tema";

function temaValido(id) {
  return TEMAS.some((t) => t.id === id);
}

function lerTemaInicial() {
  try {
    const salvo = localStorage.getItem(CHAVE);
    if (salvo && temaValido(salvo)) return salvo;
  } catch {
    /* localStorage pode falhar (modo privado) — cai no padrão */
  }
  return TEMA_PADRAO;
}

/** Aplica o tema no <html> imediatamente (sem animação). */
function aplicar(id) {
  document.documentElement.setAttribute("data-theme", id);
}

/**
 * Hook de tema.
 *
 * Expõe o tema atual e duas ações:
 * - `setTema(id, evento)`  → troca para o tema `id`, com a animação de bolha
 *   saindo do ponto do clique (quando o `evento` traz coordenadas).
 * - `ciclarTema(evento)`   → avança para o próximo tema da lista.
 *
 * A troca usa a View Transitions API para revelar o novo tema por baixo de
 * um círculo que cresce a partir do clique. Sem suporte (ou com "reduzir
 * movimento"), troca na hora.
 */
export function useTheme() {
  const [tema, setTemaState] = useState(lerTemaInicial);

  // Garante que o atributo exista no primeiro render (caso o inline script
  // do index.html não tenha rodado).
  useEffect(() => {
    aplicar(tema);
  }, [tema]);

  const setTema = useCallback(
    (id, evento) => {
      if (!temaValido(id) || id === tema) {
        if (temaValido(id)) {
          try {
            localStorage.setItem(CHAVE, id);
          } catch {
            /* ignora */
          }
        }
        return;
      }

      const persistir = () => {
        try {
          localStorage.setItem(CHAVE, id);
        } catch {
          /* ignora */
        }
      };

      const trocar = () => {
        setTemaState(id);
        aplicar(id);
        persistir();
      };

      const reduzir =
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      // Sem View Transitions ou com movimento reduzido: troca instantânea.
      if (!document.startViewTransition || reduzir) {
        trocar();
        return;
      }

      // Origem da bolha: ponto do clique (ou centro da tela como fallback).
      const x = evento?.clientX ?? window.innerWidth / 2;
      const y = evento?.clientY ?? window.innerHeight / 2;
      const raioFinal = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transicao = document.startViewTransition(trocar);

      transicao.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${raioFinal}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 520,
              easing: "cubic-bezier(0.22, 0.61, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          /* se a animação falhar, o tema já foi aplicado dentro de trocar() */
        });
    },
    [tema]
  );

  const ciclarTema = useCallback(
    (evento) => {
      const i = TEMAS.findIndex((t) => t.id === tema);
      const proximo = TEMAS[(i + 1) % TEMAS.length].id;
      setTema(proximo, evento);
    },
    [tema, setTema]
  );

  return { tema, setTema, ciclarTema };
}
