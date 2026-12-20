"""Recorta uma folha de bonecos em pixel (fundo liso) em quadros separados.

Tira o fundo pela cor das bordas (preenchimento a partir das bordas), acha cada figura pelas colunas vazias
e salva cada uma com a mesma altura de quadro e o pé na mesma linha.

Uso:
  python -I sprites.py folha.png pasta prefixo --linhas 1 --nomes frente,esq,dir,costas --altura 220
"""
from __future__ import annotations

import argparse
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image


def mascara_fundo(rgb: np.ndarray, tol: float) -> np.ndarray:
    h, w, _ = rgb.shape
    bordas = np.concatenate([rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]).astype(np.float32)
    cor = np.median(bordas, axis=0)
    dist = np.sqrt(((rgb.astype(np.float32) - cor) ** 2).sum(-1))
    perto = dist <= tol
    fundo = np.zeros((h, w), bool)
    fila = deque([(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)])
    while fila:
        y, x = fila.popleft()
        if fundo[y, x] or not perto[y, x]:
            continue
        fundo[y, x] = True
        if y > 0 and not fundo[y - 1, x]: fila.append((y - 1, x))
        if y < h - 1 and not fundo[y + 1, x]: fila.append((y + 1, x))
        if x > 0 and not fundo[y, x - 1]: fila.append((y, x - 1))
        if x < w - 1 and not fundo[y, x + 1]: fila.append((y, x + 1))
    return fundo


def blocos(cheio: np.ndarray, minimo: int) -> list[tuple[int, int]]:
    out, ini = [], None
    for i, v in enumerate(cheio):
        if v and ini is None:
            ini = i
        if not v and ini is not None:
            if i - ini >= minimo:
                out.append((ini, i))
            ini = None
    if ini is not None and len(cheio) - ini >= minimo:
        out.append((ini, len(cheio)))
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("folha"); ap.add_argument("pasta"); ap.add_argument("prefixo")
    ap.add_argument("--linhas", type=int, default=1)
    ap.add_argument("--nomes", default="")
    ap.add_argument("--altura", type=int, default=220, help="altura do quadro final em px")
    ap.add_argument("--tol", type=float, default=26)
    a = ap.parse_args()
    im = Image.open(a.folha).convert("RGB")
    rgb = np.array(im)
    fundo = mascara_fundo(rgb, a.tol)
    alfa = np.where(fundo, 0, 255).astype(np.uint8)
    h, w = alfa.shape
    rgba = Image.fromarray(np.dstack([rgb, alfa]), "RGBA")
    fig = alfa > 0
    # linhas da folha
    faixas = blocos(fig.any(1), 20) if a.linhas > 1 else [(0, h)]
    if a.linhas > 1 and len(faixas) != a.linhas:
        faixas = [(round(i * h / a.linhas), round((i + 1) * h / a.linhas)) for i in range(a.linhas)]
    figuras = []
    for (y0, y1) in faixas:
        cols = blocos(fig[y0:y1].any(0), 20)
        for (x0, x1) in cols:
            sub = fig[y0:y1, x0:x1]
            ys = np.where(sub.any(1))[0]
            figuras.append((x0, y0 + ys[0], x1, y0 + ys[-1] + 1))
    nomes = [n for n in a.nomes.split(",") if n] or [str(i) for i in range(len(figuras))]
    alt_max = max(b[3] - b[1] for b in figuras)
    larg_max = max(b[2] - b[0] for b in figuras)
    k = a.altura / alt_max
    W, H = round(larg_max * k) + 4, a.altura + 2
    pasta = Path(a.pasta); pasta.mkdir(parents=True, exist_ok=True)
    for nome, (x0, y0, x1, y1) in zip(nomes, figuras):
        c = rgba.crop((x0, y0, x1, y1))
        c = c.resize((max(1, round(c.width * k)), max(1, round(c.height * k))), Image.LANCZOS)
        q = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        q.paste(c, ((W - c.width) // 2, H - 1 - c.height), c)
        q.save(pasta / f"{a.prefixo}-{nome}.webp", "WEBP", quality=92, method=6)
    print(f"{len(figuras)} figuras ({', '.join(nomes[:len(figuras)])}), quadro {W}x{H}")


if __name__ == "__main__":
    main()
