# Kør DIREKTE på Windows VPS (RDP) — opdater efter git pull eller ny zip
$ErrorActionPreference = "Stop"

$projectRoot = if ($PSScriptRoot) {
  Resolve-Path (Join-Path $PSScriptRoot "..")
} else {
  Resolve-Path "C:\shadow-agent"
}

Set-Location $projectRoot
Write-Host "==> Shadow Agent update i $projectRoot" -ForegroundColor Cyan

if (Test-Path ".git") {
  Write-Host "==> git pull..." -ForegroundColor Yellow
  git pull
}

if (-not (Test-Path ".env")) {
  Write-Error ".env mangler — kopiér den via RDP fra din PC."
}

& (Join-Path $PSScriptRoot "vps-install-windows.ps1")

Write-Host "==> Opdateret! http://45.65.112.239:3000/chat" -ForegroundColor Green
