"""L'équipe de L'école de Riko : id, nom, rôle ou matière, texte du pull, couleurs, oreilles, queue, détails."""
A=lambda id,nom,espece,matiere,texte,poil,pull,oreille,queue,extra=None,**k: dict(id=id,nom=nom,espece=espece,matiere=matiere,texte=texte,poil=poil,pull=pull,oreille=oreille,queue=queue,extra=extra,**k)
V=lambda id,nom,matiere,texte,poil,creme,pull: dict(id=id,nom=nom,espece=id,matiere=matiere,texte=texte,poil=poil,creme=creme,pull=pull,oreille='aucune',queue='aucune',extra=id,vege=True)
EQUIPE=[
 A('riko','Riko','lapin','conseiller',"L'école\nde Riko",'#c9ab86','#2e8b57','longue','pompon'),
 V('carotte','Carotin','proviseur','Le\nproviseur','#f58220','#ffb870','#1f3f7a'),
 A('souris','Plume','souris','francais','Prof de\nfrançais','#a9a3b3','#8e4fb0','geante','fine'),
 A('ours','Bruno','ours','maths','Prof de\nmaths','#8a5a34','#c0392b','ronde','pompon'),
 A('loup','Lupo','loup','histoire',"Prof\nd'histoire",'#7d8794','#6b4fb0',None,None),
 A('faon','Flore','faon','geographie','Prof de\ngéographie','#b9703a','#3f7d3a','cote','pompon','bois'),
 A('ecureuil','Cannelle','écureuil','biologie','Prof de\nbiologie','#8a5230','#0e8f96','pointe','panache'),
 A('castor','Baptiste','castor','techno','Prof de\ntechno','#6e4426','#e0a11b','petite','plate','dents'),
 A('herisson','Pico','hérisson','logique','Prof de\nlogique','#d3a878','#2864b7','petite','pompon','piquants'),
 A('chat','Pixel','chat','ia',"Prof\nd'I.A.",'#5f7f9c','#e0572b','chat','chat'),
 A('blaireau','Barnabé','blaireau','monde','Prof du\nmonde','#6f7378','#177e89','petite','pompon','rayures'),
 A('marmotte','Dormette','marmotte','temps','Prof du\ntemps','#a77d4e','#4a5fc1','petite','pompon','dents'),
 A('mouton','Laina','mouton','emc','Prof de\nvie ensemble','#efe6da','#d9527c','cote','pompon','laine'),
 A('raton','Rocky','raton laveur','securite','Prof de\nsécurité','#8f8d90','#f07c1b','ronde','anneaux','masque'),
 V('fraise','Fraisie','cuisine','Prof de\ncuisine','#e23a3f','#f58f86','#3f7d3a'),
 V('citron','Citronella','chimie','Prof de\nchimie','#f7d32e','#fff0a0','#6b4fb0'),
 V('myrtille','Myrtillou','anglais',"Prof\nd'anglais",'#5b6bc4','#a9b4ec','#c0392b'),
 V('tomate','Tomatina','espagnol',"Prof\nd'espagnol",'#dc2f26','#f58a74','#e0a11b'),
 V('citrouille','Potiron','contes','Prof de\ncontes','#ee7a1c','#ffb35e','#4a3a78'),
 V('pomme','Pommeline','argent',"Prof\nd'argent",'#8cc63f','#d3ec9a','#b8336a'),
 V('aubergine','Aubergina','art',"Prof\nd'art",'#6d3f8f','#b48fd0','#0e8f96'),
 V('orange','Orangine','sport','Prof de\nsport','#ff9a1f','#ffc777','#2864b7'),
 V('poire','Poirella','apprendre','Prof des\nméthodes','#c5cf3a','#eaf0a0','#a0522d'),
 V('brocoli','Broco','citoyennete','Prof de\ncitoyenneté','#7fb24a','#c4e09a','#1f4e9c'),
 V('petitpois','Pisette','musique','Prof de\nmusique','#6fbf44','#bfe89f','#d9527c'),
 V('champignon','Champi','terre','Prof de\nla Terre','#ead7bd','#fbf0de','#8a5a34'),
]

FAMILLE=A('lapinfamille','','lapin','famille',' ','#f0701f','#1f4a9e','longue','pompon')
