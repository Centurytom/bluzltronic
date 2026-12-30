#requires -Version 7.0
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    & .\src\build.cmd
    if ($LASTEXITCODE -ne 0) { throw 'Application build failed' }
    & .\src\build.cmd test
    if ($LASTEXITCODE -ne 0) { throw 'Test build failed' }
    & .\out\Verify.exe
    if ($LASTEXITCODE -ne 0) { throw 'Verification failed' }

    $exe = (Resolve-Path 'out/BLUZLTRONIC.exe').Path
    $version = [Reflection.AssemblyName]::GetAssemblyName($exe).Version.ToString(3)
    $name = "BLUZLTRONIC-Windows-$version.zip"
    $zip = Join-Path $PSScriptRoot "out/$name"
    $exeHash = (Get-FileHash $exe -Algorithm SHA256).Hash.ToLowerInvariant()
    "$exeHash  BLUZLTRONIC.exe" | Set-Content out/SHA256.txt -Encoding ascii

    # Only package the executable, public documentation, screenshots and build inputs.
    $files = [ordered]@{
        'BLUZLTRONIC.exe' = 'out/BLUZLTRONIC.exe'
        'SHA256.txt' = 'out/SHA256.txt'
    }
    foreach ($path in @(
        'README.md', 'README.en.md', 'BUILD.md', 'RELEASE.md', 'package.ps1',
        'screenshots/dashboard.png', 'screenshots/editor.png',
        'screenshots/connection.png', 'screenshots/widget.png',
        'src/app.manifest', 'src/brand.ico', 'src/build.cmd', 'src/theme.xaml',
        'src/LICENSE-Oriel.txt', 'test/Verify.cs', 'test/mock.cjs'
    )) { $files[$path] = $path }
    foreach ($pattern in @('src/*.cs', 'src/assets/*.png')) {
        foreach ($item in (Get-ChildItem -File -Path $pattern | Sort-Object Name)) {
            $relative = [IO.Path]::GetRelativePath($PSScriptRoot, $item.FullName).Replace('\','/')
            $files[$relative] = $relative
        }
    }

    $stream = [IO.File]::Create($zip)
    try {
        $archive = [IO.Compression.ZipArchive]::new($stream, [IO.Compression.ZipArchiveMode]::Create)
        try {
            foreach ($entry in $files.GetEnumerator()) {
                $source = (Resolve-Path -LiteralPath $entry.Value).Path
                [void][IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $source, $entry.Key)
            }
        } finally { $archive.Dispose() }
    } finally { $stream.Dispose() }

    $archive = [IO.Compression.ZipFile]::OpenRead($zip)
    try {
        if ($archive.Entries.Count -ne $files.Count) { throw 'Unexpected entry count' }
        foreach ($entry in $archive.Entries) {
            if (!$files.Contains($entry.FullName) -or $entry.Length -eq 0) {
                throw "Invalid entry $($entry.FullName)"
            }
            $content = $entry.Open()
            try { $actual = (Get-FileHash -InputStream $content -Algorithm SHA256).Hash }
            finally { $content.Dispose() }
            $expected = (Get-FileHash -LiteralPath $files[$entry.FullName] -Algorithm SHA256).Hash
            if ($actual -ne $expected) { throw "Checksum mismatch for $($entry.FullName)" }
        }
        Write-Host "Verified $($archive.Entries.Count) files"
    } finally { $archive.Dispose() }

    $digest = (Get-FileHash $zip -Algorithm SHA256).Hash.ToLowerInvariant()
    "$digest  $name" | Set-Content "$zip.sha256" -Encoding ascii
    Write-Host "EXE SHA256 $exeHash"
    Write-Host "ZIP SHA256 $digest"
    if ($env:GITHUB_OUTPUT) {
        "version=$version" | Add-Content -LiteralPath $env:GITHUB_OUTPUT -Encoding utf8
    }
} finally { Pop-Location }
