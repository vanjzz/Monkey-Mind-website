P=../bl/bin/python
for h in krone solbriller nisse heks oerer straa turban hjelm snorkel baand pirat; do [ -f /tmp/ud/lag-$h.png ] || $P lag.py hat $h; done
for k in brun sort guld graa roed ild yeti statue cyber krystal rum hav banan zombie kanin nat raev storm sand; do [ -f /tmp/ud/lag-$k.png ] || $P lag.py krop $k; done
for n in is_ tokyo tempel storm banan; do $P snore.py $n /tmp/ud/snor-$n.png 40; done
for t in lava sne jul halloween paaske oerken rummet neonby dybhav dag sort guld is_ tokyo tempel storm banan; do $P loeb.py $t 0 320 16; $P loeb.py $t 1 320 16; done
for n in lava_ud tokyo storm; do $P scener.py $n /tmp/ud/$n.png 1600 36; done
$P scener.py tempel /tmp/ud/tempel.png 1440 26; $P scener.py is_ /tmp/ud/is_.png 1360 22
echo FAERDIG2
