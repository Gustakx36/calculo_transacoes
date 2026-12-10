import React from "react";
import { View } from "react-native";

import { useTheme } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { formatarBRL } from "../utils/moeda";
import { ddmm } from "../utils/datas";
import { AnimatedNumber, FadeIn, PressableScale } from "../ui/motion";
import Txt from "../ui/Txt";
import Toggle from "../ui/Toggle";
import { IconeDespesa, IconeReceita, IconeSaldo } from "./Icones";

type IconeT = (p: { size?: number; color?: string }) => React.ReactElement;

/** Cards de resumo do web (.cards): Receitas, Despesas e Saldo com o toggle "retroativo". */
export default function ResumoCards({ delay = 0 }: { delay?: number }) {
  const { theme } = useTheme();
  const { resumo, modoSaldo, setModoSaldo } = useData();
  const diaHoje = new Date().getDate();
  const total = modoSaldo === "total";
  const periodo = resumo.inicio ? `${ddmm(resumo.inicio)}–${ddmm(resumo.fim)}` : "—";

  return (
    <View style={{ gap: 14 }}>
      <View style={{ flexDirection: "row", gap: 14 }}>
        <Card delay={delay} Icone={IconeReceita} cor={theme.mint} soft={theme.mintSoft} label="Receitas" valor={resumo.receita} periodo={total ? periodo : null} />
        <Card delay={delay + 70} Icone={IconeDespesa} cor={theme.coral} soft={theme.coralSoft} label="Despesas" valor={resumo.despesa} periodo={total ? periodo : null} />
      </View>
      <Card delay={delay + 140} Icone={IconeSaldo} cor={theme.cyan} soft={theme.cyanSoft} label="Saldo" valor={resumo.saldo} grande>
        <Toggle
          value={!total}
          onChange={(v) => setModoSaldo(v ? "atual" : "total")}
          label={`Retroativo a partir do dia ${diaHoje}`}
          style={{ marginTop: 14 }}
        />
      </Card>
    </View>
  );
}

function Card({
  Icone,
  cor,
  soft,
  label,
  valor,
  periodo,
  grande,
  delay,
  children,
}: {
  Icone: IconeT;
  cor: string;
  soft: string;
  label: string;
  valor: number;
  periodo?: string | null;
  grande?: boolean;
  delay: number;
  children?: React.ReactNode;
}) {
  const { theme } = useTheme();
  return (
    <FadeIn delay={delay} scale style={{ flex: grande ? undefined : 1 }}>
      <PressableScale
        to={0.97}
        h={false}
        style={{
          backgroundColor: theme.surface,
          borderColor: theme.border,
          borderWidth: 1,
          borderRadius: 18,
          padding: 18,
          minHeight: grande ? undefined : 132,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: soft, alignItems: "center", justifyContent: "center" }}>
            <Icone size={20} color={cor} />
          </View>
          <Txt w="semibold" size={15.5} color={theme.text}>
            {label}
          </Txt>
        </View>
        <AnimatedNumber
          value={valor}
          format={formatarBRL}
          w="bold"
          size={grande ? 28 : 22}
          color={cor}
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ letterSpacing: -0.3 }}
        />
        {periodo ? (
          <Txt size={11} color={theme.textFaint} style={{ marginTop: 10 }} numberOfLines={1} adjustsFontSizeToFit>
            Período <Txt w="mono" size={10.5} color={theme.textFaint}>{periodo}</Txt>
          </Txt>
        ) : null}
        {children}
      </PressableScale>
    </FadeIn>
  );
}
