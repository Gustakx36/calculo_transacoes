import React, { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, PanResponder, Pressable, View } from "react-native";
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop, Text as SvgText } from "react-native-svg";

import { Theme, F } from "../../theme/tokens";
import { PontoSaldo } from "../../utils/transacoes";
import { brlCurto, formatarBRL } from "../../utils/moeda";
import { useIntro } from "../../ui/motion";
import { haptic } from "../../native/ui";
import Txt from "../../ui/Txt";
import { partesCor } from "../../ui/cor";

const AnimatedPath = Animated.createAnimatedComponent(Path);

const M = { l: 58, r: 14, t: 18, b: 30 };

/** Curva monotônica (Fritsch–Carlson): suave e sem "passar" dos pontos. */
function curva(pts: [number, number][]) {
  const n = pts.length;
  if (n === 0) return "";
  if (n === 1) return `M ${pts[0][0]} ${pts[0][1]}`;
  const dx: number[] = [];
  const m: number[] = [];
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1][0] - pts[i][0]);
    m.push((pts[i + 1][1] - pts[i][1]) / (dx[i] || 1));
  }
  const t: number[] = [m[0]];
  for (let i = 1; i < n - 1; i++) t.push(m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2);
  t.push(m[n - 2]);
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0;
      t[i + 1] = 0;
    } else {
      const a = t[i] / m[i];
      const b = t[i + 1] / m[i];
      const h = a * a + b * b;
      if (h > 9) {
        const k = 3 / Math.sqrt(h);
        t[i] = k * a * m[i];
        t[i + 1] = k * b * m[i];
      }
    }
  }
  let d = `M ${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n - 1; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[i + 1];
    const h = dx[i] / 3;
    d += ` C ${(x0 + h).toFixed(1)} ${(y0 + t[i] * h).toFixed(1)} ${(x1 - h).toFixed(1)} ${(y1 - t[i + 1] * h).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d;
}

function ticksBonitos(min: number, max: number, n = 4) {
  const span = max - min || Math.abs(max) || 1;
  const bruto = span / n;
  const mag = Math.pow(10, Math.floor(Math.log10(bruto)));
  const passo = [1, 2, 2.5, 5, 10].map((k) => k * mag).find((p) => span / p <= n) || mag * 10;
  const ini = Math.floor(min / passo) * passo;
  const out: number[] = [];
  for (let v = ini; v <= max + passo * 0.5; v += passo) out.push(Math.round(v * 100) / 100);
  return out;
}

interface Props {
  dados: PontoSaldo[];
  theme: Theme;
  altura?: number;
  largura: number;
  replay?: unknown;
}

