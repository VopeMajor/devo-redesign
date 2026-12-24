param([string[]]$nomes)
$r=Join-Path $PSScriptRoot 'rodar.ps1'; $j=@()
foreach($n in $nomes){ $j+=Start-Job -ScriptBlock { param($r,$n) & $r $n | Out-Null } -ArgumentList $r,$n; Start-Sleep 2 }
$j | Wait-Job -Timeout 540 | Out-Null; $j | Remove-Job -Force
foreach($n in $nomes){ "$n " + (Test-Path (Join-Path $PSScriptRoot "gera-$n\folha.png")) }
