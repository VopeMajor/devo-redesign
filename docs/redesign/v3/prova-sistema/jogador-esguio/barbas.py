"""Barbas desenhadas à mão na cabeça padrão (a geração some no tamanho do sprite).
Cada linha: (y, x inicial, tons) — 0 contorno, 1 sombra funda, 2 sombra, 3 base, 4 luz; 's' escurece a pele
(o vão entre bigode e queixo); '.' não pinta. A montagem só deixa pintar no rosto (nunca olho, boca ou cabelo).
Vista 2 (direita) é o espelho da 1 (x' = 80 - x) e fica 1 px acima, como os olhos e a boca nessa vista."""
CAVANHAQUE = {
    0: [(41, 38, "..222.."), (43, 38, "1.....1"), (44, 38, "0123210"), (45, 38, ".01210."), (46, 40, "000")],
    1: [(39, 30, "21"), (41, 31, "12"), (42, 32, "1")],   # de lado: dentro do perfil (na ponta vira bico)
}
CHEIA = {
    0: [(42, 34, "034433333334430"),   # massa em 2 tons sólidos (sem grade no miolo)
        (43, 36, "022.....220"),   # só a boca fica aberta no meio
        (44, 37, "023333320"),
        (45, 38, "0122210"),
        (46, 39, "00000")],
    1: [(39, 30, "2"),
        (40, 33, "1223332"),
        (41, 31, "23333221"),
        (42, 32, "123321")],
}
RALA = {   # um tom só (sombra de pelos); a borda de cima é desencontrada
    0: [(42, 38, ".1111."), (44, 35, "11111111111"), (45, 36, "111111111"), (46, 38, "11111")],   # sombra de barba no queixo e buço
    1: [(39, 30, "11"), (40, 33, "1111"), (41, 31, "111111"), (42, 32, "1111")],
}

def espelha(t):
    return [(y - 1, 80 - x - (len(s) - 1), s[::-1]) for y, x, s in t]

def desenho(nome, r):
    base = {'cavanhaque': CAVANHAQUE, 'barba-cheia': CHEIA, 'barba-rala': RALA}[nome]
    if r == 2: return espelha(base[1])
    return base.get(r, [])
