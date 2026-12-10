import React, { useEffect, useRef, useState } from "react";
import { Animated, View } from "react-native";

import { useTheme, TEMAS_LISTA, THEMES } from "../theme/theme";
import { useData } from "../store/DataProvider";
import { APP_VERSION } from "../constants/appVersion";
import { verificarAtualizacao, instalarAtualizacao, Latest } from "../services/update";
import { ouvirProgresso } from "../native/appUpdate";
import { FadeIn, PressableScale, PulseDot } from "../ui/motion";
import { BarraCompacta, Cabecalho } from "../ui/Chrome";
import { Campo } from "../ui/Field";
import { useConfirm } from "../ui/Sheet";
import { useToast } from "../ui/Toast";
import Panel from "../ui/Panel";
import Botao from "../ui/Botao";
import Toggle from "../ui/Toggle";
import Txt from "../ui/Txt";
import { comAlpha } from "../ui/cor";
import UsuariosAdmin from "../components/UsuariosAdmin";
import { IconeChave, IconeCheck, IconeDownload, IconeNuvem, IconeSync } from "../components/Icones";

export default function Config() {
  const { theme, tema, setTema } = useTheme();
  const dados = useData();
  const { modoServidor, usuario, chave, online, pendentes, autoSync, setAutoSync } = dados;
  const confirmar = useConfirm();
  const toast = useToast();
  const scrollY = useRef(new Animated.Value(0)).current;

  const [chaveInput, setChaveInput] = useState("");
  const [ocupado, setOcupado] = useState<"vincular" | "sync" | "migrar" | null>(null);
  const [atualizacao, setAtualizacao] = useState<Latest | null>(null);
  const [verificando, setVerificando] = useState(true);
  const [instalando, setInstalando] = useState(false);
  const progresso = useRef(new Animated.Value(0)).current;
  const [pct, setPct] = useState(0);

  useEffect(() => {
    verificarAtualizacao()
      .then(setAtualizacao)
      .finally(() => setVerificando(false));
    const off = ouvirProgresso((rec, tot) => {
      const p = tot > 0 ? rec / tot : 0;
      setPct(p);
      Animated.timing(progresso, { toValue: p, duration: 200, useNativeDriver: false }).start();
    });
    return off;
  }, [progresso]);

  async function onAtualizar() {
    if (!atualizacao) return;
    setInstalando(true);
    const ok = await instalarAtualizacao(atualizacao);
    if (!ok) {
      setInstalando(false);
      toast("Conceda a permissão de instalar apps e toque em Atualizar de novo.", "info");
    }
  }

  async function onVincular() {
    setOcupado("vincular");
    const r = await dados.vincular(chaveInput);
    setOcupado(null);
    if (!r.ok) {
      toast(r.erro || "Falha ao vincular.", "erro");
      return;
    }
    setChaveInput("");
    toast("Conta vinculada");
  }

  async function onSincronizar() {
    setOcupado("sync");
    const r = await dados.sincronizar();
    setOcupado(null);
    toast(r.ok ? `${r.enviadas} enviada(s)` : "Sem conexão.", r.ok ? "ok" : "erro");
  }

  async function onMigrar() {
    const ok = await confirmar({
      titulo: "Migrar dados locais",
      mensagem: "Enviar as transações salvas só neste aparelho para o servidor? Depois disso, tudo passa a ficar no servidor.",
      ok: "Migrar",
    });
    if (!ok) return;
    setOcupado("migrar");
    const r = await dados.migrarParaServidor();
    setOcupado(null);
    toast(r.ok ? `${r.enviadas} transações enviadas` : r.erro || "Falha.", r.ok ? "ok" : "erro");
  }

  async function onDesvincular() {
    const ok = await confirmar({
      titulo: "Desvincular conta?",
      mensagem: "O app volta ao modo local neste aparelho. Os dados no servidor continuam lá.",
      ok: "Desvincular",
      perigo: true,
    });
    if (ok) {
      await dados.desvincular();
      toast("Conta desvinculada", "info");
    }
  }

  return (
    <View style={{ flex: 1 }}>
      <Animated.ScrollView
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 12, paddingBottom: 120, gap: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
      >
        <Cabecalho titulo="Configurações" subtitulo="Personalize o visual do seu financeiro" scrollY={scrollY} />

        {/* Minha conta */}
        <Panel titulo={modoServidor ? "Minha conta" : "Conta"} delay={60}>
          {modoServidor ? (
            <View style={{ gap: 2 }}>
              <Info rotulo="Usuário">
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Txt w="mono" size={13.5} color={theme.text}>
                    {usuario?.nome || "—"}
                  </Txt>
                  {usuario?.admin && <Tag texto="admin" cor={theme.cyan} />}
                </View>
              </Info>
              <Info rotulo="Conexão">
                <View style={{ flexDirection: "row", alignItems: "center", gap: 2 }}>
                  <PulseDot color={online ? theme.mint : theme.coral} size={7} />
                  <Txt w="mono" size={13.5} color={online ? theme.mint : theme.coral}>
                    {online ? "Online" : "Offline"}
                  </Txt>
                </View>
              </Info>
              <Info rotulo="Pendentes de envio" ultimo>
                <Txt w="mono" size={13.5} color={pendentes ? theme.amber : theme.text}>
                  {pendentes}
                </Txt>
              </Info>

              <Toggle value={autoSync} onChange={setAutoSync} label="Enviar automaticamente ao ter rede" cor={theme.mint} style={{ marginVertical: 16 }} />

              <View style={{ gap: 10 }}>
                <Botao
                  titulo={`Sincronizar agora${pendentes ? ` (${pendentes})` : ""}`}
                  variante="secundario"
                  icone={<IconeSync size={17} color={theme.cyan} />}
                  carregando={ocupado === "sync"}
                  onPress={onSincronizar}
                />
                <Botao
                  titulo="Migrar dados locais"
                  variante="cancelar"
                  icone={<IconeNuvem size={17} color={theme.text} />}
                  carregando={ocupado === "migrar"}
                  onPress={onMigrar}
                />
                <Botao titulo="Desvincular" variante="perigo" onPress={onDesvincular} />
              </View>
            </View>
          ) : (
            <View>
              <View style={{ flexDirection: "row", gap: 12, alignItems: "center", marginBottom: 16 }}>
                <View style={{ width: 42, height: 42, borderRadius: 12, backgroundColor: theme.mintSoft, alignItems: "center", justifyContent: "center" }}>
                  <IconeChave size={20} color={theme.mint} />
                </View>
                <Txt size={13.5} color={theme.textDim} style={{ flex: 1, lineHeight: 19 }}>
                  Você está no modo local. Vincule uma chave para salvar no servidor e acessar pelo web.
                </Txt>
              </View>
              <Campo Icone={IconeChave} placeholder="Cole sua chave de acesso" autoCapitalize="none" autoCorrect={false} value={chaveInput} onChangeText={setChaveInput} />
              <Botao titulo="Vincular" carregando={ocupado === "vincular"} onPress={onVincular} />
            </View>
          )}
        </Panel>

        {modoServidor && usuario?.admin && chave && (
          <FadeIn delay={120}>
            <UsuariosAdmin token={chave} meId={usuario.id} />
          </FadeIn>
        )}

        {/* Aparência */}
        <Panel titulo="Aparência" delay={160}>
          <Txt size={13.5} color={theme.textDim} style={{ marginTop: -8, marginBottom: 18 }}>
            Escolha o tema. A troca é animada a partir do seu toque.
          </Txt>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 12 }}>
            {TEMAS_LISTA.map((t, i) => {
              const ativo = tema === t.id;
              const th = THEMES[t.id];
              return (
                <FadeIn key={t.id} delay={220 + i * 60} scale style={{ width: "47.8%" }}>
                  <PressableScale
                    h={false}
                    onPress={(e) => setTema(t.id, { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })}
                    style={{
                      borderRadius: 14,
                      borderWidth: 1.5,
                      borderColor: ativo ? theme.mint : theme.border,
                      backgroundColor: ativo ? theme.mintSoft : theme.surfaceSoft,
                      padding: 14,
                      gap: 12,
                    }}
                  >
                    {/* mini prévia do tema */}
                    <View style={{ height: 70, borderRadius: 10, backgroundColor: th.bg0, borderWidth: 1, borderColor: th.border, padding: 8, gap: 6, overflow: "hidden" }}>
                      <View style={{ flexDirection: "row", gap: 5 }}>
                        <View style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: th.surfaceSolid, padding: 5, justifyContent: "flex-end" }}>
                          <View style={{ width: "70%", height: 4, borderRadius: 2, backgroundColor: th.mint }} />
                        </View>
                        <View style={{ flex: 1, height: 22, borderRadius: 6, backgroundColor: th.surfaceSolid, padding: 5, justifyContent: "flex-end" }}>
                          <View style={{ width: "55%", height: 4, borderRadius: 2, backgroundColor: th.coral }} />
                        </View>
                      </View>
                      <View style={{ flexDirection: "row", gap: 6, alignItems: "center" }}>
                        {t.swatch.map((c, k) => (
                          <View key={k} style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: c, borderWidth: 1, borderColor: "rgba(127,127,127,0.3)" }} />
                        ))}
                      </View>
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <Txt w="semibold" size={14.5} color={theme.text} style={{ flex: 1 }}>
                        {t.label}
                      </Txt>
                      {ativo && <IconeCheck size={17} color={theme.mint} />}
                    </View>
                  </PressableScale>
                </FadeIn>
              );
            })}
          </View>
        </Panel>

        {/* Sobre */}
        <Panel titulo="Sobre" delay={240}>
          <Info rotulo="Aplicativo">
            <Txt w="mono" size={13.5} color={theme.text}>
              Meu Financeiro
            </Txt>
          </Info>
          <Info rotulo="Versão" ultimo>
            <Txt w="mono" size={13.5} color={theme.text}>
              v{APP_VERSION}
            </Txt>
          </Info>

          <View style={{ marginTop: 16 }}>
            {atualizacao ? (
              <View style={{ gap: 10 }}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8, padding: 12, borderRadius: 12, backgroundColor: theme.mintSoft, borderWidth: 1, borderColor: comAlpha(theme.mint, 0.35) }}>
                  <PulseDot color={theme.mint} size={7} />
                  <Txt w="semibold" size={13} color={theme.mint}>
                    Nova versão disponível: v{atualizacao.version}
                  </Txt>
                </View>
                {instalando && (
                  <View style={{ height: 6, borderRadius: 99, backgroundColor: theme.trackBg, overflow: "hidden" }}>
                    <Animated.View
                      style={{ height: 6, borderRadius: 99, backgroundColor: theme.mint, width: progresso.interpolate({ inputRange: [0, 1], outputRange: ["0%", "100%"] }) }}
                    />
                  </View>
                )}
                <Botao
                  titulo={instalando ? `Baixando... ${Math.round(pct * 100)}%` : `Atualizar para v${atualizacao.version}`}
                  icone={instalando ? undefined : <IconeDownload size={18} color={theme.onMint} />}
                  disabled={instalando}
                  onPress={onAtualizar}
                  h="medium"
                />
              </View>
            ) : (
              <Txt size={12.5} color={theme.textFaint}>
                {verificando ? "Procurando atualizações..." : "Você está na versão mais recente."}
              </Txt>
            )}
          </View>
        </Panel>
      </Animated.ScrollView>

      <BarraCompacta titulo="Configurações" scrollY={scrollY} />
    </View>
  );
}

function Info({ rotulo, children, ultimo }: { rotulo: string; children: React.ReactNode; ultimo?: boolean }) {
  const { theme } = useTheme();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 11,
        borderBottomWidth: ultimo ? 0 : 1,
        borderBottomColor: theme.border,
      }}
    >
      <Txt size={14} color={theme.textDim}>
        {rotulo}
      </Txt>
      {children}
    </View>
  );
}

export function Tag({ texto, cor }: { texto: string; cor: string }) {
  return (
    <View style={{ paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: comAlpha(cor, 0.16) }}>
      <Txt w="bold" size={9.5} color={cor} style={{ letterSpacing: 0.6, textTransform: "uppercase" }}>
        {texto}
      </Txt>
    </View>
  );
}
