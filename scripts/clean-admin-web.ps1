$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$nextPath = Join-Path $root "apps\admin-web\.next"

Write-Host "MyFriendsKids web temizleme basliyor..."

$connections = Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue
if ($connections) {
  $processIds = $connections | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($processId in $processIds) {
    try {
      Stop-Process -Id $processId -Force -ErrorAction Stop
      Write-Host "3000 portundaki surec kapatildi: $processId"
    } catch {
      Write-Host "Surec kapatilamadi: $processId"
    }
  }
}

if (Test-Path $nextPath) {
  Remove-Item -LiteralPath $nextPath -Recurse -Force
  Write-Host ".next klasoru silindi."
} else {
  Write-Host ".next klasoru zaten yok."
}

Write-Host "Temizleme tamam. Sonraki adim: pnpm dev:web"

