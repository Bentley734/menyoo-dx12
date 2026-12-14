#requires -Version 5.1
# Exercise the installer in a disposable mock installation without starting Menyoo.
$ErrorActionPreference = 'Stop'
$source = Split-Path -Parent $PSScriptRoot
$parent = [IO.Path]::GetFullPath([IO.Path]::GetTempPath())
$fixture = Join-Path $parent ('MiamiSunset-test-' + [guid]::NewGuid().ToString('N'))
$runner = Join-Path $fixture 'Mock Runner\menyooStuff'
$apply = Join-Path $fixture 'Apply-Theme.ps1'
$ini = Join-Path $runner 'menyooConfig.ini'
$icon = Join-Path $runner 'icons\player.png'
$font = Join-Path $runner 'Fonts\Outfit-Medium.ttf'
$utf8 = [Text.UTF8Encoding]::new($true)

function Assert-Equal($Actual, $Expected, $Label) {
    if ($Actual -cne $Expected) { throw "Failed: $Label (got '$Actual', expected '$Expected')" }
}

try {
    [void][IO.Directory]::CreateDirectory((Join-Path $runner 'icons'))
    Copy-Item -LiteralPath (Join-Path $source 'Apply-Theme.ps1') -Destination $apply
    $assets = Join-Path $fixture 'assets'
    foreach ($file in 'Headers\MiamiSunset.png','Fonts\Outfit-Medium.ttf','Fonts\OFL.txt','icons\player.png') {
        $path = Join-Path $assets $file
        [void][IO.Directory]::CreateDirectory((Split-Path -Parent $path))
        [IO.File]::WriteAllText($path, 'test package')
    }
    $theme = Join-Path $fixture 'theme.json'
    Copy-Item -LiteralPath (Join-Path $source 'theme.json') -Destination $theme
    $config = Get-Content -LiteralPath $theme -Raw -Encoding UTF8 | ConvertFrom-Json
    $base = "; user settings`r`n[controls]`r`nBG_R = 111`r`n"
    foreach ($section in $config.PSObject.Properties) {
        $base += "[$($section.Name)]`r`n"
        foreach ($key in $section.Value.PSObject.Properties) {
            $base += "  $($key.Name) = 40  ; keep comment`r`n"
        }
    }
    $base = $base.Replace('custom_header_path = 40  ; keep comment','custom_header_path = ')
    $base += "[general]`nopen_key = F4"
    [IO.File]::WriteAllText($ini, $base, $utf8)
    [IO.File]::WriteAllText($icon, 'my icon')
    $before = (Get-FileHash -LiteralPath $ini).Hash
    & $apply -MenyooStuff $runner
    $installed = [IO.File]::ReadAllText($ini)
    Assert-Equal $installed.Contains("  BG_R = $($config.colours.BG_R)  ; keep comment") $true 'palette'
    Assert-Equal $installed.Contains('custom_header_path = MiamiSunset.png') $true 'empty value'
    Assert-Equal $installed.Contains('BG_R = 111') $true 'untargeted section'
    Assert-Equal ([IO.File]::ReadAllText($icon)) 'test package' 'installed asset'
    & $apply -MenyooStuff $runner
    & $apply -MenyooStuff $runner -Restore
    Assert-Equal (Get-FileHash -LiteralPath $ini).Hash $before 'byte-for-byte INI round trip'
    Assert-Equal ([IO.File]::ReadAllText($icon)) 'my icon' 'previous icon'
    Assert-Equal (Test-Path -LiteralPath $font) $false 'new font removed'

    & $apply -MenyooStuff $runner
    [IO.File]::WriteAllText($font, 'new font')
    [IO.File]::WriteAllText($ini, $installed.Replace('F4','F1').Replace('MiamiSunset.png','Personal.png'), $utf8)
    Rename-Item -LiteralPath $theme -NewName 'theme.json.off'
    Rename-Item -LiteralPath $assets -NewName 'assets.off'
    & $apply -MenyooStuff $runner -Restore
    Assert-Equal ([IO.File]::ReadAllText($font)) 'new font' 'user-replaced asset'
    Assert-Equal ([IO.File]::ReadAllText($ini)) ($base.Replace('F4','F1').Replace('custom_header_path = ','custom_header_path = Personal.png')) 'user edits'
    Write-Output 'Miami Sunset tests passed.'
} finally {
    $target = [IO.Path]::GetFullPath($fixture)
    if ([IO.Path]::GetDirectoryName($target) -eq $parent.TrimEnd('\') -and
        [IO.Path]::GetFileName($target) -match '^MiamiSunset-test-[0-9a-f]{32}$' -and
        (Test-Path -LiteralPath $target)) {
        Remove-Item -LiteralPath $target -Recurse -Force
    }
}
