# Bárbara Gomes — site de design de sobrancelhas e micropigmentação

Site estático de uma página (HTML, CSS e JS num único arquivo, `index.html`).

## Como abrir

Abra o `index.html` no navegador, ou publique a pasta em qualquer hospedagem estática (GitHub Pages, Netlify, Vercel).
Mantenha as imagens e o vídeo na mesma pasta do `index.html`.

## Compatibilidade

- Navegadores modernos: Chrome, Edge, Firefox, Safari (macOS e iOS) e Samsung Internet.
- Sem WebGL ou sem Three.js (CDN fora do ar): o site continua funcionando, só sem as cenas 3D.
- Movimento reduzido (`prefers-reduced-motion`): sem animações, sem cenas 3D e sem vídeo em loop.
- Sem JavaScript: todo o conteúdo fica visível.
- Celulares: layout em coluna única abaixo de 900px, `100dvh` para a altura da tela.
- Vídeo com imagem de capa, toca só quando visível, e iOS recebe `playsinline`.

## Contato

WhatsApp configurado em `index.html` (`WHATSAPP_NUMBER`). Cada botão de serviço abre o WhatsApp com a mensagem já preenchida.
