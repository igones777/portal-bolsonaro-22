"""Editor privado de desktop. Nunca inicia um servidor ou grava credenciais."""
from pathlib import Path
from tkinter import Tk, StringVar, Text, ttk, messagebox, filedialog
from datetime import date, datetime
from urllib.parse import urlsplit
import json, os, re, subprocess, tempfile, shutil

ROOT=Path(__file__).resolve().parent
REPO='igones777/portal-bolsonaro-22'
CAMPOS={
 'imprensa':'data assunto titulo fonte',
 'videos':'data categoria tipo canal titulo descricao fonte youtube miniatura',
 'fotos':'data categoria legenda credito licenca fonte',
 'documentos':'data assunto titulo descricao fonte',
 'historia':'data periodo titulo texto foto fonte',
}
NOMES=['Notícias','Vídeos','Fotos','Documentos','Linha do tempo']
ROTULOS={'data':'Data','titulo':'Título','assunto':'Assunto','fonte':'Fonte (HTTPS)','categoria':'Categoria','tipo':'Tipo','canal':'Canal','descricao':'Descrição','youtube':'ID YouTube','miniatura':'Miniatura (URL)','legenda':'Legenda','credito':'Crédito','licenca':'Licença','periodo':'Período','texto':'Texto','foto':'Foto (número)'}
def cmd(*args):
    result=subprocess.run(args,cwd=ROOT,capture_output=True,text=True,timeout=90)
    if result.returncode: raise ValueError(result.stderr.strip()[:370] or 'Falha na operação.')
    return result.stdout.strip()
def autorizar():
    if not (ROOT/'.git').exists():raise ValueError('Abra o painel em um clone Git do projeto.')
    origin=cmd('git','remote','get-url','--push','origin').removesuffix('.git')
    if origin not in ('https://github.com/'+REPO,'git@github.com:'+REPO):raise ValueError('Destino Git inesperado.')
    if cmd('git','branch','--show-current')!='main':raise ValueError('Use a branch main.')
    if cmd('gh','api','user','--jq','.login').lower()!=REPO.split('/')[0]:raise ValueError('Entre no GitHub CLI com a conta proprietária.')
    if cmd('gh','api','repos/'+REPO,'--jq','.permissions.push')!='true':raise ValueError('Sem acesso de escrita.')
def caminho(k):
    if k not in CAMPOS:raise ValueError('Coleção inválida.')
    return ROOT/'dados'/(k+'.json')
def ler(k):return json.loads(caminho(k).read_text(encoding='utf-8'))
def validar(k,r,rows,pos):
    for field in CAMPOS[k].split():
        v=str(r[field]).strip()
        if (not v and field not in ('youtube','miniatura')) or len(v)>10000 or any(c in v for c in '<>\x00'):
            raise ValueError('Campo vazio ou inválido: '+ROTULOS[field])
        if field in ('fonte','miniatura') and v:
            if field=='miniatura' and re.fullmatch(r'mini/J[0-9]+\.jpg',v):continue
            u=urlsplit(v)
            if u.scheme!='https' or not u.hostname or u.username or re.search(r'[\s"\x27\\]',v):
                raise ValueError('Use um link HTTPS público, sem credenciais.')
    if k=='videos':
        if r['youtube'] and not re.fullmatch('[a-zA-Z0-9_-]{11}',r['youtube']):raise ValueError('Confira o ID do vídeo.')
        if not (r['youtube'] or r['miniatura']):raise ValueError('Informe o ID YouTube ou o endereço da miniatura.')
    if k=='fotos':
        if not re.fullmatch(r'DP|by(?:-sa)?/[234]\.0(?:/br)?',r['licenca']):raise ValueError('Use DP, by/2.0, by-sa/4.0 ou outra licença CC BY suportada.')
        datetime.strptime(r['data'],'%d/%m/%Y' if '/' in r['data'] else '%Y')
    elif k=='historia':
        r['foto']=int(r['foto'])
        if not any(f['id']==r['foto'] for f in ler('fotos')):raise ValueError('Número de foto não encontrado.')
        if not re.search(r'\b(?:19|20)\d\d\b',r['data']):raise ValueError('Inclua o ano na data do evento.')
    else:
        date.fromisoformat(r['data']+'-01' if k=='documentos' and len(r['data'])==7 else r['data'])
    def key(x):
        if k=='historia':return x['titulo'].casefold()
        if k=='videos':return x['youtube'] or x['fonte']
        return x['fonte']
    if any(n!=pos and key(v)==key(r) for n,v in enumerate(rows)):raise ValueError('Registro duplicado.')
