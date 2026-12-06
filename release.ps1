<#
  Выпуск новой версии ASD VPN.

  Пример:
    .\release.ps1 -Version 1.2.0 -Notes "Новая иконка`nОбновления внутри приложения"

  Что делает:
    1. Ставит номер версии в android/app/build.gradle (versionName, versionCode + 1) и в www/js/app.js.
    2. Скачивает ядро libv2ray.aar, если его нет.
    3. Собирает и подписывает APK (arm64, armv7, x86_64).
    4. Собирает установщик для Windows (папка desktop/), если не указан -SkipWindows.
    4a. Кладёт файлы в dist/v<версия>/ вместе с SHA256SUMS.txt и notes.md.
    5. С ключом -Publish сразу публикует релиз на GitHub (вход в GitHub берётся из Git).
#>
param(
  [Parameter(Mandatory = $true)][string]$Version,
  [string]$Notes = "",
  [switch]$Publish,
  [switch]$SkipWindows
)
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw "Версия должна быть вида 1.2.3" }

# --- Проверки: ключ подписи на месте ---
if (-not (Test-Path "$root\android\keystore.properties") -or -not (Test-Path "$root\android\asdvpn-release.jks")) {
  throw "Нет ключа подписи (android\asdvpn-release.jks + keystore.properties). Без него обновление не встанет поверх старой версии."
}

# --- Номер версии ---
$gradle = "$root\android\app\build.gradle"
$g = Get-Content $gradle -Raw -Encoding UTF8
$code = [int]([regex]::Match($g, 'versionCode (\d+)').Groups[1].Value) + 1
$g = $g -replace 'versionCode \d+', "versionCode $code"
$g = $g -replace "versionName '[^']*'", "versionName '$Version'"
[IO.File]::WriteAllText($gradle, $g, (New-Object Text.UTF8Encoding $false))

$appJs = "$root\www\js\app.js"
$a = Get-Content $appJs -Raw -Encoding UTF8
$a = $a -replace "version: '[\d.]+'", "version: '$Version'"
[IO.File]::WriteAllText($appJs, $a, (New-Object Text.UTF8Encoding $false))
Write-Host "Версия $Version (код $code)"

# --- Ядро Xray ---
$aar = "$root\android\app\libs\libv2ray.aar"
if (-not (Test-Path $aar)) {
  Write-Host "Скачиваю libv2ray.aar…"
  New-Item -ItemType Directory -Force (Split-Path $aar) | Out-Null
  Invoke-WebRequest "https://github.com/2dust/AndroidLibXrayLite/releases/download/v26.12.2/libv2ray.aar" -OutFile $aar
}

# --- Сборка ---
$env:JAVA_HOME = "$root\tools\jdk-17.0.21.1+2"
Push-Location "$root\android"
try {
  & "$root\tools\gradle-9.9.3\bin\gradle.bat" assembleRelease --console=plain -q
  if ($LASTEXITCODE -ne 0) { throw "Сборка не удалась" }
} finally { Pop-Location }

# --- Файлы релиза ---
$out = "$root\dist\v$Version"
New-Item -ItemType Directory -Force $out | Out-Null
$map = @{ 'arm64-v8a' = 'arm64'; 'armeabi-v7a' = 'armv7'; 'x86_64' = 'x86_64' }
$sums = @()
foreach ($abi in $map.Keys) {
  $src = "$root\android\app\build\outputs\apk\release\app-$abi-release.apk"
  $name = "ASD-VPN-$Version-$($map[$abi]).apk"
  Copy-Item $src "$out\$name" -Force
  $sums += "$((Get-FileHash "$out\$name" -Algorithm SHA256).Hash.ToLower())  $name"
}

# --- Windows: установщик (Electron + xray.exe) ---
$desk = "$root\desktop"
if (-not $SkipWindows -and (Test-Path "$desk\package.json")) {
  $pkg = Get-Content "$desk\package.json" -Raw -Encoding UTF8
  $pkg = $pkg -replace '"version": "[^"]*"', "`"version`": `"$Version`""
  [IO.File]::WriteAllText("$desk\package.json", $pkg, (New-Object Text.UTF8Encoding $false))
  # Ядро Xray для Windows (с проверкой контрольной суммы)
  if (-not (Test-Path "$desk\core\xray.exe")) {
    Write-Host "Скачиваю Xray для Windows…"
    $xv = 'v26.11.9'
    $dl = "$root\tools\dl\xray-win"
    New-Item -ItemType Directory -Force $dl | Out-Null
    Invoke-WebRequest "https://github.com/XTLS/Xray-core/releases/download/$xv/Xray-windows-64.zip" -OutFile "$dl\Xray-windows-64.zip"
    Invoke-WebRequest "https://github.com/XTLS/Xray-core/releases/download/$xv/Xray-windows-64.zip.dgst" -OutFile "$dl\Xray-windows-64.zip.dgst"
    $want = ([regex]::Match((Get-Content "$dl\Xray-windows-64.zip.dgst" -Raw), 'SHA2-256=\s*([0-9a-f]{64})')).Groups[1].Value
    if ((Get-FileHash "$dl\Xray-windows-64.zip" -Algorithm SHA256).Hash.ToLower() -ne $want) { throw "Контрольная сумма Xray не совпала" }
    Expand-Archive "$dl\Xray-windows-64.zip" "$dl\x" -Force
    New-Item -ItemType Directory -Force "$desk\core" | Out-Null
    foreach ($f in 'xray.exe', 'wintun.dll', 'geoip.dat', 'geosite.dat', 'LICENSE', 'LICENSE-Wintun') { Copy-Item "$dl\x\$f" "$desk\core\$f" -Force }
  }
  Push-Location $desk
  try {
    if (-not (Test-Path "node_modules\electron-builder")) { npm install --no-audit --no-fund; node node_modules\electron\install.js }
    npx electron-builder --win nsis --x64
    if ($LASTEXITCODE -ne 0) { throw "Сборка Windows не удалась" }
  } finally { Pop-Location }
  $name = "ASD-VPN-$Version-windows-setup.exe"
  Copy-Item "$desk\build-out\$name" "$out\$name" -Force
  $sums += "$((Get-FileHash "$out\$name" -Algorithm SHA256).Hash.ToLower())  $name"
}
[IO.File]::WriteAllLines("$out\SHA256SUMS.txt", $sums, (New-Object Text.UTF8Encoding $false))
$text = if ($Notes) { $Notes } else { "Исправления и улучшения" }
[IO.File]::WriteAllText("$out\notes.md", $text, (New-Object Text.UTF8Encoding $false))

Write-Host ""
Write-Host "Готово: $out"
Get-ChildItem $out | ForEach-Object { Write-Host ("  {0,-32} {1,8:N1} МБ" -f $_.Name, ($_.Length / 1MB)) }
Write-Host ""
if ($Publish) {
  python -I "$root\publish.py" $Version $out
  if ($LASTEXITCODE -ne 0) { throw "Публикация не удалась" }
  Write-Host "Опубликовано: https://github.com/asd-vpn-app/asd-vpn/releases/tag/v$Version"
  return
}
Write-Host "Дальше на GitHub: Releases -> Draft a new release"
Write-Host "  Tag: v$Version   Title: ASD VPN $Version"
Write-Host "  Описание: текст из notes.md (его увидят в окне обновления в приложении)"
Write-Host "  Файлы: APK, установщик Windows и SHA256SUMS.txt из $out"
Write-Host "  Или просто запустите скрипт с ключом -Publish"
