import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Keyboard,
  LayoutChangeEvent,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  UIManager,
  View,
} from "react-native";

import { ThemeProvider, useTheme } from "./theme/theme";
import { DataProvider, useData } from "./store/DataProvider";
import { IntroProvider, useIntro } from "./ui/motion";
import { ToastProvider } from "./ui/Toast";
import { ConfirmProvider } from "./ui/Sheet";
import Aurora from "./ui/Aurora";
import Txt from "./ui/Txt";
import { alturaStatusBar, haptic } from "./native/ui";
import Abertura from "./components/Abertura";
import Inicio from "./screens/Inicio";
import Relatorios from "./screens/Relatorios";
import Config from "./screens/Config";
import { IconeInicio, IconeRelatorios, IconeConfig } from "./components/Icones";

if (Platform.OS === "android") UIManager.setLayoutAnimationEnabledExperimental?.(true);

type Aba = "inicio" | "relatorios" | "config";
type IconeT = (p: { size?: number; color?: string }) => React.ReactElement;

const ABAS: { id: Aba; label: string; Icone: IconeT }[] = [
  { id: "inicio", label: "Início", Icone: IconeInicio },
  { id: "relatorios", label: "Relatórios", Icone: IconeRelatorios },
  { id: "config", label: "Configurações", Icone: IconeConfig },
];

const TOP_INSET = Platform.OS === "android" ? alturaStatusBar(StatusBar.currentHeight) : 0;

export default function App() {
  return (
    <ThemeProvider>
      <DataProvider>
        <Raiz />
      </DataProvider>
    </ThemeProvider>
  );
}

function Raiz() {
  const { theme } = useTheme();
  const { pronto } = useData();
  const [introPronto, setIntroPronto] = useState(false);
  const [aberturaVisivel, setAberturaVisivel] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: theme.bg0 }}>
      <StatusBar translucent backgroundColor="transparent" barStyle={theme.scheme === "dark" ? "light-content" : "dark-content"} />
      <Aurora theme={theme} />
      <IntroProvider value={introPronto}>
        <ToastProvider>
          <ConfirmProvider>
            <View style={{ flex: 1, paddingTop: TOP_INSET }}>{pronto && <Shell />}</View>
          </ConfirmProvider>
        </ToastProvider>
      </IntroProvider>
      {aberturaVisivel && (
        <Abertura pronto={pronto} onSaindo={() => setIntroPronto(true)} onFim={() => setAberturaVisivel(false)} />
      )}
    </View>
  );
}

/* ------------------------------------------------------------------ shell ---- */

function Shell() {
  const [aba, setAba] = useState<Aba>("inicio");
  const [visitadas, setVisitadas] = useState<Set<Aba>>(new Set(["inicio"]));
  const posicoes = useRef<Record<Aba, Animated.Value>>({
    inicio: new Animated.Value(0),
    relatorios: new Animated.Value(1),
    config: new Animated.Value(1),
  }).current;

  function trocar(nova: Aba) {
    if (nova === aba) return;
    const iA = ABAS.findIndex((a) => a.id === aba);
    const iN = ABAS.findIndex((a) => a.id === nova);
    const dir = iN > iA ? 1 : -1;
    setVisitadas((v) => (v.has(nova) ? v : new Set(v).add(nova)));
    posicoes[nova].setValue(dir);
    Animated.parallel([
      Animated.spring(posicoes[nova], { toValue: 0, damping: 22, stiffness: 190, mass: 0.9, useNativeDriver: true }),
      Animated.timing(posicoes[aba], { toValue: -dir, duration: 260, useNativeDriver: true }),
    ]).start();
    setAba(nova);
  }

  return (
    <View style={{ flex: 1 }}>
      {ABAS.map(({ id }) => {
        if (!visitadas.has(id)) return null;
        const p = posicoes[id];
        const ativa = aba === id;
        return (
          <Animated.View
            key={id}
            pointerEvents={ativa ? "auto" : "none"}
            style={[
              StyleSheet.absoluteFill,
              {
                opacity: p.interpolate({ inputRange: [-1, -0.4, 0, 0.4, 1], outputRange: [0, 0, 1, 0, 0] }),
                transform: [
                  { translateX: p.interpolate({ inputRange: [-1, 0, 1], outputRange: [-36, 0, 36] }) },
                  { scale: p.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.97, 1, 0.97] }) },
                ],
              },
            ]}
          >
            {id === "inicio" && <Inicio />}
            {id === "relatorios" && <Relatorios />}
            {id === "config" && <Config />}
          </Animated.View>
        );
      })}
      <BarraNavegacao aba={aba} onTrocar={trocar} />
    </View>
  );
}

