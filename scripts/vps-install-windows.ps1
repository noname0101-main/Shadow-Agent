# Kør på Windows VPS efter filer er uploadet — build + start med PM2
$ErrorActionPreference = "Stop"

$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
if (Test-Path "$Root\..\package.json") {
  $Root = Resolve-Path "$Root\.."
}

Set-Location $Root
Write-Host "==> Shadow Agent install i $Root" -ForegroundColor Cyan

if (-not (Test-Path ".env")) {
  Write-Error ".env mangler i $Root"
}

# Miljø til production
$env:NODE_ENV = "production"
$env:PORT = "3000"
$env:HOSTNAME = "0.0.0.0"
$env:SHADOW_WORKSPACE = Join-Path $Root "workspace"
$env:SHADOW_PROJECT_ROOT = $Root

New-Item -ItemType Directory -Force -Path $env:SHADOW_WORKSPACE | Out-Null

Write-Host "==> pnpm install..." -ForegroundColor Yellow
corepack enable 2>$null
pnpm install --frozen-lockfile

Write-Host "==> pnpm build..." -ForegroundColor Yellow
pnpm build

Write-Host "==> PM2 start..." -ForegroundColor Yellow
$ecosystem = Join-Path $Root "ecosystem.config.cjs"
if (Get-Command pm2 -ErrorAction SilentlyContinue) {
  pm2 delete shadow-agent 2>$null
  pm2 start $ecosystem
  pm2 save
  pm2 list
} else {
  Write-Host "PM2 ikke fundet — starter i forgrunden (test)" -ForegroundColor Yellow
  Set-Location (Join-Path $Root "apps\web")
  pnpm start
}

Write-Host "==> Shadow Agent kører på port 3000" -ForegroundColor Green
