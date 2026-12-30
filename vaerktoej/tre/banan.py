# En enkelt banan til de skjulte bananer
from snore import *
from abe import kamera,rend,lys,STUDIE
start();y=Mat('y',Roughness=.4,Coat_Weight=.25);y.set('Base Color',y.mix(y.ramp(y.noise(5,6),(.66,(0,0,0)),(.76,(1,1,1))),(.98,.66,.03),(.42,.22,.03)));e=Mat('e',Base_Color=(.12,.08,.03),Roughness=.8)
P=[(.55*math.sin(t)-.1,0,.62*math.cos(t)) for t in np.linspace(.3,2.35,18)]
roer(P,[.05,.07,.11,.14,.155,.165,.17,.172,.172,.17,.165,.155,.14,.12,.095,.07,.045,.03],y,24);roer([P[0],(.02,0,.70),(-.02,0,.80)],[.05,.045,.055],e)
lys([((-3,-6,5),(0,0,0),500,(1,.95,.88),3),((5,-4,2),(0,0,0),200,(.8,.9,1),2)]);kamera((.2,-12,.1),(.2,0,.1),1.6,256,256,48);rend('/tmp/ud/banan1.png')