def gravar(k,rows,pos,campos,image=None):
    path=caminho(k)
    if ler(k)!=rows:raise ValueError('A coleção mudou. Reabra antes de salvar.')
    r={} if pos is None else rows[pos].copy()
    r.update({field:str(campos[field]).strip() for field in CAMPOS[k].split()})
    validar(k,r,rows,pos)
    staged=[path]
    if k=='fotos':
        if pos is None:
            if not image:raise ValueError('Escolha um JPEG autorizado.')
            r['id']=max(v['id'] for v in rows)+1
        if image:
            from PIL import Image
            if image.stat().st_size>12_000_000:raise ValueError('Use um JPEG de até 12 MB.')
            with Image.open(image,formats=['JPEG']) as im:
                if im.width*im.height>30000000 or im.getexif().get(34853):raise ValueError('Imagem muito grande ou com GPS. Revise os metadados.')
                im.verify()
            with Image.open(image,formats=['JPEG']) as im:im.load()
            target=ROOT/'fotos'/('J'+str(r['id'])+'.jpg')
            if target.is_symlink() or (pos is None and target.exists()):raise ValueError('Destino indisponível.')
            shutil.copyfile(image,target);staged.append(target)
            r['previa']=False
    items=rows.copy()
    if pos is None:items.append(r)
    else:items[pos]=r
    if k=='historia':items.sort(key=lambda x:int(re.search(r'\d{4}',x['data'])[0]))
    with tempfile.NamedTemporaryFile(dir=path.parent,mode='w',encoding='utf-8',delete=False) as tmp:
        json.dump(items,tmp,ensure_ascii=False,indent=2);tmp.write('\n')
    os.replace(tmp.name,path)
    return [str(f.relative_to(ROOT)) for f in staged],items.index(r)

