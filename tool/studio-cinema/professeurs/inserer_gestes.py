"""Ajoute la banque de classe au choix ; n'écrase jamais le fichier d'origine ni les autres clips. Python + Numpy."""
from pathlib import Path
import sys,json,copy
import numpy as np
from geometrie import Asset

def inserer(src,bank,out):
 assert src.resolve()!=out.resolve()
 a=Asset(src);g=a.g;joint=g['skins'][0]['joints'];js=[g['nodes'][j]['name'] for j in joint];d=np.load(bank,allow_pickle=False);meta=json.loads(str(d['meta']));assert meta['profils']==js,'Le squelette de cette banque est différent.'
 names={x['name'] for x in g['animations']};root=joint[js.index('mixamorig:Hips')]
 for i,k in enumerate(meta['clips']):
  assert k['nom'] not in names,'Un geste de cette banque est déjà présent.'
  ts=d[f'time{i}'];qq=d[f'quats{i}'];ti=a.acc(ts,'SCALAR',bounds=True);g['bufferViews'][g['accessors'][ti]['bufferView']].pop('target',None);sam=[];ch=[]
  for ni,(j,name) in enumerate(zip(joint,js)):
   v=qq[:,ni,:];oi=a.acc(v,'VEC4');g['bufferViews'][g['accessors'][oi]['bufferView']].pop('target',None);sam.append({'input':ti,'output':oi,'interpolation':'LINEAR'});ch.append({'sampler':len(sam)-1,'target':{'node':j,'path':'rotation'}})
  oi=a.acc(np.tile(d['position_bassin'],(len(ts),1)),'VEC3');g['bufferViews'][g['accessors'][oi]['bufferView']].pop('target',None);sam.append({'input':ti,'output':oi,'interpolation':'LINEAR'});ch.append({'sampler':len(sam)-1,'target':{'node':root,'path':'translation'}})
  g['animations'].append({'name':k['nom'],'samplers':sam,'channels':ch,'extras':{'fr':k['titre'],'origine':'Chorégraphie Riko pour la classe','facultatif':True}})

 if 'rikoProfCinema' in g.get('asset',{}).get('extras',{}):g['asset']['extras']['rikoProfCinema'].update(clips_origine=len(g['animations'])-len(meta['clips']),clips_classe_ajoutes=len(meta['clips']),clips_totaux=len(g['animations']))
 a.write(out);return len(g['animations'])
if __name__=='__main__':print('ACTIONS GLB',inserer(*map(Path,sys.argv[1:])))
