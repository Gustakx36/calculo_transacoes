import React, { useRef, useState } from "react";
import { Animated, LayoutChangeEvent, ScrollView, View } from "react-native";

import { useTheme } from "../theme/theme";
import { PontoSaldo } from "../utils/transacoes";
import { formatarBRL, fmtNum } from "../utils/moeda";
import { haptic } from "../native/ui";
import { FadeIn, PressableScale } from "../ui/motion";
import Txt from "../ui/Txt";
import Donut from "./graficos/Donut";
import LinhaSaldo from "./graficos/LinhaSaldo";
import { IconeSetaDir, IconeSetaEsq } from "./Icones";

const TITULOS = ["📊 Distribuição", "📍 Valores das Transações"];

interface Props {
  receita: number;
  despesa: number;
  dadosSaldo: PontoSaldo[];
  delay?: number;
}

/** Carrossel do web (setas + dots), com swipe nativo entre os gráficos. */
export default function CarrosselGraficos({ receita, despesa, dadosSaldo, delay = 0 }: Props) {
  const { theme } = useTheme();
  const [largura, setLargura] = useState(0);
  const [pagina, setPagina] = useState(0);
  const scroll = useRef<ScrollView>(null);
  const x = useRef(new Animated.Value(0)).current;

  const ir = (i: number) => {
    const alvo = (i + TITULOS.length) % TITULOS.length;
    scroll.current?.scrollTo({ x: alvo * largura, animated: true });
  };

  const onLayout = (e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width - 40);

  return (
    <FadeIn delay={delay}>
      <View
        onLayout={onLayout}
        style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 18, paddingVertical: 20 }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingHorizontal: 20, marginBottom: 6 }}>
          <BotaoRedondo onPress={() => ir(pagina - 1)}>
            <IconeSetaEsq size={18} color={theme.text} />
          </BotaoRedondo>
          <View style={{ flex: 1, height: 24, justifyContent: "center" }}>
            {TITULOS.map((t, i) => (
              <Animated.View
                key={t}
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  alignItems: "center",
                  opacity: x.interpolate({
                    inputRange: [(i - 0.6) * (largura || 1), i * (largura || 1), (i + 0.6) * (largura || 1)],
                    outputRange: [0, 1, 0],
                    extrapolate: "clamp",
                  }),
                  transform: [
                    {
                      translateX: x.interpolate({
                        inputRange: [(i - 1) * (largura || 1), i * (largura || 1), (i + 1) * (largura || 1)],
                        outputRange: [30, 0, -30],
                        extrapolate: "clamp",
                      }),
                    },
                  ],
                }}
              >
                <Txt w="semibold" size={16} color={theme.text} numberOfLines={1}>
                  {t}
                </Txt>
              </Animated.View>
            ))}
          </View>
          <BotaoRedondo onPress={() => ir(pagina + 1)}>
            <IconeSetaDir size={18} color={theme.text} />
          </BotaoRedondo>
        </View>

        {largura > 0 && (
          <Animated.ScrollView
            ref={scroll as any}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            decelerationRate="fast"
            style={{ marginHorizontal: 20 }}
            scrollEventThrottle={16}
            onScroll={Animated.event([{ nativeEvent: { contentOffset: { x } } }], { useNativeDriver: false })}
            onMomentumScrollEnd={(e) => {
              const p = Math.round(e.nativeEvent.contentOffset.x / largura);
              if (p !== pagina) {
                haptic("select");
                setPagina(p);
              }
            }}
          >
            <View style={{ width: largura }}>
              <PaginaDistribuicao receita={receita} despesa={despesa} largura={largura} replay={pagina === 0} />
            </View>
            <View style={{ width: largura, paddingTop: 10 }}>
              <LinhaSaldo dados={dadosSaldo} theme={theme} largura={largura} replay={pagina === 1} />
            </View>
          </Animated.ScrollView>
        )}

        <View style={{ flexDirection: "row", justifyContent: "center", gap: 10, marginTop: 14 }}>
          {TITULOS.map((t, i) => {
            const L = largura || 1;
            const ativo = x.interpolate({ inputRange: [(i - 1) * L, i * L, (i + 1) * L], outputRange: [0, 1, 0], extrapolate: "clamp" });
            return (
              <PressableScale key={t} onPress={() => ir(i)} hitSlop={10} h="select">
                <Animated.View
                  style={{
                    height: 9,
                    borderRadius: 999,
                    width: ativo.interpolate({ inputRange: [0, 1], outputRange: [9, 26] }),
                    backgroundColor: ativo.interpolate({ inputRange: [0, 1], outputRange: [theme.borderStrong, theme.mint] }),
                  }}
                />
              </PressableScale>
            );
          })}
        </View>
      </View>
    </FadeIn>
  );
}

function BotaoRedondo({ onPress, children }: { onPress: () => void; children: React.ReactNode }) {
  const { theme } = useTheme();
  return (
    <PressableScale
      onPress={onPress}
      to={0.88}
      h="select"
      style={{
        width: 42,
        height: 42,
        borderRadius: 21,
        borderWidth: 1,
        borderColor: theme.borderStrong,
        backgroundColor: theme.surfaceSoft,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {children}
    </PressableScale>
  );
}

export function PaginaDistribuicao({
  receita,
  despesa,
  largura,
  replay,
}: {
  receita: number;
  despesa: number;
  largura: number;
  replay?: unknown;
}) {
  const { theme } = useTheme();
  const [sel, setSel] = useState<number | null>(null);
  const fatias = [
    { nome: "Receitas", value: receita, color: theme.mint },
    { nome: "Despesas", value: despesa, color: theme.coral },
  ];
  const size = Math.min(largura * 0.72, 250);
  const pct = receita > 0 ? (despesa / receita) * 100 : 0;
  const s = sel != null ? fatias[sel] : null;

  return (
    <View style={{ alignItems: "center", gap: 16, paddingTop: 8 }}>
      <Donut
        data={fatias}
        size={size}
        track={theme.trackBg}
        selecionado={sel}
        onSelect={setSel}
        replay={replay}
        centro={
          s ? (
            <>
              <Txt w="medium" size={11.5} color={theme.textDim}>
                {s.nome}
              </Txt>
              <Txt w="bold" size={15} color={s.color} numberOfLines={1} adjustsFontSizeToFit>
                {formatarBRL(s.value)}
              </Txt>
            </>
          ) : (
            <>
              <Txt w="bold" size={24} color={theme.text}>
                {fmtNum(pct, 0)}%
              </Txt>
              <Txt w="medium" size={11} color={theme.textDim}>
                comprometido
              </Txt>
            </>
          )
        }
      />
      <View style={{ gap: 10, alignSelf: "stretch", paddingHorizontal: 8 }}>
        {fatias.map((f, i) => (
          <PressableScale
            key={f.nome}
            h="select"
            onPress={() => setSel(sel === i ? null : i)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingVertical: 6,
              paddingHorizontal: 10,
              borderRadius: 10,
              backgroundColor: sel === i ? theme.surfaceSoft : "transparent",
            }}
          >
            <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: f.color }} />
            <Txt size={14} color={theme.textDim} style={{ minWidth: 80 }}>
              {f.nome}
            </Txt>
            <Txt w="mono" size={13.5} color={theme.text} style={{ marginLeft: "auto" }}>
              {formatarBRL(f.value)}
            </Txt>
          </PressableScale>
        ))}
      </View>
    </View>
  );
}