class Painel:
    def __init__(self,win):
        self.win=win
        self.paths=set()
        for arg in (('diff','--name-only'),('ls-files','--others','--exclude-standard')):
            self.paths.update(f for f in cmd('git',*arg).splitlines() if f in {'dados/'+k+'.json' for k in CAMPOS} or re.fullmatch(r'fotos/J[0-9]+\.jpg',f))
        win.title('Portal Bolsonaro 22 · Administração local')
        win.geometry('810x710');win.minsize(595,550)
        bar=ttk.Frame(win,padding=12);bar.pack(fill='x')
        self.type=ttk.Combobox(bar,state='readonly',values=NOMES,width=18)
        self.type.current(0);self.type.pack(side='left')
        self.type.bind('<<ComboboxSelected>>',lambda e:self.load())
        self.pick=ttk.Combobox(bar,state='readonly');self.pick.pack(side='left',expand=True,fill='x',padx=10)
        self.pick.bind('<<ComboboxSelected>>',lambda e:self.form(self.pick.current()))
        ttk.Button(bar,text='Novo',command=lambda:self.form(None)).pack(side='right')
        self.fields=ttk.Frame(win,padding=14);self.fields.pack(fill='both',expand=True)
        self.msg=StringVar(value='Edições locais. A publicação exige confirmação.')
        ttk.Label(win,textvariable=self.msg,wraplength=570,padding=8).pack(fill='x')
        box=ttk.Frame(win,padding=12);box.pack(fill='x')
        ttk.Button(box,text='Salvar localmente',command=lambda:self.run(self.save)).pack(side='left')
        ttk.Button(box,text='Preparar boletim',command=self.boletim).pack(side='left',padx=8)
        ttk.Button(box,text='Publicar no GitHub Pages',command=lambda:self.run(self.publish)).pack(side='right')
        self.load()
    def run(self,fn):
        try:fn()
        except Exception as e:messagebox.showerror('Confira os dados',str(e))
    def load(self,pos=0):
        self.k=list(CAMPOS)[self.type.current()]
        self.rows=ler(self.k)
        self.pick['values']=[str(v.get('id',i+1))+' · '+v.get('titulo',v.get('legenda','')) for i,v in enumerate(self.rows)]
        self.form(pos if self.rows else None)
    def form(self,pos):
        self.pos=pos;self.image=None
        if pos is None:self.pick.set('Novo registro')
        else:self.pick.current(pos)
        for w in self.fields.winfo_children():w.destroy()
        self.inputs={}
        self.fields.columnconfigure(1,weight=1)
        for i,f in enumerate(CAMPOS[self.k].split()):
            ttk.Label(self.fields,text=ROTULOS[f]).grid(row=i,column=0,sticky='nw',padx=5,pady=6)
            entry=Text(self.fields,width=36,height=6 if f in ('texto','descricao') else 2,wrap='word',undo=True)
            entry.grid(row=i,column=1,sticky='ew',pady=4)
            if pos is not None:entry.insert('1.0',str(self.rows[pos].get(f,'')))
            self.inputs[f]=entry
        if self.k=='fotos':
            ttk.Button(self.fields,text='Selecionar JPEG',command=self.choose).grid(row=i+1,column=1,sticky='w')
        note={'fotos':'DD/MM/AAAA · Confira direitos, crédito e metadados antes de publicar.','historia':'Exemplo de data: 01 jan. 2019. Use o número indicado na lista de fotos.'}.get(self.k,'Data no formato AAAA-MM-DD. Informe a publicação original.')
        ttk.Label(self.fields,text=note,wraplength=460).grid(row=i+2,column=1,sticky='w',pady=7)
    def choose(self):
        f=filedialog.askopenfilename(filetypes=[('JPEG','*.jpg *.jpeg')])
        if f:self.image=Path(f);self.msg.set(self.image.name)
    def save(self):
        values={k:w.get('1.0','end-1c') for k,w in self.inputs.items()}
        paths,pos=gravar(self.k,self.rows,self.pos,values,self.image)
        self.paths.update(paths);self.load(pos);self.msg.set('Salvo. Revise antes de publicar: '+', '.join(sorted(self.paths)))
    def boletim(self):
        import webbrowser
        webbrowser.open('https://github.com/'+REPO+'/releases/new')
    def publish(self):
        autorizar()
        import sys
        cmd(sys.executable,'validar.py')
        if cmd('git','diff','--cached','--name-only'):raise ValueError('Existem outros arquivos preparados para commit.')
        cmd('git','fetch','origin','main','gh-pages')
        dirty=set(cmd('git','diff','--name-only').splitlines()) | set(cmd('git','ls-files','--others','--exclude-standard').splitlines())
        paths=sorted(self.paths & dirty)
        if dirty-set(paths):raise ValueError('Outras alterações locais detectadas. Revise o clone antes de publicar.')
        if not paths and cmd('git','rev-parse','HEAD')==cmd('git','rev-parse','origin/gh-pages'):raise ValueError('Salve uma edição antes de publicar.')
        if any(cmd('git','rev-list','--count','HEAD..origin/'+branch)!='0' for branch in ('main','gh-pages')):raise ValueError('Há atualizações no GitHub. Sincronize sua cópia antes de publicar.')
        if cmd('git','log','origin/main..HEAD','--format=%s') not in ('','Atualiza acervo pelo painel'):raise ValueError('Revise os commits locais antes de publicar.')
        if not messagebox.askyesno('Publicação pública','Publicar em '+REPO+' (main e gh-pages)?\n'+('\n'.join(paths) or 'Reenviar commit local do painel')):return
        if paths:
            cmd('git','add','--',*paths)
            cmd('git','commit','-m','Atualiza acervo pelo painel','--',*paths)
        cmd('git','push','--atomic','origin','main','main:gh-pages')
        self.paths.clear();self.msg.set('Envio concluído. Confira a implantação em Actions.')
if __name__=='__main__':
    root=Tk();root.withdraw()
    try:autorizar()
    except Exception as e:messagebox.showerror('Acesso restrito',str(e));raise SystemExit(1)
    Painel(root);root.deiconify();root.mainloop()
