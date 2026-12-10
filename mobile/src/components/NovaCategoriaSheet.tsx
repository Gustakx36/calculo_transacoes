import React, { useEffect, useState } from "react";
import { View } from "react-native";

import { useTheme } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { PressableScale } from "../ui/motion";
import { Campo } from "../ui/Field";
import Sheet from "../ui/Sheet";
import Toggle from "../ui/Toggle";
import Botao from "../ui/Botao";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { useToast } from "../ui/Toast";
import { IconeTag } from "./Icones";

const CORES = ["#34d39a", "#38e0ff", "#8b7bf6", "#fb5a78", "#ffcf5c", "#f59e0b", "#ec4899", "#10b981", "#3b82f6", "#64748b"];

/** "Criar Categoria" do web. Sem upload de imagem no app: vira selo colorido com a inicial. */
export default function NovaCategoriaSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { theme } = useTheme();
  const { adicionarCategoria } = useData();
  const toast = useToast();
  const [nome, setNome] = useState("");
  const [cor, setCor] = useState(CORES[0]);
  const [permiteFilhos, setPermiteFilhos] = useState(false);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (visible) {
      setNome("");
      setCor(CORES[0]);
      setPermiteFilhos(false);
    }
  }, [visible]);

  async function salvar() {
    const n = nome.trim();
    if (!n) {
      toast("Dê um nome para a categoria.", "erro");
      return;
    }
    setSalvando(true);
    await adicionarCategoria(n, { cor, permiteFilhos });
    setSalvando(false);
    toast("Categoria criada");
    onClose();
  }

  return (
    <Sheet visible={visible} onClose={onClose} titulo="Criar Categoria">
      <View style={{ alignItems: "center", marginBottom: 18 }}>
        <CategoriaIcone c={{ id: -1, nome: nome || "?", cor_fundo: cor, tem_fundo: 1 }} theme={theme} size={64} />
      </View>
      <Campo Icone={IconeTag} placeholder="Nome" value={nome} onChangeText={setNome} autoFocus={false} />

      <Txt w="semibold" size={13} color={theme.textDim} style={{ marginBottom: 10 }}>
        Cor do ícone
      </Txt>
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12, marginBottom: 18 }}>
        {CORES.map((c) => (
          <PressableScale
            key={c}
            h="select"
            to={0.85}
            onPress={() => setCor(c)}
            style={{
              width: 38,
              height: 38,
              borderRadius: 19,
              backgroundColor: c,
              borderWidth: cor === c ? 3 : 0,
              borderColor: theme.text,
            }}
          />
        ))}
      </View>

      <Toggle value={permiteFilhos} onChange={setPermiteFilhos} label="Permite sub-transações" cor={theme.mint} style={{ marginBottom: 22 }} />

      <View style={{ flexDirection: "row", gap: 12, marginBottom: 6 }}>
        <Botao titulo="Cancelar" variante="cancelar" onPress={onClose} style={{ flex: 1 }} />
        <Botao titulo="Salvar" onPress={salvar} carregando={salvando} style={{ flex: 1 }} />
      </View>
    </Sheet>
  );
}
