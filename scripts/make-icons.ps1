Add-Type -AssemblyName System.Drawing

function New-RoundedRectPath([float]$x, [float]$y, [float]$w, [float]$h, [float]$r) {
  $path = New-Object System.Drawing.Drawing2D.GraphicsPath
  $d = $r * 2
  $path.AddArc($x, $y, $d, $d, 180, 90)
  $path.AddArc($x + $w - $d, $y, $d, $d, 270, 90)
  $path.AddArc($x + $w - $d, $y + $h - $d, $d, $d, 0, 90)
  $path.AddArc($x, $y + $h - $d, $d, $d, 90, 90)
  $path.CloseFigure()
  return $path
}

function Draw-Icon([int]$size, [string]$outPath, [bool]$maskable) {
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.Clear([System.Drawing.Color]::Transparent)

  $s = [float]$size
  $bgRect = New-Object System.Drawing.RectangleF(0, 0, $s, $s)
  $bgPath = if ($maskable) { $p = New-Object System.Drawing.Drawing2D.GraphicsPath; $p.AddRectangle($bgRect); $p } else { New-RoundedRectPath 0 0 $s $s ($s * 0.22) }
  $bgBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($bgRect, [System.Drawing.ColorTranslator]::FromHtml('#1B1B4F'), [System.Drawing.ColorTranslator]::FromHtml('#0B1026'), 45)
  $g.FillPath($bgBrush, $bgPath)

  $scale = if ($maskable) { 0.70 } else { 0.84 }
  $cx = $s / 2; $cy = $s / 2
  $glowR = $s * 0.44 * $scale
  $glowRect = New-Object System.Drawing.RectangleF(($cx - $glowR), ($cy - $glowR), ($glowR * 2), ($glowR * 2))
  $glowBrush = New-Object System.Drawing.Drawing2D.LinearGradientBrush($glowRect, [System.Drawing.ColorTranslator]::FromHtml('#8B7CFF'), [System.Drawing.ColorTranslator]::FromHtml('#2E2678'), 55)
  $g.FillEllipse($glowBrush, $glowRect)

  # Crescent moon (gold) via clipped exclusion
  $moonR = $s * 0.255 * $scale
  $moonX = $cx - $s * 0.035 * $scale
  $moonY = $cy - $s * 0.01 * $scale
  $outer = New-Object System.Drawing.Drawing2D.GraphicsPath
  $outer.AddEllipse(($moonX - $moonR), ($moonY - $moonR), ($moonR * 2), ($moonR * 2))
  $inner = New-Object System.Drawing.Drawing2D.GraphicsPath
  $ix = $moonX + $moonR * 0.52; $iy = $moonY - $moonR * 0.28; $ir = $moonR * 0.86
  $inner.AddEllipse(($ix - $ir), ($iy - $ir), ($ir * 2), ($ir * 2))
  $g.SetClip($outer, [System.Drawing.Drawing2D.CombineMode]::Replace)
  $g.SetClip($inner, [System.Drawing.Drawing2D.CombineMode]::Exclude)
  $gold = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#F2B866'))
  $g.FillRectangle($gold, 0, 0, $s, $s)
  $g.ResetClip()

  # Small stars
  $teal = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#5ED3C8'))
  $ivory = New-Object System.Drawing.SolidBrush([System.Drawing.ColorTranslator]::FromHtml('#FFF6DF'))
  function Dot($brush, $fx, $fy, $fr) {
    $r = $s * $fr * $scale
    $x = $cx + $s * $fx * $scale - $r
    $y = $cy + $s * $fy * $scale - $r
    $g.FillEllipse($brush, [float]$x, [float]$y, [float]($r * 2), [float]($r * 2))
  }
  Dot $teal 0.135 -0.13 0.034
  Dot $ivory 0.205 0.015 0.022
  Dot $ivory 0.085 -0.225 0.016

  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $g.Dispose(); $bmp.Dispose()
  Write-Output "wrote $outPath ($size x $size)"
}

$root = Join-Path $env:USERPROFILE 'sapna-studio\icons'
New-Item -ItemType Directory -Force -Path $root | Out-Null
Draw-Icon 192 (Join-Path $root 'icon-192.png') $false
Draw-Icon 512 (Join-Path $root 'icon-512.png') $false
Draw-Icon 512 (Join-Path $root 'icon-maskable-512.png') $true
