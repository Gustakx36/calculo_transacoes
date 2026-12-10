import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, LayoutChangeEvent, Pressable, View } from "react-native";

import { useTheme } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { Categoria, Tipo, Transacao } from "../types";
import { mascararMoeda, moedaParaNumero, numeroParaMoeda, formatarBRL } from "../utils/moeda";
import { isoParaBR, somarMes } from "../utils/datas";
import { gerarRepeticoes } from "../utils/repeticao";
import { haptic } from "../native/ui";
import { Campo, Seletor } from "../ui/Field";
import Sheet from "../ui/Sheet";
import Botao from "../ui/Botao";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { useToast } from "../ui/Toast";
import { comAlpha } from "../ui/cor";
import { CalendarioSheet, CategoriaSheet } from "./Seletores";
import { IconeCalendario, IconeDescricao, IconeGrid, IconeMais, IconeTag } from "./Icones";

export type ModoModal = "edit" | "copy" | "child" | "copyChild";

export interface ModalTransacaoEstado {
  visible: boolean;
  modo: ModoModal;
  transacao?: Transacao | null;
  pai?: Transacao | null;
}

const TITULOS: Record<ModoModal, string> = {
  edit: "Editar Transação",
  copy: "Criar Transação",
  child: "Nova Sub-Transação",
  copyChild: "Criar Transação",
};

/** O ModalTransacao do web como bottom sheet. */
export default function TransacaoSheet({
  estado,
  onClose,
  onSalvo,
}: {
  estado: ModalTransacaoEstado;
  onClose: () => void;
  onSalvo?: (id: Transacao["id"] | null) => void;
}) {
  const { theme } = useTheme();
  const { categorias, adicionar, adicionarLote, editar } = useData();
  const toast = useToast();
  const { visible, modo, transacao, pai } = estado;

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [somar, setSomar] = useState<string[]>([""]);
  const [tipo, setTipo] = useState<Tipo>("despesa");
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [data, setData] = useState("");
  const [repeticoes, setRepeticoes] = useState("");
  const [sub, setSub] = useState<"categoria" | "data" | null>(null);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const catDe = (id: number | null | undefined) => categorias.find((c) => c.id === id) || null;
    const t = transacao;
    if (modo === "edit" && t) {
      setDescricao(t.descricao);
      setValor(numeroParaMoeda(t.valor));
      setTipo(t.tipo);
      setCategoria(catDe(t.categoria_id));
      setData(t.data);
    } else if ((modo === "copy" || modo === "copyChild") && t) {
      setDescricao(t.descricao);
      setValor(numeroParaMoeda(t.valor));
      setTipo(t.tipo);
      setCategoria(catDe(t.categoria_id) || categorias[0] || null);
      setData(somarMes(t.data));
    } else if (modo === "child" && pai) {
      setDescricao("");
      setValor("");
      setTipo("despesa");
      setCategoria(catDe(pai.categoria_id));
      setData(pai.data);
    }
    setSomar([""]);
    setRepeticoes("");
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const mostrarRepeticao = modo === "copy";
  const preview = useMemo(() => {
    const n = parseInt(repeticoes, 10);
    if (!mostrarRepeticao || !data || !(n >= 1)) return [];
    return gerarRepeticoes(descricao, data, n);
  }, [mostrarRepeticao, data, repeticoes, descricao]);

  function mudarSomar(i: number, v: string) {
    const novos = [...somar];
    novos[i] = v;
    if (i === somar.length - 1 && v !== "") novos.push("");
    setSomar(novos.filter((x, j) => x !== "" || j === novos.length - 1));
  }

  const soma = somar.filter((v) => v !== "").reduce((a, v) => a + moedaParaNumero(v), 0);

  async function salvar() {
    const v = moedaParaNumero(valor) + (modo === "edit" ? soma : 0);
    if (!descricao || v <= 0 || !data || !categoria) {
      toast("Preencha todos os campos!", "erro");
      return;
    }
    setSalvando(true);
    const base = { valor: v, tipo, categoria_id: categoria.id };
    let id: Transacao["id"] | null = null;
    try {
      if (modo === "edit" && transacao) {
        await editar(transacao.id, { ...base, descricao, data, parent_id: transacao.parent_id ?? null });
        id = transacao.id;
      } else if (modo === "copy") {
        const oc = gerarRepeticoes(descricao, data, parseInt(repeticoes, 10) || 1);
        if (oc.length > 1) await adicionarLote(base, oc);
        else id = await adicionar({ ...base, descricao: oc[0].descricao, data: oc[0].data, parent_id: null });
        if (oc.length > 1) toast(`${oc.length} transações criadas`);
      } else {
        const parentId = modo === "child" ? pai?.id : pai?.id;
        id = await adicionar({ ...base, descricao, data, parent_id: parentId ?? null });
      }
      if (!(modo === "copy" && parseInt(repeticoes, 10) > 1)) toast(modo === "edit" ? "Transação atualizada" : "Transação criada");
      onSalvo?.(id);
      onClose();
    } finally {
      setSalvando(false);
    }
  }

  const ehSub = modo === "child" || modo === "copyChild";

  return (
    <Sheet visible={visible} onClose={onClose} titulo={TITULOS[modo]}>
      {ehSub && pai && (
        <View style={{ backgroundColor: theme.cyanSoft, borderWidth: 1, borderColor: comAlpha(theme.cyan, 0.25), borderRadius: 14, paddingVertical: 9, paddingHorizontal: 12, marginBottom: 14 }}>
          <Txt size={13} color={theme.textDim}>
            Vinculada a: <Txt w="semibold" size={13} color={theme.text}>{pai.descricao}</Txt>
          </Txt>
        </View>
      )}

      <Campo Icone={IconeDescricao} placeholder="Descrição" value={descricao} onChangeText={setDescricao} />
      <Campo Icone={IconeTag} sufixo="R$" placeholder="0,00" keyboardType="numeric" value={valor} onChangeText={(t) => setValor(mascararMoeda(t))} />

      {modo === "edit" &&
        somar.map((s, i) => (
          <Campo
            key={i}
            Icone={IconeMais}
            placeholder="Somar"
            keyboardType="numeric"
            value={s}
            onChangeText={(t) => mudarSomar(i, mascararMoeda(t))}
          />
        ))}
      {modo === "edit" && soma > 0 && (
        <Txt w="mono" size={12} color={theme.mint} style={{ marginTop: -6, marginBottom: 12, marginLeft: 4 }}>
          = {formatarBRL(moedaParaNumero(valor) + soma)}
        </Txt>
      )}

      <Segmentado valor={tipo} onChange={setTipo} />

      <Seletor
        Icone={categoria ? undefined : IconeGrid}
        esquerda={categoria ? <CategoriaIcone c={categoria} theme={theme} size={24} /> : undefined}
        placeholder="Selecione a categoria"
        texto={categoria?.nome}
        onPress={() => setSub("categoria")}
      />
      <Seletor Icone={IconeCalendario} placeholder="dd/mm/aaaa" texto={data ? isoParaBR(data) : undefined} onPress={() => setSub("data")} />

      {mostrarRepeticao && (
        <View style={{ backgroundColor: theme.cyanSoft, borderWidth: 1, borderColor: comAlpha(theme.cyan, 0.28), borderRadius: 14, padding: 14, marginBottom: 14 }}>
          <Txt w="semibold" size={13} color={theme.text} style={{ marginBottom: 8 }}>
            Repetir até (nº)
          </Txt>
          <Campo placeholder="Ex.: 10" keyboardType="number-pad" value={repeticoes} onChangeText={(t) => setRepeticoes(t.replace(/\D/g, ""))} style={{ marginBottom: 8 }} />
          <Txt size={11.5} color={theme.textDim} style={{ lineHeight: 17 }}>
            Use <Txt w="mono" size={11.5} color={theme.cyan}>{"{i}"}</Txt> na descrição para numerar (ex.: "Parcela {"{i}"}/10") ou{" "}
            <Txt w="mono" size={11.5} color={theme.cyan}>{"{i.3}"}</Txt> para começar do 3. Uma transação por mês.
          </Txt>
          {preview.length > 1 && (
            <View style={{ marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderStyle: "dashed", borderTopColor: theme.borderStrong }}>
              <Txt w="bold" size={12.5} color={theme.mint}>
                {preview.length} transações:
              </Txt>
              {[...preview.slice(0, 3), ...(preview.length > 4 ? [null] : []), ...(preview.length > 3 ? [preview[preview.length - 1]] : [])].map((o, i) => (
                <Txt key={i} w="mono" size={11.5} color={theme.textDim} style={{ marginTop: 3 }}>
                  {o ? `• ${o.descricao} · ${isoParaBR(o.data)}` : "  …"}
                </Txt>
              ))}
            </View>
          )}
        </View>
      )}

      <View style={{ flexDirection: "row", gap: 12, marginTop: 4, marginBottom: 6 }}>
        <Botao titulo="Cancelar" variante="cancelar" onPress={onClose} style={{ flex: 1 }} />
        <Botao titulo="Salvar" onPress={salvar} carregando={salvando} h="medium" style={{ flex: 1 }} />
      </View>

      <CategoriaSheet
        visible={sub === "categoria"}
        onClose={() => setSub(null)}
        categorias={categorias}
        valor={categoria}
        onEscolher={(c) => {
          setCategoria(c);
          setTimeout(() => setSub(null), 120);
        }}
      />
      <CalendarioSheet visible={sub === "data"} onClose={() => setSub(null)} valor={data} onEscolher={setData} />
    </Sheet>
  );
}

