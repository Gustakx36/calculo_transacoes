import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, FlatList, RefreshControl, TextInput, View } from "react-native";

import { useTheme, F } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { Categoria, Transacao } from "../types";
import { filtrarRaizes, Linha, montarDadosGraficoSaldo, montarLinhas } from "../utils/transacoes";
import { haptic } from "../native/ui";
import { FadeIn, PressableScale, PulseDot, Spinner } from "../ui/motion";
import { animarLayout, BarraCompacta, BotaoTopo, Cabecalho } from "../ui/Chrome";
import Txt from "../ui/Txt";
import { useConfirm } from "../ui/Sheet";
import { useToast } from "../ui/Toast";
import { comAlpha } from "../ui/cor";
import CategoriaIcone from "../ui/CategoriaIcone";
import ResumoCards from "../components/ResumoCards";
import NovaTransacaoPanel from "../components/NovaTransacaoPanel";
import CarrosselGraficos from "../components/CarrosselGraficos";
import LinhaTransacao from "../components/LinhaTransacao";
import SaldoAnteriorCard from "../components/SaldoAnteriorCard";
import TransacaoSheet, { ModalTransacaoEstado } from "../components/TransacaoSheet";
import SelecionarPaiSheet from "../components/SelecionarPaiSheet";
import { CategoriaSheet } from "../components/Seletores";
import { IconeBusca, IconeGrid } from "../components/Icones";

type Id = Transacao["id"];

