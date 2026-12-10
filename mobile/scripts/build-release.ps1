# Build de release versionado: gera financeiro{versão}.apk e arquiva em versions/mobile/
# (o assembleRelease limpa outputs/apk/release a cada build — a pasta versions/
# preserva cada versão). A versão vem do package.json.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot

$packageJson = Get-Content (Join-Path $root 'package.json') -Raw | ConvertFrom-Json
$version = $packageJson.version
Write-Host "==> Build release Meu Financeiro v$version" -ForegroundColor Yellow

Push-Location (Join-Path $root 'android')
try {
    & .\gradlew.bat assembleRelease
    if ($LASTEXITCODE -ne 0) { throw "gradlew assembleRelease falhou (exit $LASTEXITCODE)" }
} finally {
    Pop-Location
}

$apk = Join-Path $root "android\app\build\outputs\apk\release\financeiro$version.apk"
if (-not (Test-Path $apk)) { throw "APK não encontrado: $apk" }

$versionsDir = Join-Path (Split-Path -Parent $root) 'versions\mobile'
if (-not (Test-Path $versionsDir)) { New-Item -ItemType Directory $versionsDir | Out-Null }
Copy-Item $apk (Join-Path $versionsDir "financeiro$version.apk") -Force

Write-Host "==> OK: versions\mobile\financeiro$version.apk" -ForegroundColor Green
