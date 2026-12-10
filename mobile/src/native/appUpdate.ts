import { DeviceEventEmitter, NativeModules } from "react-native";

/**
 * Wrapper do AppUpdateModule.kt — baixa o APK novo da loja e dispara o
 * instalador do sistema; cuida da permissão de "instalar apps desconhecidos".
 */
interface AppUpdateNative {
  canRequestInstalls(): Promise<boolean>;
  openInstallPermissionSettings(): Promise<boolean>;
  downloadAndInstall(url: string): Promise<boolean>;
}

const nativo: AppUpdateNative | undefined = NativeModules.AppUpdate;

export const temModuloUpdate = !!nativo;

export async function podeInstalar(): Promise<boolean> {
  if (!nativo) return false;
  return nativo.canRequestInstalls().catch(() => false);
}

export async function abrirPermissaoInstalar(): Promise<void> {
  await nativo?.openInstallPermissionSettings().catch(() => {});
}

export async function baixarEInstalar(url: string): Promise<boolean> {
  if (!nativo) return false;
  return nativo.downloadAndInstall(url);
}

export function ouvirProgresso(
  onProgress: (received: number, total: number) => void
): () => void {
  const sub = DeviceEventEmitter.addListener(
    "updateProgress",
    (e: { received: number; total: number }) => onProgress(e.received, e.total)
  );
  return () => sub.remove();
}
