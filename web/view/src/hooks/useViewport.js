import { useEffect, useState } from "react";

/** Acima desta largura (px) a interface é considerada "larga" (desktop). */
const LARGURA_LARGA = 740;

/**
 * Hook de viewport.
 *
 * Faz duas coisas, exatamente como o código original:
 * - mantém `isWide` indicando se a tela é larga (> 650px);
 * - ajusta o zoom do `body` em telas muito estreitas, para o layout caber
 *   sem quebrar (< 400px → 0.6; < 570px → 0.68; senão → 1).
 *
 * @returns {boolean} `true` se a tela for larga.
 */
export function useViewport() {
  const [isWide, setIsWide] = useState(window.innerWidth > LARGURA_LARGA);

  // Atualiza o flag de tela larga ao redimensionar.
  useEffect(() => {
    const handleResize = () => setIsWide(window.innerWidth > LARGURA_LARGA);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Ajusta o zoom do body em telas estreitas.
  useEffect(() => {
    const ajustarZoom = () => {
      if (window.innerWidth < 400) {
        document.body.style.zoom = "0.6";
        return;
      }
      if (window.innerWidth < 570) {
        document.body.style.zoom = "0.68";
        return;
      }
      document.body.style.zoom = "1";
    };

    ajustarZoom();

    window.addEventListener("resize", ajustarZoom);
    return () => window.removeEventListener("resize", ajustarZoom);
  }, []);

  return isWide;
}
