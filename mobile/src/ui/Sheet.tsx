import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  Easing,
  Keyboard,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleProp,
  View,
  ViewStyle,
} from "react-native";

import { useTheme } from "../theme/theme";
import { haptic } from "../native/ui";
import Txt from "./Txt";
import Botao from "./Botao";

interface SheetProps {
  visible: boolean;
  onClose: () => void;
  titulo?: string;
  subtitulo?: string;
  children?: React.ReactNode;
  rolavel?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Bottom sheet nativo (substitui os .modal do web): sobe com mola, fundo
 * escurece, e pode ser arrastado para baixo para fechar.
 */
export default function Sheet({ visible, onClose, titulo, subtitulo, children, rolavel = true, style }: SheetProps) {
  const { theme } = useTheme();
  const H = Dimensions.get("window").height;
  const [montado, setMontado] = useState(visible);
  const y = useRef(new Animated.Value(H)).current;
  const fundo = useRef(new Animated.Value(0)).current;
  const arraste = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      setMontado(true);
      arraste.setValue(0);
      y.setValue(H * 0.6);
      requestAnimationFrame(() => {
        Animated.parallel([
          Animated.spring(y, { toValue: 0, damping: 22, stiffness: 210, mass: 0.9, useNativeDriver: true }),
          Animated.timing(fundo, { toValue: 1, duration: 260, useNativeDriver: true }),
        ]).start();
      });
    } else if (montado) {
      Keyboard.dismiss();
      Animated.parallel([
        Animated.timing(y, { toValue: H * 0.7, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: true }),
        Animated.timing(fundo, { toValue: 0, duration: 240, useNativeDriver: true }),
      ]).start(() => setMontado(false));
    }
  }, [visible]); // eslint-disable-line react-hooks/exhaustive-deps

  const fecharRef = useRef(onClose);
  fecharRef.current = onClose;

  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => g.dy > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => arraste.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > 110 || g.vy > 0.9) {
          haptic("light");
          fecharRef.current();
        } else {
          Animated.spring(arraste, { toValue: 0, damping: 18, stiffness: 260, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () =>
        Animated.spring(arraste, { toValue: 0, damping: 18, stiffness: 260, useNativeDriver: true }).start(),
    })
  ).current;

  if (!montado) return null;

  const Corpo = rolavel ? ScrollView : View;

  return (
    <Modal visible transparent statusBarTranslucent animationType="none" onRequestClose={onClose}>
      <View style={{ flex: 1, justifyContent: "flex-end" }}>
        <Animated.View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: theme.modalOverlay, opacity: fundo }}>
          <Pressable style={{ flex: 1 }} onPress={onClose} />
        </Animated.View>

        <Animated.View
          style={[
            {
              maxHeight: H * 0.9,
              flexShrink: 1,
              backgroundColor: theme.sheetBg,
              borderTopLeftRadius: 26,
              borderTopRightRadius: 26,
              borderWidth: 1,
              borderBottomWidth: 0,
              borderColor: theme.borderStrong,
              paddingBottom: 18,
              transform: [{ translateY: Animated.add(y, arraste) }],
            },
            style,
          ]}
        >
          <View {...pan.panHandlers} style={{ paddingTop: 10, paddingHorizontal: 22, paddingBottom: titulo ? 6 : 2 }}>
            <View style={{ alignSelf: "center", width: 42, height: 5, borderRadius: 3, backgroundColor: theme.borderStrong, marginBottom: 14 }} />
            {titulo ? (
              <Txt w="semibold" size={19} color={theme.text}>
                {titulo}
              </Txt>
            ) : null}
            {subtitulo ? (
              <Txt size={13} color={theme.textDim} style={{ marginTop: 4 }}>
                {subtitulo}
              </Txt>
            ) : null}
          </View>
          <Corpo
            {...(rolavel ? { keyboardShouldPersistTaps: "handled" as const, contentContainerStyle: { paddingHorizontal: 22, paddingTop: 12 } } : {})}
            style={rolavel ? undefined : { paddingHorizontal: 22, paddingTop: 12 }}
          >
            {children}
          </Corpo>
        </Animated.View>
      </View>
    </Modal>
  );
}

/* ---------------------------------------------------------- confirmar ---- */

interface ConfirmOpts {
  titulo: string;
  mensagem?: string;
  ok?: string;
  perigo?: boolean;
}

const ConfirmCtx = createContext<(o: ConfirmOpts) => Promise<boolean>>(async () => false);
export const useConfirm = () => useContext(ConfirmCtx);

/** Diálogo de confirmação no visual do app (no lugar do Alert cinza do Android). */
export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const { theme } = useTheme();
  const [opts, setOpts] = useState<ConfirmOpts | null>(null);
  const [visivel, setVisivel] = useState(false);
  const resolver = useRef<((v: boolean) => void) | null>(null);

  const confirmar = useCallback((o: ConfirmOpts) => {
    setOpts(o);
    setVisivel(true);
    haptic(o.perigo ? "heavy" : "light");
    return new Promise<boolean>((res) => {
      resolver.current = res;
    });
  }, []);

  const fim = (v: boolean) => {
    setVisivel(false);
    resolver.current?.(v);
    resolver.current = null;
  };

  return (
    <ConfirmCtx.Provider value={confirmar}>
      {children}
      <Sheet visible={visivel} onClose={() => fim(false)} titulo={opts?.titulo} rolavel={false}>
        {opts?.mensagem ? (
          <Txt size={14.5} color={theme.textDim} style={{ lineHeight: 21, marginBottom: 20 }}>
            {opts.mensagem}
          </Txt>
        ) : (
          <View style={{ height: 8 }} />
        )}
        <View style={{ flexDirection: "row", gap: 12 }}>
          <Botao titulo="Cancelar" variante="cancelar" onPress={() => fim(false)} style={{ flex: 1 }} />
          <Botao
            titulo={opts?.ok || "Confirmar"}
            variante={opts?.perigo ? "perigo" : "primario"}
            h={opts?.perigo ? "heavy" : "light"}
            onPress={() => fim(true)}
            style={{ flex: 1 }}
          />
        </View>
      </Sheet>
    </ConfirmCtx.Provider>
  );
}
