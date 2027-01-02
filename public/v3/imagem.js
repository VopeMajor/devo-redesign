/* Imagem escolhida no aparelho (foto de perfil, banner, atendimento, papel de parede, cartas).
   O celular às vezes demora a liberar o arquivo (foto que está na nuvem), troca o tipo dele ou não sabe abrir o formato.
   Aqui o conteúdo é lido inteiro antes de o campo ser limpo, com novas tentativas, e o tipo vem do próprio conteúdo, não do nome. */
window.IMAGEM = (() => {
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  const porLeitor = f => new Promise((ok, ruim) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = () => ruim(r.error); r.readAsArrayBuffer(f) });
  async function bytes(f) {
    for (let n = 0; n < 4; n++) {
      if (n) await espera(250 * n);
      try { const b = await (n % 2 ? porLeitor(f) : f.arrayBuffer()); if (b.byteLength) return b } catch {}
    }
    const e = new Error('O celular não liberou essa imagem. Isso acontece com foto que está só na nuvem. Toque de novo e escolha pelos arquivos.'); e.leitura = true; throw e;
  }
  const tipo = b => {
    const u = new Uint8Array(b, 0, Math.min(64, b.byteLength)), s = String.fromCharCode(...u);
    if (u[0] === 0xff && u[1] === 0xd8) return 'image/jpeg'; if (s.startsWith('\x89PNG')) return 'image/png'; if (s.startsWith('GIF8')) return 'image/gif'; if (s.startsWith('BM')) return 'image/bmp';
    if (s.startsWith('RIFF') && s.slice(8, 12) === 'WEBP') return 'image/webp';
    if (s.slice(4, 8) === 'ftyp') { const m = s.slice(8, 48); return /avi[fs]/.test(m) ? 'image/avif' : /hei|hev|mif1|msf1/.test(m) ? 'image/heic' : 'video' }
    if (/^(II\*\0|MM\0\*)/.test(s)) return 'image/tiff'; return '';
  };
  const carrega = u => new Promise((ok, ruim) => { const i = new Image(); i.onload = () => i.naturalWidth ? ok(i) : ruim(); i.onerror = () => ruim(); i.src = u });
  async function abre(f) {
    if (f.size > 62914560) throw new Error('A imagem passa de 60 MB. Escolha outra.');
    const b = await bytes(f), t = tipo(b);
    if (t === 'video') throw new Error('Isso é um vídeo. Escolha uma foto.');
    const bl = new Blob([b], { type: t || (/^image\//.test(f.type) && !/svg/.test(f.type) ? f.type : 'image/jpeg') }), u = URL.createObjectURL(bl);
    try { return await carrega(u) } catch {
      // foto enorme: o aparelho pode não abrir inteira, mas abrir já reduzida
      try { const m = await createImageBitmap(bl, { resizeWidth: 1600, resizeQuality: 'high' }), c = document.createElement('canvas'); c.width = m.width; c.height = m.height; c.getContext('2d').drawImage(m, 0, 0); m.close(); return await carrega(c.toDataURL('image/jpeg', .92)) }
      catch { throw new Error(t === 'image/heic' ? 'Essa foto está em HEIC, que o navegador não abre. Tire um print dela e escolha o print.' : t === 'image/tiff' ? 'Essa foto está em formato de câmera (RAW ou TIFF). Tire um print dela e escolha o print.' : t ? 'Essa imagem parece estar incompleta ou com defeito. Tente outra, ou um print dela.' : 'Esse arquivo não é uma imagem. Escolha uma foto.') }
    } finally { setTimeout(() => URL.revokeObjectURL(u), 1000) }
  }
  /* a partir do campo de arquivo: só limpa depois de ler. Se o seletor de fotos não liberar, o próximo toque abre o de arquivos. */
  async function pega(campo) {
    const f = campo.files[0]; if (!f) return null;
    try { return await abre(f) } catch (e) { if (e.leitura) campo.accept = 'image/*,application/octet-stream'; throw e } finally { campo.value = '' }
  }
  return { abre, pega };
})();
/* Imagem da tela que não chegou (sinal fraco, leitura da memória do navegador que falhou): tenta mais três vezes, cada vez mais devagar,
   e até lá o lugar fica vazio, sem o desenho de imagem quebrada. Quem já troca a imagem por conta própria continua mandando. */
document.addEventListener('error', e => {
  const i = e.target; if (!i || i.tagName !== 'IMG') return; const s = i.getAttribute('src'); if (!s || /^(data|blob):/.test(s)) return;
  const n = i._vez = i._foi === s ? (i._vez || 0) + 1 : 0; i._foi = s; i.style.visibility = 'hidden'; if (n < 3) setTimeout(() => { if (i.isConnected && i.getAttribute('src') === s) i.src = s }, [400, 2500, 9000][n]);
}, true);
document.addEventListener('load', e => { const i = e.target; if (i && i._foi) { i._foi = ''; i.style.visibility = '' } }, true);
