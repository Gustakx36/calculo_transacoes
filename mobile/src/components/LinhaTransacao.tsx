import React, { memo, useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Rect, Stop } from "react-native-svg";

import { Theme } from "../theme/tokens";
import { Transacao } from "../types";
import { Linha } from "../utils/transacoes";
import { formatarBRL } from "../utils/moeda";
import { ddmm, ddmmaa, nomeMes } from "../utils/datas";
import { haptic } from "../native/ui";
import { PressableScale, useIntro } from "../ui/motion";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { comAlpha, partesCor } from "../ui/cor";
import { IconeChevron, IconeCopiar, IconeEditar, IconeLixo, IconeMais, IconeOlhoOff } from "./Icones";

type Id = Transacao["id"];

export interface AcoesLinha {
  onToggleAcoes: (id: Id) => void;
  onEditar: (t: Transacao) => void;
  onReplicar: (t: Transacao) => void;
  onExcluir: (t: Transacao) => void;
  onAddFilho: (t: Transacao) => void;
  onCopiarFilho: (t: Transacao) => void;
  onToggleExpandir: (id: Id) => void;
  onToggleDesconsiderar: (id: Id) => void;
}

interface Props extends AcoesLinha {
  linha: Linha;
  theme: Theme;
  mostrarMensal: boolean;
  expandido: boolean;
  acoesAbertas: boolean;
  destaque: boolean;
  entradaDelay: number | null;
}

