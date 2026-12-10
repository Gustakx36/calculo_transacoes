import React, { memo } from "react";
import { Image, View } from "react-native";

import { Categoria } from "../types";
import { Theme } from "../theme/tokens";
import { WEB_BASE } from "../constants/config";
import Txt from "./Txt";

const NOT_FOUND = "not_found/8480293.png";

/**
 * Ícone da categoria — o mesmo PNG que o web mostra (servido em /icon/...),
 * com o fundo colorido quando a categoria tem `tem_fundo`. Categorias locais
 * (sem ícone enviado) viram um selo com a inicial na cor escolhida.
 */
function CategoriaIcone({ c, theme, size = 44 }: { c?: Categoria; theme: Theme; size?: number }) {
  const temIcone = !!c?.icone_path && !(c.icone_path === NOT_FOUND && c.cor_fundo);

  if (!temIcone && c) {
    const cor = c.cor_fundo || theme.violet;
    return (
      <View
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.28,
          backgroundColor: cor,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Txt w="bold" size={size * 0.4} color="#fff">
          {(c.nome || "?").charAt(0).toUpperCase()}
        </Txt>
      </View>
    );
  }

  const fundo = !!c?.tem_fundo && !!c?.cor_fundo;
  const pad = fundo ? Math.round(size * 0.09) : 0;
  const uri = `${WEB_BASE}/icon/${c?.icone_path || NOT_FOUND}`;

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: fundo ? size * 0.18 : size * 0.12,
        backgroundColor: fundo ? (c!.cor_fundo as string) : "transparent",
        padding: pad,
        overflow: "hidden",
      }}
    >
      <Image source={{ uri }} style={{ flex: 1, borderRadius: 5 }} resizeMode="contain" fadeDuration={220} />
    </View>
  );
}

export default memo(CategoriaIcone);
