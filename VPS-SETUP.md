# Shadow Agent — Windows VPS (45.65.112.239)

Gem denne besked til dig selv. Kør det på VPS via **Remote Desktop** efter `git clone`.

---

## Besked til mig selv (copy-paste)

```
SHADOW AGENT — Windows VPS setup
IP: 45.65.112.239
URL når det virker: http://45.65.112.239:3000/chat

=== FØRSTE GANG ===

1) RDP ind på VPS (Administrator)

2) Åbn PowerShell som Administrator og kør:

git clone https://github.com/noname0101-main/Shadow-Agent.git C:\shadow-agent
cd C:\shadow-agent
powershell -ExecutionPolicy Bypass -File .\install-vps.ps1

3) Scriptet opretter .env fra .env.example hvis den mangler.
   Åbn C:\shadow-agent\.env i Notepad og sæt:
   OPENROUTER_API_KEY=sk-or-v1-DIN-NØGLE-HER
   DEFAULT_MODEL=deepseek/deepseek-v4-pro

4) Kør setup igen:

cd C:\shadow-agent
powershell -ExecutionPolicy Bypass -File .\install-vps.ps1

5) Test i browser: http://45.65.112.239:3000/chat

=== OPdater fra GitHub ===

cd C:\shadow-agent
git pull
powershell -ExecutionPolicy Bypass -File .\scripts\update-windows-vps.ps1

=== NYTTIGE KOMMANDOER ===

pm2 list
pm2 logs shadow-agent
pm2 restart shadow-agent
pm2 stop shadow-agent

=== Hvis port 3000 ikke svarer ===

- Tjek firewall: Get-NetFirewallRule -DisplayName "Shadow Agent Web"
- Tjek PM2: pm2 list (skal vise "online")
- Tjek logs: pm2 logs shadow-agent --lines 50
- Genstart: pm2 restart shadow-agent

=== .env minimum på VPS ===

OPENROUTER_API_KEY=sk-or-v1-...
DEFAULT_MODEL=deepseek/deepseek-v4-pro
SHADOW_WORKSPACE=C:\shadow-agent\workspace
MAX_AGENT_STEPS=50
SHADOW_UNRESTRICTED=true
```

---

## Én kommando (efter git clone)

PowerShell **som Administrator** på VPS:

```powershell
git clone https://github.com/noname0101-main/Shadow-Agent.git C:\shadow-agent; cd C:\shadow-agent; powershell -ExecutionPolicy Bypass -File .\install-vps.ps1
```

Er repo allerede klonet:

```powershell
cd C:\shadow-agent; git pull; powershell -ExecutionPolicy Bypass -File .\scripts\update-windows-vps.ps1
```

---

## .env på VPS

Kopiér `.env` fra din PC via RDP, eller rediger `C:\shadow-agent\.env`:

```env
OPENROUTER_API_KEY=sk-or-v1-din-nøgle
DEFAULT_MODEL=deepseek/deepseek-v4-pro
SHADOW_WORKSPACE=C:\shadow-agent\workspace
SHADOW_PROJECT_ROOT=C:\shadow-agent
MAX_AGENT_STEPS=50
COMMAND_TIMEOUT_MS=120000
SHADOW_UNRESTRICTED=true
```

`.env` committes **aldrig** til GitHub — den skal ligge kun på VPS.

---

## Hvad install-scriptet gør

1. Installerer Node.js 22 (winget eller MSI)
2. Aktiverer pnpm + installerer PM2
3. Åbner port **3000** i Windows Firewall
4. Kører `pnpm install` + `pnpm build`
5. Starter web-app med PM2 (`shadow-agent` process)
6. Sætter PM2 til at genstarte appen ved crash

---

## Krav

- Windows Server / Windows 10+ VPS
- Git for Windows ([git-scm.com](https://git-scm.com))
- Administrator-rettigheder (første setup)
- OpenRouter API key
