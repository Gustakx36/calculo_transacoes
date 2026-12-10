import { NativeModules } from "react-native";

/** Wrapper do AppUiModule.kt (háptico + cor da barra de navegação). */
interface AppUiNative {
  haptic(kind: string): void;
  setNavigationBar(cor: string, iconesClaros: boolean): void;
  getConstants?: () => { statusBarHeight?: number };
  statusBarHeight?: number;
}

const nativo: AppUiNative | undefined = NativeModules.AppUi;

/** Altura da barra de status (dp), com fallback do RN e um mínimo seguro. */
export function alturaStatusBar(rn?: number): number {
  const nat = nativo?.statusBarHeight ?? nativo?.getConstants?.()?.statusBarHeight ?? 0;
  return Math.max(nat || 0, rn || 0) || 24;
}

export type Haptic = "light" | "select" | "medium" | "heavy" | "success" | "error";

export function haptic(kind: Haptic = "light") {
  try {
    nativo?.haptic(kind);
  } catch {
    /* sem módulo (ex.: debug sem rebuild) */
  }
}

export function corBarraNavegacao(cor: string, iconesClaros: boolean) {
  try {
    nativo?.setNavigationBar(cor, iconesClaros);
  } catch {
    /* ignora */
  }
}
