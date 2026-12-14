#requires -Version 5.1
<#
.SYNOPSIS
    Apply Miami Sunset to an initialized Menyoo DX12 installation or restore its previous appearance.
.EXAMPLE
    .\Apply-Theme.ps1
.EXAMPLE
    .\Apply-Theme.ps1 -MenyooStuff 'D:\My Runner\menyooStuff' -Restore
#>
[CmdletBinding()]
param(
    [string] $MenyooStuff = (Join-Path $env:LOCALAPPDATA 'VODKA\menyooStuff'),
    [switch] $Restore
)
$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

function Assert-PlainPath([string] $Path) {
    if ((Test-Path -LiteralPath $Path) -and
        ((Get-Item -LiteralPath $Path -Force).Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw "Refusing to change a link or junction at $Path"
    }
}

function Assert-ClosedGame {
    if (Get-Process -Name vodka -ErrorAction SilentlyContinue) {
        throw 'Close the game first. The VODKA launcher can stay open.'
    }
}

function Assert-AppearanceKey([string] $Name, $Value) {
    $allowed = @(
        '^settings\.(modern_ui|Titlebox_Globe|centre_title|centre_options|centre_breaks|category_banners|show_previews)$'
        '^colours\.(gradients|rainbow_mode|thin_line_over_footer|accent_[RGB])$'
        '^colours\.(titlebox|BG|titletext|optiontext|selectedtext|optionbreaks|optioncount|selectionhi)_[RGBA]$'
        '^fonts\.(title|options|selection|breaks|custom_font_path)$'
        '^display\.(menu_scale|aspect_safe_ui|custom_header_path)$'
    )
    if ($Name -notmatch ($allowed -join '|') -or $Value -isnot [string] -or $Value -match '[\r\n]') {
        throw "Unexpected theme entry '$Name'. Only appearance values are permitted."
    }
}

function Get-AssetPath([string] $Base, [string] $Name) {
    if ($Name -cnotmatch '^(Headers\\MiamiSunset\.png|Fonts\\(Outfit-Medium\.ttf|Outfit-OFL\.txt|OFL\.txt)|icons\\[a-zA-Z0-9_-]+\.png)\z') {
        throw "Invalid theme file name '$Name'."
    }
    $path = Join-Path $Base $Name
    Assert-PlainPath (Split-Path -Parent $path)
    Assert-PlainPath $path
    if (Test-Path -LiteralPath $path -PathType Container) { throw "Expected a file at $path" }
    return $path
}

Assert-ClosedGame
$root = (Get-Item -LiteralPath $MenyooStuff -Force).FullName
$ini = Join-Path $root 'menyooConfig.ini'
$backup = Join-Path $root 'MiamiSunset.backup'
$record = Join-Path $backup 'state.json'
$assets = Join-Path $PSScriptRoot 'assets'
$themeFile = Join-Path $PSScriptRoot 'theme.json'
foreach ($path in @($root, $ini, $backup, $record)) { Assert-PlainPath $path }
if (!(Test-Path -LiteralPath $ini -PathType Leaf)) {
    throw 'Launch Menyoo once and close the game so it can create menyooConfig.ini.'
}

# Keep one baseline across repeat installs. Store only the affected settings and original assets.
$active = Test-Path -LiteralPath $record -PathType Leaf
if ($Restore -and !$active) { throw "No active Miami Sunset backup in $root" }
if (!$Restore) {
    Assert-PlainPath $assets
    Assert-PlainPath $themeFile
    $themeHash = (Get-FileHash -LiteralPath $themeFile).Hash
}
$settings = @{}
$files = @()
if ($active) {
    $state = Get-Content -LiteralPath $record -Raw -Encoding UTF8 | ConvertFrom-Json
    if (!$Restore -and $state.themeHash -ne $themeHash) {
        throw 'Restore the previous theme before applying a changed palette.'
    }
    foreach ($item in $state.settings) {
        Assert-AppearanceKey $item.name $item.before
        Assert-AppearanceKey $item.name $item.after
        $settings[$item.name] = $item
    }
    $files = @($state.files)
} else {
    if (Test-Path -LiteralPath $backup) { throw "An incomplete backup already exists at $backup" }
    $theme = Get-Content -LiteralPath $themeFile -Raw -Encoding UTF8 | ConvertFrom-Json
    foreach ($section in $theme.PSObject.Properties) {
        foreach ($key in $section.Value.PSObject.Properties) {
            $name = "$($section.Name).$($key.Name)"
            Assert-AppearanceKey $name $key.Value
            $settings[$name] = [pscustomobject]@{ name = $name; before = ''; after = $key.Value }
        }
    }
    $names = @('Headers\MiamiSunset.png', 'Fonts\Outfit-OFL.txt', 'Fonts\Outfit-Medium.ttf')
    $icons = Join-Path $assets 'icons'
    Assert-PlainPath $icons
    foreach ($icon in Get-ChildItem -LiteralPath $icons -File -Filter '*.png') {
        $names += "icons\$($icon.Name)"
    }
    foreach ($name in $names) {
        $files += [pscustomobject]@{ name = $name; before = ''; after = '' }
    }
}

# Edit only the matching values. Preserve comments, spacing, UTF-8 BOM, and per-line endings.
$raw = [IO.File]::ReadAllBytes($ini)
$bom = $raw.Length -ge 3 -and $raw[0] -eq 239 -and $raw[1] -eq 187 -and $raw[2] -eq 191
$utf8 = [Text.UTF8Encoding]::new($bom, $true)
$text = [IO.File]::ReadAllText($ini, $utf8)
$lines = [regex]::Split($text, '(?<=\n)')
$sectionName = ''
$seen = @{}
for ($n = 0; $n -lt $lines.Length; $n++) {
    $line = $lines[$n]
    if ($line -match '^\s*\[([^\]]+)\]') { $sectionName = $Matches[1].Trim(); continue }
    if ($line -notmatch '^([ \t]*(\w+)[ \t]*=[ \t]*)(.*?)([ \t]*(?:[;#].*)?\r?\n?)\z') { continue }
    $name = "$sectionName.$($Matches[2])"
    if (!$settings.ContainsKey($name)) { continue }
    if ($seen.ContainsKey($name)) { throw "Duplicate INI setting '$name'." }
    $seen[$name] = $true
    $item = $settings[$name]
    $current = $Matches[3]
    if (!$active) { $item.before = $current }
    if ($Restore -and $current -ne $item.after) { continue } # Preserve subsequent user edits.
    $value = if ($Restore) { $item.before } else { $item.after }
    $lines[$n] = $Matches[1] + $value + $Matches[4]
}
if (!$Restore -and $seen.Count -ne $settings.Count) {
    $missing = $settings.Keys | Where-Object { !$seen.ContainsKey($_) } | Select-Object -First 1
    throw "Missing '$missing'. Run Menyoo DX12 v4.3.0 once and exit the game before installing."
}

# Validate the entire file set before changing the installation.
foreach ($file in $files) {
    $dest = Get-AssetPath $root $file.name
    $saved = Get-AssetPath $backup $file.name
    $current = if (Test-Path -LiteralPath $dest) { (Get-FileHash -LiteralPath $dest).Hash } else { '' }
    if (!$active) { $file.before = $current }
    if ($active -and $file.before -and (Get-FileHash -LiteralPath $saved).Hash -ne $file.before) {
        throw "Backup verification failed for $saved"
    }
    if (!$Restore) {
        $source = Get-AssetPath $assets ($file.name.Replace('Outfit-OFL.txt', 'OFL.txt'))
        $hash = (Get-FileHash -LiteralPath $source).Hash
        if ($active -and $file.after -ne $hash) { throw 'Restore the previous theme before updating its files.' }
        $file.after = $hash
    }
}
if (!$active) {
    [void][IO.Directory]::CreateDirectory($backup)
    foreach ($file in $files) {
        if (!$file.before) { continue }
        $saved = Get-AssetPath $backup $file.name
        [void][IO.Directory]::CreateDirectory((Split-Path -Parent $saved))
        [IO.File]::Copy((Join-Path $root $file.name), $saved)
        if ((Get-FileHash -LiteralPath $saved).Hash -ne $file.before) { throw "Backup verification failed for $saved" }
    }
    $state = @{ themeHash = $themeHash; settings = @($settings.Values); files = $files }
    $state | ConvertTo-Json -Depth 4 | Set-Content -LiteralPath $record -Encoding UTF8
}

Assert-ClosedGame
foreach ($file in $files) {
    $dest = Get-AssetPath $root $file.name
    if ($Restore) {
        if (!(Test-Path -LiteralPath $dest) -or (Get-FileHash -LiteralPath $dest).Hash -ne $file.after) { continue }
        if ($file.before) {
            [IO.File]::Copy((Join-Path $backup $file.name), $dest, $true)
        } else {
            Remove-Item -LiteralPath $dest
        }
    } else {
        [void][IO.Directory]::CreateDirectory((Split-Path -Parent $dest))
        $source = Get-AssetPath $assets ($file.name.Replace('Outfit-OFL.txt', 'OFL.txt'))
        [IO.File]::Copy($source, $dest, $true)
        if ((Get-FileHash -LiteralPath $dest).Hash -ne $file.after) { throw "Verification failed for $dest" }
    }
}
if ([IO.File]::ReadAllText($ini, $utf8) -cne $text) { throw 'The INI changed during installation. Close the game and retry.' }
$temp = Join-Path $root ([IO.Path]::GetRandomFileName())
[IO.File]::WriteAllText($temp, ($lines -join ''), $utf8)
[IO.File]::Replace($temp, $ini, [NullString]::Value)
if ($Restore) {
    $archive = 'MiamiSunset.restored-' + (Get-Date -Format 'yyyyMMdd-HHmmss-fff')
    Rename-Item -LiteralPath $backup -NewName $archive
    Write-Output "Previous appearance restored. Backup archived at $(Join-Path $root $archive)"
} else {
    Write-Output "Miami Sunset applied. Original appearance saved at $backup"
}
