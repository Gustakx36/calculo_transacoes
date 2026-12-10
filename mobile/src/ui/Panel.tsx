import React from "react";
import { StyleProp, View, ViewStyle } from "react-native";

import { useTheme } from "../theme/theme";
import { FadeIn } from "./motion";
import Txt from "./Txt";

interface Props {
  titulo?: string;
  direita?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
  delay?: number;
  padding?: number;
}

/** Painel de vidro (.panel do web) com entrada animada. */
export default function Panel({ titulo, direita, style, children, delay = 0, padding = 20 }: Props) {
  const { theme } = useTheme();
  return (
    <FadeIn delay={delay}>
      <View
        style={[
          {
            backgroundColor: theme.surface,
            borderColor: theme.border,
            borderWidth: 1,
            borderRadius: 18,
            padding,
          },
          style,
        ]}
      >
        {(titulo || direita) && (
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12 }}>
            {titulo ? (
              <Txt w="semibold" size={17} color={theme.text} style={{ letterSpacing: -0.1, flexShrink: 1 }}>
                {titulo}
              </Txt>
            ) : (
              <View />
            )}
            {direita}
          </View>
        )}
        {children}
      </View>
    </FadeIn>
  );
}
