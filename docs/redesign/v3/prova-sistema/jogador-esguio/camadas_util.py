"""Ferramentas de máscara (sem scipy): preencher por vizinhança e tapar buracos."""
import numpy as np
from collections import deque

def flood(ok, seeds, viz8=False):
    H, W = ok.shape; m = np.zeros((H, W), bool); q = deque()
    for x, y in seeds:
        if ok[y, x] and not m[y, x]: m[y, x] = True; q.append((x, y))
    d = [(1,0),(-1,0),(0,1),(0,-1)] + ([(1,1),(1,-1),(-1,1),(-1,-1)] if viz8 else [])
    while q:
        x, y = q.popleft()
        for dx, dy in d:
            X, Y = x+dx, y+dy
            if 0 <= X < W and 0 <= Y < H and ok[Y, X] and not m[Y, X]:
                m[Y, X] = True; q.append((X, Y))
    return m

def tapa(m):
    H, W = m.shape
    borda = [(x, 0) for x in range(W)] + [(x, H-1) for x in range(W)] + [(0, y) for y in range(H)] + [(W-1, y) for y in range(H)]
    fora = flood(~m, borda)
    return ~fora
