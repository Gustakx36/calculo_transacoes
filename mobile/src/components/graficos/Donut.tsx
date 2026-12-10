import React, { useEffect, useRef, useState } from "react";
import { Animated, Easing, View } from "react-native";
import Svg, { Circle, G, Path } from "react-native-svg";

import { useIntro } from "../../ui/motion";
import { haptic } from "../../native/ui";

export interface Fatia {
  nome: string;
  value: number;
  color: string;
}

const rad = (g: number) => ((g - 90) * Math.PI) / 180;
const pt = (cx: number, cy: number, r: number, g: number) => [cx + r * Math.cos(rad(g)), cy + r * Math.sin(rad(g))];

/**
 * Setor de anel com cantos arredondados (o cornerRadius do recharts).
 * Ângulos em graus, 0 = topo, sentido horário.
 */
function setor(cx: number, cy: number, ri: number, ro: number, a0: number, a1: number, cr: number) {
  const span = a1 - a0;
  if (span <= 0.01) return "";
  if (span >= 359.99) {
    // anel completo
    return [
      `M ${cx} ${cy - ro}`,
      `A ${ro} ${ro} 0 1 1 ${cx - 0.01} ${cy - ro}`,
      `M ${cx} ${cy - ri}`,
      `A ${ri} ${ri} 0 1 0 ${cx + 0.01} ${cy - ri}`,
      "Z",
    ].join(" ");
  }
  const c = Math.min(cr, (ro - ri) / 2, ((span * Math.PI) / 180) * ri * 0.45);
  const dO = ((c / ro) * 180) / Math.PI;
  const dI = ((c / ri) * 180) / Math.PI;
  const largeO = span - 2 * dO > 180 ? 1 : 0;
  const largeI = span - 2 * dI > 180 ? 1 : 0;
  const p = (r: number, g: number) => pt(cx, cy, r, g).map((n) => n.toFixed(2)).join(" ");
  return [
    `M ${p(ro - c, a0)}`,
    `Q ${p(ro, a0)} ${p(ro, a0 + dO)}`,
    `A ${ro} ${ro} 0 ${largeO} 1 ${p(ro, a1 - dO)}`,
    `Q ${p(ro, a1)} ${p(ro - c, a1)}`,
    `L ${p(ri + c, a1)}`,
    `Q ${p(ri, a1)} ${p(ri, a1 - dI)}`,
    `A ${ri} ${ri} 0 ${largeI} 0 ${p(ri, a0 + dI)}`,
    `Q ${p(ri, a0)} ${p(ri + c, a0)}`,
    "Z",
  ].join(" ");
}

interface Props {
  data: Fatia[];
  size: number;
  track: string;
  selecionado?: number | null;
  onSelect?: (i: number | null) => void;
  centro?: React.ReactNode;
  /** muda → reanima a varredura */
  replay?: unknown;
}

/** Donut (innerRadius 58% / outerRadius 92%, paddingAngle 2, cornerRadius 6) com varredura animada. */
export default function Donut({ data, size, track, selecionado = null, onSelect, centro, replay }: Props) {
  const pronto = useIntro();
  const prog = useRef(new Animated.Value(0)).current;
  const [p, setP] = useState(0);
  const sel = useRef(new Animated.Value(0)).current;
  const [s, setS] = useState(0);

  useEffect(() => {
    const id = prog.addListener(({ value }) => setP(value));
    const id2 = sel.addListener(({ value }) => setS(value));
    return () => {
      prog.removeListener(id);
      sel.removeListener(id2);
    };
  }, [prog, sel]);

  useEffect(() => {
    if (!pronto) return;
    prog.setValue(0);
    Animated.timing(prog, { toValue: 1, duration: 1100, easing: Easing.bezier(0.22, 1, 0.36, 1), useNativeDriver: false }).start();
  }, [pronto, replay]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    sel.setValue(0);
    if (selecionado != null) Animated.spring(sel, { toValue: 1, damping: 12, stiffness: 240, useNativeDriver: false }).start();
  }, [selecionado, sel]);

  const cx = size / 2;
  const cy = size / 2;
  const ro = (size / 2) * 0.92 - 6;
  const ri = (size / 2) * 0.58;
  const total = data.reduce((a, d) => a + d.value, 0);
  const visiveis = data.filter((d) => d.value > 0);
  const pad = visiveis.length > 1 ? 2 : 0;

  const varrido = 360 * p;
  let acumulado = 0;

  return (
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <Svg width={size} height={size} style={{ position: "absolute" }}>
        <Circle cx={cx} cy={cy} r={(ro + ri) / 2} stroke={track} strokeWidth={ro - ri} fill="none" />
        <G>
          {total > 0 &&
            data.map((d, i) => {
              if (d.value <= 0) return null;
              const ang = (d.value / total) * 360;
              const a0 = acumulado + pad / 2;
              const a1 = acumulado + ang - pad / 2;
              acumulado += ang;
              const fim = Math.min(a1, varrido);
              if (fim <= a0) return null;
              const destaque = selecionado === i ? s : 0;
              const esmaecer = selecionado != null && selecionado !== i;
              return (
                <Path
                  key={d.nome}
                  d={setor(cx, cy, ri - destaque * 2, ro + destaque * 5, a0, fim, 6)}
                  fill={d.color}
                  opacity={esmaecer ? 0.45 : 1}
                  onPressIn={() => {
                    haptic("select");
                    onSelect?.(selecionado === i ? null : i);
                  }}
                />
              );
            })}
        </G>
      </Svg>
      <View pointerEvents="none" style={{ alignItems: "center", justifyContent: "center", width: ri * 1.7 }}>
        {centro}
      </View>
    </View>
  );
}