/** Receita | Despesa com a pílula deslizando por baixo. */
function Segmentado({ valor, onChange }: { valor: Tipo; onChange: (t: Tipo) => void }) {
  const { theme } = useTheme();
  const [w, setW] = useState(0);
  const x = useRef(new Animated.Value(valor === "receita" ? 0 : 1)).current;
  useEffect(() => {
    Animated.spring(x, { toValue: valor === "receita" ? 0 : 1, damping: 16, stiffness: 220, useNativeDriver: true }).start();
  }, [valor, x]);
  const meia = (w - 8) / 2;
  const cor = valor === "receita" ? theme.mint : theme.coral;
  return (
    <View
      onLayout={(e: LayoutChangeEvent) => setW(e.nativeEvent.layout.width)}
      style={{ flexDirection: "row", height: 50, borderRadius: 14, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surfaceSoft, padding: 4, marginBottom: 14 }}
    >
      {w > 0 && (
        <Animated.View
          style={{
            position: "absolute",
            top: 4,
            left: 4,
            width: meia,
            bottom: 4,
            borderRadius: 10,
            backgroundColor: comAlpha(cor, 0.18),
            borderWidth: 1,
            borderColor: comAlpha(cor, 0.5),
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, meia] }) }],
          }}
        />
      )}
      {(["receita", "despesa"] as Tipo[]).map((t) => (
        <Pressable
          key={t}
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          onPress={() => {
            haptic("select");
            onChange(t);
          }}
        >
          <Txt w="semibold" size={14.5} color={valor === t ? (t === "receita" ? theme.mint : theme.coral) : theme.textDim}>
            {t === "receita" ? "Receita" : "Despesa"}
          </Txt>
        </Pressable>
      ))}
    </View>
  );
}
