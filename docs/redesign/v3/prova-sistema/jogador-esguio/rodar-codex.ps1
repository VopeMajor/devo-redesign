param([string]$s)
$exe='C:\Users\blake\AppData\Local\OpenAI\Codex\bin\5449c1f0f26f1f98\codex.exe'
$dir="C:\Users\blake\devo-redesign\docs\redesign\v3\prova-sistema\jogador-esguio\$s"
$a=@('exec','--sandbox','workspace-write','--skip-git-repo-check','-C',$dir)
Get-ChildItem $dir -Filter *.png | Where-Object Name -ne 'chibi-jogador.png' | ForEach-Object { $a += '-i'; $a += $_.FullName }
$a += '-'
Get-Content -Raw "$dir\PROMPT.md" | & $exe @a *> "$dir\codex.log"
