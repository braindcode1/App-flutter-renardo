#!/usr/bin/env python3
"""Index real GLB animation tracks for a private video-production asset library.

Read each supplied GLB or ZIP member, validate self-contained GLB layout, and
list clip duration from actual sampler inputs. No generated music/media,
no external fetch, no CDN, no model mutation. A family/clip index makes it
possible to find gestures across pupils, teachers, Végéfruités and companions.
"""
from __future__ import annotations
import argparse, csv, hashlib, json, math, struct, zipfile
from collections import defaultdict, Counter
from pathlib import Path
from typing import Iterable

MAX_GLB=200_000_000
TYPES={5120:('b',1),5121:('B',1),5122:('h',2),5123:('H',2),5125:('I',4),5126:('f',4)}
FAM_MIN={'eleve':150,'prof':18,'mascotte':18,'compagnon':10,'serie':163,'ia':183,'variante':1}

def sources(p:Path):
    if p.is_file() and p.suffix.lower()=='.zip':
        with zipfile.ZipFile(p) as z:
            for inf in sorted(z.infolist(),key=lambda x:x.filename):
                if not inf.filename.lower().endswith('.glb'):continue
                q=Path(inf.filename)
                if q.is_absolute() or '..' in q.parts or inf.file_size>MAX_GLB:raise ValueError('Entrée GLB non permise')
                yield q.stem,inf.filename,z.read(inf)
    elif p.is_dir():
        for q in sorted(p.glob('*.glb')):
            if q.is_symlink() or q.stat().st_size>MAX_GLB:raise ValueError('GLB non admis')
            yield q.stem,q.name,q.read_bytes()
    elif p.is_file() and p.suffix.lower()=='.glb':
        if p.is_symlink() or p.stat().st_size>MAX_GLB:raise ValueError('GLB non admis')
        yield p.stem,p.name,p.read_bytes()
    else:raise ValueError('Source non reconnue')

def glb(raw:bytes):
    if len(raw)<28 or len(raw)>MAX_GLB:raise ValueError('Taille GLB')
    magic,ver,size,n,kind=struct.unpack_from('<5I',raw)
    if (magic,ver,size,kind)!=(0x46546C67,2,len(raw),0x4E4F534A):raise ValueError('GLB 2.0 invalide')
    g=json.loads(raw[20:20+n]);nb,k=struct.unpack_from('<II',raw,20+n)
    if k!=0x004e4942 or 28+n+nb!=len(raw):raise ValueError('BIN invalide')
    if any(x.get('uri') and not x['uri'].startswith('data:') for x in g.get('buffers',[])+g.get('images',[])):raise ValueError('Dépendance externe')
    return g,memoryview(raw)[28+n:]

def scalar_times(g,b,index):
    a=g['accessors'][index]
    if a['type']!='SCALAR' or a['componentType']!=5126 or a.get('sparse'):raise ValueError('Temps animation non scalaire float32 dense')
    v=g['bufferViews'][a['bufferView']];off=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',4)
    if stride<4 or a['count']<1 or off+stride*(a['count']-1)+4>len(b):raise ValueError('Accesseur temporel hors BIN')
    t=[struct.unpack_from('<f',b,off+stride*i)[0] for i in range(a['count'])]
    if not all(math.isfinite(x) and x>=0 for x in t) or any(t[i]>=t[i+1] for i in range(len(t)-1)):raise ValueError('Temps animation non croissants')
    if 'min' in a and abs(a['min'][0]-t[0])>1e-4:raise ValueError('Min temps incohérent')
    if 'max' in a and abs(a['max'][0]-t[-1])>1e-4:raise ValueError('Max temps incohérent')
    return t[0],t[-1],len(t)

def categorie(n):
    k=n.lower().split(' (')[0]
    groups=[
      ('communication',('talk','ecoute','saluer','wave','oui','non','merci','pardon','telephone','presenter','regard_camera','chut','viens','attends','rassurer','expliquer','montrer','pointer')),
      ('émotion',('triste','fache','peur','surpris','rire','content','timide','cheer','bravo','idee','reflechir','etonnement','reverie','confused','joy','joie','sourire','curieux')),
      ('déplacement',('walk','march','running','courir','sauter','hop','trott','marche','descend','monter','depart','tourner','danse','dance','nager','equilibre')),
      ('quotidien',('manger','boire','laver','brosser','coiffer','lacets','sac','porte','asseoir','relever','attraper','poser','ramasser','porter','secher','chaud','froid','faim','soif')),
      ('école et création',('lire','livre','page','ecrire','tableau','peindre','filmer','photo','cinema','clavier','compter','mesurer','decouper','observer','projet','lecture','planter','arroser','fouetter','melanger','gouter','classe','dessin')),
      ('repos et écoute',('idle','repos','respirer','listening','bailler','nuit','calme','concentrer')),
    ]
    for label,terms in groups:
        if any(t in k for t in terms):return label
    return 'autre'

