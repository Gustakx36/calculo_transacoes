import React, { useState } from "react";
import { Animated, View } from "react-native";

import { useTheme } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { Categoria, Tipo, Transacao } from "../types";
import { mascararMoeda, moedaParaNumero } from "../utils/moeda";
import { isoParaBR } from "../utils/datas";
import { FadeIn, Spinner } from "../ui/motion";
import { Campo, Seletor } from "../ui/Field";
import Botao from "../ui/Botao";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { useToast } from "../ui/Toast";
import { CalendarioSheet, CategoriaSheet, TipoSheet } from "./Seletores";
import NovaCategoriaSheet from "./NovaCategoriaSheet";
import { IconeCalendario, IconeDescricao, IconeGrid, IconeLista, IconeTag } from "./Icones";

/** Painel "+ Nova Transação" do web, campo a campo, com seletores nativos. */
export default function NovaTransacaoPanel({ delay = 0, onAdicionada }: { delay?: number; onAdicionada?: (id: Transacao["id"] | null) => void }) {
  const { theme } = useTheme();
  const { categorias, tipos, adicionar } = useData();
  const toast = useToast();

  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [tipo, setTipo] = useState<Tipo | "">("");
  const [categoria, setCategoria] = useState<Categoria | null>(null);
  const [data, setData] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [sucesso, setSucesso] = useState(0);

  const [sheet, setSheet] = useState<"tipo" | "categoria" | "data" | "novaCat" | null>(null);
  const fechar = () => setSheet(null);

  async function onAdicionar() {
    if (!descricao || !valor || !tipo || !data || !categoria) {
      toast("Preencha todos os campos!", "erro");
      return;
    }
    if (moedaParaNumero(valor) <= 0) {
      toast("Valor inválido!", "erro");
      return;
    }
    setSalvando(true);
    const id = await adicionar({
      descricao,
      valor: moedaParaNumero(valor),
      tipo,
      categoria_id: categoria.id,
      data,
      parent_id: null,
    });
    setSalvando(false);
    setSucesso((n) => n + 1);
    setDescricao("");
    setValor("");
    toast("Transação adicionada");
    onAdicionada?.(id);
  }

  const tipoLabel = tipos.find((t) => t.nome === tipo)?.text;

  return (
    <FadeIn delay={delay}>
      <View style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 18, padding: 20, overflow: "hidden" }}>
        <Txt w="semibold" size={17} color={theme.text} style={{ marginBottom: 18 }}>
          + Nova Transação
        </Txt>

        <FadeIn delay={delay + 40}>
          <Campo Icone={IconeDescricao} placeholder="Descrição" value={descricao} onChangeText={setDescricao} returnKeyType="next" />
        </FadeIn>
        <FadeIn delay={delay + 100}>
          <Campo
            Icone={IconeTag}
            sufixo="R$"
            placeholder="0,00"
            keyboardType="numeric"
            value={valor}
            onChangeText={(t) => setValor(mascararMoeda(t))}
          />
        </FadeIn>
        <FadeIn delay={delay + 160}>
          <Seletor Icone={IconeLista} placeholder="Selecione o tipo" texto={tipoLabel} onPress={() => setSheet("tipo")} />
        </FadeIn>
        <FadeIn delay={delay + 220}>
          <Seletor
            Icone={categoria ? undefined : IconeGrid}
            esquerda={categoria ? <CategoriaIcone c={categoria} theme={theme} size={24} /> : undefined}
            placeholder="Selecione a categoria"
            texto={categoria?.nome}
            onPress={() => setSheet("categoria")}
          />
        </FadeIn>
        <FadeIn delay={delay + 280}>
          <Seletor Icone={IconeCalendario} placeholder="dd/mm/aaaa" texto={data ? isoParaBR(data) : undefined} onPress={() => setSheet("data")} />
        </FadeIn>

        <FadeIn delay={delay + 340}>
          <Botao titulo="+ Adicionar" onPress={onAdicionar} sucesso={sucesso} h="medium" />
        </FadeIn>

        <View style={{ height: 1, backgroundColor: theme.border, marginHorizontal: -20, marginVertical: 22 }} />

        <Botao titulo="+ Categoria" variante="secundario" onPress={() => setSheet("novaCat")} />

        {salvando && (
          <Animated.View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: theme.overlayBg,
              alignItems: "center",
              justifyContent: "center",
              borderRadius: 18,
            }}
          >
            <Spinner color={theme.mint} size={30} />
          </Animated.View>
        )}
      </View>

      <TipoSheet
        visible={sheet === "tipo"}
        onClose={fechar}
        tipos={tipos}
        valor={tipo}
        onEscolher={(t) => {
          setTipo(t);
          setTimeout(fechar, 120);
        }}
      />
      <CategoriaSheet
        visible={sheet === "categoria"}
        onClose={fechar}
        categorias={categorias}
        valor={categoria}
        onEscolher={(c) => {
          setCategoria(c);
          setTimeout(fechar, 120);
        }}
        onNova={() => {
          fechar();
          setTimeout(() => setSheet("novaCat"), 280);
        }}
      />
      <CalendarioSheet visible={sheet === "data"} onClose={fechar} valor={data} onEscolher={setData} />
      <NovaCategoriaSheet visible={sheet === "novaCat"} onClose={fechar} />
    </FadeIn>
  );
}
