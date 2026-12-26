$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
foreach ($file in @('index.html', 'styles.css', 'news.js', 'bio-cv.html', 'NEWS.md')) {
    Copy-Item -LiteralPath (Join-Path $PSScriptRoot $file) -Destination (Join-Path $projectRoot $file) -Force
}
Copy-Item -LiteralPath (Join-Path $PSScriptRoot 'news.test.cjs') -Destination (Join-Path $projectRoot 'tests/news.test.cjs') -Force
Write-Output 'Restored the exact files saved before the homepage cleanup.'