def inspect(raw):
    g,b=glb(raw);clips=[];vus=set();cache={}
    for anim in g.get('animations',[]):
        name=anim.get('name')
        if not isinstance(name,str) or not name or name in vus:raise ValueError('Nom clip absent/dupliqué')
        vus.add(name);start=float('inf');end=0;frames=0;paths=Counter();nodes=set()
        for c in anim.get('channels',[]):
            s=anim['samplers'][c['sampler']];i=s['input']
            if i not in cache:cache[i]=scalar_times(g,b,i)
            t0,t1,k=cache[i];start=min(start,t0);end=max(end,t1);frames=max(frames,k)
            target=c['target'];path=target.get('path');node=target.get('node')
            if node is None or node>=len(g['nodes']):raise ValueError('Nœud animé invalide')
            paths[path]+=1;nodes.add(g['nodes'][node].get('name',''))
        if not paths or end<=start:raise ValueError(f'Clip sans plage positive : {name!r}')
        clips.append(dict(nom=name,categorie=categorie(name),secondes=round(end-start,4),debut=round(start,4),fin=round(end,4),
                    echantillons_max=frames,pistes=dict(paths),noeuds=len(nodes),morphes=bool(paths.get('weights')),suggestion_boucle=any(x in name.lower() for x in ('idle','repos','walk','running','marcher','loop'))))
    if not clips:raise ValueError('Pas de clips')
    return dict(octets=len(raw),sha256=hashlib.sha256(raw).hexdigest(),
      articulations=max((len(s.get('joints',[])) for s in g.get('skins',[])),default=0),
      maillages=len(g.get('meshes',[])),
      morphes=sum(len(p.get('targets',[])) for m in g.get('meshes',[]) for p in m.get('primitives',[])),
      clips=clips)

def catalogue(specs:Iterable[str],preferer_derniere=False):
    par_modele={};families=defaultdict(list);table=defaultdict(list);exclusions=[]
    for spec in specs:
        fam,sep,path=spec.partition(':')
        if not sep or fam not in FAM_MIN:raise ValueError('Source famille:chemin attendue')
        p=Path(path);count=0
        for ident,member,raw in sources(p):
            if fam=='serie' and ident=='fadasse-static':
                g,_=glb(raw)
                if g.get('animations'):raise ValueError('Fadasse static inattendu')
                exclusions.append(dict(source=p.name,entree=member,raison='prop statique, aucune animation'))
                continue
            if fam=='serie' and ident=='fadasse-studio':ident='fadasse'
            k=(fam,ident)
            if k in par_modele and not preferer_derniere:raise ValueError(f'Modèle dupliqué : {k}')
            r=inspect(raw)
            if len(r['clips'])<FAM_MIN[fam] and not(fam=='serie' and ident=='fadasse' and len(r['clips'])==6):
                raise ValueError(f'Clips insuffisants : {k}')
            r.update(famille=fam,id=ident,source=p.name,entree=member)
            if k in par_modele:
                old=par_modele[k];r['remplace']=[*old.get('remplace',[]),dict(source=old['source'],entree=old['entree'],sha256=old['sha256'])]
            par_modele[k]=r;count+=1
        if not count:raise ValueError(f'Pas de modèle : {p.name}')
    modeles=list(par_modele.values())
    for r in modeles:
        fam,ident=r['famille'],r['id'];families[fam].append(ident)
        for clip in r['clips']:table[(fam,clip['nom'])].append((ident,clip))
    rows=[]
    for (fam,name),v in sorted(table.items()):
        durations=[c['secondes'] for _,c in v]
        rows.append(dict(famille=fam,clip=name,categorie=v[0][1]['categorie'],modeles=len(v),modeles_famille=len(families[fam]),secondes_min=min(durations),secondes_max=max(durations),morphes=any(c['morphes'] for _,c in v),boucle_suggeree=v[0][1]['suggestion_boucle']))
    return dict(schema=1,statut='inventaire local, aucune activation CDN',modeles=modeles,clips_uniques=rows,total_modeles=len(modeles),total_clips=sum(len(x['clips']) for x in modeles),familles={f:len(m) for f,m in families.items()},exclusions=exclusions)
def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('--source',action='append',required=True);p.add_argument('--json',type=Path,required=True);p.add_argument('--csv',type=Path,required=True);p.add_argument('--preferer-derniere',action='store_true',help='Remplacer les modèles dupliqués par la dernière source explicitement ordonnée; garder provenance');a=p.parse_args()
    if a.json.exists() or a.csv.exists():raise ValueError('Les index sont versionnés : ne pas écraser')
    r=catalogue(a.source,a.preferer_derniere)
    a.json.write_text(json.dumps(r,ensure_ascii=False,indent=2),encoding='utf-8')
    with a.csv.open('w',encoding='utf-8',newline='') as f:
        w=csv.DictWriter(f,fieldnames=r['clips_uniques'][0].keys());w.writeheader();w.writerows(r['clips_uniques'])
    print(json.dumps({k:v for k,v in r.items() if k not in ('modeles','clips_uniques')},ensure_ascii=False))
if __name__=='__main__':main()
