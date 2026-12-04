$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $dockerBin = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
    if (Test-Path $dockerBin) { $env:Path = "$dockerBin;$env:Path" }
    if (!(Get-Process 'Docker Desktop' -ErrorAction SilentlyContinue)) {
        Start-Process (Join-Path $env:ProgramFiles 'Docker\Docker\Docker Desktop.exe') -WindowStyle Hidden
    }
    $ready = $false
    foreach ($attempt in 1..90) {
        & docker.exe info --format '{{.OSType}}' *> $null
        if ($LASTEXITCODE -eq 0) { $ready = $true; break }
        Start-Sleep 2
    }
    if (!$ready) { throw 'Docker engine did not start.' }
    npx.cmd --yes supabase@3.5.0 start 1>$null
    if ($LASTEXITCODE) { throw 'Supabase startup failed.' }
    $listener = Get-NetTCPConnection -State Listen -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -First 1
    if ($listener) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$($listener.OwningProcess)"
        $expected = Join-Path (Get-Location).Path 'node_modules\next\dist\server\lib\start-server.js'
        if ($proc.Name -eq 'node.exe' -and $proc.CommandLine.Contains($expected)) { Write-Host 'Already running: http://localhost:3000'; return }
        throw 'Port 3000 is used by another application.'
    }
    npm.cmd run dev -- --hostname 127.0.0.1 --port 3000
} finally {
    Pop-Location
}
