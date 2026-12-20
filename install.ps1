# Instalador / Actualizador de Antigravity OmniSidecar para Windows
$ErrorActionPreference = "Stop"

$RepoOwner = "Collazos022"
$RepoName = "antigravity-omnisidecar"
$PluginDir = Join-Path $env:USERPROFILE ".gemini\config\plugins\$RepoName"

Write-Host "=== Instalador de Antigravity OmniSidecar ===" -ForegroundColor Cyan

# 1. Verificar Node.js >= 18
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
if (-not $nodeCmd) {
    Write-Host "Error: Node.js 18+ no esta instalado en este sistema." -ForegroundColor Red
    exit 1
}

# 2. Determinar origen (carpeta local si se ejecuta desde el repo, o descarga desde GitHub)
$localServer = if ($PSScriptRoot) { Join-Path $PSScriptRoot "server.js" } else { "" }
$tempExtract = $null

if ($localServer -and (Test-Path $localServer)) {
    $sourceRoot = $PSScriptRoot
    Write-Host "Instalando desde carpeta local: $sourceRoot" -ForegroundColor Yellow
} else {
    Write-Host "Descargando ultima version desde GitHub ($RepoOwner/$RepoName)..." -ForegroundColor Yellow
    $zipUrl = "https://github.com/$RepoOwner/$RepoName/archive/refs/heads/master.zip"
    $tempZip = Join-Path $env:TEMP "$RepoName-latest.zip"
    $tempExtract = Join-Path $env:TEMP "$RepoName-extract-$(Get-Random)"
    Invoke-WebRequest -Uri $zipUrl -OutFile $tempZip -UseBasicParsing
    Expand-Archive -Path $tempZip -DestinationPath $tempExtract -Force
    Remove-Item $tempZip -Force -ErrorAction SilentlyContinue
    $sourceRoot = (Get-ChildItem -Path $tempExtract -Directory | Select-Object -First 1).FullName
}

# 3. Copiar archivos al directorio oficial de plugins de Antigravity 2.0
if (-not (Test-Path $PluginDir)) {
    New-Item -ItemType Directory -Path $PluginDir -Force | Out-Null
}

$exclude = @(".git", "archive", "node_modules")
Get-ChildItem -Path $sourceRoot -Force | Where-Object { $exclude -notcontains $_.Name } | ForEach-Object {
    $dest = Join-Path $PluginDir $_.Name
    Copy-Item -Path $_.FullName -Destination $dest -Recurse -Force
}

# Asegurar sincronizacion interna dentro de sidecars/omnisidecar
$sidecarTarget = Join-Path $PluginDir "sidecars\omnisidecar"
Copy-Item (Join-Path $PluginDir "server.js") (Join-Path $sidecarTarget "server.js") -Force
Copy-Item (Join-Path $PluginDir "public") (Join-Path $sidecarTarget "public") -Recurse -Force
Copy-Item (Join-Path $PluginDir "assets") (Join-Path $sidecarTarget "assets") -Recurse -Force

if ($tempExtract -and (Test-Path $tempExtract)) {
    Remove-Item $tempExtract -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Instalacion completada en: $PluginDir" -ForegroundColor Green
Write-Host "Reinicia Antigravity 2.0 o recarga el plugin desde Customizations para activar OmniSidecar." -ForegroundColor Cyan
