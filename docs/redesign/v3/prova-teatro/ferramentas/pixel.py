"""Transforma uma imagem "em estilo pixel" gerada por IA em pixel art de verdade.

1. Descobre o tamanho do pixel da imagem (o lado do quadradinho) e o deslocamento da grade.
2. Reduz para a resolução nativa (cada bloco vira um pixel, pela cor mais comum do bloco).
3. Reduz a paleta (sem pontilhado).
4. Opcional: tira o fundo liso (cinza ou cor sólida) a partir das bordas.

Uso:
  python -I pixel.py entrada.png saida.png [--cores 40] [--fundo] [--px N] [--escala 1]
"""
from __future__ import annotations

import argparse
from collections import deque

import numpy as np
from PIL import Image


def erro_grade(a: np.ndarray, s: int, ox: int, oy: int) -> float:
    h, w, _ = a.shape
    b = a[oy:oy + (h - oy) // s * s, ox:ox + (w - ox) // s * s]
    hh, ww = b.shape[0] // s, b.shape[1] // s
    blocos = b.reshape(hh, s, ww, s, 3).astype(np.float32)
    med = np.median(blocos, axis=(1, 3), keepdims=True)
    return float(np.mean(np.abs(blocos - med)))


def _fase(sinal: np.ndarray, faixa) -> tuple[int, int]:
    tot = sinal.sum() + 1e-6
    melhor = None
    for s in faixa:
        fases = np.array([sinal[k::s].sum() for k in range(s)])
        k = int(fases.argmax())
        nota = fases[k] / tot * s
        if melhor is None or nota > melhor[0] * 1.03:
            melhor = (nota, s, k)
    return melhor[1], melhor[2]


def achar_grade(a: np.ndarray, faixa=range(2, 17)) -> tuple[int, int, int]:
    f = a.astype(np.float32).mean(-1)
    gx = np.abs(np.diff(f, axis=1))
    gy = np.abs(np.diff(f, axis=0))
    sx = (gx > 18).sum(0).astype(np.float32)
    sy = (gy > 18).sum(1).astype(np.float32)
    s1, kx = _fase(sx, faixa)
    s2, ky = _fase(sy, faixa)
    s = s1 if sx.sum() >= sy.sum() else s2
    if s1 != s2:
        _, kx = _fase(sx, [s]); _, ky = _fase(sy, [s])
    # a borda fica entre a coluna k e k+1: a grade começa em k+1
    return s, (kx + 1) % s, (ky + 1) % s


def reduzir(a: np.ndarray, s: int, ox: int, oy: int) -> np.ndarray:
    h, w, _ = a.shape
    b = a[oy:oy + (h - oy) // s * s, ox:ox + (w - ox) // s * s]
    hh, ww = b.shape[0] // s, b.shape[1] // s
    blocos = b.reshape(hh, s, ww, s, 3)
    # mediana do miolo do bloco (evita as bordas borradas entre pixels)
    m = max(1, s // 4)
    miolo = blocos[:, m:s - m or s, :, m:s - m or s, :]
    return np.median(miolo, axis=(1, 3)).astype(np.uint8)


def tirar_fundo(rgb: np.ndarray, tol: float = 22.0) -> np.ndarray:
    h, w, _ = rgb.shape
    bordas = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]).astype(np.float32)
    cor = np.median(bordas, axis=0)
    dist = np.sqrt(((rgb.astype(np.float32) - cor) ** 2).sum(-1))
    fundo = np.zeros((h, w), bool)
    fila = deque()
    for y in range(h):
        for x in (0, w - 1):
            fila.append((y, x))
    for x in range(w):
        for y in (0, h - 1):
            fila.append((y, x))
    while fila:
        y, x = fila.popleft()
        if fundo[y, x] or dist[y, x] > tol:
            continue
        fundo[y, x] = True
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not fundo[ny, nx]:
                fila.append((ny, nx))
    alfa = np.where(fundo, 0, 255).astype(np.uint8)
    return np.dstack([rgb, alfa])


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("entrada")
    ap.add_argument("saida")
    ap.add_argument("--cores", type=int, default=40)
    ap.add_argument("--fundo", action="store_true")
    ap.add_argument("--tol", type=float, default=22.0)
    ap.add_argument("--px", type=int, default=0, help="força o tamanho do pixel")
    ap.add_argument("--escala", type=int, default=1, help="amplia o resultado (vizinho mais próximo)")
    a_ = ap.parse_args()

    a = np.array(Image.open(a_.entrada).convert("RGB"))
    if a_.px:
        s = a_.px
        melhor = min(((erro_grade(a, s, ox, oy), ox, oy) for ox in range(s) for oy in range(s)))
        ox, oy = melhor[1], melhor[2]
    else:
        s, ox, oy = achar_grade(a)
    peq = reduzir(a, s, ox, oy)
    q = Image.fromarray(peq).quantize(colors=a_.cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    rgb = np.array(q.convert("RGB"))
    out = Image.fromarray(tirar_fundo(rgb, a_.tol), "RGBA") if a_.fundo else Image.fromarray(rgb)
    if a_.escala > 1:
        out = out.resize((out.width * a_.escala, out.height * a_.escala), Image.NEAREST)
    out.save(a_.saida)
    print(f"pixel={s} desloc=({ox},{oy}) nativo={peq.shape[1]}x{peq.shape[0]} -> {a_.saida}")


if __name__ == "__main__":
    main()
