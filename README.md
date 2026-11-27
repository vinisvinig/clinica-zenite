# Clínica Zênite · Clínica Médica

Site no ar: https://vinisvinig.github.io/clinica-zenite/

Site conceito de uma clínica médica fictícia em Florianópolis, feito como peça de portfólio.
Zênite é o ponto mais alto do céu, onde o sol fica ao meio-dia. O site é esse céu.

- **5 páginas**: Início, Sobre, Especialidades, Equipe e Contato (+ página 404).
- **Céu ao vivo**: o topo de cada página é o céu azul do meio-dia, desenhado em tempo real (WebGL), com nuvens passando devagar e um banco de nuvens que vira o branco da página.
- **A nuvem que vira forma**: na página inicial, uma nuvem grande vai virando coração, ursinho, sol, borboleta, flor, osso e cruz, como a brincadeira de achar formas nas nuvens. Cada forma é uma especialidade (o coração é cardiologia, a borboleta é a tireoide da endocrinologia) e a legenda leva direto para ela. Nas outras páginas a nuvem é uma casa, uma cruz, um sorriso e um "oi". O mouse empurra a nuvem de leve.
- **Agendamento pelo WhatsApp**: botões e formulário montam a mensagem pronta para a recepção. Sem login, agenda integrada ou pagamentos.
- **Fácil de atualizar**: nome, textos, médicos, especialidades (com a forma da nuvem de cada uma), telefone e horários ficam em `conteudo/*.json`. O layout não precisa ser tocado.
- **SEO básico**: título e descrição por página, Open Graph, schema.org `MedicalClinic` com endereço, horários e equipe, `sitemap.xml` e `robots.txt`.
- **Celular primeiro**: barra fixa de agendamento, menu em tela cheia, equipe com rolagem por toque. O céu roda em resolução reduzida e pausa fora da tela.
- **Acessível**: com "reduzir movimento" ligado, o céu fica parado. Sem WebGL, aparece uma versão estática das nuvens.
- HTML, CSS e JavaScript puros, sem frameworks. Fontes Outfit e Nunito Sans hospedadas junto do site.

Clínica, médicos, CRMs, RQEs e endereço são fictícios. Fotos: [Pexels](https://www.pexels.com) (15962798, 32254667, 18252410, 15962796, 5888149, 32254658, 32160037), recortadas.

## Como atualizar

```
conteudo/clinica.json         nome, endereço, telefone, WhatsApp, horários, diretora técnica
conteudo/especialidades.json  especialidades (nome, sala, forma da nuvem, descrição, "quando procurar")
conteudo/equipe.json          médicos (foto, CRM, RQE, formação, especialidade)
conteudo/paginas.json         textos e SEO de cada página ({nome} vira o nome da clínica)
assets/img/                   fotos dos médicos (recorte em WebP com fundo transparente)
```

O código-fonte e o conteúdo ficam em `fonte/`; a raiz do repositório é o site gerado. Depois de editar, rode `python3 fonte/src/build.py` (precisa de Python 3 com `jinja2` e `Pillow`). A pasta `fonte/site/` sai pronta para publicar (neste repositório, o conteúdo dela fica na raiz) em qualquer hospedagem estática (GitHub Pages, Netlify, Hostinger etc.).

Formas de nuvem disponíveis: `coracao`, `cruz`, `sol`, `flor`, `ursinho`, `osso`, `borboleta`, `casa`, `sorriso`, `nuvem`, ou qualquer texto curto (ex.: `oi`). As imagens estáticas dos cards saem de `node src/nuvens/gerar.js` (Node + Playwright), só é preciso rodar se mudar as formas.

Para ligar o WhatsApp de verdade, preencha `"whatsapp"` em `conteudo/clinica.json` (só dígitos, ex.: `5548999999999`). Vazio, os botões mostram um aviso de demonstração.

## Publicidade médica (CFM)

O layout já prevê o que a Resolução CFM 2.336/2023 pede: nome do diretor técnico com CRM e RQE no rodapé, e cada médico com CRM e RQE junto da especialidade. Não há preços, promessas de resultado nem fotos de antes e depois.
