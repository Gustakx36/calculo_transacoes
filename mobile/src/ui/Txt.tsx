import React from "react";
import { StyleProp, Text, TextProps, TextStyle } from "react-native";
import { F } from "../theme/tokens";

export type Peso = keyof typeof F;

interface Props extends TextProps {
  w?: Peso;
  size?: number;
  color?: string;
  style?: StyleProp<TextStyle>;
  children?: React.ReactNode;
}

/** Texto com a tipografia do web (Sora / JetBrains Mono). */
export default function Txt({ w = "regular", size = 14, color, style, children, ...rest }: Props) {
  return (
    <Text
      maxFontSizeMultiplier={1.25}
      {...rest}
      style={[{ fontFamily: F[w], fontSize: size, color, includeFontPadding: false }, style]}
    >
      {children}
    </Text>
  );
}