/* --------------------------------------------------------- barra inferior ---- */

function BarraNavegacao({ aba, onTrocar }: { aba: Aba; onTrocar: (a: Aba) => void }) {
  const { theme } = useTheme();
  const [largura, setLargura] = useState(0);
  const indice = ABAS.findIndex((a) => a.id === aba);
  const x = useRef(new Animated.Value(indice)).current;
  const entrada = useRef(new Animated.Value(0)).current;
  const teclado = useRef(new Animated.Value(0)).current;
  const intro = useIntro();

  useEffect(() => {
    if (intro) Animated.spring(entrada, { toValue: 1, delay: 350, damping: 16, stiffness: 140, useNativeDriver: true }).start();
  }, [intro, entrada]);

  useEffect(() => {
    Animated.spring(x, { toValue: indice, damping: 18, stiffness: 220, mass: 0.8, useNativeDriver: true }).start();
  }, [indice, x]);

  useEffect(() => {
    const a = Keyboard.addListener("keyboardDidShow", () =>
      Animated.timing(teclado, { toValue: 1, duration: 180, useNativeDriver: true }).start()
    );
    const b = Keyboard.addListener("keyboardDidHide", () =>
      Animated.spring(teclado, { toValue: 0, damping: 18, stiffness: 200, useNativeDriver: true }).start()
    );
    return () => {
      a.remove();
      b.remove();
    };
  }, [entrada, teclado]);

  const itemW = largura > 0 ? (largura - 12) / ABAS.length : 0;

  return (
    <Animated.View
      onLayout={(e: LayoutChangeEvent) => setLargura(e.nativeEvent.layout.width)}
      style={{
        position: "absolute",
        left: 12,
        right: 12,
        bottom: 12,
        height: 66,
        flexDirection: "row",
        padding: 6,
        borderRadius: 22,
        backgroundColor: theme.navBg,
        borderWidth: 1,
        borderColor: theme.border,
        elevation: 18,
        shadowColor: "#000",
        transform: [
          { translateY: Animated.add(entrada.interpolate({ inputRange: [0, 1], outputRange: [90, 0] }), teclado.interpolate({ inputRange: [0, 1], outputRange: [0, 120] })) },
        ],
      }}
    >
      {itemW > 0 && (
        <Animated.View
          style={{
            position: "absolute",
            top: 6,
            bottom: 6,
            left: 6,
            width: itemW,
            borderRadius: 16,
            backgroundColor: theme.mintSoft,
            borderWidth: 1,
            borderColor: theme.mintGlow,
            transform: [{ translateX: x.interpolate({ inputRange: [0, ABAS.length - 1], outputRange: [0, itemW * (ABAS.length - 1)] }) }],
          }}
        />
      )}
      {ABAS.map(({ id, label, Icone }, i) => (
        <ItemNav key={id} ativo={aba === id} label={label} Icone={Icone} onPress={() => onTrocar(id)} indice={i} x={x} />
      ))}
    </Animated.View>
  );
}

function ItemNav({
  ativo,
  label,
  Icone,
  onPress,
  indice,
  x,
}: {
  ativo: boolean;
  label: string;
  Icone: IconeT;
  onPress: () => void;
  indice: number;
  x: Animated.Value;
}) {
  const { theme } = useTheme();
  const pulo = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!ativo) return;
    pulo.setValue(0);
    Animated.spring(pulo, { toValue: 1, damping: 8, stiffness: 260, mass: 0.6, useNativeDriver: true }).start();
  }, [ativo, pulo]);

  // proximidade do indicador (0 longe → 1 em cima): ícone sobe um pouco
  const perto = x.interpolate({ inputRange: [indice - 1, indice, indice + 1], outputRange: [0, 1, 0], extrapolate: "clamp" });

  return (
    <Pressable
      onPress={() => {
        haptic("select");
        onPress();
      }}
      style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 4 }}
    >
      <Animated.View
        style={{
          transform: [
            { translateY: perto.interpolate({ inputRange: [0, 1], outputRange: [1, -1] }) },
            { scale: pulo.interpolate({ inputRange: [0, 0.5, 1], outputRange: [1, 1.22, 1] }) },
          ],
        }}
      >
        <Icone size={21} color={ativo ? theme.mint : theme.textDim} />
      </Animated.View>
      <Txt w="semibold" size={10.5} color={ativo ? theme.mint : theme.textDim}>
        {label}
      </Txt>
    </Pressable>
  );
}