export default function LinhaSaldo({ dados, theme, altura = 270, largura, replay }: Props) {
  const pronto = useIntro();
  const desenho = useRef(new Animated.Value(0)).current;
  const [sel, setSel] = useState<number | null>(null);
  const tip = useRef(new Animated.Value(0)).current;
  const chartX = useRef(0);
  const vista = useRef<View>(null);
  const ultimoHaptic = useRef(0);
  const esconder = useRef<ReturnType<typeof setTimeout> | null>(null);

  const W = Math.max(0, largura);
  const H = altura;
  const iw = W - M.l - M.r;
  const ih = H - M.t - M.b;

  const geo = useMemo(() => {
    if (dados.length === 0 || iw <= 0) return null;
    const ys = dados.map((d) => d.saldo);
    let min = Math.min(...ys);
    let max = Math.max(...ys);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const ticks = ticksBonitos(min, max, 4);
    const y0 = Math.min(ticks[0], min);
    const y1 = Math.max(ticks[ticks.length - 1], max);
    const px = (i: number) => M.l + (dados.length === 1 ? iw / 2 : (i / (dados.length - 1)) * iw);
    const py = (v: number) => M.t + ih - ((v - y0) / (y1 - y0)) * ih;
    const pts = dados.map((d, i) => [px(i), py(d.saldo)] as [number, number]);
    const linha = curva(pts);
    const area = `${linha} L ${pts[pts.length - 1][0].toFixed(1)} ${M.t + ih} L ${pts[0][0].toFixed(1)} ${M.t + ih} Z`;
    let comp = 0;
    for (let i = 1; i < pts.length; i++) comp += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    comp = comp * 1.08 + 10;
    const nX = Math.min(5, dados.length);
    const idxX = nX <= 1 ? [0] : Array.from({ length: nX }, (_, k) => Math.round((k / (nX - 1)) * (dados.length - 1)));
    const zero = 0 >= y0 && 0 <= y1 ? py(0) : null;
    return { ticks, py, px, pts, linha, area, comp, idxX, zero };
  }, [dados, iw, ih]);

  useEffect(() => {
    if (!pronto || !geo) return;
    desenho.setValue(0);
    Animated.timing(desenho, { toValue: 1, duration: 1300, easing: Easing.bezier(0.33, 1, 0.68, 1), useNativeDriver: false }).start();
  }, [pronto, replay, geo?.comp]); // eslint-disable-line react-hooks/exhaustive-deps

  function selecionarEm(pageX: number) {
    if (!geo || dados.length === 0) return;
    const x = pageX - chartX.current - M.l;
    const i = Math.max(0, Math.min(dados.length - 1, Math.round((x / iw) * (dados.length - 1))));
    setSel((atual) => {
      if (atual !== i) {
        const agora = Date.now();
        if (agora - ultimoHaptic.current > 45) {
          haptic("select");
          ultimoHaptic.current = agora;
        }
      }
      return i;
    });
    if (esconder.current) clearTimeout(esconder.current);
    Animated.spring(tip, { toValue: 1, damping: 16, stiffness: 260, useNativeDriver: true }).start();
  }

  function soltar() {
    if (esconder.current) clearTimeout(esconder.current);
    esconder.current = setTimeout(() => {
      Animated.timing(tip, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setSel(null));
    }, 2600);
  }

  const pan = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy) * 1.2,
        onPanResponderGrant: (e) => selecionarEm(e.nativeEvent.pageX),
        onPanResponderMove: (e) => selecionarEm(e.nativeEvent.pageX),
        onPanResponderRelease: soltar,
        onPanResponderTerminate: soltar,
        onPanResponderTerminationRequest: () => false,
      }),
    [geo, iw] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const cy = partesCor(theme.cyan).hex;

  if (W <= 0) return <View style={{ height: H }} />;

  if (!geo) {
    return (
      <View style={{ height: H, alignItems: "center", justifyContent: "center" }}>
        <Txt color={theme.textFaint}>Sem transações no período.</Txt>
      </View>
    );
  }

  const p = sel != null ? dados[sel] : null;
  const ponto = sel != null ? geo.pts[sel] : null;
  const TW = 190;
  const tipX = ponto ? Math.max(4, Math.min(W - TW - 4, ponto[0] - TW / 2)) : 0;
  const tipAcima = ponto ? ponto[1] > 118 : true;
  const tipY = ponto ? (tipAcima ? ponto[1] - 108 : ponto[1] + 16) : 0;
  const grade = theme.scheme === "light" ? "rgba(15,23,42,0.07)" : "rgba(255,255,255,0.06)";
  const eixo = theme.scheme === "light" ? "rgba(15,23,42,0.55)" : "rgba(255,255,255,0.6)";

  return (
    <View
      ref={vista}
      onLayout={() => vista.current?.measureInWindow((x) => (chartX.current = x))}
      {...pan.panHandlers}
      style={{ width: W, height: H }}
    >
      <Pressable
        onPressIn={(e) => {
          vista.current?.measureInWindow((x) => {
            chartX.current = x;
            selecionarEm(e.nativeEvent.pageX);
          });
        }}
        onPressOut={soltar}
        style={{ flex: 1 }}
      >
        <Svg width={W} height={H}>
          <Defs>
            <LinearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor={cy} stopOpacity={0.32} />
              <Stop offset="1" stopColor={cy} stopOpacity={0} />
            </LinearGradient>
            <LinearGradient id="traco" x1="0" y1="0" x2="1" y2="0">
              <Stop offset="0" stopColor={partesCor(theme.mint).hex} />
              <Stop offset="1" stopColor={cy} />
            </LinearGradient>
          </Defs>

          {geo.ticks.map((v) => {
            const y = geo.py(v);
            if (y < M.t - 2 || y > M.t + ih + 2) return null;
            return (
              <G key={v}>
                <Line x1={M.l} x2={W - M.r} y1={y} y2={y} stroke={grade} strokeWidth={1} />
                <SvgText x={M.l - 8} y={y + 3.5} fontSize={10} fontFamily={F.mono} fill={eixo} textAnchor="end">
                  {brlCurto(v)}
                </SvgText>
              </G>
            );
          })}
          {geo.zero != null && (
            <Line x1={M.l} x2={W - M.r} y1={geo.zero} y2={geo.zero} stroke={theme.coral} strokeOpacity={0.35} strokeDasharray="4 4" />
          )}
          {geo.idxX.map((i) => (
            <SvgText
              key={i}
              x={geo.px(i)}
              y={H - 8}
              fontSize={10}
              fontFamily={F.mono}
              fill={eixo}
              textAnchor={i === 0 ? "start" : i === dados.length - 1 ? "end" : "middle"}
            >
              {dados[i].data}
            </SvgText>
          ))}

          <AnimatedPath d={geo.area} fill="url(#area)" opacity={desenho.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 0, 1] })} />
          <AnimatedPath
            d={geo.linha}
            stroke="url(#traco)"
            strokeWidth={2.4}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
            strokeDasharray={[geo.comp, geo.comp]}
            strokeDashoffset={desenho.interpolate({ inputRange: [0, 1], outputRange: [geo.comp, 0] })}
          />

          {ponto && (
            <G>
              <Line x1={ponto[0]} x2={ponto[0]} y1={M.t} y2={M.t + ih} stroke={theme.cyan} strokeOpacity={0.5} strokeDasharray="3 4" />
              <Circle cx={ponto[0]} cy={ponto[1]} r={11} fill={cy} opacity={0.22} />
              <Circle cx={ponto[0]} cy={ponto[1]} r={5} fill={cy} stroke="#fff" strokeWidth={2} />
            </G>
          )}
        </Svg>
      </Pressable>

      {p && (
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: tipX,
            top: tipY,
            width: TW,
            padding: 10,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.cyan,
            backgroundColor: theme.scheme === "light" ? "rgba(255,255,255,0.97)" : "rgba(13,19,27,0.96)",
            elevation: 10,
            opacity: tip,
            transform: [{ scale: tip.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) }],
          }}
        >
          <Txt w="monoBold" size={11.5} color={theme.text} style={{ marginBottom: 5 }}>
            data: {p.data}
          </Txt>
          <Txt w="monoBold" size={11} color={theme.cyan}>
            saldo: {formatarBRL(p.saldo)}
          </Txt>
          <Txt w="monoBold" size={11} color={p.movimento >= 0 ? theme.mint : theme.coral}>
            movimento: {p.movimento >= 0 ? "+" : "-"} {formatarBRL(Math.abs(p.movimento))}
          </Txt>
          <Txt w="mono" size={11} color={theme.textDim} numberOfLines={2}>
            {p.descricao}
          </Txt>
        </Animated.View>
      )}
    </View>
  );
}
