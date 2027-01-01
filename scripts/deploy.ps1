# deploy.ps1 — push the current build to production and purge the edge cache.
#
# The site moved from Vercel to Cloudflare on 2027-01-01 after Vercel suspended
# it twice (402 DEPLOYMENT_DISABLED). It is now a static export served by the
# Worker "verifiedthai" (see wrangler.jsonc). `git push` does not deploy; this
# script does, and weekly_update.ps1 / monthly_rescrape.ps1 call it.
#
# It also purges Cloudflare, which is not optional: cache rules hold HTML at
# the edge for 1 day (7 days for /place/ pages), so a data refresh would
# otherwise sit invisible behind a stale cache long after it deployed.
#
# SETUP — put these in <repo>/.env.local (gitignored, never committed):
#   CLOUDFLARE_API_TOKEN=...    needs Zone:Cache Purge on verifiedthai.com
#   CLOUDFLARE_ZONE_ID=f2606936ec119d85ce793e261ed0fbbb
#   TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID   (already there — see notify.ps1)
#
# The upload uses a wrangler login, not a token. It is kept apart from this PC's
# default wrangler account. If it ever expires, log in again (Chrome, as the
# account that owns verifiedthai.com) from a folder without a .env.local:
#   $env:XDG_CONFIG_HOME = "C:\Users\yunmin\.cloudflare-yunmindoneit"
#   npx wrangler login
#
# Usage:
#   powershell -File scripts\deploy.ps1            # standalone: reports to Telegram
#   powershell -File scripts\deploy.ps1 -Quiet     # called by a scheduler, which reports

param([switch]$Quiet)

$ErrorActionPreference = "Continue"
$ROOT = "C:\Users\yunmin\Desktop\siamverified"
$LOG = "C:\dbd-scraper\deploy.log"

. "$ROOT\scripts\notify.ps1"

function Log($msg) {
  $line = "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $msg"
  Write-Host $line
  Add-Content -Path $LOG -Value $line -Encoding UTF8
}

$conf = Read-EnvLocal -Root $ROOT
$problems = @()
$notes = @()

Log "============================================================"
Log "DEPLOY START"

# Step 1: build. postbuild-static.mjs fails the build over Cloudflare's limits.
Log "Step 1: npm run build"
$deployOk = $false
$prodUrl = "https://verifiedthai.com"
$WRANGLER_HOME = "C:\Users\yunmin\.cloudflare-yunmindoneit"
Push-Location $ROOT
try {
  $out = & npm run build 2>&1
  $buildOk = $LASTEXITCODE -eq 0
  foreach ($line in ($out | Select-Object -Last 15)) { Log "  $line" }
} catch {
  Log "  BUILD ERROR: $_"
  $buildOk = $false
} finally {
  Pop-Location
}

# Step 2: upload. Run from outside the repo: wrangler reads .env.local in the
# current folder, and the cache-purge token there would override the login.
if ($buildOk) {
  Log "Step 2: wrangler deploy"
  $oldXdg = $env:XDG_CONFIG_HOME
  $env:XDG_CONFIG_HOME = $WRANGLER_HOME
  Push-Location $WRANGLER_HOME
  try {
    $out = & npx --yes wrangler@4 deploy --config "$ROOT\wrangler.jsonc" 2>&1
    $deployOk = $LASTEXITCODE -eq 0
    foreach ($line in ($out | Select-Object -Last 15)) { Log "  $line" }
  } catch {
    Log "  DEPLOY ERROR: $_"
  } finally {
    Pop-Location
    $env:XDG_CONFIG_HOME = $oldXdg
  }
}

if (-not $deployOk) {
  Log "! Deploy failed - skipping cache purge so the last good version keeps serving."
  $problems += "build or upload failed - the live site is unchanged (last good build still serving)"
  if (-not $Quiet) {
    $notified = Send-RunSummary -Title "Deploy" -Problems $problems -LogPath $LOG -Conf $conf -Root $ROOT
    Log $(if ($notified) { "OK Telegram alert sent." } else { "X Telegram alert NOT sent - check TELEGRAM_* in .env.local." })
  }
  exit 1
}
Log "OK Deployed."
if ($prodUrl) { $notes += "live: $prodUrl" }

# Step 3: purge Cloudflare so the refreshed data is actually visible
$cfToken = $conf["CLOUDFLARE_API_TOKEN"]
$cfZone  = $conf["CLOUDFLARE_ZONE_ID"]
if (-not $cfToken -or -not $cfZone) {
  Log "! CLOUDFLARE_API_TOKEN / CLOUDFLARE_ZONE_ID missing - edge cache NOT purged."
  Log "  New data stays hidden behind the edge cache for up to 7 days. See header."
  $problems += "deployed, but CLOUDFLARE_API_TOKEN/ZONE_ID missing - the edge cache was not purged, so the new build stays hidden for up to 7 days"
} else {
  Log "Step 3: purge Cloudflare cache"
  try {
    $resp = Invoke-RestMethod -Method Post -TimeoutSec 60 `
      -Uri "https://api.cloudflare.com/client/v4/zones/$cfZone/purge_cache" `
      -Headers @{ Authorization = "Bearer $cfToken" } `
      -ContentType "application/json" -Body '{"purge_everything":true}'
    if ($resp.success) {
      Log "OK Cache purged."
    } else {
      $err = ($resp.errors | ConvertTo-Json -Compress)
      Log "! Purge rejected: $err"
      $problems += "deployed, but the Cloudflare purge was rejected ($err) - the new build stays hidden behind the edge cache"
    }
  } catch {
    Log "  PURGE ERROR: $_"
    $problems += "deployed, but the Cloudflare purge threw ($_) - the new build stays hidden behind the edge cache"
  }
}

Log "DEPLOY DONE"

# When a scheduler invoked this, it owns the one-message-per-run rule.
if (-not $Quiet) {
  $notified = Send-RunSummary -Title "Deploy" -Problems $problems -Notes $notes -LogPath $LOG -Conf $conf -Root $ROOT
  Log $(if ($notified) { "OK Telegram summary sent." } else { "X Telegram summary NOT sent - check TELEGRAM_* in .env.local." })
}
if ($problems.Count -gt 0) { exit 2 }
exit 0
