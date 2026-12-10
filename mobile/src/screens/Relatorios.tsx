import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, LayoutChangeEvent, View } from "react-native";

import { useTheme } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { montarDadosGraficoSaldo, totaisPorCategoria, totaisPorMes } from "../utils/transacoes";
import { formatarBRL, brlCurto, fmtNum } from "../utils/moeda";
import { MESES } from "../utils/datas";
import { useIntro, PressableScale } from "../ui/motion";
import { BarraCompacta, Cabecalho } from "../ui/Chrome";
import Panel from "../ui/Panel";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { comAlpha } from "../ui/cor";
import ResumoCards from "../components/ResumoCards";
import { PaginaDistribuicao } from "../components/CarrosselGraficos";
import LinhaSaldo from "../components/graficos/LinhaSaldo";

export default function Relatorios() {
  const { theme } = useTheme();
  const { periodo, resumo, desconsiderados, categorias, transacoes } = useData();
  const scrollY = useRef(new Animated.Value(0)).current;
  const [largura, setLargura] = useState(0);
  const [tipoCat, setTipoCat] = useState<"despesa" | "receita">("despesa");

  const dadosSaldo = useMemo(
    () => montarDadosGraficoSaldo(periodo.transacoes, desconsiderados, periodo.totalAntes),
    [periodo, desconsiderados]
  );
  const porCategoria = useMemo(() => totaisPorCategoria(periodo.transacoes, categorias, tipoCat), [periodo, categorias, tipoCat]);
  const porMes = useMemo(() => totaisPorMes(transacoes, 6), [transacoes]);

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <Cabecalho titulo="Relatórios" subtitulo="Visão geral das suas finanças" scrollY={scrollY} />
        <ResumoCards delay={60} />
        <View style={{ height: 16 }} onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width - 40)} />

        <Panel titulo="📊 Distribuição" delay={240}>
          {largura > 0 && <PaginaDistribuicao receita={resumo.receita} despesa={resumo.despesa} largura={largura} />}
        </Panel>
        <View style={{ height: 16 }} />

        <Panel titulo="📍 Valores das Transações" delay={320}>
          {largura > 0 && <LinhaSaldo dados={dadosSaldo} theme={theme} largura={largura} />}
          <Txt size={11.5} color={theme.textFaint} style={{ marginTop: 8, textAlign: "center" }}>
            Toque ou arraste no gráfico para ver cada ponto
          </Txt>
        </Panel>
        <View style={{ height: 16 }} />

        <Panel
          titulo="🏷️ Por categoria"
          delay={400}
          direita={<SegMini valor={tipoCat} onChange={setTipoCat} />}
        >
          {porCategoria.length === 0 ? (
            <Txt color={theme.textDim}>Nada no período.</Txt>
          ) : (
            <View style={{ gap: 14 }}>
              {porCategoria.slice(0, 8).map((c, i) => (
                <BarraCategoria
                  key={(c.categoria?.id ?? "x") + tipoCat}
                  i={i}
                  nome={c.categoria?.nome || "Sem categoria"}
                  cat={c.categoria}
                  total={c.total}
                  qtd={c.qtd}
                  max={porCategoria[0].total}
                  soma={porCategoria.reduce((a, b) => a + b.total, 0)}
                  cor={tipoCat === "despesa" ? theme.coral : theme.mint}
                />
              ))}
            </View>
          )}
        </Panel>
        <View style={{ height: 16 }} />

        <Panel titulo="📅 Últimos 6 meses" delay={480}>
          <BarrasMensais dados={porMes} />
        </Panel>
      </Animated.ScrollView>

      <BarraCompacta titulo="Relatórios" scrollY={scrollY} />
    </View>
  );
}

function SegMini({ valor, onChange }: { valor: "despesa" | "receita"; onChange: (v: "despesa" | "receita") => void }) {
  const { theme } = useTheme();
  return (
    <View style={{ flexDirection: "row", padding: 3, gap: 3, borderRadius: 10, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surfaceSoft }}>
      {(["despesa", "receita"] as const).map((t) => {
        const ativo = valor === t;
        const cor = t === "despesa" ? theme.coral : theme.mint;
        return (
          <PressableScale
            key={t}
            h="select"
            onPress={() => onChange(t)}
            style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, backgroundColor: ativo ? comAlpha(cor, 0.18) : "transparent" }}
          >
            <Txt w="semibold" size={11.5} color={ativo ? cor : theme.textDim}>
              {t === "despesa" ? "Despesas" : "Receitas"}
            </Txt>
          </PressableScale>
        );
      })}
    </View>
  );
}

