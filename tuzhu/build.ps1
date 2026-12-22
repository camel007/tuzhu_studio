# Run in a new PowerShell process. Close Studio before replacing its binaries.
param(
    [ValidateSet('Studio', 'Cad', 'All')][string]$Target = 'Studio',
    [switch]$Install
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$localDir = Join-Path $root '.local'
$builder = Join-Path $localDir 'builder'
$dev = Join-Path $localDir 'cad-dev'
$node = Join-Path $builder 'node_modules\node-win-x64\bin'
$env:PATH = "$node;$builder\node_modules\.bin;$root\node_modules\.bin;$dev\bin;$env:PATH"
$env:PNPM_HOME = "$localDir\pnpm"
$env:electron_config_cache = "$localDir\electron-cache"
$env:CI = 'true'
$env:DO_NOT_TRACK = '1'
$env:VITE_PLUS_TELEMETRY_DISABLED = '1'
$env:RAYON_NUM_THREADS = '3'
$env:GOMAXPROCS = '3'
$env:NODE_OPTIONS = '--max-old-space-size=4200'
$env:CAD_ENGINE_DIR = "$dev\cad\engine"
$env:CAD_CACHE_DIR = "$dev\cad\cache"
$env:CAD_STATE_DIR = "$dev\cad\state"
$env:CAD_UPDATE_CHECK = '0'
$env:CAD_TELEMETRY = '0'
$env:CAD_STUDIO_ENGINE = '1'
$env:CAD_LAUNCHER_DIR = "$dev\bin"
$env:VITE_APP_BASE_NAME = (Get-Content brand\brand.json -Raw | ConvertFrom-Json).name
$env:T3CODE_BRAND_DIR = "$root\brand"
$env:T3CODE_APP_VERSION = '0.1.22'
$env:T3CODE_HOME = "$localDir\build-state"
$env:STUDIO_USAGE_URL = ''

function Invoke-TuzhuBuildStep {
    param([string]$Program)
    & $Program @args
    if ($LASTEXITCODE -ne 0) { throw "Failed ($LASTEXITCODE): $Program $args" }
}

if ($Install) {
    if (!(Test-Path -LiteralPath 'text-to-cad\.git')) {
        Invoke-TuzhuBuildStep git submodule update --init --depth 1 -- text-to-cad
    }
    New-Item -ItemType Directory -Force -Path $builder,"$dev\bin","$dev\tmp","$localDir\electron" | Out-Null
    if (!(Test-Path "$node\node.exe")) {
        Invoke-TuzhuBuildStep npm.cmd install --prefix $builder --no-package-lock --no-save node-win-x64@26.13.1 pnpm@12.14.0
    }
}
$env:STUDIO_TEXT_TO_CAD_VERSION = (Get-Content text-to-cad\VERSION -Raw).Trim()
if ($Target -ne 'Studio') {
    $env:UV_CACHE_DIR = "$dev\cache"
    $env:UV_PYTHON_INSTALL_DIR = "$dev\python"
    $env:UV_PYTHON_BIN_DIR = "$dev\bin"
    $env:UV_PYTHON_NO_REGISTRY = '1'
    $env:UV_NO_MODIFY_PATH = '1'
    $env:UV_LINK_MODE = 'copy'
    $env:npm_config_cache = "$dev\npm-cache"
    Push-Location text-to-cad
    try {
        if ($Install) {
            Invoke-TuzhuBuildStep uv.exe sync --locked --python 3.14 --group fea
            Invoke-TuzhuBuildStep uv.exe pip install --python .venv -r ..\scripts\studio-python-requirements.txt
            Invoke-TuzhuBuildStep uv.exe pip check --python .venv
            Invoke-TuzhuBuildStep npm.cmd ci --no-fund --no-audit
        }
        Invoke-TuzhuBuildStep node.exe scripts/release/sync-version.mjs --check
        Invoke-TuzhuBuildStep npm.cmd run build:packages
        Invoke-TuzhuBuildStep npm.cmd --prefix apps/web run build
        Invoke-TuzhuBuildStep npm.cmd --prefix apps/mcp run build
        # The two outputs of scripts/bundle/cadgen-runtime.sh on hosts without rsync.
        $runtime = 'packages\cad\src\cad_server\_runtime'
        New-Item -ItemType Directory -Force -Path "$runtime\viewer","$runtime\mcp" | Out-Null
        Copy-Item -Path 'apps\web\dist\*' -Destination "$runtime\viewer" -Recurse -Force -Exclude '*.map'
        foreach ($file in 'shell.html','app.js','THIRD_PARTY_LICENSES.txt') {
            Copy-Item -LiteralPath "apps\mcp\dist\$file" -Destination "$runtime\mcp" -Force
        }
    } finally { Pop-Location }
    # A running MCP process uses the plugin directory as its working directory on Windows.
    # Rebuilding the viewer only changes _runtime. Refresh the plugin on install or explicit --refresh.
    if ($Install -or !(Test-Path -LiteralPath 'text-to-cad\tmp\studio-dev\plugins\text-to-cad\codex.mcp.json')) {
        Invoke-TuzhuBuildStep .\text-to-cad\.venv\Scripts\python.exe -B scripts\studio-dev-plugin.py text-to-cad
    }
}

if ($Target -ne 'Cad') {
    if ($Install) {
        Invoke-TuzhuBuildStep npm.cmd install --prefix "$localDir\electron" --no-package-lock --no-save electron@44.10.1 playwright-core@1.66.0
        Invoke-TuzhuBuildStep node.exe -e "require('./.local/electron/node_modules/electron')"
        Invoke-TuzhuBuildStep pnpm.cmd install --filter=@t3tools/desktop... --filter=t3... --filter=@t3tools/web... --filter=@t3tools/scripts... --frozen-lockfile
    }
    Invoke-TuzhuBuildStep .\node_modules\.bin\vp.cmd run build:desktop
    # apps/server/scripts/cli.ts applies development icons after copying the branded web build.
    foreach ($icon in @('favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','icon-192x192.png','icon-512x512.png')) {
        Copy-Item -LiteralPath "brand\$icon" -Destination "apps\server\dist\client\$icon" -Force
    }
}
Invoke-TuzhuBuildStep .\Start-Studio.cmd --check
