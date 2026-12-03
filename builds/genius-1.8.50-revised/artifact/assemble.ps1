$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$out = Join-Path (Split-Path -Parent $root) 'Genius-Windows-Update-1.8.50-revised.zip'
$parts = Get-ChildItem -LiteralPath $root -Filter '*.part*' | Sort-Object Name
$stream = [System.IO.File]::Create($out)
try {
  foreach ($part in $parts) {
    $bytes = [System.IO.File]::ReadAllBytes($part.FullName)
    $stream.Write($bytes, 0, $bytes.Length)
  }
} finally {
  $stream.Dispose()
}
$actual = (Get-FileHash -Algorithm SHA256 -LiteralPath $out).Hash.ToLowerInvariant()
if ($actual -ne '3dad4d39a8222a35319ac23db3a511869cca07284da2e22addcf5b3d43c99f81') { throw "SHA-256 mismatch: $actual" }
Write-Host "Готово: $out"
Write-Host "SHA-256: $actual"
