# Bárbara Gomes — site de design de sobrancelhas e micropigmentação

Site estático de uma página. Publicado na Vercel em
**https://studeobarbaragomes.vercel.app/**, a partir da branch `main` deste repositório.
Todo envio para `main` publica sozinho em 1 a 2 minutos.

## Arquivos

| Arquivo | Para que serve |
|---|---|
| `index.html` | A página principal: textos e estrutura. |
| `privacidade.html` | Política de privacidade (LGPD). |
| `404.html` | Página mostrada quando o endereço não existe. |
| `assets/site.css` | Todo o estilo do site. |
| `assets/site.js` | Todo o comportamento: WhatsApp, formulário, animações. |
| `assets/three.min.js` | Biblioteca das cenas 3D (só é baixada no computador). |
| `assets/*.woff2` | As fontes, hospedadas aqui mesmo. |
| `vercel.json` | Cabeçalhos de segurança e regras de cache. |
| `robots.txt`, `sitemap.xml` | Para os buscadores. |
| `*.jpg`, `*.webp`, `*.avif` | As fotos, em três formatos. |

## Onde mudar cada coisa

Use **Ctrl + F** para achar os trechos.

| O que mudar | Arquivo | Procure por |
|---|---|---|
| Número do WhatsApp | `assets/site.js` e `index.html` | `5531998085453` (troque em **todos** os lugares) |
| Textos da página | `index.html` | o próprio texto |
| Serviços | `index.html` | `class="service"` |
| Perguntas frequentes | `index.html` | `id="faq"` e também em `FAQPage` |
| Fotos de resultados | `index.html` | `class="results"` |
| Cores | `assets/site.css` | `:root` no começo do arquivo |
| Instagram | `index.html` | `instagram.com` |

> Ao mudar uma pergunta do FAQ, mude nos **dois** lugares: no texto visível e no
> bloco `FAQPage` no fim do `index.html`, que é o que o Google lê.

## Ao trocar uma foto

Cada foto existe em três formatos: `.avif`, `.webp` e `.jpg`. O navegador escolhe o
mais leve que ele entende. Se você trocar só o `.jpg`, os visitantes continuarão
vendo a foto antiga, porque o `.avif` tem prioridade. Gere os três, com o mesmo nome.

## Segurança

O `vercel.json` traz uma política de segurança de conteúdo (CSP) que só permite
scripts deste próprio site, identificados por uma assinatura. **Se você editar o
pequeno script que fica dentro do `index.html` ou o bloco de dados do Google
(`application/ld+json`), a assinatura muda e o navegador passa a bloquear o
script.** Nesse caso é preciso gerar a nova assinatura e atualizá-la no
`vercel.json`. Editar o `assets/site.js` é seguro e não exige nada disso.

## Privacidade

O site não usa cookies, não tem medição de audiência e não carrega nada de
servidores de outras empresas: fontes, imagens e scripts saem todos deste domínio.
O formulário de orçamento não envia nada para servidor nenhum — ele só monta o
texto de uma mensagem e abre o WhatsApp.

## Compatibilidade

- Navegadores modernos: Chrome, Edge, Firefox, Safari (macOS e iOS) e Samsung Internet.
- As cenas 3D só são carregadas em telas a partir de 900px, com memória suficiente e
  sem economia de dados. No celular o site não baixa a biblioteca 3D.
- Movimento reduzido (`prefers-reduced-motion`): sem animações, sem 3D e sem vídeo.
- Sem JavaScript: todo o conteúdo e todos os links de WhatsApp continuam funcionando.
