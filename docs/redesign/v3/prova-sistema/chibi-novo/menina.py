from pintor import G
def menina():
    W,H,C=37,48,18          # centro na coluna 18
    g=G(W,H)
    # --- cachos em espiral (atrás): 6 voltas, cada uma 5 linhas, afinando
    for n in range(6):
        y0=8+n*5; larg=7-(n//2)        # 7,7,6,6,5,5
        x0=1+(7-larg)//2
        for k in range(5):
            y=y0+k
            a=x0+(1 if k in (0,4) else 0); b=x0+larg-1-(1 if k in (0,4) else 0)
            g.h(y,a,b,'H')
            g.p(b,y,'h')
            # faixa da espiral: diagonal escura descendo da esquerda p/ direita
            g.p(a+k if a+k<=b else b,y,'h')
            if k==1: g.p(a+1,y,'L')
            if k==0: g.p(a+1,y,'L'); g.p(a+2,y,'W') if n<2 else None
    g.h(38,3,5,'H'); g.p(5,38,'h'); g.h(39,3,4,'h'); g.p(3,40,'h')
    # laço do cacho
    g.r(4,7,8,9,'R'); g.p(6,8,'r')
    # --- cabeça (massa de cabelo)
    for y,(a) in enumerate([12,10,9,8,8,7,7,7,7,7,7,7,7,7],start=3):
        g.h(y,a,C,'H')
    g.h(3,12,C,'H'); g.h(4,10,C,'H')
    # brilho em arco
    g.h(6,11,15,'L'); g.h(5,13,16,'L'); g.p(14,5,'W'); g.p(15,5,'W')
    # tiara de renda vinho
    g.h(4,11,C,'r'); g.h(3,13,C,'R')
    for x in range(12,C+1,2): g.p(x,2,'R')
    # franja reta (hime) até y=15, sombra em y=15
    g.h(15,10,C,'h'); g.p(13,15,'H'); g.p(C,15,'H')
    # laterais que emolduram o rosto
    for y in range(16,26): g.h(y,8,10,'H'); g.p(8,y,'h')
    g.p(10,25,'h'); g.p(9,26,'h')
    # rosto
    g.r(11,16,C,23,'S')
    g.h(24,13,C,'S'); g.p(11,23,'s'); g.p(12,24,'s')
    # olhos 4x3 + cílio
    g.h(16,11,15,'K')
    g.h(17,12,15,'E'); g.p(13,17,'w')
    g.h(18,12,15,'e'); g.p(12,18,'w')
    g.h(19,12,15,'i')
    g.h(20,11,12,'B')
    # boca 1px
    g.p(C,22,'s')
    # pescoço e gola branca + laço
    g.h(25,16,C,'S')
    g.h(26,14,C,'J'); g.h(27,13,C,'J'); g.p(13,27,'j')
    g.r(16,26,C,27,'R'); g.p(C,26,'r'); g.p(17,27,'r')
    # corpete
    g.r(14,28,C,31,'C'); g.p(15,29,'c'); g.p(16,30,'c')
    # braços e mãos
    g.r(11,28,13,33,'C'); g.p(11,28,'c'); g.h(34,11,13,'J'); g.r(11,35,12,36,'S')
    # saia em sino com babado
    for i,y in enumerate(range(32,40)):
        g.h(y,14-i//2,C,'C')
        g.p(14-i//2,y,'c')
    g.h(40,9,C,'D'); g.h(41,9,C,'J')
    for x in range(9,C+1,2): g.p(x,41,'j')
    # pernas listradas
    for y in range(42,46): g.h(y,14,16,'c' if y%2 else 'D')
    g.h(46,13,16,'K'); g.h(46,14,16,'c'); g.p(14,46,'D')
    g.espelha(C)
    g.contorno('K')
    return g.linhas()
