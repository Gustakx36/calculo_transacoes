import React, { memo, useEffect, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, View } from "react-native";
import Svg, { Defs, RadialGradient, Stop, Ellipse } from "react-native-svg";

import { Theme } from "../theme/tokens";
import { partesCor } from "./cor";

/**
 * Fundo "névoa de gradientes" do web (.app-shell::before), fixo atrás do
 * conteúdo. No nativo as três manchas de luz respiram devagar (deriva +
 * escala em loop), dando vida ao fundo sem pesar: tudo no driver nativo.
 */
function Aurora({ theme }: { theme: Theme }) {
  const { width: W, height: H } = Dimensions.get("window");
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: theme.bg0 }]}>
      <Mancha cor={theme.glow1} cx={W * 0.12} cy={-H * 0.05} rx={W * 0.6 * 1.3} ry={H * 0.5 * 0.75} periodo={11000} dx={26} dy={18} />
      <Mancha cor={theme.glow2} cx={W} cy={0} rx={W * 0.55 * 1.3} ry={H * 0.45 * 0.75} periodo={14000} dx={-22} dy={24} />
      <Mancha cor={theme.glow3} cx={W * 0.85} cy={H * 1.1} rx={W * 0.5 * 1.3} ry={H * 0.6 * 0.75} periodo={13000} dx={-18} dy={-26} />
    </View>
  );
}

function Mancha({
  cor,
  cx,
  cy,
  rx,
  ry,
  periodo,
  dx,
  dy,
}: {
  cor: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  periodo: number;
  dx: number;
  dy: number;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(v, { toValue: 1, duration: periodo, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(v, { toValue: 0, duration: periodo, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [v, periodo]);

  const { hex, a } = partesCor(cor);
  // A mancha é desenhada com folga (fade até 60% do raio, como o CSS).
  const w = rx * 2;
  const h = ry * 2;
  const id = `a${Math.round(cx)}${Math.round(cy)}`;

  return (
    <Animated.View
      style={{
        position: "absolute",
        left: cx - rx,
        top: cy - ry,
        width: w,
        height: h,
        transform: [
          { translateX: v.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
          { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1, 1.14] }) },
        ],
      }}
    >
      <Svg width={w} height={h}>
        <Defs>
          <RadialGradient id={id} cx="50%" cy="50%" rx="50%" ry="50%">
            <Stop offset="0" stopColor={hex} stopOpacity={a} />
            <Stop offset="0.6" stopColor={hex} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Ellipse cx={rx} cy={ry} rx={rx} ry={ry} fill={`url(#${id})`} />
      </Svg>
    </Animated.View>
  );
}

export default memo(Aurora);