function LinhaTransacao(props: Props) {
  const { linha, theme, mostrarMensal, expandido, acoesAbertas, destaque, entradaDelay } = props;
  const { t, categoria, agrupamento, maisRecente, mudouMes, selecionado, filhos } = linha;
  const receita = t.tipo === "receita";
  const cor = receita ? theme.mint : theme.coral;

  /* --- entrada (só nas primeiras linhas, no 1º render) --- */
  const intro = useIntro();
  const entrada = useRef(new Animated.Value(entradaDelay == null ? 1 : 0)).current;
  useEffect(() => {
    if (entradaDelay == null || !intro) return;
    Animated.timing(entrada, { toValue: 1, duration: 420, delay: entradaDelay, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: true }).start();
  }, [intro]); // eslint-disable-line react-hooks/exhaustive-deps

  /* --- piscar ao criar/editar (o .blink do web) --- */
  const pisca = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!destaque) return;
    pisca.setValue(0);
    Animated.sequence(
      [0, 1, 2].flatMap(() => [
        Animated.timing(pisca, { toValue: 1, duration: 140, useNativeDriver: true }),
        Animated.timing(pisca, { toValue: 0, duration: 260, useNativeDriver: true }),
      ])
    ).start();
  }, [destaque, pisca]);

  /* --- desconsiderar: afunda e esmaece --- */
  const off = useRef(new Animated.Value(selecionado ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(off, { toValue: selecionado ? 1 : 0, damping: 14, stiffness: 200, useNativeDriver: true }).start();
  }, [selecionado, off]);

  /* --- chevron das sub-transações --- */
  const giro = useRef(new Animated.Value(expandido ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(giro, { toValue: expandido ? 1 : 0, damping: 14, stiffness: 220, useNativeDriver: true }).start();
  }, [expandido, giro]);

  /* --- barra de ações --- */
  const barra = useRef(new Animated.Value(acoesAbertas ? 1 : 0)).current;
  useEffect(() => {
    Animated.spring(barra, { toValue: acoesAbertas ? 1 : 0, damping: 16, stiffness: 240, useNativeDriver: true }).start();
  }, [acoesAbertas, barra]);

  // Raios do agrupamento por dia (.dia-novo-depois / .dia-novo / .dia-novo-anterior).
  const rTopo = agrupamento === "meio" || agrupamento === "anterior" ? 5 : 14;
  const rBase = agrupamento === "meio" || agrupamento === "depois" ? 5 : 14;
  const margemTopo = mudouMes ? 6 : agrupamento === "meio" || agrupamento === "anterior" ? 3 : 12;

  const totalDesp = filhos.reduce((s, { t: f }) => (f.tipo === "despesa" ? s + f.valor : s), 0);
  const totalRec = filhos.reduce((s, { t: f }) => (f.tipo === "receita" ? s + f.valor : s), 0);
  const liquido = Math.round((totalDesp - totalRec) * 100) / 100;
  const bate = Math.abs(liquido - t.valor) < 0.05;
  const permiteFilhos = !!categoria?.permite_filhos && !String(t.id).startsWith("temp");

  const corBorda = selecionado ? theme.violet : maisRecente ? theme.mint : theme.border;

  return (
    <Animated.View
      style={{
        opacity: entrada,
        transform: [{ translateY: entrada.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}
    >
      {mudouMes && (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginTop: linha.index === 0 ? 4 : 26, marginBottom: 4, paddingHorizontal: 2 }}>
          <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: theme.violet }} />
          <Txt w="bold" size={11.5} color={theme.text} style={{ letterSpacing: 0.9, textTransform: "uppercase" }}>
            {nomeMes(t.data)}
          </Txt>
          {linha.dataMesInicio ? (
            <Txt w="mono" size={10.5} color={theme.textFaint}>
              ({ddmmaa(linha.dataMesInicio)} até {ddmmaa(linha.dataMesFim || "")})
            </Txt>
          ) : null}
        </View>
      )}

      <Animated.View
        style={{
          marginTop: margemTopo,
          opacity: off.interpolate({ inputRange: [0, 1], outputRange: [1, 0.55] }),
          transform: [{ scale: off.interpolate({ inputRange: [0, 1], outputRange: [1, 0.985] }) }],
        }}
      >
        <Pressable
          onPress={() => {
            haptic("light");
            props.onToggleAcoes(t.id);
          }}
          onLongPress={() => {
            haptic("heavy");
            props.onToggleDesconsiderar(t.id);
          }}
          delayLongPress={380}
          style={({ pressed }) => [
            {
              borderTopLeftRadius: rTopo,
              borderTopRightRadius: rTopo,
              borderBottomLeftRadius: acoesAbertas ? 5 : rBase,
              borderBottomRightRadius: acoesAbertas ? 5 : rBase,
              borderWidth: 1,
              borderStyle: selecionado ? "dashed" : "solid",
              borderColor: corBorda,
              borderTopWidth: mudouMes ? 3 : 1,
              borderTopColor: mudouMes ? theme.violet : corBorda,
              backgroundColor: pressed ? theme.surfaceSoft : theme.rowBg,
              overflow: "hidden",
            },
          ]}
        >
          {maisRecente && <BrilhoRecente theme={theme} />}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: comAlpha(theme.cyan, 0.32), opacity: pisca }]} />

          <View style={{ flexDirection: "row", alignItems: "center", gap: 12, paddingVertical: 11, paddingHorizontal: 12 }}>
            <CategoriaIcone c={categoria} theme={theme} size={44} />

            <View style={{ flex: 1, gap: 5 }}>
              <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                <Txt w="medium" size={14} color={theme.text} numberOfLines={1} style={{ flex: 1 }}>
                  {t.descricao}
                </Txt>
                <Txt w="bold" size={15} color={cor}>
                  {receita ? "+ " : "- "}
                  {formatarBRL(t.valor)}
                </Txt>
              </View>

              <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <Txt w="monoBold" size={11.5} color={theme.textDim}>
                  {linha.mostrarData ? linha.dateView : "•"}
                </Txt>
                {t._pendente ? <Etiqueta texto="pendente" cor={theme.amber} /> : null}
                {selecionado ? (
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                    <IconeOlhoOff size={12} color={theme.violet} />
                    <Txt w="semibold" size={10.5} color={theme.violet}>
                      fora do total
                    </Txt>
                  </View>
                ) : null}
                {filhos.length > 0 && (
                  <PressableScale
                    h="select"
                    to={0.9}
                    hitSlop={8}
                    onPress={() => props.onToggleExpandir(t.id)}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 3,
                      paddingHorizontal: 7,
                      paddingVertical: 2,
                      borderRadius: 7,
                      borderWidth: 1,
                      borderColor: comAlpha(bate ? theme.mint : theme.coral, 0.45),
                      backgroundColor: comAlpha(bate ? theme.mint : theme.coral, 0.1),
                    }}
                  >
                    <Animated.View style={{ transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["-90deg", "0deg"] }) }] }}>
                      <IconeChevron size={12} color={bate ? theme.mint : theme.coral} />
                    </Animated.View>
                    <Txt w="monoBold" size={11} color={bate ? theme.mint : theme.coral}>
                      {filhos.length}
                    </Txt>
                  </PressableScale>
                )}

                <View style={{ flex: 1 }} />

                {linha.mostrarTotais && (
                  <View style={{ alignItems: "flex-end", gap: 3 }}>
                    <Chip texto={`Total : ${formatarBRL(linha.total)}`} cor={linha.total < 0 ? theme.coral : theme.mint} />
                    {mostrarMensal && (
                      <Chip
                        texto={`Mensal : ${formatarBRL(linha.totalMensal)}`}
                        cor={linha.totalMensal < 0 ? theme.amber : theme.cyan}
                      />
                    )}
                  </View>
                )}
              </View>
            </View>
          </View>
        </Pressable>

        {acoesAbertas && (
          <Animated.View
            style={{
              flexDirection: "row",
              gap: 6,
              padding: 8,
              borderWidth: 1,
              borderTopWidth: 0,
              borderColor: corBorda,
              borderBottomLeftRadius: rBase,
              borderBottomRightRadius: rBase,
              backgroundColor: theme.subRowBg,
              opacity: barra,
              transform: [{ translateY: barra.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] }) }],
            }}
          >
            <Acao rotulo="Editar" cor={theme.cyan} Icone={IconeEditar} onPress={() => props.onEditar(t)} i={0} barra={barra} />
            <Acao rotulo="Replicar" cor={theme.mint} Icone={IconeCopiar} onPress={() => props.onReplicar(t)} i={1} barra={barra} />
            {permiteFilhos && <Acao rotulo="Sub" cor={theme.violet} Icone={IconeMais} onPress={() => props.onAddFilho(t)} i={2} barra={barra} />}
            <Acao
              rotulo={selecionado ? "Contar" : "Ignorar"}
              cor={theme.amber}
              Icone={IconeOlhoOff}
              onPress={() => props.onToggleDesconsiderar(t.id)}
              i={3}
              barra={barra}
            />
            <Acao rotulo="Excluir" cor={theme.coral} Icone={IconeLixo} onPress={() => props.onExcluir(t)} i={4} barra={barra} />
          </Animated.View>
        )}
      </Animated.View>

      {expandido && filhos.length > 0 && (
        <View style={{ marginLeft: 22, marginTop: 6, marginBottom: 4, borderLeftWidth: 2, borderLeftColor: theme.borderStrong, paddingLeft: 12, gap: 5 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              alignItems: "center",
              columnGap: 12,
              rowGap: 4,
              paddingVertical: 7,
              paddingHorizontal: 12,
              borderRadius: 12,
              backgroundColor: comAlpha(theme.cyan, 0.05),
              borderWidth: 1,
              borderColor: comAlpha(theme.cyan, 0.15),
            }}
          >
            <Resumo rotulo="Despesas" cor={theme.coral} valor={totalDesp} theme={theme} />
            {totalRec > 0 && <Resumo rotulo="Créditos" cor={theme.mint} valor={totalRec} theme={theme} />}
            <Resumo rotulo="Líquido" cor={theme.cyan} valor={liquido} theme={theme} />
            <View
              style={{
                marginLeft: "auto",
                paddingHorizontal: 10,
                paddingVertical: 2,
                borderRadius: 999,
                backgroundColor: bate ? theme.mintSoft : theme.coralSoft,
              }}
            >
              <Txt w="bold" size={11.5} color={bate ? theme.mint : theme.coral}>
                {bate ? "✓ bate" : `Δ ${(liquido - t.valor).toFixed(2)}`}
              </Txt>
            </View>
          </View>

          {filhos.map(({ t: f, categoria: cf }, i) => (
            <SubLinha key={String(f.id)} f={f} cf={cf} theme={theme} i={i} acoes={props} />
          ))}
        </View>
      )}
    </Animated.View>
  );
}

