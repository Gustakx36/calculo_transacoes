import React, { createContext, useCallback, useContext, useRef, useState } from "react";
import { Animated, Platform, StatusBar, View } from "react-native";

import { useTheme } from "../theme/theme";
import { alturaStatusBar, haptic } from "../native/ui";
import Txt from "./Txt";
import { comAlpha } from "./cor";

type Tipo = "ok" | "erro" | "info";
interface ToastMsg {
  id: number;
  texto: string;
  tipo: Tipo;
}

const Ctx = createContext<(texto: string, tipo?: Tipo) => void>(() => {});
export const useToast = () => useContext(Ctx);

const TOPO = (Platform.OS === "android" ? alturaStatusBar(StatusBar.currentHeight) : 44) + 10;

/** Avisos rápidos: pílula que desce do topo com mola e some sozinha. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [msg, setMsg] = useState<ToastMsg | null>(null);
  const y = useRef(new Animated.Value(-120)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mostrar = useCallback(
    (texto: string, tipo: Tipo = "ok") => {
      if (timer.current) clearTimeout(timer.current);
      setMsg({ id: Date.now(), texto, tipo });
      haptic(tipo === "erro" ? "error" : tipo === "ok" ? "success" : "light");
      y.setValue(-120);
      Animated.spring(y, { toValue: 0, damping: 16, stiffness: 200, useNativeDriver: true }).start();
      timer.current = setTimeout(() => {
        Animated.timing(y, { toValue: -140, duration: 260, useNativeDriver: true }).start(() => setMsg(null));
      }, 2300);
    },
    [y]
  );

  const cor = msg?.tipo === "erro" ? theme.coral : msg?.tipo === "info" ? theme.cyan : theme.mint;

  return (
    <Ctx.Provider value={mostrar}>
      {children}
      {msg && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: TOPO,
            left: 0,
            right: 0,
            alignItems: "center",
            zIndex: 999,
            elevation: 999,
            transform: [{ translateY: y }],
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 10,
              paddingHorizontal: 16,
              paddingVertical: 11,
              borderRadius: 999,
              backgroundColor: theme.sheetBg,
              borderWidth: 1,
              borderColor: comAlpha(cor, 0.45),
              elevation: 12,
              shadowColor: cor,
              maxWidth: "88%",
            }}
          >
            <View
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: comAlpha(cor, 0.18),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Txt w="bold" size={12} color={cor}>
                {msg.tipo === "erro" ? "!" : msg.tipo === "info" ? "i" : "✓"}
              </Txt>
            </View>
            <Txt w="medium" size={13.5} color={theme.text} numberOfLines={2} style={{ flexShrink: 1 }}>
              {msg.texto}
            </Txt>
          </View>
        </Animated.View>
      )}
    </Ctx.Provider>
  );
}
