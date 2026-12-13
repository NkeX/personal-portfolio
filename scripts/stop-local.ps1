$ErrorActionPreference = 'Stop'
Push-Location (Split-Path $PSScriptRoot -Parent)
try {
    $dockerBin = Join-Path $env:ProgramFiles 'Docker\Docker\resources\bin'
    if (Test-Path $dockerBin) { $env:Path = "$dockerBin;$env:Path" }
    $expected = Join-Path (Get-Location).Path 'node_modules\next\dist\server\lib\start-server.js'
    foreach ($listener in @(Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique)) {
        $proc = Get-CimInstance Win32_Process -Filter "ProcessId=$listener"
        if ($proc.Name -eq 'node.exe' -and $proc.CommandLine.Contains($expected)) {
            Stop-Process -Id $listener -ErrorAction Stop
        }
    }
    # The default stop retains local data for the next start.
    npx.cmd --yes supabase@3.5.0 stop
    if ($LASTEXITCODE) { throw 'Supabase shutdown failed.' }
} finally {
    Pop-Location
}