function SubLinha({ f, cf, theme, i, acoes }: { f: Transacao; cf: Linha["categoria"]; theme: Theme; i: number; acoes: AcoesLinha }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(v, { toValue: 1, delay: i * 45, damping: 18, stiffness: 220, useNativeDriver: true }).start();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const receita = f.tipo === "receita";
  return (
    <Animated.View
      style={{
        opacity: v,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }],
        backgroundColor: theme.subRowBg,
        borderWidth: 1,
        borderColor: theme.border,
        borderRadius: 14,
        paddingVertical: 8,
        paddingHorizontal: 10,
        gap: 6,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 9 }}>
        <CategoriaIcone c={cf} theme={theme} size={30} />
        <Txt size={13.5} color={theme.text} style={{ flex: 1 }}>
          {f.descricao}
        </Txt>
      </View>
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, paddingLeft: 39 }}>
        <Txt w="mono" size={11.5} color={theme.textFaint}>
          {ddmm(f.data)}
        </Txt>
        <Txt w="monoBold" size={13} color={receita ? theme.mint : theme.coral}>
          {receita ? "+" : "-"} {formatarBRL(f.valor)}
        </Txt>
        <View style={{ flex: 1 }} />
        <MiniBotao Icone={IconeEditar} cor={theme.cyan} onPress={() => acoes.onEditar(f)} />
        <MiniBotao Icone={IconeLixo} cor={theme.coral} onPress={() => acoes.onExcluir(f)} />
        {!String(f.id).startsWith("temp") && <MiniBotao Icone={IconeCopiar} cor={theme.mint} onPress={() => acoes.onCopiarFilho(f)} />}
      </View>
    </Animated.View>
  );
}

