import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Dimensions, Easing, TextInput, View } from "react-native";

import { useTheme, F } from "../theme/theme";
import { Categoria, Tipo, TipoTransacao } from "../types";
import { isoDe, MESES_LONGOS } from "../utils/datas";
import { FadeIn, PressableScale } from "../ui/motion";
import Sheet from "../ui/Sheet";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { comAlpha } from "../ui/cor";
import { IconeBusca, IconeCheck, IconeDespesa, IconeReceita, IconeSetaDir, IconeSetaEsq } from "./Icones";

/* --------------------------------------------------------------- tipo ---- */

export function TipoSheet({
  visible,
  onClose,
  tipos,
  valor,
  onEscolher,
}: {
  visible: boolean;
  onClose: () => void;
  tipos: TipoTransacao[];
  valor: Tipo | "";
  onEscolher: (t: Tipo) => void;
}) {
  const { theme } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} titulo="Tipo da transação" rolavel={false}>
      <View style={{ flexDirection: "row", gap: 12, paddingBottom: 6 }}>
        {tipos.map((tp, i) => {
          const receita = tp.nome === "receita";
          const cor = receita ? theme.mint : theme.coral;
          const ativo = valor === tp.nome;
          const Icone = receita ? IconeReceita : IconeDespesa;
          return (
            <FadeIn key={tp.id} delay={60 + i * 70} style={{ flex: 1 }}>
              <PressableScale
                h="select"
                onPress={() => onEscolher(tp.nome as Tipo)}
                style={{
                  borderRadius: 18,
                  borderWidth: 1.5,
                  borderColor: ativo ? cor : theme.border,
                  backgroundColor: ativo ? comAlpha(cor, 0.14) : theme.surfaceSoft,
                  padding: 18,
                  gap: 14,
                }}
              >
                <View style={{ width: 46, height: 46, borderRadius: 14, backgroundColor: comAlpha(cor, 0.16), alignItems: "center", justifyContent: "center" }}>
                  <Icone size={24} color={cor} />
                </View>
                <Txt w="semibold" size={16} color={theme.text}>
                  {tp.text || tp.nome}
                </Txt>
                {ativo && (
                  <View style={{ position: "absolute", top: 14, right: 14 }}>
                    <IconeCheck size={18} color={cor} />
                  </View>
                )}
              </PressableScale>
            </FadeIn>
          );
        })}
      </View>
    </Sheet>
  );
}

/* ----------------------------------------------------------- categoria ---- */

export function CategoriaSheet({
  visible,
  onClose,
  categorias,
  valor,
  onEscolher,
  onNova,
}: {
  visible: boolean;
  onClose: () => void;
  categorias: Categoria[];
  valor: Categoria | null;
  onEscolher: (c: Categoria) => void;
  onNova?: () => void;
}) {
  const { theme } = useTheme();
  const [busca, setBusca] = useState("");
  useEffect(() => {
    if (visible) setBusca("");
  }, [visible]);

  const lista = useMemo(() => {
    const q = busca.trim().toLowerCase();
    return q ? categorias.filter((c) => c.nome.toLowerCase().includes(q)) : categorias;
  }, [busca, categorias]);

  const W = Dimensions.get("window").width - 48;
  const col = W > 380 ? 4 : 3;
  const tile = Math.floor((W - (col - 1) * 10) / col);

  return (
    <Sheet visible={visible} onClose={onClose} titulo="Categoria">
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          height: 46,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: theme.border,
          backgroundColor: theme.surfaceSoft,
          paddingHorizontal: 14,
          marginBottom: 14,
        }}
      >
        <IconeBusca size={17} color={theme.textFaint} />
        <TextInput
          value={busca}
          onChangeText={setBusca}
          placeholder="Buscar categoria..."
          placeholderTextColor={theme.textFaint}
          cursorColor={theme.mint}
          style={{ flex: 1, color: theme.text, fontFamily: F.regular, fontSize: 14.5, paddingVertical: 0 }}
        />
      </View>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10, paddingBottom: 8 }}>
        {lista.map((c, i) => {
          const ativo = valor?.id === c.id;
          return (
            <FadeIn key={c.id} delay={Math.min(i, 16) * 22} from={10} scale>
              <PressableScale
                h="select"
                onPress={() => onEscolher(c)}
                style={{
                  width: tile,
                  alignItems: "center",
                  gap: 8,
                  paddingVertical: 12,
                  paddingHorizontal: 6,
                  borderRadius: 16,
                  borderWidth: 1.5,
                  borderColor: ativo ? theme.mint : "transparent",
                  backgroundColor: ativo ? theme.mintSoft : theme.surfaceSoft,
                }}
              >
                <CategoriaIcone c={c} theme={theme} size={40} />
                <Txt w="medium" size={11.5} color={ativo ? theme.mint : theme.text} numberOfLines={2} style={{ textAlign: "center" }}>
                  {c.nome}
                </Txt>
              </PressableScale>
            </FadeIn>
          );
        })}
        {onNova && (
          <PressableScale
            h="light"
            onPress={onNova}
            style={{
              width: tile,
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              paddingVertical: 12,
              borderRadius: 16,
              borderWidth: 1.5,
              borderStyle: "dashed",
              borderColor: comAlpha(theme.cyan, 0.5),
              backgroundColor: theme.cyanSoft,
              minHeight: 92,
            }}
          >
            <Txt w="bold" size={22} color={theme.cyan}>
              +
            </Txt>
            <Txt w="semibold" size={11.5} color={theme.cyan}>
              Categoria
            </Txt>
          </PressableScale>
        )}
      </View>
      {lista.length === 0 && (
        <Txt color={theme.textDim} style={{ textAlign: "center", paddingVertical: 20 }}>
          Nenhuma categoria encontrada.
        </Txt>
      )}
    </Sheet>
  );
}