function BarraCategoria({
  i,
  nome,
  cat,
  total,
  qtd,
  max,
  soma,
  cor,
}: {
  i: number;
  nome: string;
  cat: any;
  total: number;
  qtd: number;
  max: number;
  soma: number;
  cor: string;
}) {
  const { theme } = useTheme();
  const pronto = useIntro();
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!pronto) return;
    v.setValue(0);
    Animated.timing(v, { toValue: max > 0 ? total / max : 0, duration: 800, delay: 120 + i * 70, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
  }, [pronto, total, max, i, v]);

  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
      <CategoriaIcone c={cat} theme={theme} size={34} />
      <View style={{ flex: 1, gap: 6 }}>
        <View style={{ flexDirection: "row", alignItems: "baseline", gap: 6 }}>
          <Txt w="medium" size={13.5} color={theme.text} numberOfLines={1} style={{ flex: 1 }}>
            {nome}{" "}
            <Txt size={11} color={theme.textFaint}>
              · {qtd}x
            </Txt>
          </Txt>
          <Txt w="monoBold" size={12.5} color={theme.text}>
            {formatarBRL(total)}
          </Txt>
        </View>
        <View style={{ height: 7, borderRadius: 99, backgroundColor: theme.trackBg, overflow: "hidden" }}>
          <Animated.View
            style={{
              height: 7,
              borderRadius: 99,
              backgroundColor: cor,
              width: v.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
            }}
          />
        </View>
        <Txt w="mono" size={10.5} color={theme.textFaint}>
          {fmtNum(soma > 0 ? (total / soma) * 100 : 0, 1)}% do total
        </Txt>
      </View>
    </View>
  );
}

function BarrasMensais({ dados }: { dados: { mes: string; receita: number; despesa: number }[] }) {
  const { theme } = useTheme();
  const pronto = useIntro();
  const v = useRef(new Animated.Value(0)).current;
  const [sel, setSel] = useState(dados.length - 1);
  useEffect(() => {
    if (!pronto) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 900, delay: 200, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
  }, [pronto, dados, v]);

  const max = Math.max(1, ...dados.flatMap((d) => [d.receita, d.despesa]));
  const H = 150;
  const d = dados[sel];

  return (
    <View>
      <View style={{ flexDirection: "row", alignItems: "flex-end", justifyContent: "space-between", height: H + 24 }}>
        {dados.map((m, i) => (
          <PressableScale key={m.mes} h="select" onPress={() => setSel(i)} style={{ flex: 1, alignItems: "center", gap: 6 }}>
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                gap: 4,
                height: H,
                paddingHorizontal: 6,
                paddingTop: 6,
                borderRadius: 10,
                backgroundColor: sel === i ? theme.surfaceSoft : "transparent",
              }}
            >
              {[{ val: m.receita, cor: theme.mint }, { val: m.despesa, cor: theme.coral }].map((b, k) => (
                <Animated.View
                  key={k}
                  style={{
                    width: 11,
                    borderRadius: 6,
                    backgroundColor: b.cor,
                    opacity: sel === i ? 1 : 0.6,
                    height: v.interpolate({ inputRange: [0, 1], outputRange: [2, Math.max(2, (b.val / max) * (H - 10))] }),
                  }}
                />
              ))}
            </View>
            <Txt w={sel === i ? "bold" : "medium"} size={11} color={sel === i ? theme.text : theme.textFaint}>
              {MESES[Number(m.mes.slice(5, 7)) - 1]}
            </Txt>
          </PressableScale>
        ))}
      </View>
      {d && (
        <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: theme.border }}>
          <Legenda cor={theme.mint} rotulo="Receitas" valor={brlCurto(d.receita)} />
          <Legenda cor={theme.coral} rotulo="Despesas" valor={brlCurto(d.despesa)} />
          <Legenda cor={theme.cyan} rotulo="Saldo" valor={brlCurto(d.receita - d.despesa)} />
        </View>
      )}
    </View>
  );
}

function Legenda({ cor, rotulo, valor }: { cor: string; rotulo: string; valor: string }) {
  const { theme } = useTheme();
  return (
    <View style={{ alignItems: "center", gap: 3 }}>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
        <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: cor }} />
        <Txt size={11.5} color={theme.textDim}>
          {rotulo}
        </Txt>
      </View>
      <Txt w="monoBold" size={13} color={theme.text}>
        {valor}
      </Txt>
    </View>
  );
}
