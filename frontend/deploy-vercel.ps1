# Deploy frontend to Vercel
param(
    [Parameter(Mandatory = $true)]
    [string]$ApiUrl
)

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$env:VITE_API_URL = $ApiUrl
Write-Host "Deploying to Vercel (API: $ApiUrl)..." -ForegroundColor Cyan
vercel deploy --prod --yes --env "VITE_API_URL=$ApiUrl"
