import React, { useEffect, useRef } from "react";
import { Animated, Dimensions, Easing, StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Path, RadialGradient, Stop } from "react-native-svg";

import { F } from "../theme/tokens";

/**
 * Abertura: continua exatamente de onde a splash do Android para (mesmo
 * ícone, mesmo lugar). O anel gira, a seta dá um impulso, o nome aparece e,
 * quando os dados estão prontos, a câmera "atravessa" o anel até o app.
 */
export default function Abertura({ pronto, onSaindo, onFim }: { pronto: boolean; onSaindo: () => void; onFim: () => void }) {
  const giro = useRef(new Animated.Value(0)).current;
  const seta = useRef(new Animated.Value(0)).current;
  const halo = useRef(new Animated.Value(0)).current;
  const nome = useRef(new Animated.Value(0)).current;
  const saida = useRef(new Animated.Value(0)).current;
  const introFeita = useRef(false);
  const saiu = useRef(false);
  const prontoRef = useRef(pronto);
  prontoRef.current = pronto;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(giro, { toValue: 1, duration: 1100, easing: Easing.bezier(0.65, 0, 0.2, 1), useNativeDriver: true }),
      Animated.sequence([
        Animated.delay(380),
        Animated.spring(seta, { toValue: 1, damping: 7, stiffness: 160, mass: 0.8, useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(250),
        Animated.timing(halo, { toValue: 1, duration: 900, easing: Easing.out(Easing.quad), useNativeDriver: true }),
      ]),
      Animated.sequence([
        Animated.delay(480),
        Animated.spring(nome, { toValue: 1, damping: 16, stiffness: 140, useNativeDriver: true }),
      ]),
    ]).start(() => {
      introFeita.current = true;
      if (prontoRef.current) sair();
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (pronto && introFeita.current) sair();
  }, [pronto]); // eslint-disable-line react-hooks/exhaustive-deps

  function sair() {
    if (saiu.current) return;
    saiu.current = true;
    onSaindo();
    Animated.timing(saida, { toValue: 1, duration: 720, easing: Easing.bezier(0.7, 0, 0.84, 0), useNativeDriver: true }).start(onFim);
  }

  const { width: W, height: H } = Dimensions.get("window");
  const S = 288; // caixa do ícone da splash do Android 12+ (ícone sem fundo: 288dp)
  const k = S / 108;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: "#0a0d12",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 5000,
          elevation: 5000,
          opacity: saida.interpolate({ inputRange: [0, 0.55, 1], outputRange: [1, 1, 0] }),
        },
      ]}
    >
      {/* brilhos de fundo */}
      <Animated.View
        style={{
          position: "absolute",
          width: W * 1.6,
          height: W * 1.6,
          opacity: halo.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.9, 0.55] }),
        }}
      >
        <Svg width="100%" height="100%">
          <Defs>
            <RadialGradient id="fx" cx="50%" cy="50%" r="50%">
              <Stop offset="0" stopColor="#38e0ff" stopOpacity={0.16} />
              <Stop offset="0.45" stopColor="#34d39a" stopOpacity={0.07} />
              <Stop offset="1" stopColor="#34d39a" stopOpacity={0} />
            </RadialGradient>
          </Defs>
          <Circle cx="50%" cy="50%" r="50%" fill="url(#fx)" />
        </Svg>
      </Animated.View>

      <Animated.View
        style={{
          width: S,
          height: S,
          transform: [
            { scale: saida.interpolate({ inputRange: [0, 1], outputRange: [1, 9] }) },
          ],
        }}
      >
        {/* anel (gira 1 volta) */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { transform: [{ rotate: giro.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }] },
          ]}
        >
          <Svg width={S} height={S} viewBox="0 0 108 108">
            <Defs>
              <LinearGradient id="arc" x1="36" y1="76" x2="74" y2="34" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#34D39A" />
                <Stop offset="1" stopColor="#38E0FF" />
              </LinearGradient>
              <RadialGradient id="halo" cx="54" cy="54" r="34" gradientUnits="userSpaceOnUse">
                <Stop offset="0" stopColor="#38E0FF" stopOpacity={0.19} />
                <Stop offset="0.6" stopColor="#34D39A" stopOpacity={0.08} />
                <Stop offset="1" stopColor="#34D39A" stopOpacity={0} />
              </RadialGradient>
            </Defs>
            <Circle cx={54} cy={54} r={34} fill="url(#halo)" />
            <Path d="M62.95,33.90 A22,22 0 1,1 32.65,48.68" stroke="url(#arc)" strokeWidth={8} strokeLinecap="round" fill="none" />
            <Path d="M37.65,39.28 A22,22 0 0,1 52.46,32.05" stroke="#FB5A78" strokeWidth={8} strokeLinecap="round" fill="none" />
          </Svg>
        </Animated.View>

        {/* seta (impulso para cima/direita) */}
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              transform: [
                { translateX: seta.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 7 * k, 0] }) },
                { translateY: seta.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, -7 * k, 0] }) },
                { scale: seta.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.18, 1] }) },
              ],
            },
          ]}
        >
          <Svg width={S} height={S} viewBox="0 0 108 108">
            <Path d="M47,61 L61,47 M53,47 L61,47 L61,55" stroke="#F2FFF9" strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Animated.View>
      </Animated.View>

      <Animated.View
        style={{
          position: "absolute",
          top: H / 2 + S * 0.32,
          alignItems: "center",
          opacity: Animated.multiply(nome, saida.interpolate({ inputRange: [0, 0.3], outputRange: [1, 0], extrapolate: "clamp" })),
          transform: [{ translateY: nome.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }],
        }}
      >
        <Animated.Text style={{ fontFamily: F.bold, fontSize: 26, color: "#e8eef4", letterSpacing: -0.3 }}>Meu Financeiro</Animated.Text>
        <View style={{ height: 6 }} />
        <Animated.Text style={{ fontFamily: F.regular, fontSize: 13, color: "#9aa7b4" }}>Suas finanças, em movimento.</Animated.Text>
      </Animated.View>
    </Animated.View>
  );
}
