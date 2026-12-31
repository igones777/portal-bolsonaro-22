"""Confere referências internas e arquivos do acervo sem depender da rede."""
from pathlib import Path
import json
import re
from urllib.parse import urlparse

base = Path(__file__).parent

def dados(grupo):
    return json.loads((base / 'dados' / f'{grupo}.json').read_text(encoding='utf-8'))

def endereco(url):
    assert urlparse(url).scheme == 'https' and urlparse(url).netloc, url

def foto(nome):
    path = base / 'fotos' / f'{nome}.jpg'
    with path.open('rb') as arquivo:
        assert arquivo.read(2) == b'\xff\xd8', path

fotos = dados('fotos')
ids = {f['id'] for f in fotos}
assert len(ids) == len(fotos)
for f in fotos:
    foto('J' + str(f['id']))
    assert f['legenda'] and f['credito'] and f['data'] and f['licenca']
    endereco(f['fonte'])
for evento in dados('historia'):
    assert evento['foto'] in ids
    assert evento['titulo'] and evento['texto'] and evento['periodo']
    endereco(evento['fonte'])
videos = dados('videos')
chaves = set()
for v in videos:
    endereco(v['fonte'])
    assert re.fullmatch(r'\d{4}-\d{2}-\d{2}',v['data'])
    if v['youtube']:
        assert re.fullmatch(r'[\w-]{11}',v['youtube'],re.ASCII)
    else:
        if v['miniatura'].startswith('mini/'):
            assert (base / v['miniatura']).is_file()
        else:
            endereco(v['miniatura'])
    chave = v['youtube'] or v['fonte']
    assert chave not in chaves
    chaves.add(chave)
deputados = dados('bancada')
assert len({p['id'] for p in deputados}) == len(deputados)
for p in deputados:
    foto(p['id'])
    assert p['nome'] and len(p['siglaUf']) == 2
for arquivo in ('historia','fotos','videos','bancada'):
    print(arquivo, len(dados(arquivo)))
from xml.etree import ElementTree as ET
ET.parse(base/'boletim.xml')
for k in ('imprensa','documentos','frases','equipe'):
    for x in dados(k):
        assert x['data'] and x['titulo']
        endereco(x['fonte'])
ufs=dados('estados')
geo=json.loads((base/'dados/brasil.geojson').read_text())
assert {f['properties']['codarea'] for f in geo['features']}=={x['codigo'] for x in ufs.values()}
assert len(ufs)==27
for x in ufs.values():
    assert len(x['senado'])==3
    assert all(p[2] in x['biografias'] for p in x['senado'])
    endereco(x['site'])
for ano, locais in dados('resultados').items():
    assert set(locais)==set(ufs)|{'ZZ','BR'}
    for turno,totais in locais['BR'].items():
        for nome,votos in totais.items():
            assert votos==sum(r[turno].get(nome,0) for uf,r in locais.items() if uf!='BR')
print('Mapa e eleições conferidos.')
