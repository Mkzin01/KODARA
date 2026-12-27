# Site da Kodara

Página única, sem passo de compilação, publicada no GitHub Pages a partir deste ramo.

Ver no computador: `python3 -m http.server 8000` e abrir `http://localhost:8000`.

- `index.html`: textos, estilos e contactos (procura por `CONTACTOS: preenche aqui`)
- `assets/app.js`: simulador, menu e formulário (os textos de cada área estão em `TYPES`)
- `assets/shop.js`: a loja em 3D da abertura
- `assets/three.min.js`: three.js 0.160.0, só com as partes usadas
- `assets/poster.webp`, `poster-m.webp`: imagem da loja enquanto o 3D carrega, ou se não carregar

Ao mudar `app.js` ou `shop.js`, aumenta o número em `?v=` para os telemóveis não usarem a versão antiga.

O contacto é só o Instagram. WhatsApp e email aparecem na página quando forem preenchidos no objeto `KODARA`.
