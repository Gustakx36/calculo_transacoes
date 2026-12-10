# Meu Financeiro — App Android (React Native)

App mobile do `calculo_transacoes`. Mesmo backend do web
(`https://financial.cutwise.site/api`). Segue o padrão de `D:\Projects\PADRAO.md`
e o fluxo de build do `vault/mobile`.

## Modelo de dados (offline-first)

- **Local por padrão:** sem conta, os dados ficam só no aparelho (AsyncStorage).
- **Vincular chave:** em Configurações o usuário cola a chave de acesso (gerada
  pelo admin no web). A partir daí passa a salvar no **servidor** (acessível no
  web e em outros aparelhos).
- **Migrar:** se já havia dados locais, o usuário escolhe migrar (enviar) para o
  servidor. É sempre por escolha dele.
- **Offline:** sem rede, as novas transações ficam pendentes localmente e são
  enviadas depois — **automático ao ter rede** (configurável) ou **manual**
  (botão Sincronizar).

## Build (no Windows, com Android Studio)

O WSL não tem o toolchain Android — o APK é gerado no PC, igual vault/escutify.

```powershell
npm install
npm run apk          # scripts/build-release.ps1 → gera financeiro<versão>.apk
                     #   e copia para ..\versions\mobile\
```

Ou, manualmente:

```powershell
cd android
.\gradlew.bat assembleRelease
# APK: android\app\build\outputs\apk\release\financeiro<versão>.apk
```

Requisitos: JDK 17+ (caminho em `android/gradle.properties`
→ `org.gradle.java.home`) e Android SDK (`android/local.properties` com
`sdk.dir=...`, criado pelo Android Studio). Assinatura de release usa o
`debug.keystore` do template — trocar por um keystore próprio para publicar.

Dev (emulador/aparelho): `npm start` + `npx react-native run-android`.

## Versão

Fonte única: `version` do `package.json`. O `android/app/build.gradle` deriva
`versionCode` (major*10000+minor*100+patch) e o JS lê o mesmo valor em
`src/constants/appVersion.ts` — mantenha os dois em sincronia ao subir versão.

## Estrutura

- `src/theme/theme.tsx` — 4 temas (dark/white/dracula/purple) + troca animada
  por **bolha** (Animated) a partir do toque.
- `src/store/DataProvider.tsx` — estado central: modo local/servidor, online
  (NetInfo), CRUD, vincular, migrar, sincronizar.
- `src/services/api.ts` — HTTP ao servidor. `src/services/local.ts` — AsyncStorage.
- `src/screens/` — Inicio, Relatorios, Config. `src/components/Icones.tsx` — SVG.
- `src/utils/` — moeda (máscara por centavos), datas, repeticao ({i}).

## Status

Pronto: temas + bolha, navegação, local+servidor+sync (offline/online/migrar),
lista com adicionar/editar/excluir, **replicar com repetição `{i}`**,
**sub-transações** (expandir, adicionar sub, excluir), **desconsiderar** do total
(segurar o item), máscara de moeda, **gráfico donut** nos relatórios,
**gestão de usuários (admin)** e **auto-update pela loja** (app.cutwise.site).

Pequenas lacunas vs. web (não essenciais, dá para somar depois): criar categoria
nova com upload de ícone (hoje usa as categorias existentes do servidor, e no modo
local um conjunto padrão), chip "Mostrar mensal", alternância de saldo retroativo,
e o gráfico de linha do saldo acumulado.
