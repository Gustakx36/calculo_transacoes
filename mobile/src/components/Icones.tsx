import React from "react";
import Svg, { Path, Circle, Rect } from "react-native-svg";

interface P {
  size?: number;
  color?: string;
}

const base = (size = 22) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
});

const stroke = (color: string) => ({
  fill: "none" as const,
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export const IconeDescricao = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8Z" />
    <Path {...stroke(color)} d="M14 3v5h5M9 13h6M9 17h6" />
  </Svg>
);

export const IconeTag = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M20 12 12 20l-8-8V4h8Z" />
    <Circle cx={8} cy={8} r={1.4} fill={color} />
  </Svg>
);

export const IconeLista = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
  </Svg>
);

export const IconeGrid = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Rect {...stroke(color)} x={4} y={4} width={6} height={6} rx={1.5} />
    <Rect {...stroke(color)} x={14} y={4} width={6} height={6} rx={1.5} />
    <Rect {...stroke(color)} x={4} y={14} width={6} height={6} rx={1.5} />
    <Rect {...stroke(color)} x={14} y={14} width={6} height={6} rx={1.5} />
  </Svg>
);

export const IconeCalendario = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Rect {...stroke(color)} x={3} y={4.5} width={18} height={16} rx={2.5} />
    <Path {...stroke(color)} d="M3 9h18M8 2.5v4M16 2.5v4" />
  </Svg>
);

export const IconeInicio = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M3 10.5 12 3l9 7.5" />
    <Path {...stroke(color)} d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
    <Path {...stroke(color)} d="M9.5 21v-6h5v6" />
  </Svg>
);

export const IconeRelatorios = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M3 3v18h18" />
    <Path {...stroke(color)} d="M7 15l3-4 3 2 4-6" />
  </Svg>
);

export const IconeConfig = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={12} cy={12} r={3} />
    <Path
      {...stroke(color)}
      d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0a1.6 1.6 0 0 0-2.7-1.1l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 15a2 2 0 1 1 0-4a1.6 1.6 0 0 0 1.1-2.7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0a1.6 1.6 0 0 0 1 1.5a1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4a1.6 1.6 0 0 0-1.5 1Z"
    />
  </Svg>
);

export const IconeReceita = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M7 17 17 7" />
    <Path {...stroke(color)} d="M8 7h9v9" />
  </Svg>
);

export const IconeDespesa = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M7 7 17 17" />
    <Path {...stroke(color)} d="M17 8v9H8" />
  </Svg>
);

export const IconeSaldo = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M3 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2H5a2 2 0 0 1-2-2Z" />
    <Path {...stroke(color)} d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H5" />
    <Circle cx={16} cy={13} r={1.3} fill={color} />
  </Svg>
);

export const IconeTema = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={12} cy={12} r={9} />
    <Path d="M12 3a9 9 0 0 0 0 18Z" fill={color} />
  </Svg>
);

export const IconeLogo = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M4 20V9" />
    <Path {...stroke(color)} d="M10 20V4" />
    <Path {...stroke(color)} d="M16 20v-7" />
    <Path {...stroke(color)} d="M22 20H2" />
  </Svg>
);

export const IconeLixo = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4h6v3" />
  </Svg>
);

export const IconeEditar = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M12 20h9" />
    <Path {...stroke(color)} d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </Svg>
);

export const IconeCopiar = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Rect {...stroke(color)} x={9} y={9} width={11} height={11} rx={2} />
    <Path {...stroke(color)} d="M5 15V5a2 2 0 0 1 2-2h8" />
  </Svg>
);

export const IconeChevron = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.2} d="M6 9l6 6 6-6" />
  </Svg>
);

export const IconeSetaEsq = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.2} d="M15 18l-6-6 6-6" />
  </Svg>
);

export const IconeSetaDir = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.2} d="M9 18l6-6-6-6" />
  </Svg>
);

export const IconeMais = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.2} d="M12 5v14M5 12h14" />
  </Svg>
);

export const IconeBusca = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={11} cy={11} r={7} />
    <Path {...stroke(color)} d="M20 20l-3.5-3.5" />
  </Svg>
);

export const IconeTopo = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.4} d="M12 19V5M5 12l7-7 7 7" />
  </Svg>
);

export const IconeCheck = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} strokeWidth={2.6} d="M5 12.5l4.5 4.5L19 7.5" />
  </Svg>
);

export const IconeSync = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M20 11a8 8 0 0 0-14.6-4.5L4 8" />
    <Path {...stroke(color)} d="M4 4v4h4" />
    <Path {...stroke(color)} d="M4 13a8 8 0 0 0 14.6 4.5L20 16" />
    <Path {...stroke(color)} d="M20 20v-4h-4" />
  </Svg>
);

export const IconeNuvem = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9Z" />
  </Svg>
);

export const IconeCelular = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Rect {...stroke(color)} x={6} y={2.5} width={12} height={19} rx={2.5} />
    <Path {...stroke(color)} d="M11 18.5h2" />
  </Svg>
);

export const IconeChave = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={8} cy={15} r={4} />
    <Path {...stroke(color)} d="M11 12l9-9M16 7l3 3M14 9l2 2" />
  </Svg>
);

export const IconeUsuarios = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={9} cy={8} r={3.5} />
    <Path {...stroke(color)} d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5" />
  </Svg>
);

export const IconePaleta = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8l-.4-.9c-.5-1 .2-2.3 1.4-2.3H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z" />
    <Circle cx={7.5} cy={11} r={1.3} fill={color} />
    <Circle cx={10.5} cy={7} r={1.3} fill={color} />
    <Circle cx={15.5} cy={7.5} r={1.3} fill={color} />
  </Svg>
);

export const IconeDownload = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Svg>
);

export const IconeInfo = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Circle {...stroke(color)} cx={12} cy={12} r={9} />
    <Path {...stroke(color)} d="M12 11v5M12 8h.01" />
  </Svg>
);

export const IconeOlhoOff = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c5 0 8.5 4.5 9.5 6a17 17 0 0 1-2.6 3.2M6.5 7.6A16 16 0 0 0 2.5 12c1 1.5 4.5 6 9.5 6a9.4 9.4 0 0 0 4.4-1.1" />
  </Svg>
);

export const IconeSub = ({ size, color = "#fff" }: P) => (
  <Svg {...base(size)}>
    <Path {...stroke(color)} d="M6 4v9a3 3 0 0 0 3 3h9M15 13l3 3-3 3" />
  </Svg>
);
