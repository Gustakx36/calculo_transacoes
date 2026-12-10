/**
 * Primitivos de movimento (Animated + driver nativo, 60fps na thread de UI).
 *
 *  - IntroProvider/useIntro: segura as animações de entrada até a abertura
 *    (splash animado) terminar, para tudo "nascer" em sequência.
 *  - FadeIn: entrada com mola (sobe + aparece), com atraso escalonado.
 *  - PressableScale: toque que "afunda" com mola e devolve háptico.
 *  - AnimatedNumber: valores que contam até o número novo.
 *  - Spinner: anel girando (igual ao .spinner do web).
 */
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";

import { haptic, Haptic } from "../native/ui";
import Txt, { Peso } from "./Txt";

/* ----------------------------------------------------------- intro ---- */

const IntroCtx = createContext(true);
export const IntroProvider = IntroCtx.Provider;
export const useIntro = () => useContext(IntroCtx);

/* --------------------------------------------------------- FadeIn ---- */

interface FadeInProps {
  delay?: number;
  from?: number;
  scale?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  /** reinicia a animação quando muda */
  trigger?: unknown;
}

export function FadeIn({ delay = 0, from = 16, scale, style, children, trigger }: FadeInProps) {
  const pronto = useIntro();
  const v = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!pronto) return;
    v.setValue(0);
    const a = Animated.spring(v, {
      toValue: 1,
      delay,
      damping: 20,
      stiffness: 170,
      mass: 1,
      useNativeDriver: true,
    });
    a.start();
    return () => a.stop();
  }, [pronto, trigger]); // eslint-disable-line react-hooks/exhaustive-deps

  const transform: any[] = [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) }];
  if (scale) transform.push({ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) });

  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 0.85, 1], extrapolate: "clamp" }),
          transform,
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/* -------------------------------------------------- PressableScale ---- */

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface PressableScaleProps extends Omit<PressableProps, "style"> {
  style?: StyleProp<ViewStyle>;
  to?: number;
  h?: Haptic | false;
  children?: React.ReactNode;
}

export function PressableScale({ style, to = 0.96, h = "light", onPressIn, onPressOut, onPress, children, ...rest }: PressableScaleProps) {
  const s = useRef(new Animated.Value(1)).current;

  const ir = (valor: number) =>
    Animated.spring(s, {
      toValue: valor,
      damping: 15,
      stiffness: 380,
      mass: 0.6,
      useNativeDriver: true,
    }).start();

  return (
    <AnimatedPressable
      {...rest}
      onPressIn={(e: GestureResponderEvent) => {
        ir(to);
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        ir(1);
        onPressOut?.(e);
      }}
      onPress={(e: GestureResponderEvent) => {
        if (h) haptic(h);
        onPress?.(e);
      }}
      style={[style, { transform: [{ scale: s }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}

/* --------------------------------------------------- AnimatedNumber ---- */

interface AnimatedNumberProps {
  value: number;
  format: (n: number) => string;
  w?: Peso;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  duration?: number;
  numberOfLines?: number;
  adjustsFontSizeToFit?: boolean;
}

export function AnimatedNumber({ value, format, duration = 900, ...txt }: AnimatedNumberProps) {
  const pronto = useIntro();
  const anim = useRef(new Animated.Value(0)).current;
  const atual = useRef(0);
  const [mostrado, setMostrado] = useState(0);

  useEffect(() => {
    const id = anim.addListener(({ value: v }) => {
      atual.current = v;
      setMostrado(v);
    });
    return () => anim.removeListener(id);
  }, [anim]);

  useEffect(() => {
    if (!pronto) return;
    const a = Animated.timing(anim, {
      toValue: value,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    });
    a.start();
    return () => a.stop();
  }, [value, pronto]); // eslint-disable-line react-hooks/exhaustive-deps

  return <Txt {...txt}>{format(mostrado)}</Txt>;
}

/* ------------------------------------------------------------ Spinner ---- */

export function Spinner({ color, track = "rgba(255,255,255,0.18)", size = 22 }: { color: string; track?: string; size?: number }) {
  const r = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(r, { toValue: 1, duration: 800, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [r]);
  return (
    <Animated.View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 2,
        borderColor: track,
        borderTopColor: color,
        transform: [{ rotate: r.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "360deg"] }) }],
      }}
    />
  );
}

/* --------------------------------------------------------- Pulse dot ---- */

/** Pontinho com halo pulsante (status de sincronização). */
export function PulseDot({ color, size = 8, ativo = true }: { color: string; size?: number; ativo?: boolean }) {
  const p = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!ativo) return;
    const loop = Animated.loop(
      Animated.timing(p, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [p, ativo]);
  return (
    <View style={{ width: size * 2.6, height: size * 2.6, alignItems: "center", justifyContent: "center" }}>
      {ativo && (
        <Animated.View
          style={{
            position: "absolute",
            width: size,
            height: size,
            borderRadius: size,
            backgroundColor: color,
            opacity: p.interpolate({ inputRange: [0, 1], outputRange: [0.55, 0] }),
            transform: [{ scale: p.interpolate({ inputRange: [0, 1], outputRange: [1, 2.6] }) }],
          }}
        />
      )}
      <View style={{ width: size, height: size, borderRadius: size, backgroundColor: color }} />
    </View>
  );
}
