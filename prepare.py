"""Run with the OpenBible cross-references ZIP as the argument."""
import collections, json, random, sys, zipfile
z=zipfile.ZipFile(sys.argv[1])
rows=z.read(z.namelist()[0]).decode().splitlines()[1:]
groups=collections.defaultdict(list)
for line in rows:
    a,b,v=line.split('\t')[:3]
    groups[a.split('.')[0]].append([a,b,int(v)])
assert len(groups)==66
rng=random.Random(11)
sample=[]
for group in groups.values():
    chosen=[r for r in group if r[0]=='Gen.1.1']
    pool=[r for r in group if r[0]!='Gen.1.1']
    sample.extend(chosen+rng.sample(pool,min(len(pool),250-len(chosen))))
sample.sort(key=lambda r:-r[2])
with open('links.js','w') as f:
    f.write('// OpenBible.info CC BY 4.0, sampled by book. See README.md\nconst keys='+json.dumps(list(groups))+', edges='+json.dumps(sample,separators=(',',':'))+';')
print(len(sample),sum(a=='Gen.1.1' for a,b,v in sample))

# Index each verse once in canonical order. A negative number indexes a range.
counts=json.load(open('counts.json'))
verses=[f'{k}.{c}.{v}' for k,chapters in zip(groups,counts)
        for c,n in enumerate(chapters,1) for v in range(1,n+1)]
ids={key:i for i,key in enumerate(verses)}
ranges=[]
links=[[] for _ in verses]
for group in groups.values():
    for a,b,v in sorted(group,key=lambda row:-row[2]):
        first,_,last=b.partition('-')
        target=ids[first]
        if last:
            assert target<=ids[last],b
            ranges.append([target,ids[last]])
            target=-len(ranges)
        links[ids[a]].append(target)
assert sum(map(len,links))==len(rows)
with open('network.js','w') as f:
    f.write('// OpenBible.info CC BY 4.0. See README.md\n')
    for name,data in [('counts',counts),('ranges',ranges),('links',links)]:
        f.write('const '+name+'='+json.dumps(data,separators=(',',':'))+';\n')
print(len(verses),len(ranges),max(b-a for a,b in ranges))
