# Kør på Windows VPS (første gang) — Node.js, pnpm, PM2, firewall
#Requires -RunAsAdministrator
$ErrorActionPreference = "Stop"

Write-Host "==> Shadow Agent Windows VPS bootstrap" -ForegroundColor Cyan

$remoteDir = "C:\shadow-agent"
New-Item -ItemType Directory -Force -Path $remoteDir | Out-Null

# Node.js 22 LTS
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installerer Node.js..." -ForegroundColor Yellow
  if (Get-Command winget -ErrorAction SilentlyContinue) {
    winget install OpenJS.NodeJS.LTS --accept-package-agreements --accept-source-agreements
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" +
      [System.Environment]::GetEnvironmentVariable("Path", "User")
  } else {
    $nodeMsi = "$env:TEMP\node-install.msi"
    Invoke-WebRequest -Uri "https://nodejs.org/dist/v22.22.0/node-v22.22.0-x64.msi" -OutFile $nodeMsi
    Start-Process msiexec.exe -ArgumentList "/i", $nodeMsi, "/qn" -Wait
    Remove-Item $nodeMsi -Force -ErrorAction SilentlyContinue
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine")
  }
}

$nodeVersion = (node -v)
Write-Host "Node: $nodeVersion" -ForegroundColor Green

# pnpm + pm2
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installerer pnpm..." -ForegroundColor Yellow
  corepack enable
  corepack prepare pnpm@10.33.0 --activate
}

if (-not (Get-Command pm2 -ErrorAction SilentlyContinue)) {
  Write-Host "==> Installerer PM2..." -ForegroundColor Yellow
  npm install -g pm2
}

# Firewall port 3000
Write-Host "==> Åbner port 3000 i firewall..." -ForegroundColor Yellow
$ruleName = "Shadow Agent Web"
$existing = Get-NetFirewallRule -DisplayName $ruleName -ErrorAction SilentlyContinue
if (-not $existing) {
  New-NetFirewallRule -DisplayName $ruleName `
    -Direction Inbound `
    -LocalPort 3000 `
    -Protocol TCP `
    -Action Allow `
    -Profile Any | Out-Null
}

# OpenSSH Server (hvis ikke installeret — valgfrit)
$sshCapability = Get-WindowsCapability -Online | Where-Object Name -like "OpenSSH.Server*"
if ($sshCapability -and $sshCapability.State -ne "Installed") {
  Write-Host "==> Installerer OpenSSH Server..." -ForegroundColor Yellow
  Add-WindowsCapability -Online -Name OpenSSH.Server~~~~0.0.1.0 | Out-Null
  Start-Service sshd
  Set-Service -Name sshd -StartupType Automatic
}

Write-Host "==> Bootstrap færdig. Kør deploy fra din PC: pnpm deploy:vps" -ForegroundColor Green
