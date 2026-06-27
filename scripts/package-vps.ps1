# Pak Shadow Agent til RDP-overførsel (ingen SSH)
# Opretter release\shadow-agent.zip — træk til VPS via Remote Desktop
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Set-Location $Root

$OutDir = Join-Path $Root "release"
$ZipPath = Join-Path $OutDir "shadow-agent.zip"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null

if (Test-Path $ZipPath) { Remove-Item $ZipPath -Force }

Write-Host "==> Pakker Shadow Agent til RDP-overførsel..." -ForegroundColor Cyan

# Zip via tar (Windows 10+)
$TempTar = Join-Path $env:TEMP "shadow-agent-pack.tgz"
if (Test-Path $TempTar) { Remove-Item $TempTar -Force }

tar -czf $TempTar `
  --exclude=node_modules `
  --exclude=.next `
  --exclude=dist `
  --exclude=.git `
  --exclude=.turbo `
  --exclude=release `
  --exclude=".env" `
  --exclude="workspace/voxu-hosting" `
  --exclude="workspace/ShadowC2" `
  -C $Root .

# Konverter til zip (RDP-venligt)
$TempExtract = Join-Path $env:TEMP "shadow-agent-pack"
if (Test-Path $TempExtract) { Remove-Item $TempExtract -Recurse -Force }
New-Item -ItemType Directory -Force -Path $TempExtract | Out-Null
tar -xzf $TempTar -C $TempExtract
Remove-Item $TempTar -Force

Compress-Archive -Path (Join-Path $TempExtract "*") -DestinationPath $ZipPath -Force
Remove-Item $TempExtract -Recurse -Force

Write-Host ""
Write-Host "==> Klar: $ZipPath" -ForegroundColor Green
Write-Host ""
Write-Host "Næste skridt (ingen SSH):" -ForegroundColor Yellow
Write-Host "  1. Forbind til VPS via Remote Desktop (45.65.112.239)"
Write-Host "  2. Kopiér shadow-agent.zip til C:\"
Write-Host "  3. Udpak: Expand-Archive C:\shadow-agent.zip C:\shadow-agent"
Write-Host "  4. Kopiér .env fra din PC til C:\shadow-agent\.env (RDP copy/paste)"
Write-Host "  5. På VPS: cd C:\shadow-agent"
Write-Host "            powershell -ExecutionPolicy Bypass -File .\scripts\setup-windows-vps.ps1"
Write-Host ""
Write-Host "Opdater senere: git pull  ELLER  ny zip + .\scripts\update-windows-vps.ps1" -ForegroundColor Cyan
