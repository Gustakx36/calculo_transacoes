import React, { useEffect, useRef } from "react";
import { Animated, Easing, View } from "react-native";

import { Theme } from "../theme/tokens";
import { formatarBRL } from "../utils/moeda";
import Txt from "../ui/Txt";
import { comAlpha } from "../ui/cor";

/** "Total antes de MM/AA" (.saldo-anterior do web) com a barra enchendo. */
export default function SaldoAnteriorCard({
  theme,
  totalAntes,
  receitasAntes,
  despesasAntes,
  dataInicio,
}: {
  theme: Theme;
  totalAntes: number;
  receitasAntes: number;
  despesasAntes: number;
  dataInicio: string;
}) {
  const positivo = totalAntes >= 0;
  const cor = positivo ? theme.mint : theme.coral;
  const pct = positivo && receitasAntes > 0 ? Math.min(1, totalAntes / receitasAntes) : 0;
  const barra = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    barra.setValue(0);
    Animated.timing(barra, { toValue: pct, duration: 900, delay: 150, easing: Easing.bezier(0.2, 0.8, 0.2, 1), useNativeDriver: false }).start();
  }, [pct, barra]);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 14,
        padding: 16,
        marginTop: 8,
        marginBottom: 4,
        borderRadius: 14,
        borderWidth: 1,
        borderColor: theme.border,
        borderLeftWidth: 3,
        borderLeftColor: cor,
        backgroundColor: comAlpha(cor, 0.07),
        overflow: "hidden",
      }}
    >
      <Txt size={26}>💰</Txt>
      <View style={{ flex: 1 }}>
        <Txt size={11.5} color={theme.textDim} style={{ letterSpacing: 1, textTransform: "uppercase" }}>
          Total antes de{" "}
          <Txt w="semibold" size={11.5} color={theme.text}>
            {dataInicio.slice(5, 7)}/{dataInicio.slice(2, 4)}
          </Txt>
        </Txt>
        <Txt w="monoBold" size={19} color={cor} style={{ marginVertical: 3 }}>
          {positivo ? "+ " : "- "}
          {formatarBRL(Math.abs(totalAntes))}
        </Txt>
        <Txt size={11.5} color={theme.textFaint}>
          Receitas: {formatarBRL(receitasAntes)} | Despesas: {formatarBRL(despesasAntes)}
        </Txt>
        <View style={{ height: 6, borderRadius: 999, backgroundColor: theme.trackBg, marginTop: 8, overflow: "hidden" }}>
          <Animated.View
            style={{
              height: 6,
              borderRadius: 999,
              backgroundColor: theme.mint,
              width: barra.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }),
            }}
          />
        </View>
      </View>
    </View>
  );
}