export default function Inicio() {
  const { theme } = useTheme();
  const dados = useData();
  const { transacoes, categorias, periodo, resumo, dataInicio, desconsiderados, carregando, modoServidor, pendentes } = dados;
  const { excluir, toggleDesconsiderar } = dados;
  const confirmar = useConfirm();
  const toast = useToast();

  const scrollY = useRef(new Animated.Value(0)).current;
  const lista = useRef<FlatList<Linha>>(null);

  const [filtroTexto, setFiltroTexto] = useState("");
  const [filtroCategoria, setFiltroCategoria] = useState<number | "todas">("todas");
  const [mostrarMensal, setMostrarMensal] = useState(false);
  const [expandidos, setExpandidos] = useState<Set<string>>(new Set());
  const [acoesDe, setAcoesDe] = useState<string | null>(null);
  const [destaque, setDestaque] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalTransacaoEstado>({ visible: false, modo: "edit" });
  const [copiaFilho, setCopiaFilho] = useState<{ filho: Transacao; candidatos: Transacao[] } | null>(null);
  const [sheetFiltro, setSheetFiltro] = useState(false);

  // Entrada escalonada só no primeiro desenho da lista.
  const primeiraVez = useRef(true);
  useEffect(() => {
    const t = setTimeout(() => (primeiraVez.current = false), 2500);
    return () => clearTimeout(t);
  }, []);

  /* ----------------------------------------------------- derivados ---- */
  const raizesFiltradas = useMemo(
    () => filtrarRaizes(periodo.transacoes, filtroCategoria, filtroTexto),
    [periodo.transacoes, filtroCategoria, filtroTexto]
  );
  const linhas = useMemo(
    () =>
      montarLinhas({
        raizesFiltradas,
        todas: periodo.transacoes,
        categorias,
        desconsiderar: desconsiderados,
        diaMaisRecente: resumo.diaMaisRecente,
        totalAntes: periodo.totalAntes,
        filtroCategoria,
        filtroTexto,
      }),
    [raizesFiltradas, periodo, categorias, desconsiderados, resumo.diaMaisRecente, filtroCategoria, filtroTexto]
  );
  const dadosSaldo = useMemo(
    () => montarDadosGraficoSaldo(periodo.transacoes, desconsiderados, periodo.totalAntes),
    [periodo, desconsiderados]
  );

  const linhasRef = useRef(linhas);
  linhasRef.current = linhas;

  /* ------------------------------------------------------- ações ---- */
  const destacar = useCallback(
    (id: Id | null) => {
      if (id == null) return;
      const k = String(id);
      setTimeout(() => {
        const idx = linhasRef.current.findIndex((l) => String(l.t.id) === k);
        setDestaque(k);
        setTimeout(() => setDestaque(null), 1400);
        if (idx >= 0) {
          try {
            lista.current?.scrollToIndex({ index: idx, viewPosition: 0.45, animated: true });
          } catch {
            /* fora da janela virtualizada: ignora */
          }
        }
      }, 450);
    },
    []
  );

  const acoes = useMemo(
    () => ({
      onToggleAcoes: (id: Id) => {
        animarLayout(240);
        setAcoesDe((atual) => (atual === String(id) ? null : String(id)));
      },
      onEditar: (t: Transacao) => {
        setAcoesDe(null);
        setModal({ visible: true, modo: "edit", transacao: t, pai: t.parent_id ? transacoes.find((p) => p.id === t.parent_id) : null });
      },
      onReplicar: (t: Transacao) => {
        setAcoesDe(null);
        setModal({ visible: true, modo: "copy", transacao: t });
      },
      onAddFilho: (t: Transacao) => {
        setAcoesDe(null);
        setModal({ visible: true, modo: "child", pai: t });
      },
      onCopiarFilho: (f: Transacao) => {
        const pai = transacoes.find((t) => t.id === f.parent_id);
        if (!pai) return;
        const candidatos = transacoes.filter((t) => !t.parent_id && t.categoria_id === pai.categoria_id && t.data > pai.data);
        setCopiaFilho({ filho: f, candidatos });
      },
      onExcluir: async (t: Transacao) => {
        const ok = await confirmar({
          titulo: "Excluir transação?",
          mensagem: `"${t.descricao}" será removida${t.parent_id ? "" : " junto com suas sub-transações"}.`,
          ok: "Excluir",
          perigo: true,
        });
        if (!ok) return;
        animarLayout(300);
        setAcoesDe(null);
        await excluir(t.id);
        toast("Transação excluída", "info");
      },
      onToggleExpandir: (id: Id) => {
        animarLayout(300);
        setExpandidos((prev) => {
          const n = new Set(prev);
          const k = String(id);
          if (n.has(k)) n.delete(k);
          else n.add(k);
          return n;
        });
      },
      onToggleDesconsiderar: (id: Id) => {
        toggleDesconsiderar(id);
      },
    }),
    [transacoes, confirmar, excluir, toggleDesconsiderar, toast]
  );

  /* ------------------------------------------------------- render ---- */
  const catFiltro = filtroCategoria === "todas" ? null : categorias.find((c) => c.id === filtroCategoria) || null;

  const header = (
    <View>
      <Cabecalho
        titulo="Meu Financeiro"
        subtitulo="Acompanhe seus gastos e organize suas finanças"
        scrollY={scrollY}
        direita={<Status modoServidor={modoServidor} pendentes={pendentes} carregando={carregando} />}
      />
      <ResumoCards delay={80} />
      <View style={{ height: 16 }} />
      <NovaTransacaoPanel delay={280} onAdicionada={destacar} />
      <View style={{ height: 16 }} />
      <CarrosselGraficos receita={resumo.receita} despesa={resumo.despesa} dadosSaldo={dadosSaldo} delay={380} />
      <View style={{ height: 16 }} />

      <FadeIn delay={460}>
        <View
          style={{
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
            borderBottomWidth: 0,
            borderTopLeftRadius: 18,
            borderTopRightRadius: 18,
            paddingHorizontal: 16,
            paddingTop: 20,
          }}
        >
          <Txt w="semibold" size={17} color={theme.text} style={{ marginBottom: 16 }}>
            📄 Transações
          </Txt>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              height: 48,
              borderRadius: 14,
              borderWidth: 1,
              borderColor: theme.border,
              backgroundColor: theme.surfaceSoft,
              paddingHorizontal: 14,
              marginBottom: 10,
            }}
          >
            <IconeBusca size={17} color={theme.textFaint} />
            <TextInput
              value={filtroTexto}
              onChangeText={setFiltroTexto}
              placeholder="Buscar transação..."
              placeholderTextColor={theme.textFaint}
              cursorColor={theme.mint}
              style={{ flex: 1, color: theme.text, fontFamily: F.regular, fontSize: 14.5, paddingVertical: 0 }}
            />
          </View>

          <View style={{ flexDirection: "row", gap: 10, marginBottom: 6 }}>
            <PressableScale
              h="light"
              onPress={() => setSheetFiltro(true)}
              style={{
                flex: 1,
                flexDirection: "row",
                alignItems: "center",
                gap: 10,
                height: 44,
                borderRadius: 999,
                borderWidth: 1,
                borderColor: catFiltro ? comAlpha(theme.cyan, 0.5) : theme.border,
                backgroundColor: catFiltro ? theme.cyanSoft : theme.surfaceSoft,
                paddingHorizontal: 14,
              }}
            >
              {catFiltro ? <CategoriaIcone c={catFiltro} theme={theme} size={20} /> : <IconeGrid size={16} color={theme.textDim} />}
              <Txt w="semibold" size={13} color={catFiltro ? theme.cyan : theme.textDim} numberOfLines={1} style={{ flex: 1 }}>
                {catFiltro ? catFiltro.nome : "Todas categorias"}
              </Txt>
              {catFiltro && (
                <PressableScale
                  hitSlop={10}
                  h="select"
                  onPress={() => {
                    animarLayout();
                    setFiltroCategoria("todas");
                  }}
                >
                  <Txt w="bold" size={14} color={theme.cyan}>
                    ✕
                  </Txt>
                </PressableScale>
              )}
            </PressableScale>

            <ChipMensal ativo={mostrarMensal} onPress={() => setMostrarMensal((v) => !v)} />
          </View>

          <Txt size={11.5} color={theme.textFaint} style={{ marginTop: 6 }}>
            Toque numa transação para ver as ações · segure para tirá-la do total
          </Txt>

          {periodo.temMais && (
            <View style={{ alignItems: "center", marginTop: 14 }}>
              <PressableScale
                h="medium"
                onPress={() => {
                  animarLayout(350);
                  dados.carregarMais();
                }}
                style={{
                  width: 56,
                  height: 36,
                  borderRadius: 999,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.surfaceSoft,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Txt w="bold" size={16} color={theme.textDim} style={{ letterSpacing: 2, marginTop: -6 }}>
                  ...
                </Txt>
              </PressableScale>
            </View>
          )}
          {periodo.temMais && (
            <SaldoAnteriorCard
              theme={theme}
              totalAntes={periodo.totalAntes}
              receitasAntes={periodo.receitasAntes}
              despesasAntes={periodo.despesasAntes}
              dataInicio={dataInicio}
            />
          )}
          {linhas.length === 0 && (
            <View style={{ alignItems: "center", paddingVertical: 34, gap: 8 }}>
              <Txt size={30}>🗂️</Txt>
              <Txt color={theme.textDim}>Nenhuma transação ainda.</Txt>
            </View>
          )}
        </View>
      </FadeIn>
    </View>
  );

  const footer = (
    <FadeIn delay={480}>
      <View
        style={{
          height: 18,
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
          borderTopWidth: 0,
          borderBottomLeftRadius: 18,
          borderBottomRightRadius: 18,
          marginBottom: 120,
        }}
      />
    </FadeIn>
  );

  const renderItem = useCallback(
    ({ item, index }: { item: Linha; index: number }) => (
      <View style={{ backgroundColor: theme.surface, borderLeftWidth: 1, borderRightWidth: 1, borderColor: theme.border, paddingHorizontal: 12 }}>
        <LinhaTransacao
          linha={item}
          theme={theme}
          mostrarMensal={mostrarMensal}
          expandido={expandidos.has(String(item.t.id))}
          acoesAbertas={acoesDe === String(item.t.id)}
          destaque={destaque === String(item.t.id)}
          entradaDelay={primeiraVez.current && index < 12 ? 520 + index * 45 : null}
          {...acoes}
        />
      </View>
    ),
    [theme, mostrarMensal, expandidos, acoesDe, destaque, acoes]
  );

  return (
    <View style={{ flex: 1 }}>
      <Animated.FlatList
        ref={lista as any}
        data={linhas}
        keyExtractor={(l: Linha) => String(l.t.id)}
        renderItem={renderItem}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12 }}
        initialNumToRender={14}
        maxToRenderPerBatch={10}
        windowSize={11}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        onScrollToIndexFailed={(info) => {
          lista.current?.scrollToOffset({ offset: info.averageItemLength * info.index + 900, animated: true });
          setTimeout(() => {
            try {
              lista.current?.scrollToIndex({ index: info.index, viewPosition: 0.45, animated: true });
            } catch {
              /* ignora */
            }
          }, 300);
        }}
        refreshControl={
          <RefreshControl
            refreshing={false}
            onRefresh={() => {
              haptic("medium");
              dados.recarregar();
            }}
            colors={[theme.mint, theme.cyan]}
            progressBackgroundColor={theme.surfaceSolid}
          />
        }
      />

      <BarraCompacta titulo="Meu Financeiro" scrollY={scrollY} direita={<Status modoServidor={modoServidor} pendentes={pendentes} carregando={carregando} compacto />} />
      <BotaoTopo scrollY={scrollY} onPress={() => lista.current?.scrollToOffset({ offset: 0, animated: true })} />

      <TransacaoSheet
        estado={modal}
        onClose={() => setModal((m) => ({ ...m, visible: false }))}
        onSalvo={destacar}
      />
      <SelecionarPaiSheet
        visible={!!copiaFilho}
        onClose={() => setCopiaFilho(null)}
        filho={copiaFilho?.filho || null}
        candidatos={copiaFilho?.candidatos || []}
        categorias={categorias}
        onEscolher={(pai) => {
          const filho = copiaFilho!.filho;
          setCopiaFilho(null);
          setTimeout(() => setModal({ visible: true, modo: "copyChild", transacao: filho, pai }), 280);
        }}
      />
      <CategoriaSheet
        visible={sheetFiltro}
        onClose={() => setSheetFiltro(false)}
        categorias={categorias}
        valor={catFiltro}
        onEscolher={(c: Categoria) => {
          animarLayout();
          setFiltroCategoria(c.id);
          setTimeout(() => setSheetFiltro(false), 120);
        }}
      />
    </View>
  );
}

