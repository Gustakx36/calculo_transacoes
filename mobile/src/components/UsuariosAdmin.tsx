import React, { useEffect, useState } from "react";
import { View } from "react-native";

import { useTheme } from "../theme/theme";
import { adminListar, adminCriar, adminRotacionar, adminRevogar, adminAtualizar, UsuarioAdmin } from "../services/api";
import { FadeIn, PressableScale, Spinner } from "../ui/motion";
import { animarLayout } from "../ui/Chrome";
import { Campo } from "../ui/Field";
import { useConfirm } from "../ui/Sheet";
import { useToast } from "../ui/Toast";
import Botao from "../ui/Botao";
import Txt from "../ui/Txt";
import { comAlpha } from "../ui/cor";
import { IconeUsuarios } from "./Icones";

/** Gestão de usuários (admin) — mesma tela do web. */
export default function UsuariosAdmin({ token, meId }: { token: string; meId?: number }) {
  const { theme } = useTheme();
  const confirmar = useConfirm();
  const toast = useToast();
  const [lista, setLista] = useState<UsuarioAdmin[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [novoNome, setNovoNome] = useState("");
  const [criando, setCriando] = useState(false);
  const [reveal, setReveal] = useState<{ nome: string; chave: string } | null>(null);

  async function carregar() {
    try {
      const l = await adminListar(token);
      animarLayout();
      setLista(Array.isArray(l) ? l : []);
    } catch {
      setLista([]);
    } finally {
      setCarregando(false);
    }
  }
  useEffect(() => {
    carregar();
  }, [token]); // eslint-disable-line react-hooks/exhaustive-deps

  async function criar() {
    const nome = novoNome.trim();
    if (!nome) return;
    const r = await adminCriar(token, nome);
    if (r.ok && r.chave && r.usuario) {
      animarLayout();
      setNovoNome("");
      setCriando(false);
      setReveal({ nome: r.usuario.nome, chave: r.chave });
      carregar();
    } else toast(r.erro || "Erro ao criar.", "erro");
  }

  async function rotacionar(u: UsuarioAdmin) {
    const ok = await confirmar({ titulo: "Nova chave", mensagem: `Gerar nova chave para ${u.nome}? A atual deixa de funcionar.`, ok: "Gerar" });
    if (!ok) return;
    const r = await adminRotacionar(token, u.id);
    if (r.ok && r.chave) {
      animarLayout();
      setReveal({ nome: u.nome, chave: r.chave });
      carregar();
    }
  }

  async function revogar(u: UsuarioAdmin) {
    const ok = await confirmar({ titulo: "Revogar acesso", mensagem: `Revogar o acesso de ${u.nome}? Os dados são preservados.`, ok: "Revogar", perigo: true });
    if (!ok) return;
    await adminRevogar(token, u.id);
    carregar();
  }

  async function reativar(u: UsuarioAdmin) {
    await adminAtualizar(token, u.id, { ativo: true });
    carregar();
  }

  return (
    <View style={{ backgroundColor: theme.surface, borderColor: theme.border, borderWidth: 1, borderRadius: 18, padding: 20 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
          <IconeUsuarios size={20} color={theme.cyan} />
          <Txt w="semibold" size={17} color={theme.text}>
            Usuários
          </Txt>
        </View>
        <PressableScale
          h="light"
          onPress={() => {
            animarLayout();
            setCriando((v) => !v);
          }}
          style={{ paddingHorizontal: 13, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: theme.border, backgroundColor: theme.surfaceSoft }}
        >
          <Txt w="semibold" size={12.5} color={theme.text}>
            {criando ? "Cancelar" : "+ Novo usuário"}
          </Txt>
        </PressableScale>
      </View>

      {reveal && (
        <View style={{ marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: theme.mintSoft, borderWidth: 1, borderColor: comAlpha(theme.mint, 0.35), gap: 10 }}>
          <Txt size={13} color={theme.text}>
            Chave de <Txt w="bold" size={13} color={theme.text}>{reveal.nome}</Txt> — anote agora, ela não aparece de novo (segure para copiar):
          </Txt>
          <View style={{ padding: 10, borderRadius: 8, backgroundColor: theme.surfaceSolid, borderWidth: 1, borderColor: theme.border }}>
            <Txt w="mono" size={13} color={theme.mint} selectable>
              {reveal.chave}
            </Txt>
          </View>
          <Botao
            titulo="Fechar"
            variante="fantasma"
            pequeno
            onPress={() => {
              animarLayout();
              setReveal(null);
            }}
          />
        </View>
      )}

      {criando && (
        <View style={{ marginTop: 14, padding: 14, borderRadius: 14, backgroundColor: theme.surfaceSoft, borderWidth: 1, borderColor: theme.border }}>
          <Campo placeholder="Nome do usuário" value={novoNome} onChangeText={setNovoNome} />
          <Botao titulo="Criar e gerar chave" onPress={criar} />
        </View>
      )}

      {carregando ? (
        <View style={{ alignItems: "center", paddingVertical: 18 }}>
          <Spinner color={theme.mint} />
        </View>
      ) : (
        <View style={{ gap: 10, marginTop: 14 }}>
          {lista.map((u, i) => (
            <FadeIn key={u.id} delay={i * 50} from={10}>
              <View
                style={{
                  padding: 12,
                  borderRadius: 14,
                  borderWidth: 1,
                  borderColor: theme.border,
                  backgroundColor: theme.rowBg,
                  opacity: u.ativo ? 1 : 0.6,
                  gap: 10,
                }}
              >
                <View style={{ gap: 4 }}>
                  <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <Txt w="semibold" size={14.5} color={theme.text}>
                      {u.nome}
                    </Txt>
                    {u.admin && <Tag texto="admin" cor={theme.cyan} />}
                    {!u.ativo && <Tag texto="revogado" cor={theme.coral} />}
                  </View>
                  <Txt w="mono" size={11.5} color={theme.textFaint}>
                    chave ••••{u.chave_last4 || "----"}
                    {u.id === meId ? " · você" : ""}
                  </Txt>
                </View>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Mini texto="Nova chave" onPress={() => rotacionar(u)} />
                  {u.ativo ? (
                    u.id !== meId && <Mini texto="Revogar" perigo onPress={() => revogar(u)} />
                  ) : (
                    <Mini texto="Reativar" onPress={() => reativar(u)} />
                  )}
                </View>
              </View>
            </FadeIn>
          ))}
        </View>
      )}
    </View>
  );
}

function Mini({ texto, onPress, perigo }: { texto: string; onPress: () => void; perigo?: boolean }) {
  const { theme } = useTheme();
  const cor = perigo ? theme.coral : theme.text;
  return (
    <PressableScale
      h="light"
      onPress={onPress}
      style={{
        paddingHorizontal: 12,
        paddingVertical: 7,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: perigo ? comAlpha(theme.coral, 0.4) : theme.border,
        backgroundColor: perigo ? theme.coralSoft : theme.surfaceSoft,
      }}
    >
      <Txt w="semibold" size={12} color={cor}>
        {texto}
      </Txt>
    </PressableScale>
  );
}

function Tag({ texto, cor }: { texto: string; cor: string }) {
  return (
    <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: comAlpha(cor, 0.16) }}>
      <Txt w="bold" size={9.5} color={cor} style={{ letterSpacing: 0.6, textTransform: "uppercase" }}>
        {texto}
      </Txt>
    </View>
  );
}
