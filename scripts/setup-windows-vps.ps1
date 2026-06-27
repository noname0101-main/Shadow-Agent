# Kør DIREKTE på Windows VPS (RDP) — første gangs opsætning
# Eksempel:
#   git clone https://github.com/DIG/shadow-agent.git C:\shadow-agent
#   cd C:\shadow-agent
#   .\scripts\setup-windows-vps.ps1
param(
  [string]$InstallDir = "C:\shadow-agent"
)

$ErrorActionPreference = "Stop"

if (-not ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole(
    [Security.Principal.WindowsBuiltInRole]::Administrator)) {
  Write-Warning "Kør som Administrator for Node/firewall install."
}

Write-Host "==> Shadow Agent setup (Windows VPS)" -ForegroundColor Cyan

# Node.js
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installerer Node.js..." -ForegroundColor Yellow
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
  } else {
    $nodeMsi = "$env:TEMP\node-install.msi"
    Invoke-WebRequest -Uri "https://nodejs.org/dist/v22.22.0/node-v22.22.0-x64.msi" -OutFile $nodeMsi
    Start-Process msiexec.exe -ArgumentList "/i", $nodeMsi, "/qn" -Wait
    Remove-Item $nodeMsi -Force -ErrorAction SilentlyContinue
  }
  $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
    [System.Environment]::GetEnvironmentVariable("Path", "User")
}

Write-Host "Node: $(node -v)" -ForegroundColor Green

# pnpm + pm2
corepack enable 2>$null
corepack prepare pnpm@10.33.0 --activate 2>$null
if (-not (Get-Command pm2 -ErrorAction SilentlyContinue)) {
  npm install -g pm2
}

# Firewall
$ruleName = "Shadow Agent Web"
if (-not (Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue)) {
  New-NetFirewallRule -DisplayName $ruleName -Direction Inbound -LocalPort 3000 -Protocol TCP -Action Allow -Profile Any | Out-Null
}

# Projektmappe
if ($PSScriptRoot) {
  $projectRoot = Resolve-Path (Join-Path $PSScriptRoot "..")
} elseif (Test-Path $InstallDir) {
  $projectRoot = Resolve-Path $InstallDir
} else {
  Write-Error "Kør fra projektmappen eller angiv -InstallDir. Eksempel: git clone ... C:\shadow-agent"
}

Set-Location $projectRoot

if (-not (Test-Path ".env")) {
  Write-Host ""
  Write-Host "OPRET .env i $projectRoot med OPENROUTER_API_KEY" -ForegroundColor Red
  Write-Host "Kopiér fra din PC via RDP (Copy/Paste eller shared folder)." -ForegroundColor Yellow
  if (-not (Test-Path ".env.example")) {
    Write-Error ".env mangler — kan ikke fortsætte."
  }
  Copy-Item ".env.example" ".env"
  Write-Host "Oprettet .env fra .env.example — udfyld OPENROUTER_API_KEY og kør scriptet igen." -ForegroundColor Yellow
  exit 1
}

& (Join-Path $PSScriptRoot "vps-install-windows.ps1")

Write-Host ""
Write-Host "==> Shadow Agent kører på http://$(hostname):3000/chat" -ForegroundColor Green
Write-Host "    Eksternt: http://45.65.112.239:3000/chat" -ForegroundColor Green
