# Portal Bolsonaro 22 — Jair Bolsonaro

**[Acessar o Portal Bolsonaro 22](https://igones777.github.io/portal-bolsonaro-22/)**

## Visão geral do projeto — Igones

Portal editorial independente em HTML, CSS e JavaScript, com capítulos, galeria e dados estruturados em JSON.


Portal independente em HTML, CSS e JavaScript. A capa, os sete capítulos originais e as transições permanecem em index.html. As novas seções usam portal.js, portal.css e os arquivos em dados/.

Para testar, execute `python -m http.server 8000` e visite http://localhost:8000. O carregamento de JSON requer um servidor HTTP. Rode `python validar.py` para conferir IDs, fotos e estrutura dos registros. Confira também os links e as permissões de incorporação no navegador.

## Manutenção editorial

- Em `dados/fotos.json`, adicione um registro com ID único, categoria, data da foto, crédito, licença e endereço original. Salve o JPEG em `fotos/J<ID>.jpg` e a prévia em `mini/J<ID>.jpg`. Se houver prévia, defina o campo previa como true. Sem ela, a imagem principal será usada. Use somente imagens com permissão de reutilização.
- Em `dados/historia.json`, insira o acontecimento em ordem cronológica. O campo foto aponta para o ID da galeria. Informe período, data, texto e fonte. Revise as datas exibidas no título ao virar o ano.
- Em `dados/videos.json`, informe a data ISO, canal, título, descrição e fonte. Para YouTube, inclua apenas o ID em youtube. Para os outros serviços, deixe youtube vazio e indique a miniatura externa. O tipo Eleitoral alimenta o Arquivo de Debates. Nenhum vídeo é hospedado neste repositório.
- Atualize `dados/familia.json`, os créditos e as referências ao rever os perfis. Revise as manchetes editoriais em dados/imprensa.json. A página tenta consultar o RSS da Agência Câmara e os Dados Abertos da Câmara em cada visita. Se a rede bloquear essas consultas, mantém as cópias datadas da edição de 30/12/2026.
- O cadastro em `dados/bancada.json` usa o endpoint deputados com siglaPartido=PL e os campos públicos dos perfis individuais. Omitimos documentos pessoais. Os retratos vêm da Câmara. As proposições usam idDeputadoAutor e podem ter coautores. A consulta não representa toda a atividade parlamentar. Para atualizar a cópia, revise as fichas e as fotos locais e ajuste a data exibida.

## Atualizações

O GitHub Pages publica a raiz da branch `gh-pages`. Depois de testar e fazer commit das alterações na `main`, execute:

```sh
git push origin main
git push origin main:gh-pages
```

Acompanhe a publicação na aba [Actions](https://github.com/igones777/portal-bolsonaro-22/actions). O script publicar.sh serve apenas para criar um novo repositório em outra conta.

## Créditos

[Retrato de Isac Nóbrega/PR, recorte via Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Jair_Bolsonaro_2019_Portrait_(3x4_cropped_center).jpg), [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/). Fontes históricas no fim da página.

## Painel privado

O painel é um aplicativo local, separado da página pública. O código é público. A publicação exige acesso de escrita no GitHub. Não há senhas ou tokens no site. Use um computador de confiança com Git, GitHub CLI, Python 3.10 ou superior e Tk instalado. Use um clone dedicado, sem alterações de outros projetos.

```sh
gh auth login
gh auth setup-git
git clone https://github.com/igones777/portal-bolsonaro-22.git
cd portal-bolsonaro-22
python -m pip install Pillow
python painel.py
```

1. Entre como proprietário do repositório. O editor verifica a conta e o destino antes de abrir e novamente ao publicar.
2. Escolha uma coleção e um registro ou clique em **Novo**. Use **Salvar localmente** antes de trocar o registro. Para adicionar uma foto, confira a autorização, a licença e os metadados do JPEG. O arquivo original será publicado.
3. Teste com o servidor local. Em **Publicar no GitHub Pages**, confira os caminhos listados e confirme. As mudanças vão para main e gh-pages em uma operação Git atômica, sem sobrescrever alterações remotas divergentes. Acompanhe a execução em Actions. Se a publicação falhar, preserve sua cópia e revise o estado do Git antes de repetir.
4. **Preparar boletim** abre o editor de lançamentos do GitHub. Selecione a versão publicada, escreva e revise o texto antes de publicar. O GitHub gerencia os destinatários e a entrega conforme as preferências da conta. O feed próprio `boletim.xml` é independente, com um item por edição e identificador único. Não envie credenciais, listas de leitores ou arquivos privados ao repositório.

## Dados de referência

- A malha em dados/brasil.geojson vem do IBGE, API v3, Brasil, qualidade mínima e divisão em UFs. Os nomes dos governadores refletem o levantamento de 30/12/2026. Confira mudanças nos portais estaduais antes de atualizar. O Senado vem de lista/atual.json e das fichas públicas de cada parlamentar. A composição do mapa é fixa e pode divergir da lista atualizada pela Câmara na seção PL.
- As referências de ministérios e dos discursos ficam em dados/equipe.json e dados/frases.json. Revise periodicamente links de terceiros e licenças.
- As estatísticas do visitante são opcionais, locais e desativadas por padrão. Não medem audiência global. Favoritos e contagens usam localStorage com prefixo portal22.v1. O armazenamento é compartilhado por páginas na mesma origem web. Não salve dados sigilosos.
- A pesquisa ocorre no navegador. Nenhum termo de pesquisa é enviado ao servidor. Consultas públicas, miniaturas e vídeos externos podem gerar requisições aos respectivos provedores.

### Como reproduzir os resultados presidenciais

Baixe os arquivos de votação nominal por município e zona de [2018](https://cdn.tse.jus.br/estatistica/sead/odsele/votacao_candidato_munzona/votacao_candidato_munzona_2018.zip) e [2022](https://cdn.tse.jus.br/estatistica/sead/odsele/votacao_candidato_munzona/votacao_candidato_munzona_2022.zip) do TSE fora da pasta do projeto. Use os dois ZIPs originais, sem descompactar. O campo QT_VOTOS_NOMINAIS_VALIDOS é somado por UF, turno e candidato para o cargo 1. O total nacional inclui ZZ.

```sh
python apurar.py ../votacao_candidato_munzona_2018.zip ../votacao_candidato_munzona_2022.zip
python validar.py
```
