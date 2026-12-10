import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Svg, { Defs, LinearGradient, Stop, Rect } from "react-native-svg";

import { useTheme } from "../theme/theme";
import { Haptic } from "../native/ui";
import { PressableScale, Spinner } from "./motion";
import Txt from "./Txt";
import { comAlpha } from "./cor";

type Variante = "primario" | "secundario" | "cancelar" | "perigo" | "fantasma";

interface Props {
  titulo: string;
  onPress?: () => void;
  variante?: Variante;
  carregando?: boolean;
  /** mostra um ✓ que "estoura" por um instante (feedback de sucesso) */
  sucesso?: number;
  icone?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  pequeno?: boolean;
  disabled?: boolean;
  h?: Haptic | false;
}

/**
 * Botões do web (.button / "+ Categoria" / .button.cancel) com toque nativo:
 * mola ao pressionar, faixa de brilho que atravessa o botão, spinner de
 * carregamento e um ✓ animado quando a ação dá certo.
 */
export default function Botao({
  titulo,
  onPress,
  variante = "primario",
  carregando,
  sucesso,
  icone,
  style,
  pequeno,
  disabled,
  h = "light",
}: Props) {
  const { theme } = useTheme();
  const [largura, setLargura] = useState(0);
  const brilho = useRef(new Animated.Value(0)).current;
  const check = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!sucesso) return;
    check.setValue(0);
    Animated.sequence([
      Animated.spring(check, { toValue: 1, damping: 9, stiffness: 220, useNativeDriver: true }),
      Animated.delay(650),
      Animated.timing(check, { toValue: 0, duration: 220, useNativeDriver: true }),
    ]).start();
  }, [sucesso, check]);

  function varrer() {
    brilho.setValue(0);
    Animated.timing(brilho, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }

  const primario = variante === "primario";
  const cores: Record<Variante, { bg: string; borda: string; txt: string }> = {
    primario: { bg: "transparent", borda: "transparent", txt: theme.onMint },
    secundario: { bg: theme.cyanSoft, borda: comAlpha(theme.cyan, 0.3), txt: theme.cyan },
    cancelar: { bg: theme.surfaceSoft, borda: theme.borderStrong, txt: theme.text },
    perigo: { bg: theme.coralSoft, borda: comAlpha(theme.coral, 0.35), txt: theme.coral },
    fantasma: { bg: "transparent", borda: theme.border, txt: theme.textDim },
  };
  const c = cores[variante];
  const altura = pequeno ? 40 : 50;

  const conteudoOpac = check.interpolate({ inputRange: [0, 0.3], outputRange: [1, 0], extrapolate: "clamp" });

  return (
    <PressableScale
      h={h}
      disabled={disabled || carregando}
      onPressIn={varrer}
      onPress={onPress}
      style={[
        {
          height: altura,
          borderRadius: 14,
          backgroundColor: c.bg,
          borderWidth: primario ? 0 : 1,
          borderColor: c.borda,
          opacity: disabled ? 0.5 : 1,
        },
        primario && { elevation: 10, shadowColor: theme.mint },
        style,
      ]}
    >
      <View
        onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}
        style={[StyleSheet.absoluteFill, { borderRadius: 14, overflow: "hidden" }]}
      >
        {primario && largura > 0 && (
          <Svg width={largura} height={altura} style={StyleSheet.absoluteFill}>
            <Defs>
              <LinearGradient id="gb" x1="0" y1="0.4" x2="1" y2="0.6">
                <Stop offset="0" stopColor={theme.mint} />
                <Stop offset="1" stopColor={theme.mintEnd} />
              </LinearGradient>
            </Defs>
            <Rect x={0} y={0} width={largura} height={altura} fill="url(#gb)" />
          </Svg>
        )}
        {largura > 0 && (
          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: -20,
              bottom: -20,
              width: 60,
              opacity: brilho.interpolate({ inputRange: [0, 0.1, 0.8, 1], outputRange: [0, 1, 1, 0] }),
              transform: [
                { translateX: brilho.interpolate({ inputRange: [0, 1], outputRange: [-80, largura + 20] }) },
                { rotate: "18deg" },
              ],
            }}
          >
            <Svg width={60} height={altura + 40}>
              <Defs>
                <LinearGradient id="sh" x1="0" y1="0" x2="1" y2="0">
                  <Stop offset="0" stopColor="#ffffff" stopOpacity={0} />
                  <Stop offset="0.5" stopColor="#ffffff" stopOpacity={primario ? 0.45 : 0.14} />
                  <Stop offset="1" stopColor="#ffffff" stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x={0} y={0} width={60} height={altura + 40} fill="url(#sh)" />
            </Svg>
          </Animated.View>
        )}
      </View>

      <View style={{ flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 }}>
        {carregando ? (
          <Spinner color={c.txt} track={comAlpha(c.txt, 0.2)} size={20} />
        ) : (
          <Animated.View style={{ flexDirection: "row", alignItems: "center", gap: 8, opacity: conteudoOpac }}>
            {icone}
            <Txt w="semibold" size={pequeno ? 13.5 : 15} color={c.txt} style={{ letterSpacing: 0.15 }}>
              {titulo}
            </Txt>
          </Animated.View>
        )}
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            opacity: check,
            transform: [{ scale: check.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }) }],
          }}
        >
          <Txt w="bold" size={20} color={c.txt}>
            ✓
          </Txt>
        </Animated.View>
      </View>
    </PressableScale>
  );
}
