// Gera as imagens estáticas das nuvens (cards e fallback) com o mesmo shader do site.
//   node src/nuvens/gerar.js      (precisa de Node + Playwright; só rode se mudar o ceu.js ou as formas)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const R = path.resolve(__dirname, '..', '..'), SAIDA = path.join(R, 'assets', 'nuvens');
const CEU = fs.readFileSync(path.join(R, 'src', 'ceu.js'), 'utf8');
const NO_CEU = ['cruz', 'coracao', 'sol', 'flor', 'ursinho', 'osso', 'borboleta', 'casa', 'sorriso'];
const SOLTAS = [['nuvem-1', 'nuvem', 3], ['nuvem-2', 'nuvem', 41], ['nuvem-3', 'nuvem', 97]];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 700, height: 700 } });
  const tira = async (nome, forma, t, transp, w, h) => {
    await p.setContent(`<style>body{margin:0}canvas{display:block;width:${w}px;height:${h}px}</style><canvas class="ceu" data-formas="${forma}" data-estudio="${t}" data-ambiente="0" ${transp ? 'data-transparente="1"' : ''}></canvas><script>${CEU}<\/script>`);
    const url = await p.evaluate(() => document.querySelector('canvas').estudio());
    fs.writeFileSync(path.join(SAIDA, nome + '.png'), Buffer.from(url.split(',')[1], 'base64'));
    console.log(nome);
  };
  for (const f of NO_CEU) await tira(f, f, 20, false, 640, 640);
  for (const [n, f, t] of SOLTAS) await tira(n, f, t, true, 520, 520);
  await b.close();
})();
