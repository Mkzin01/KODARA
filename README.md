# Site da Kodara

Página única, sem passo de compilação, publicada no GitHub Pages a partir deste ramo.

Ver no computador: `python3 -m http.server 8000` e abrir `http://localhost:8000`.

- `index.html`: textos, estilos e contactos (procura por `CONTACTOS: preenche aqui`)
- `assets/app.js`: letreiro, simulador, menu e formulário (os textos de cada área estão em `TYPES`)
- `assets/loja.webp`, `loja-m.webp`: a loja, para computador e telemóvel; o nome do letreiro é texto por cima da imagem
- `assets/x-*.webp`: imagem de cada área do simulador
- `assets/s-*.webp`: imagens dos serviços
- `fonte-3d/`: cenas em Blender (Python, pacote `bpy`) que geram as imagens. Exemplo: `python fonte-3d/still.py loja saida.png 1600 1000 48`

Ao mudar `app.js`, aumenta o número em `?v=` para os telemóveis não usarem a versão antiga.
Se mudares a câmara da loja, `shop.py` escreve a nova posição do letreiro (`SIGN`), a copiar para `.sign` no `index.html`.

O contacto é só o Instagram. WhatsApp e email aparecem na página quando forem preenchidos no objeto `KODARA`.
