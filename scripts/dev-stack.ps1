param(
  [int]$WebPort = 3100
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$logDir = "C:\Users\abhij\.gemini\antigravity\brain\dd2da341-228b-40e1-9a55-83d9054215f9\scratch\logs"
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

# Load root .env into current process environment (empty values remove var so Zod .optional() works cleanly)
Get-Content (Join-Path $root ".env") | ForEach-Object {
  if ($_ -match '^([^#=]+)=(.*)$') {
    $k = $matches[1].Trim()
    $v = $matches[2].Trim()
    if ([string]::IsNullOrEmpty($v)) {
      [Environment]::SetEnvironmentVariable($k, $null, "Process")
    } else {
      [Environment]::SetEnvironmentVariable($k, $v, "Process")
    }
  }
}

$services = @(
  @{ Name = "auth-service"; Dir = "services\auth-service"; Port = "3001" },
  @{ Name = "user-service"; Dir = "services\user-service"; Port = "3002" },
  @{ Name = "content-service"; Dir = "services\content-service"; Port = "3003" },
  @{ Name = "messaging-service"; Dir = "services\messaging-service"; Port = "3004" },
  @{ Name = "search-service"; Dir = "services\search-service"; Port = "3005" },
  @{ Name = "call-service"; Dir = "services\call-service"; Port = "3006" },
  @{ Name = "live-service"; Dir = "services\live-service"; Port = "3007" },
  @{ Name = "watch-service"; Dir = "services\watch-service"; Port = "3008" },
  @{ Name = "game-service"; Dir = "services\game-service"; Port = "3009" },
  @{ Name = "matchmaking-service"; Dir = "services\matchmaking-service"; Port = "3010" },
  @{ Name = "community-service"; Dir = "services\community-service"; Port = "3011" },
  @{ Name = "recommendation-service"; Dir = "services\recommendation-service"; Port = "3012" },
  @{ Name = "trust-admin-service"; Dir = "services\trust-admin-service"; Port = "3013" },
  @{ Name = "api-gateway"; Dir = "apps\api-gateway"; Port = "4000" }
)

$procs = @()
$tsxCli = Join-Path $root "node_modules\tsx\dist\cli.mjs"

try {
  foreach ($svc in $services) {
    [Environment]::SetEnvironmentVariable("PORT", $svc.Port, "Process")
    $workDir = Join-Path $root $svc.Dir
    $outLog = Join-Path $logDir "$($svc.Name).out.log"
    $errLog = Join-Path $logDir "$($svc.Name).err.log"
    $p = Start-Process -FilePath "node" `
      -ArgumentList "`"$tsxCli`" src/index.ts" `
      -WorkingDirectory $workDir `
      -RedirectStandardOutput $outLog `
      -RedirectStandardError $errLog `
      -NoNewWindow `
      -PassThru
    $procs += $p
    Write-Host "Started $($svc.Name) (PID $($p.Id)) on port $($svc.Port)"
  }

  [Environment]::SetEnvironmentVariable("PORT", "$WebPort", "Process")
  Set-Location (Join-Path $root "apps\web")
  Write-Host "Starting @genx/web on http://localhost:$WebPort ..."
  & (Join-Path $root "apps\web\node_modules\.bin\next.cmd") dev -p $WebPort
} finally {
  foreach ($p in $procs) {
    if ($p -and -not $p.HasExited) {
      Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
    }
  }
}
