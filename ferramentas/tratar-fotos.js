// Trata as fotos do Instagram para os layouts: recorta legendas/marca d'água,
// ajusta cor/nitidez de leve e gera versão grande (1600 px) e miniatura (800 px).
// Uso (dentro de ateliedopapainoel): node ferramentas/tratar-fotos.js
const path = require('path');
const sharp = require(require.resolve('sharp', { paths: [path.join(__dirname, '..', '..', 'roloff')] }));

const ORIG = path.join(__dirname, '..', 'originais');
const OUT = path.join(__dirname, '..', 'img');

// recorte em frações: [x0, y0, x1, y1]
const fotos = [
  { src: 'hd/cenario.jpg', out: 'cenario', crop: [0, 0.27, 1, 0.935] },
  { src: 'hd/elfos.jpg', out: 'elfos', crop: [0, 0, 1, 0.94] },
  { src: 'hd/guirlanda.jpg', out: 'guirlanda', crop: [0.03, 0, 0.97, 0.94] },
  { src: 'hd/laco1.jpg', out: 'laco-ursinho', crop: [0, 0, 1, 0.95] },
  { src: 'hd/laco2.jpg', out: 'laco-porta', crop: [0, 0, 1, 0.94] },
  { src: 'hd/placa2.jpg', out: 'placa-feliz-natal', crop: [0, 0.05, 1, 1] },
  { src: 'hd/quebranozes.jpg', out: 'quebra-nozes', crop: [0, 0, 1, 0.9] },
  { src: 'hd/renas1.jpg', out: 'renas', crop: [0, 0, 1, 1] },
  { src: 'hd/renas2.jpg', out: 'renas-arvore', crop: [0, 0, 1, 1] },
  { src: 'hd/renas2.jpg', out: 'renas-largo', crop: [0, 0.3, 1, 0.9] },
  { src: 'hd/arvore2.jpg', out: 'arvore-locacao', crop: [0, 0, 1, 1] },
  { src: 'hd/arvore1.jpg', out: 'arvore-locacao-2', crop: [0, 0.2, 1, 1] },
  { src: 'DgaNtQAxRD-.jpg', out: 'mini-arvore', crop: [0, 0, 1, 0.74] },
  { src: 'DgincurHxlY.jpg', out: 'porta-rustica', crop: [0, 0, 0.6, 0.88] },
];

(async () => {
  for (const f of fotos) {
    const img = sharp(path.join(ORIG, f.src)).rotate();
    const { width, height } = await img.metadata();
    const [x0, y0, x1, y1] = f.crop;
    const left = Math.round(width * x0), top = Math.round(height * y0);
    const w = Math.round(width * (x1 - x0)), h = Math.round(height * (y1 - y0));
    const base = sharp(path.join(ORIG, f.src)).rotate()
      .extract({ left, top, width: w, height: h })
      .modulate({ saturation: 1.06, brightness: 1.02 })
      .linear(1.04, -4)
      .sharpen({ sigma: 0.8 });
    const buf = await base.toBuffer();
    for (const [suf, max] of [['', 1600], ['-m', 800]]) {
      await sharp(buf).resize(max, max, { fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 84, progressive: true, mozjpeg: true })
        .toFile(path.join(OUT, `${f.out}${suf}.jpg`));
    }
    console.log(f.out, `${w}x${h}`);
  }
})().catch(e => { console.error(e); process.exit(1); });

