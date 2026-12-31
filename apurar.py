"""python apurar.py votacao_candidato_munzona_2018.zip votacao_candidato_munzona_2022.zip"""
import csv, io, json, sys, zipfile
from pathlib import Path

def contar(ano, caminho):
    saida = {}
    with zipfile.ZipFile(caminho) as z, z.open(f'votacao_candidato_munzona_{ano}_BR.csv') as arq:
        rows = csv.DictReader(io.TextIOWrapper(arq, encoding='latin1'), delimiter=';')
        for linha in rows:
            if linha['CD_CARGO'] != '1': continue
            votos = int(linha['QT_VOTOS_NOMINAIS_VALIDOS'])
            if votos <= 0: continue
            turno = linha['NR_TURNO']
            nome = linha['NM_URNA_CANDIDATO']
            for uf in ['BR', linha['SG_UF']]:
                total = saida.setdefault(uf, {}).setdefault(turno,{})
                total[nome] = total.get(nome,0) + votos
    assert len(saida)==29 and len(saida['BR']['2'])==2
    return saida

if __name__ == '__main__':
    assert len(sys.argv)==3
    a = {ano:contar(ano,arq) for ano,arq in zip([2018,2022],sys.argv[1:])}
    print([ano['BR'] for ano in a.values()])
    Path('dados/resultados.json').write_text(json.dumps(a,ensure_ascii=False,indent=2),encoding='utf-8')
