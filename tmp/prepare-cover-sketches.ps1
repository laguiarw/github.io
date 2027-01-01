$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$workspace = 'C:\Users\laguia\Dropbox\Website\LA\github.io'
$items = Get-Content (Join-Path $workspace 'tmp/cover-sketch-manifest.json') -Raw | ConvertFrom-Json
$sheet = [System.Drawing.Bitmap]::new(1100, 660)
$canvas = [System.Drawing.Graphics]::FromImage($sheet)
$canvas.Clear([System.Drawing.Color]::White)
$canvas.InterpolationMode = 'HighQualityBicubic'
$font = [System.Drawing.Font]::new('Arial', 11)
$index = 0
foreach ($item in $items) {
    $sourcePath = ($item.source -split ' as ')[-1]
    $source = [System.Drawing.Image]::FromFile($sourcePath)
    $height = 384
    $width = [int][Math]::Round($source.Width * $height / $source.Height)
    $small = [System.Drawing.Bitmap]::new($width, $height)
    $graphics = [System.Drawing.Graphics]::FromImage($small)
    $graphics.InterpolationMode = 'HighQualityBicubic'
    $graphics.DrawImage($source, 0, 0, $width, $height)
    $destination = Join-Path $workspace ('assets/' + $item.name + '_cover-sketch.jpg')
    $small.Save($destination, [System.Drawing.Imaging.ImageFormat]::Jpeg)
    $x = ($index % 5) * 220
    $y = [int][Math]::Floor($index / 5) * 330
    $previewHeight = 280
    $previewWidth = [int][Math]::Round($width * $previewHeight / $height)
    $canvas.DrawImage($small, [int]($x + (220 - $previewWidth) / 2), $y + 10, $previewWidth, $previewHeight)
    $canvas.DrawString($item.name, $font, [System.Drawing.Brushes]::Black, $x + 10, $y + 300)
    $graphics.Dispose()
    $small.Dispose()
    $source.Dispose()
    $index++
}
$sheet.Save((Join-Path $workspace 'tmp/journal-cover-sketches-preview.jpg'), [System.Drawing.Imaging.ImageFormat]::Jpeg)
$font.Dispose()
$canvas.Dispose()
$sheet.Dispose()
Write-Output "Prepared $index cover sketches."