/* ---------------------------------------------------------- calendário ---- */

const SEMANA = ["D", "S", "T", "Q", "Q", "S", "S"];

export function CalendarioSheet({
  visible,
  onClose,
  valor,
  onEscolher,
}: {
  visible: boolean;
  onClose: () => void;
  valor: string;
  onEscolher: (iso: string) => void;
}) {
  const { theme } = useTheme();
  const base = valor || isoDe(new Date());
  const [mes, setMes] = useState(base.slice(0, 7));
  const slide = useRef(new Animated.Value(0)).current;
  const hoje = isoDe(new Date());

  useEffect(() => {
    if (visible) setMes((valor || isoDe(new Date())).slice(0, 7));
  }, [visible, valor]);

  const [ano, m] = mes.split("-").map(Number);
  const primeiro = new Date(ano, m - 1, 1).getDay();
  const dias = new Date(ano, m, 0).getDate();
  const celulas: (number | null)[] = [...Array(primeiro).fill(null), ...Array.from({ length: dias }, (_, i) => i + 1)];
  while (celulas.length % 7) celulas.push(null);

  const W = Dimensions.get("window").width - 44;
  const cel = Math.floor(W / 7);

  function mudar(d: number) {
    slide.setValue(d * 40);
    const nd = new Date(ano, m - 1 + d, 1);
    setMes(`${nd.getFullYear()}-${String(nd.getMonth() + 1).padStart(2, "0")}`);
    Animated.timing(slide, { toValue: 0, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }

  return (
    <Sheet visible={visible} onClose={onClose} titulo="Data" rolavel={false}>
      <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
        <PressableScale onPress={() => mudar(-1)} h="select" style={{ padding: 10 }}>
          <IconeSetaEsq size={20} color={theme.text} />
        </PressableScale>
        <Txt w="semibold" size={16} color={theme.text} style={{ flex: 1, textAlign: "center" }}>
          {MESES_LONGOS[m - 1]} {ano}
        </Txt>
        <PressableScale onPress={() => mudar(1)} h="select" style={{ padding: 10 }}>
          <IconeSetaDir size={20} color={theme.text} />
        </PressableScale>
      </View>
      <View style={{ flexDirection: "row" }}>
        {SEMANA.map((d, i) => (
          <Txt key={i} w="semibold" size={11.5} color={theme.textFaint} style={{ width: cel, textAlign: "center", marginBottom: 6 }}>
            {d}
          </Txt>
        ))}
      </View>
      <Animated.View
        style={{
          flexDirection: "row",
          flexWrap: "wrap",
          opacity: slide.interpolate({ inputRange: [-40, 0, 40], outputRange: [0.2, 1, 0.2] }),
          transform: [{ translateX: slide }],
        }}
      >
        {celulas.map((d, i) => {
          if (d == null) return <View key={i} style={{ width: cel, height: cel }} />;
          const iso = `${mes}-${String(d).padStart(2, "0")}`;
          const ativo = iso === valor;
          const ehHoje = iso === hoje;
          return (
            <PressableScale
              key={i}
              h="select"
              to={0.85}
              onPress={() => {
                onEscolher(iso);
                setTimeout(onClose, 140);
              }}
              style={{ width: cel, height: cel, alignItems: "center", justifyContent: "center" }}
            >
              <View
                style={{
                  width: cel - 8,
                  height: cel - 8,
                  borderRadius: cel,
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: ativo ? theme.mint : "transparent",
                  borderWidth: ehHoje && !ativo ? 1.5 : 0,
                  borderColor: theme.mint,
                }}
              >
                <Txt w={ativo || ehHoje ? "bold" : "regular"} size={14} color={ativo ? theme.onMint : ehHoje ? theme.mint : theme.text}>
                  {d}
                </Txt>
              </View>
            </PressableScale>
          );
        })}
      </Animated.View>
      <PressableScale
        h="light"
        onPress={() => {
          onEscolher(hoje);
          setTimeout(onClose, 140);
        }}
        style={{ alignSelf: "center", marginTop: 10, paddingHorizontal: 18, paddingVertical: 9, borderRadius: 999, backgroundColor: theme.mintSoft }}
      >
        <Txt w="semibold" size={13} color={theme.mint}>
          Hoje
        </Txt>
      </PressableScale>
    </Sheet>
  );
}
