#!/usr/bin/env python3
"""Private prototype audit: clip identity, rig compatibility and actual differentiated geometry.

This does not certify deformation quality; pair with Khronos validation, runtime
sampling and observation in several animated poses. No model is changed or published.
"""
from __future__ import annotations
import argparse, hashlib, json, math, struct
from pathlib import Path
from catalogue_mouvements import glb, inspect

MASCOTTES={'claude','chatgpt','gemini','mistral','muse','grok','deepseek'}

def info(path:Path):
    raw=path.read_bytes();g,b=glb(raw);s=g['skins'][0];names=[g['nodes'][i]['name'] for i in s['joints']]
    if len(names)!=53 or len(set(names))!=53:raise ValueError(f'{path.name}: squelette de 53 joints requis')
    if len(g.get('skins',[]))!=1:raise ValueError('Armature unique requise')
    rig={};nodes=g['nodes']
    for i,name in zip(s['joints'],names):
        n=nodes[i];t=n.get('translation',[0,0,0]);rot=n.get('rotation',[0,0,0,1]);scale=n.get('scale',[1,1,1])
        if not all(math.isfinite(x) for x in t+rot+scale):raise ValueError(f'{name}: transformation non finie')
        parent=next((nodes[k].get('name','') for k in range(len(nodes)) if i in nodes[k].get('children',[])),None)
        rig[name]=dict(t=t,r=rot,s=scale,parent=parent)
    jointset=set(names);targets={}
    for m in g.get('meshes',[]):
        for p in m.get('primitives',[]):
            for k in p.get('attributes',{}):
                if k=='JOINTS_0':
                    a=g['accessors'][p['attributes'][k]]
                    if a.get('max') and any(v>=len(names) for v in a['max']):raise ValueError('Indice joint hors armature')
            for name in m.get('extras',{}).get('targetNames',[]):targets[name]=True
    clips=inspect(raw)['clips'];clipnames=[c['nom'] for c in clips]
    if len(clips)!=183:raise ValueError(f'{path.name}: 183 clips requis')
    return dict(id=path.stem,octets=len(raw),sha256=hashlib.sha256(raw).hexdigest(),joints=names,rig=rig,morphes=sorted(targets),clips={v['nom']:v['secondes'] for v in clips},triangles=sum(g['accessors'][p['indices']]['count']//3 for m in g['meshes'] for p in m['primitives'] if 'indices'in p and p.get('mode',4)==4),mesh_count=len(g['meshes']))

def audit(reference:Path,modeles:list[Path],complet=True):
    base=info(reference);result=[]
    for p in modeles:
        m=info(p)
        if set(m['joints'])!=set(base['joints']) or set(m['clips'])!=set(base['clips']):raise ValueError(f'{p.stem}: noms de squelette / gestes incompatibles')
        errors=[n for n in m['clips'] if abs(m['clips'][n]-base['clips'][n])>.05]
        if errors:raise ValueError(f'{p.stem}: durées modifiées de plus de 50ms : {errors[:5]}')
        diff=[name for name in m['joints'] if m['rig'][name]!=base['rig'][name]]
        m['joints_modifies']=diff;m['animations_nom_et_duree_compatibles']=True
        result.append(m)
    ids={m['id'] for m in result}
    if len(ids)!=len(result) or not ids<=MASCOTTES or complet and ids!=MASCOTTES:raise ValueError('Liste mascottes incohérente ou incomplète')
    if len({m['sha256'] for m in result})!=len(result):raise ValueError('Modèles identiques')
    return dict(statut='Prototypes privés, aucune affiliation ou publication',reference=reference.name,modeles=result,total=len(result),total_clips=sum(len(x['clips']) for x in result),controle='Structure et durée des gestes uniquement ; voir les contrôles Khronos et runtime séparés.')

def main():
    p=argparse.ArgumentParser(description=__doc__);p.add_argument('reference',type=Path);p.add_argument('modeles',type=Path,nargs='+');p.add_argument('--json',type=Path,required=True);p.add_argument('--pilotes',action='store_true');a=p.parse_args();r=audit(a.reference,a.modeles,not a.pilotes)
    if a.json.exists():raise ValueError('Écrire un rapport distinct, pas remplacer une validation')
    a.json.write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in r.items() if k!='modeles'},ensure_ascii=False));print([(m['id'],m['triangles'],len(m['joints_modifies']),len(m['morphes'])) for m in r['modeles']])
if __name__=='__main__':main()
