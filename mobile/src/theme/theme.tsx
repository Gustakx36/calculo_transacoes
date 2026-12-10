import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Animated, Dimensions, Easing, StyleSheet } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Svg, { Defs, RadialGradient, Stop, Circle } from "react-native-svg";

import { STORAGE } from "../constants/config";
import { THEMES, TEMAS_LISTA, TemaId, Theme } from "./tokens";
import { corBarraNavegacao, haptic } from "../native/ui";

export * from "./tokens";

export interface Ponto {
  x: number;
  y: number;
}

interface ThemeCtx {
  theme: Theme;
  tema: TemaId;
  setTema: (id: TemaId, ponto?: Ponto) => void;
  ciclarTema: (ponto?: Ponto) => void;
}

const Ctx = createContext<ThemeCtx | null>(null);

export function useTheme(): ThemeCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTheme fora do ThemeProvider");
  return v;
}

/**
 * Tema + animação de "bolha" na troca (mesma ideia do web: o novo tema nasce
 * no ponto do toque e cresce até cobrir a tela). A bolha tem a cor de fundo
 * do novo tema e um anel de luz na borda; ao cobrir tudo, o tema troca por
 * baixo e a bolha se dissolve, revelando a interface já repintada.
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [tema, setTemaId] = useState<TemaId>("dark");
  const [bolha, setBolha] = useState<{ cor: string; anel: string; x: number; y: number } | null>(null);
  const escala = useRef(new Animated.Value(0)).current;
  const opac = useRef(new Animated.Value(1)).current;
  const animando = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE.tema)
      .then((v) => {
        if (v && (v as TemaId) in THEMES) setTemaId(v as TemaId);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    const t = THEMES[tema];
    corBarraNavegacao(t.bg0, t.scheme === "dark");
  }, [tema]);

  const setTema = useCallback(
    (id: TemaId, ponto?: Ponto) => {
      if (id === tema || animando.current) return;
      animando.current = true;
      haptic("medium");
      AsyncStorage.setItem(STORAGE.tema, id).catch(() => {});

      const { width, height } = Dimensions.get("window");
      const x = ponto?.x ?? width / 2;
      const y = ponto?.y ?? height / 2;

      setBolha({ cor: THEMES[id].bg0, anel: THEMES[id].mint, x, y });
      escala.setValue(0);
      opac.setValue(1);
      Animated.timing(escala, {
        toValue: 1,
        duration: 680,
        easing: Easing.bezier(0.65, 0, 0.35, 1),
        useNativeDriver: true,
      }).start(() => {
        setTemaId(id);
        // Dá um frame para a árvore repintar com o novo tema e dissolve a bolha.
        requestAnimationFrame(() => {
          Animated.timing(opac, {
            toValue: 0,
            duration: 320,
            easing: Easing.out(Easing.quad),
            useNativeDriver: true,
          }).start(() => {
            setBolha(null);
            animando.current = false;
          });
        });
      });
    },
    [tema, escala, opac]
  );

  const ciclarTema = useCallback(
    (ponto?: Ponto) => {
      const ids = TEMAS_LISTA.map((t) => t.id);
      const i = ids.indexOf(tema);
      setTema(ids[(i + 1) % ids.length], ponto);
    },
    [tema, setTema]
  );

  const theme = THEMES[tema];

  let raio = 0;
  if (bolha) {
    const { width, height } = Dimensions.get("window");
    raio = Math.hypot(Math.max(bolha.x, width - bolha.x), Math.max(bolha.y, height - bolha.y)) + 40;
  }

  const valor = useMemo(() => ({ theme, tema, setTema, ciclarTema }), [theme, tema, setTema, ciclarTema]);

  return (
    <Ctx.Provider value={valor}>
      {children}
      {bolha && (
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.wrap, { opacity: opac }]}>
          <Animated.View
            style={{
              position: "absolute",
              left: bolha.x - raio,
              top: bolha.y - raio,
              width: raio * 2,
              height: raio * 2,
              transform: [{ scale: escala }],
            }}
          >
            {/* anel de luz na borda da bolha */}
            <Svg width={raio * 2} height={raio * 2}>
              <Defs>
                <RadialGradient id="b" cx="50%" cy="50%" r="50%">
                  <Stop offset="0" stopColor={bolha.cor} stopOpacity="1" />
                  <Stop offset="0.93" stopColor={bolha.cor} stopOpacity="1" />
                  <Stop offset="0.975" stopColor={bolha.anel} stopOpacity="0.55" />
                  <Stop offset="1" stopColor={bolha.anel} stopOpacity="0" />
                </RadialGradient>
              </Defs>
              <Circle cx={raio} cy={raio} r={raio} fill="url(#b)" />
            </Svg>
          </Animated.View>
        </Animated.View>
      )}
    </Ctx.Provider>
  );
}

const styles = StyleSheet.create({
  wrap: { overflow: "hidden", zIndex: 9999, elevation: 9999 },
});

/** Hook utilitário: estilos memoizados por tema. */
export function useStyles<T>(fabrica: (t: Theme) => T): { theme: Theme; s: T } {
  const { theme } = useTheme();
  const s = useMemo(() => fabrica(theme), [theme]); // eslint-disable-line react-hooks/exhaustive-deps
  return { theme, s };
}

