import React from "react";
import { Animated, LayoutAnimation, View } from "react-native";

import { useTheme } from "../theme/theme";
import { IconeTopo } from "../components/Icones";
import { FadeIn, PressableScale } from "./motion";
import Txt from "./Txt";

/** Cabeçalho do dashboard (.dash-header): título + subtítulo, com parallax ao rolar. */
export function Cabecalho({
  titulo,
  subtitulo,
  scrollY,
  direita,
}: {
  titulo: string;
  subtitulo: string;
  scrollY: Animated.Value;
  direita?: React.ReactNode;
}) {
  const { theme } = useTheme();
  return (
    <FadeIn from={10}>
      <Animated.View
        style={{
          marginTop: 6,
          marginBottom: 22,
          opacity: scrollY.interpolate({ inputRange: [0, 70], outputRange: [1, 0], extrapolate: "clamp" }),
          transform: [
            { translateY: scrollY.interpolate({ inputRange: [-100, 0, 100], outputRange: [-30, 0, 40], extrapolate: "clamp" }) },
            { scale: scrollY.interpolate({ inputRange: [-120, 0], outputRange: [1.08, 1], extrapolate: "clamp" }) },
          ],
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <View style={{ flex: 1 }}>
            <Txt w="bold" size={29} color={theme.text} style={{ letterSpacing: -0.3 }}>
              {titulo}
            </Txt>
            <Txt size={14} color={theme.textDim} style={{ marginTop: 6 }}>
              {subtitulo}
            </Txt>
          </View>
          {direita}
        </View>
      </Animated.View>
    </FadeIn>
  );
}

/** Barra compacta que desce quando o título grande sai da tela. */
export function BarraCompacta({ titulo, scrollY, direita }: { titulo: string; scrollY: Animated.Value; direita?: React.ReactNode }) {
  const { theme } = useTheme();
  const v = scrollY.interpolate({ inputRange: [50, 90], outputRange: [0, 1], extrapolate: "clamp" });
  return (
    <Animated.View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: 54,
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 18,
        backgroundColor: theme.navBg,
        borderBottomWidth: 1,
        borderBottomColor: theme.border,
        opacity: v,
        transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) }],
        elevation: 8,
        shadowColor: "#000",
      }}
    >
      <Txt w="bold" size={17} color={theme.text} style={{ flex: 1 }}>
        {titulo}
      </Txt>
      {direita}
    </Animated.View>
  );
}

/** Botão "voltar ao topo" (.btn-topo) — surge com mola depois de rolar bastante. */
export function BotaoTopo({ scrollY, onPress }: { scrollY: Animated.Value; onPress: () => void }) {
  const { theme } = useTheme();
  const v = scrollY.interpolate({ inputRange: [500, 640], outputRange: [0, 1], extrapolate: "clamp" });
  return (
    <Animated.View
      style={{
        position: "absolute",
        right: 20,
        bottom: 104,
        opacity: v,
        transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) }],
      }}
    >
      <PressableScale
        onPress={onPress}
        to={0.88}
        h="medium"
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          backgroundColor: theme.mint,
          alignItems: "center",
          justifyContent: "center",
          elevation: 10,
          shadowColor: theme.cyan,
        }}
      >
        <IconeTopo size={22} color={theme.onMint} />
      </PressableScale>
    </Animated.View>
  );
}

/** Animação de layout padrão (inserir/remover/expandir linhas). */
export function animarLayout(duracao = 280) {
  LayoutAnimation.configureNext({
    duration: duracao,
    create: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
    update: { type: LayoutAnimation.Types.spring, springDamping: 0.82 },
    delete: { type: LayoutAnimation.Types.easeInEaseOut, property: LayoutAnimation.Properties.opacity },
  });
}
