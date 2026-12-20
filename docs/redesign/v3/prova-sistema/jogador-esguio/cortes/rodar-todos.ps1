param([string[]]$nomes)
foreach ($n in $nomes) { & "$PSScriptRoot\rodar-corte.ps1" $n }
