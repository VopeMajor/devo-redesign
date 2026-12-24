cd "$(dirname "$0")"
for L in "ur-braco2 fx1 fx2 props tiras hud cortina" "f1 f2 f3 f4 f5" "p1 p2 p3 p4 p5"; do
  N=$(for n in $L; do printf "bq-$n,"; done); powershell -NoProfile -ExecutionPolicy Bypass -Command "& './lote.ps1' -nomes ${N%,}"
  for n in $L; do [ -f gera-bq-$n/folha.png ] || python coleta.py bq-$n; done
done
