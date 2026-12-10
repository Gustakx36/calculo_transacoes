import React, { forwardRef, useRef, useState } from "react";
import { Animated, Pressable, StyleProp, TextInput, TextInputProps, View, ViewStyle } from "react-native";

import { useTheme, F } from "../theme/theme";
import { haptic } from "../native/ui";
import { IconeChevron } from "../components/Icones";
import Txt from "./Txt";
import { comAlpha } from "./cor";

type IconeT = (p: { size?: number; color?: string }) => React.ReactElement;

interface Base {
  Icone?: IconeT;
  sufixo?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Campo do web (.field + .input.with-icon): ícone à esquerda que acende em
 * menta no foco, borda que acende e um halo suave (o box-shadow do web).
 */
export const Campo = forwardRef<TextInput, Base & TextInputProps>(function Campo(
  { Icone, sufixo, style, onFocus, onBlur, ...input },
  ref
) {
  const { theme } = useTheme();
  const foco = useRef(new Animated.Value(0)).current;
  const [focado, setFocado] = useState(false);

  const animar = (v: number) => Animated.timing(foco, { toValue: v, duration: 220, useNativeDriver: false }).start();

  return (
    <Moldura foco={foco} focado={focado} Icone={Icone} sufixo={sufixo} style={style}>
      <TextInput
        ref={ref}
        placeholderTextColor={theme.textFaint}
        selectionColor={comAlpha(theme.mint, 0.5)}
        cursorColor={theme.mint}
        {...input}
        onFocus={(e) => {
          setFocado(true);
          animar(1);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocado(false);
          animar(0);
          onBlur?.(e);
        }}
        style={{
          flex: 1,
          color: theme.text,
          fontFamily: F.regular,
          fontSize: 15,
          paddingVertical: 0,
          includeFontPadding: false,
        }}
      />
    </Moldura>
  );
});

/** Campo "select": abre um seletor (bottom sheet) ao tocar. */
export function Seletor({
  Icone,
  texto,
  placeholder,
  onPress,
  style,
  esquerda,
}: Base & { texto?: string; placeholder: string; onPress: () => void; esquerda?: React.ReactNode }) {
  const { theme } = useTheme();
  const foco = useRef(new Animated.Value(0)).current;
  return (
    <Pressable
      onPressIn={() => Animated.timing(foco, { toValue: 1, duration: 120, useNativeDriver: false }).start()}
      onPressOut={() => Animated.timing(foco, { toValue: 0, duration: 260, useNativeDriver: false }).start()}
      onPress={() => {
        haptic("light");
        onPress();
      }}
    >
      <Moldura foco={foco} focado={false} Icone={Icone} style={style} chevron>
        {esquerda}
        <Txt
          w="semibold"
          size={14.5}
          numberOfLines={1}
          color={texto ? theme.text : theme.textDim}
          style={{ flex: 1 }}
        >
          {texto || placeholder}
        </Txt>
      </Moldura>
    </Pressable>
  );
}

function Moldura({
  foco,
  focado,
  Icone,
  sufixo,
  chevron,
  style,
  children,
}: Base & { foco: Animated.Value; focado: boolean; chevron?: boolean; children: React.ReactNode }) {
  const { theme } = useTheme();
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {/* halo do foco (box-shadow 0 0 0 3px var(--mint-soft)) */}
      <Animated.View
        pointerEvents="none"
        style={{
          position: "absolute",
          top: -3,
          left: -3,
          right: -3,
          bottom: -3,
          borderRadius: 17,
          borderWidth: 3,
          borderColor: theme.mintSoft,
          opacity: foco,
        }}
      />
      <Animated.View
        style={{
          height: 50,
          flexDirection: "row",
          alignItems: "center",
          paddingLeft: Icone ? 14 : 14,
          paddingRight: 14,
          gap: 12,
          borderRadius: 14,
          borderWidth: 1,
          borderColor: foco.interpolate({ inputRange: [0, 1], outputRange: [theme.border, theme.mint] }),
          backgroundColor: foco.interpolate({ inputRange: [0, 1], outputRange: [theme.surfaceSoft, comAlpha(theme.mint, 0.05)] }),
        }}
      >
        {Icone ? <Icone size={18} color={focado ? theme.mint : theme.textFaint} /> : null}
        {children}
        {sufixo ? (
          <Txt size={14} color={theme.textFaint}>
            {sufixo}
          </Txt>
        ) : null}
        {chevron ? <IconeChevron size={16} color={theme.textDim} /> : null}
      </Animated.View>
    </View>
  );
}
