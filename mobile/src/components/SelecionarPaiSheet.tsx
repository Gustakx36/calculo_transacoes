import React from "react";
import { View } from "react-native";

import { useTheme } from "../theme/theme";
import { Categoria, Transacao } from "../types";
import { formatarBRL } from "../utils/moeda";
import { ddmmaa } from "../utils/datas";
import { FadeIn, PressableScale } from "../ui/motion";
import Sheet from "../ui/Sheet";
import Txt from "../ui/Txt";
import CategoriaIcone from "../ui/CategoriaIcone";
import { comAlpha } from "../ui/cor";

/** "Duplicar em qual transação?" do web (cópia de sub-transação para outro pai). */
export default function SelecionarPaiSheet({
  visible,
  onClose,
  filho,
  candidatos,
  categorias,
  onEscolher,
}: {
  visible: boolean;
  onClose: () => void;
  filho: Transacao | null;
  candidatos: Transacao[];
  categorias: Categoria[];
  onEscolher: (pai: Transacao) => void;
}) {
  const { theme } = useTheme();
  return (
    <Sheet visible={visible} onClose={onClose} titulo="Duplicar em qual transação?">
      {filho && (
        <View style={{ backgroundColor: theme.cyanSoft, borderWidth: 1, borderColor: comAlpha(theme.cyan, 0.25), borderRadius: 14, paddingVertical: 9, paddingHorizontal: 12, marginBottom: 16 }}>
          <Txt size={13} color={theme.textDim}>
            Duplicando: <Txt w="semibold" size={13} color={theme.text}>{filho.descricao}</Txt> ·{" "}
            <Txt w="semibold" size={13} color={filho.tipo === "receita" ? theme.mint : theme.coral}>
              {formatarBRL(filho.valor)}
            </Txt>
          </Txt>
        </View>
      )}
      {candidatos.length === 0 ? (
        <Txt color={theme.textDim} style={{ marginBottom: 16 }}>
          Nenhuma transação compatível encontrada.
        </Txt>
      ) : (
        <View style={{ gap: 8, marginBottom: 12 }}>
          {candidatos.map((t, i) => (
            <FadeIn key={String(t.id)} delay={Math.min(i, 10) * 35} from={10}>
              <PressableScale
                h="select"
                onPress={() => onEscolher(t)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 10,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  backgroundColor: theme.surfaceSoft,
                  borderWidth: 1,
                  borderColor: theme.border,
                  borderRadius: 14,
                }}
              >
                <CategoriaIcone c={categorias.find((c) => c.id === t.categoria_id)} theme={theme} size={28} />
                <Txt size={14} color={theme.text} numberOfLines={1} style={{ flex: 1 }}>
                  {t.descricao}
                </Txt>
                <Txt w="mono" size={12} color={theme.textDim}>
                  {ddmmaa(t.data)}
                </Txt>
                <Txt w="semibold" size={13} color={t.tipo === "receita" ? theme.mint : theme.coral}>
                  {formatarBRL(t.valor)}
                </Txt>
              </PressableScale>
            </FadeIn>
          ))}
        </View>
      )}
    </Sheet>
  );
}
