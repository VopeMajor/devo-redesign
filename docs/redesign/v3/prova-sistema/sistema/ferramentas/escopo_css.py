"""Prende o CSS de uma tela à própria tela: escopo_css.py telas/status.css status
Cada seletor ganha ':where(.t-<tela>) ' na frente (especificidade igual, então a ordem das regras não muda).
Seletores que já citam .t-<tela>, 'body...' e '#ornDefs' ficam como estão; 'html[...] x' vira 'html[...] :where(.t-<tela>) x'."""
import re, sys
arq, tela = sys.argv[1], sys.argv[2]
P, T = f':where(.t-{tela})', f'.t-{tela}'
def split(sel):
    d = 0; cur = ''; out = []
    for ch in sel:
        if ch in '([': d += 1
        if ch in ')]': d -= 1
        if ch == ',' and d == 0: out.append(cur); cur = ''
        else: cur += ch
    return out + [cur]
def pref(sel):
    coms = ''.join(re.findall(r'/\*.*?\*/\s*', sel, re.S)); sel = re.sub(r'/\*.*?\*/', '', sel, flags=re.S)
    lead = sel[:len(sel) - len(sel.lstrip())]; out = []
    for s in split(sel.strip()):
        st = s.strip()
        if T in st or P in st or st.startswith('body') or st.startswith('#ornDefs') or re.fullmatch(r'(html|:root)(\[[^\]]*\])*', st): out.append(st); continue
        m = re.match(r'(html(?:\[[^\]]*\])*)\s+(.*)', st, re.S)
        out.append(m.group(1) + ' ' + P + ' ' + m.group(2) if m else P + ' ' + st)
    return lead + coms + ','.join(out)
def proc(txt):
    i = 0; res = ''
    while i < len(txt):
        j = txt.find('{', i)
        if j < 0: return res + txt[i:]
        pre = txt[i:j]; at = re.sub(r'/\*.*?\*/', lambda m: ' ' * len(m.group()), pre, flags=re.S).find('@')
        d = 0; k = j
        while True:
            if txt[k] == '{': d += 1
            elif txt[k] == '}':
                d -= 1
                if d == 0: break
            k += 1
        if at >= 0:
            head = pre[at:]
            res += pre + '{' + proc(txt[j + 1:k]) + '}' if head.startswith(('@media', '@supports')) else txt[i:k + 1]
        else: res += (pref(pre) if pre.strip() else pre) + txt[j:k + 1]
        i = k + 1
    return res
s = open(arq, encoding='utf-8').read(); n = proc(s); open(arq, 'w', encoding='utf-8').write(n); print(arq, n.count(P), 'seletores presos à tela', tela)
