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

# Each root is a passage. Follow outgoing links from each verse in that passage.
outgoing=collections.defaultdict(list)
for group in groups.values():
    for a,b,v in group:
        outgoing[a].append([a,b])
branches=[]
for a,b,v in sample:
    if a!='Gen.1.1':
        continue
    first,_,last=b.partition('-')
    k,c,n=first.split('.')
    end=last or first
    assert end.split('.')[:2]==[k,c]
    children=[]
    for verse in range(int(n),int(end.split('.')[2])+1):
        children.extend(outgoing[f'{k}.{c}.{verse}'])
    branches.append([b,children])
with open('branches.js','w') as f:
    f.write('// OpenBible.info CC BY 4.0. See README.md\nconst branches='+json.dumps(branches,separators=(',',':'))+';\n')
print(len(branches),sum(len(row) for _,row in branches),max(len(row) for _,row in branches))