/** Chip "Mostrar mensal" (âmbar quando ativo, como no web). */
function ChipMensal({ ativo, onPress }: { ativo: boolean; onPress: () => void }) {
  const { theme } = useTheme();
  const v = useRef(new Animated.Value(ativo ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: ativo ? 1 : 0, duration: 220, useNativeDriver: false }).start();
  }, [ativo, v]);
  return (
    <PressableScale h="select" onPress={onPress} to={0.94}>
      <Animated.View
        style={{
          height: 44,
          paddingHorizontal: 16,
          borderRadius: 999,
          borderWidth: 1,
          alignItems: "center",
          justifyContent: "center",
          borderColor: v.interpolate({ inputRange: [0, 1], outputRange: [theme.border, theme.amber] }),
          backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [theme.surfaceSoft, theme.amber] }),
        }}
      >
        <Txt w="semibold" size={13} color={ativo ? "#1a1605" : theme.textDim}>
          Mostrar mensal
        </Txt>
      </Animated.View>
    </PressableScale>
  );
}

/** Selo de status: Local/Servidor, pendências e sincronização. */
function Status({
  modoServidor,
  pendentes,
  carregando,
  compacto,
}: {
  modoServidor: boolean;
  pendentes: number;
  carregando: boolean;
  compacto?: boolean;
}) {
  const { theme } = useTheme();
  const cor = pendentes > 0 ? theme.amber : modoServidor ? theme.cyan : theme.mint;
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingLeft: 4,
        paddingRight: 10,
        height: 28,
        borderRadius: 999,
        backgroundColor: comAlpha(cor, 0.12),
        borderWidth: 1,
        borderColor: comAlpha(cor, 0.3),
        marginTop: compacto ? 0 : 6,
      }}
    >
      {carregando ? (
        <View style={{ width: 21, alignItems: "center" }}>
          <Spinner color={cor} size={12} track={comAlpha(cor, 0.2)} />
        </View>
      ) : (
        <PulseDot color={cor} size={7} ativo={pendentes > 0 || modoServidor} />
      )}
      <Txt w="semibold" size={11} color={cor}>
        {pendentes > 0 ? `${pendentes} pendente${pendentes > 1 ? "s" : ""}` : modoServidor ? "Sincronizado" : "Local"}
      </Txt>
    </View>
  );
}
