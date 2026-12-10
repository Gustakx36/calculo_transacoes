/** Auto-update pela loja (app.cutwise.site/financeiro), estilo escutify/concord. */
import { STORE_BASE } from "../constants/config";
import { APP_VERSION } from "../constants/appVersion";
import {
  podeInstalar,
  abrirPermissaoInstalar,
  baixarEInstalar,
} from "../native/appUpdate";

export interface Latest {
  version?: string;
  sha256?: string;
  size?: number;
  download?: string; // sem a chave; o download nativo acrescenta X-Store-Key
}

/** "1.10.0" > "1.9.3" */
export function maisNova(a: string, b: string): boolean {
  const parse = (v: string) => v.split(".").map((p) => parseInt(p, 10) || 0);
  const pa = parse(a);
  const pb = parse(b);
  const n = Math.max(pa.length, pb.length);
  for (let i = 0; i < n; i++) {
    const x = pa[i] || 0;
    const y = pb[i] || 0;
    if (x !== y) return x > y;
  }
  return false;
}

/** Consulta a versão mais nova publicada na loja (público). */
export async function verificarAtualizacao(): Promise<Latest | null> {
  try {
    const r = await fetch(`${STORE_BASE}/api/latest?platform=mobile`);
    if (!r.ok) return null;
    const j = (await r.json()) as Latest;
    if (j.version && maisNova(j.version, APP_VERSION)) return j;
    return null;
  } catch {
    return null;
  }
}

/** Baixa e instala a atualização (pede permissão de instalar se preciso). */
export async function instalarAtualizacao(latest: Latest): Promise<boolean> {
  if (!latest.download) return false;
  const pode = await podeInstalar();
  if (!pode) {
    await abrirPermissaoInstalar();
    return false; // volta após o usuário conceder; ele toca de novo
  }
  return baixarEInstalar(latest.download);
}
