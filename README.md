# Portal Bolsonaro 22 — Jair Bolsonaro

Portal independente em HTML, CSS e JavaScript. A capa, os sete capítulos originais e as transições permanecem em index.html. As novas seções usam portal.js, portal.css e os arquivos em dados/.

Para testar, execute `python -m http.server 8000` e visite http://localhost:8000. O carregamento de JSON requer um servidor HTTP. Rode `python validar.py` para conferir IDs, fotos e estrutura dos registros. Confira também os links e as permissões de incorporação no navegador.

## Manutenção editorial

- Em `dados/fotos.json`, adicione um registro com ID único, categoria, data da foto, crédito, licença e endereço original. Salve o JPEG em `fotos/J<ID>.jpg` e a prévia em `mini/J<ID>.jpg`. Se houver prévia, inclua J<ID> no conjunto small de portal.js. Sem ela, a imagem principal será usada. Use somente imagens com permissão de reutilização.
- Em `dados/historia.json`, insira o acontecimento em ordem cronológica. O campo foto aponta para o ID da galeria. Informe período, data, texto e fonte. Revise as datas exibidas no título ao virar o ano.
- Em `dados/videos.json`, informe a data ISO, canal, título, descrição e fonte. Para YouTube, inclua apenas o ID em youtube. Para os outros serviços, deixe youtube vazio e indique a miniatura externa. O tipo Eleitoral alimenta o Arquivo de Debates. Nenhum vídeo é hospedado neste repositório.
- Atualize `dados/familia.json`, os créditos e as referências ao rever os perfis. Revise as manchetes editoriais na função news. A página tenta consultar o RSS da Agência Câmara e os Dados Abertos da Câmara em cada visita. Se a rede bloquear essas consultas, mantém as cópias datadas da edição de 30/12/2026.
- O cadastro em `dados/bancada.json` usa o endpoint deputados com siglaPartido=PL e os campos públicos dos perfis individuais. Omitimos documentos pessoais. Os retratos vêm da Câmara. As proposições usam idDeputadoAutor e podem ter coautores. A consulta não representa toda a atividade parlamentar. Para atualizar a cópia, revise as fichas e as fotos locais e ajuste a data exibida.

[Acessar o Portal Bolsonaro 22](https://igones777.github.io/portal-bolsonaro-22/)

## Atualizações

O GitHub Pages publica a raiz da branch `gh-pages`. Depois de testar e fazer commit das alterações na `main`, execute:

```sh
git push origin main
git push origin main:gh-pages
```

Acompanhe a publicação na aba [Actions](https://github.com/igones777/portal-bolsonaro-22/actions). O script publicar.sh serve apenas para criar um novo repositório em outra conta.

## Créditos

[Retrato de Isac Nóbrega/PR, recorte via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jair_Bolsonaro_2019_Portrait_(3x4_cropped_center).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Fontes históricas no fim da página.
