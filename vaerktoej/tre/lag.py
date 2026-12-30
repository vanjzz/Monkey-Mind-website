# Aben i lag, så man kan klæde den på: krop for sig, og hver hat og brille for sig
from abe import *
import sys
def billede(ud,krop=None,hat=None,krone=False,briller=False):
    nulstil();abe(haenge(),krop or 'brun',tæt=.55 if krop else .12,krone=False,briller=False,d=.036 if krop else .05)
    if not krop:
        foer=set(bpy.data.objects);[setattr(o,'is_holdout',True) for o in foer]
        # hatten bygges med de samme funktioner som på hele aben, men kroppen er usynlig og dækker bare
        P=haenge();import abe as A;gem=(A.mesh,A.fur);A.mesh=lambda *a,**k:(None,np.zeros((3,3)),np.zeros((1,3),int));A.fur=lambda *a,**k:None;A.abe(P,'brun',krone=krone,briller=briller,hat=hat,d=.3);A.mesh,A.fur=gem
    lys([(a,b,c*1.35,d,e) for a,b,c,d,e in STUDIE]);kamera((.25,-14,-.95),(.25,0,-.95),7.3,640,820,44 if krop else 36);rend(ud)
if __name__=='__main__':
    k,n=sys.argv[1],sys.argv[2];billede(f'/tmp/ud/lag-{n}.png',**({'krop':n} if k=='krop' else {'krone':True} if n=='krone' else {'briller':True} if n=='solbriller' else {'hat':n}))
