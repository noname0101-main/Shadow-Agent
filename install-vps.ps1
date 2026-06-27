# Shadow Agent — one-click install på Windows VPS
# Kør efter: git clone ... C:\shadow-agent
#   cd C:\shadow-agent
#   powershell -ExecutionPolicy Bypass -File .\install-vps.ps1
$ErrorActionPreference = "Stop"

$Root = $PSScriptRoot
if (-not $Root) { $Root = Get-Location }

Write-Host @"

 ╔══════════════════════════════════════╗
 ║       Shadow Agent VPS Install       ║
 ╚══════════════════════════════════════╝

"@ -ForegroundColor Cyan

Set-Location $Root

# .env
if (-not (Test-Path ".env")) {
  if (Test-Path ".env.example") {
    Copy-Item ".env.example" ".env"
    Write-Host "Oprettet .env fra .env.example" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "STOP: Åbn .env og sæt OPENROUTER_API_KEY" -ForegroundColor Red
    Write-Host "  notepad C:\shadow-agent\.env" -ForegroundColor White
    Write-Host ""
    Write-Host "Kør derefter igen:" -ForegroundColor Yellow
    Write-Host "  powershell -ExecutionPolicy Bypass -File .\install-vps.ps1" -ForegroundColor White
    exit 0
  }
  Write-Error ".env og .env.example mangler."
}

# Tjek API key er sat
$envContent = Get-Content ".env" -Raw
if ($envContent -match "OPENROUTER_API_KEY=sk-or-v1-your-key" -or
    $envContent -match "OPENROUTER_API_KEY=\s*$" -or
    $envContent -notmatch "OPENROUTER_API_KEY=sk-or") {
  Write-Host "OPENROUTER_API_KEY er ikke sat i .env" -ForegroundColor Red
  Write-Host "Åbn: notepad $Root\.env" -ForegroundColor Yellow
  exit 1
}

# VPS-specifikke stier i .env (tilføj hvis mangler)
$envLines = Get-Content ".env"
$needsSave = $false
$required = @{
  "SHADOW_WORKSPACE" = "C:\shadow-agent\workspace"
  "SHADOW_PROJECT_ROOT" = "C:\shadow-agent"
}
foreach ($key in $required.Keys) {
  if (-not ($envLines | Where-Object { $_ -match "^$key=" })) {
    Add-Content ".env" "`n$key=$($required[$key])"
    $needsSave = $true
  }
}
if ($needsSave) {
  Write-Host "Tilføjet VPS-stier til .env" -ForegroundColor Green
}

& (Join-Path $Root "scripts\setup-windows-vps.ps1")
