<#
.SYNOPSIS
    Builds the OmniStudio Component Registry for your Salesforce repository.

.DESCRIPTION
    Scans all OmniStudio metadata files (OmniScripts, Integration Procedures,
    DataRaptors, FlexCards), extracts dependencies, detects orphans and circular
    dependencies, and writes the registry JSON to .kiro/cache/omnistudio-registry.json.

.PARAMETER RepoPath
    Path to your Salesforce repository root.
    Defaults to the current directory.

.PARAMETER OutputPath
    Custom output path for the registry JSON file.
    Defaults to .kiro/cache/omnistudio-registry.json relative to RepoPath.

.EXAMPLE
    .\scripts\build-omnistudio-registry.ps1

.EXAMPLE
    .\scripts\build-omnistudio-registry.ps1 -RepoPath "C:\repos\my-sf-project"

.NOTES
    Requirements: Node.js >= 18, npm dependencies installed (npm install)
#>

[CmdletBinding()]
param(
    [Parameter(Position = 0)]
    [string]$RepoPath = (Get-Location).Path,

    [Parameter()]
    [string]$OutputPath
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$RepoPath = Resolve-Path -Path $RepoPath -ErrorAction Stop | Select-Object -ExpandProperty Path
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ProjectRoot = Split-Path -Parent $ScriptDir

Write-Host "OmniStudio Registry Builder" -ForegroundColor Cyan
Write-Host "===========================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
$nodeVersion = $null
try {
    $nodeVersion = & node --version 2>&1
} catch {
    Write-Error "Node.js is not installed or not in PATH. Please install Node.js >= 18."
    exit 1
}

$versionMatch = [regex]::Match($nodeVersion, "v(\d+)")
if ($versionMatch.Success) {
    $majorVersion = [int]$versionMatch.Groups[1].Value
    if ($majorVersion -lt 18) {
        Write-Error "Node.js >= 18 is required. Found: $nodeVersion"
        exit 1
    }
}

Write-Host "  Node.js:    $nodeVersion" -ForegroundColor DarkGray

# Check node_modules
$nodeModulesPath = Join-Path $ProjectRoot "node_modules"
if (-not (Test-Path $nodeModulesPath)) {
    Write-Host "  Installing dependencies..." -ForegroundColor Yellow
    Push-Location $ProjectRoot
    try {
        & npm install 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Error "Failed to install npm dependencies. Run 'npm install' manually."
            exit 1
        }
    } finally {
        Pop-Location
    }
}

# Build CLI arguments
$cliArgs = @("--repo-path", $RepoPath)
if ($OutputPath) {
    $resolvedOutput = $ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($OutputPath)
    $cliArgs += @("--output", $resolvedOutput)
}

# Run the scanner
$compiledEntry = Join-Path $ProjectRoot "dist\omnistudio\cli\build-registry.js"
$sourceEntry = Join-Path $ProjectRoot "src\omnistudio\cli\build-registry.ts"

Write-Host "  Repository: $RepoPath" -ForegroundColor DarkGray
Write-Host ""

if (Test-Path $compiledEntry) {
    Write-Host "Using compiled build..." -ForegroundColor DarkGray
    & node $compiledEntry @cliArgs
} else {
    Write-Host "Using tsx (TypeScript)..." -ForegroundColor DarkGray
    & npx --yes tsx $sourceEntry @cliArgs
}

$exitCode = $LASTEXITCODE
if ($exitCode -eq 0) {
    Write-Host ""
    Write-Host "Registry build completed successfully." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "Registry build FAILED." -ForegroundColor Red
}

exit $exitCode
