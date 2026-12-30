P=../bl/bin/python
for n in jungle dag paaske neonby jul rummet halloween sne oerken dybhav sort; do $P snore.py $n /tmp/ud/snor-$n.png 40; done
$P stor.py
for n in lava jungle neonby dybhav dag sne jul halloween paaske oerken rummet; do $P scener.py $n /tmp/ud/$n.png 1600 40; done
echo FAERDIG
