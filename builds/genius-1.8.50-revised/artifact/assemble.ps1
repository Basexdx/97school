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
if ($actual -ne '1f62e1f12445447a916922020622cd08777514d58bf405981edde09a153fa096') { throw "SHA-256 mismatch: $actual" }
Write-Host "Готово: $out"
Write-Host "SHA-256: $actual"