type IconeT = (p: { size?: number; color?: string }) => React.ReactElement;

function MiniBotao({ Icone, cor, onPress }: { Icone: IconeT; cor: string; onPress: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      to={0.85}
      hitSlop={6}
      style={{ width: 30, height: 30, borderRadius: 9, alignItems: "center", justifyContent: "center", backgroundColor: comAlpha(cor, 0.1) }}
    >
      <Icone size={15} color={cor} />
    </PressableScale>
  );
}

function Acao({
  rotulo,
  cor,
  Icone,
  onPress,
  i,
  barra,
}: {
  rotulo: string;
  cor: string;
  Icone: IconeT;
  onPress: () => void;
  i: number;
  barra: Animated.Value;
}) {
  return (
    <Animated.View
      style={{
        flex: 1,
        transform: [{ scale: barra.interpolate({ inputRange: [0, 0.3 + i * 0.1, 1], outputRange: [0.6, 0.6, 1], extrapolate: "clamp" }) }],
      }}
    >
      <PressableScale
        h="light"
        onPress={onPress}
        to={0.9}
        style={{
          alignItems: "center",
          gap: 4,
          paddingVertical: 8,
          borderRadius: 10,
          backgroundColor: comAlpha(cor, 0.12),
          borderWidth: 1,
          borderColor: comAlpha(cor, 0.3),
        }}
      >
        <Icone size={17} color={cor} />
        <Txt w="semibold" size={11} color={cor} numberOfLines={1}>
          {rotulo}
        </Txt>
      </PressableScale>
    </Animated.View>
  );
}

function Chip({ texto, cor }: { texto: string; cor: string }) {
  return (
    <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, backgroundColor: comAlpha(cor, 0.16) }}>
      <Txt w="semibold" size={11} color={cor}>
        {texto}
      </Txt>
    </View>
  );
}

function Etiqueta({ texto, cor }: { texto: string; cor: string }) {
  return (
    <View style={{ paddingHorizontal: 6, paddingVertical: 1, borderRadius: 999, borderWidth: 1, borderColor: comAlpha(cor, 0.5) }}>
      <Txt w="semibold" size={9.5} color={cor}>
        {texto}
      </Txt>
    </View>
  );
}

function Resumo({ rotulo, cor, valor, theme }: { rotulo: string; cor: string; valor: number; theme: Theme }) {
  return (
    <Txt w="mono" size={11.5} color={theme.textDim}>
      <Txt w="mono" size={11.5} color={cor}>
        {rotulo}
      </Txt>{" "}
      {formatarBRL(valor)}
    </Txt>
  );
}

/** Degradê de menta do dia mais recente (.dia-mais-recente). */
function BrilhoRecente({ theme }: { theme: Theme }) {
  const { hex } = partesCor(theme.mint);
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
      <Defs>
        <LinearGradient id="rec" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={hex} stopOpacity={0.16} />
          <Stop offset="1" stopColor={hex} stopOpacity={0} />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#rec)" />
    </Svg>
  );
}

export default memo(LinhaTransacao);
