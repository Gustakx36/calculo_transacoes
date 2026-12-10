import React, { useEffect, useRef } from "react";
import { Animated, Pressable, StyleProp, View, ViewStyle } from "react-native";

import { useTheme } from "../theme/theme";
import { haptic } from "../native/ui";
import Txt from "./Txt";

interface Props {
  value: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  cor?: string;
  style?: StyleProp<ViewStyle>;
}

/** Interruptor igual ao .saldo-toggle do web, com mola no botão e brilho ao ligar. */
export default function Toggle({ value, onChange, label, cor, style }: Props) {
  const { theme } = useTheme();
  const c = cor || theme.cyan;
  const v = useRef(new Animated.Value(value ? 1 : 0)).current;
  const x = useRef(new Animated.Value(value ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(v, { toValue: value ? 1 : 0, duration: 220, useNativeDriver: false }).start();
    Animated.spring(x, { toValue: value ? 1 : 0, damping: 14, stiffness: 260, mass: 0.7, useNativeDriver: true }).start();
  }, [value, v, x]);

  const W = 42;
  const K = 16;

  return (
    <Pressable
      onPress={() => {
        haptic("select");
        onChange(!value);
      }}
      hitSlop={8}
      style={[{ flexDirection: "row", alignItems: "center", gap: 10 }, style]}
    >
      <Animated.View
        style={{
          width: W,
          height: 24,
          borderRadius: 999,
          borderWidth: 1,
          justifyContent: "center",
          paddingHorizontal: 3,
          backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [theme.trackBg, softDe(c)] }),
          borderColor: v.interpolate({ inputRange: [0, 1], outputRange: [theme.borderStrong, c] }),
        }}
      >
        <Animated.View
          style={{
            width: K,
            height: K,
            borderRadius: K,
            transform: [{ translateX: x.interpolate({ inputRange: [0, 1], outputRange: [0, W - K - 8] }) }],
          }}
        >
          <Animated.View style={{ position: "absolute", top: -5, left: -5, right: -5, bottom: -5, borderRadius: 99, backgroundColor: c, opacity: x.interpolate({ inputRange: [0, 1], outputRange: [0, 0.25] }) }} />
          <Animated.View
            style={{
              width: K,
              height: K,
              borderRadius: K,
              backgroundColor: v.interpolate({ inputRange: [0, 1], outputRange: [theme.textDim, c] }),
            }}
          />
        </Animated.View>
      </Animated.View>
      {label ? (
        <View style={{ flexShrink: 1 }}>
          <Txt size={12.5} color={theme.textDim}>
            {label}
          </Txt>
        </View>
      ) : null}
    </Pressable>
  );
}

function softDe(c: string) {
  // cor do trilho ligado (≈ var(--cyan-soft))
  if (c.startsWith("#") && c.length === 7) {
    const r = parseInt(c.slice(1, 3), 16);
    const g = parseInt(c.slice(3, 5), 16);
    const b = parseInt(c.slice(5, 7), 16);
    return `rgba(${r},${g},${b},0.16)`;
  }
  return c;
}
