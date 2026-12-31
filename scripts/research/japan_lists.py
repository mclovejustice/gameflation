#!/usr/bin/env python3
"""Japanese launch prices from complete software lists, accepted only when unrelated lists agree.

Usage: python3 scripts/research/japan_lists.py <saved fetch files...> [--date YYYY-MM-DD] [--write]

Save each list with the Parallel Search web_fetch tool (full_content, _save_result_to_file). Addresses and the
families they belong to are in research/README.md. One pass over the lists covers every platform.

RULE. A price is accepted when (a) Nintendo's or Sega's own list prints it, or (b) lists from at least two
separate FAMILIES print the same price for the same title within 21 days of our Japanese date, and no list
disagrees. Two lists that never differ over hundreds of shared rows were copied from one another and count as
ONE family (measured 31 December 2026, see research/README.md). From April 2004 shops had to show tax, so
6,800 and 7,140 (5% tax) are the same price; the pre-tax figure is used, as everywhere on the site.
--write saves accepted prices to data/sources/price-research/japan-lists-<date>.json and every reading for our
games, held ones included, to research/evidence/japan.jsonl. Full tables are not copied into this repository.
"""
import collections, datetime as D, json, os, re, sys, unicodedata
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FILES = [a for i, a in enumerate(sys.argv[1:]) if not a.startswith('--') and sys.argv[i] != '--date']
DAY = sys.argv[sys.argv.index('--date') + 1] if '--date' in sys.argv else D.date.today().isoformat()
rows=[]
def norm(s): return unicodedata.normalize('NFKC',s)
def price(s):
    s=norm(s).replace('\\','').replace('¥','').replace(',','')
    m=re.search(r'(\d{3,5})',s); return int(m.group(1)) if m else None
def date(s):
    m=re.search(r'(\d{4})[/.\-]\s*(\d{1,2})[/.\-]\s*(\d{1,2})',norm(s)); return '%s-%02d-%02d'%(m[1],int(m[2]),int(m[3])) if m else None
def clean(s): return re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',s).strip()
PL={'sfc':'snes','ps':'ps1','fc':'nes','gb':'gb','md':'genesis','gba':'gba','xbox':'xbox','n64':'n64'}
for f in FILES:
    try: d=json.load(open(f))
    except Exception: continue
    pass
    for r in d.get('results',[]):
        u=r['url'];t=r.get('full_content') or ''
        if 'soft_list.csv' in u:
            pl='snes' if 'super-famicom' in u else 'nes' if 'famicom-soft' in u else 'gba' if 'gameboy-advance' in u else 'gc' if 'gamecube' in u else 'n64' if 'nintendo64' in u else 'gb'
            for l in t.split('\n'):
                p=l.split(',')
                if len(p)>=6 and p[0].isdigit(): rows.append(('github',u,pl,p[2],p[3],p[1],price(p[-1]),p[0]))
        for l in t.split('\n'):
            if not l.startswith('|'): continue
            p=[clean(x) for x in re.split(r'(?<!\\)\|',l.strip().strip('|'))]
            if 'kakuseix' in u:
                k=PL.get(re.search(r'/(\w+)\.html',u)[1]); 
                if len(p)>=6 and p[0].isdigit() and p[1].isdigit():
                    dt='%s-%02d-%02d'%(p[0],int(p[1]),int(p[2]) if p[2].isdigit() else 0)
                    ti,mk=(p[4],p[6]) if k=='genesis' else (p[3],p[-2])
                    if k=='genesis' and p[3]!='MD': continue
                    rows.append(('kakuseix',u,k,ti,mk,dt,price(p[-1]),''))
            elif 'tk-nz' in u and len(p)>=6 and date(p[0]):
                k={'SNC1_PS':'ps1','NTC2_SFC':'snes','NTC1_FC':'nes','NTM1_GB':'gb','NTM3_GBA':'gba','MSC1_XB':'xbox','NTC4_NGC':'gc'}
                m=re.search(r'DB_(SNC1_PS|NTC2_SFC|NTC1_FC|NTM1_GB|NTM3_GBA|MSC1_XB|NTC4_NGC)[12]',u)
                if m:
                    f=k[m[1]]; o=6 if f=='nes' else 5
                    if len(p)>o: 
                        if f=='nes' and p[4]!='C': continue
                        rows.append(('gdr',u,f,p[1],p[2],date(p[0]),price(p[o]),p[o-1]))
            elif 'super-famicom' in u:
                m=re.search(r'gamelist/(\w+)\.html',u); k=PL.get(m[1]) if m else 'snes'
                if len(p)>=4 and date(p[2]): rows.append(('sfcjp',u,k,p[0],p[1],date(p[2]),price(p[3]),p[5] if len(p)>5 else ''))
            elif 'cloudfree' in u and len(p)>=5 and date(p[3]): rows.append(('cf27',u,'ps1' if 'ps1_' in u else 'snes',p[0],p[1],date(p[3]),price(p[4]),''))
            elif 'n64/software' in u and len(p)>=5 and date(p[0]): rows.append(('nintendo',u,'n64',p[1],p[2],date(p[0]),price(re.sub(r'\*','',p[4])),p[4]))
        if 'megadrive/software' in u:
            y=None
            for l in t.split('\n'):
                p=[clean(re.sub(r'!\[[^\]]*\]\([^)]*\)','',x)).split('<br>')[0].strip() for x in l.strip().strip('|').split('|')]
                m=re.match(r'(19\d\d)年',norm(p[0])); 
                if m: y=int(m[1])
                m=re.match(r'(\d+)月\s*(\d+)日',norm(p[0]))
                L='software_l' in u; i=4 if L else 3
                if m and y and len(p)>i+1 and price(p[i]): rows.append(('sega',u,'genesis',p[1],p[2] if L else 'セガ','%d-%02d-%02d'%(y,int(m[1]),int(m[2])),price(p[i]),p[i+1]))

rows=[tuple(r) for r in {tuple(r) for r in rows if r[6]}]; rows.sort()
cat=json.load(open(os.path.join(ROOT,'data/catalogue.json')))
def n(s):
    s=unicodedata.normalize('NFKC',s).lower()
    return re.sub(r"[\s・:~〜\-‐–—―ー!?'’\"“”「」『』()\[\].,/&＆～☆★#=＝*]",'',s).replace('ヴ','v')
BAD=re.compile('廉価|ベスト|best|books|限定|セット|同梱|体験版|パック|バリュー|書き換え|書換|再販|カプコレ|復刻|value|ディスクシステム|ジョグコン|スペシャルパック',re.I)
NAME={'nintendo':"Nintendo's own list",'sega':"Sega's own list",'kakuseix':'Kakusei Toshi DiX','sfcjp':'super-famicom.jp','github':'game-soft / Famicom Soft List (GitHub)','gdr':'GAME Data Room','cf27':'cf276763 game list'}
def FAM(k,p):
    if k in('nintendo','sega'): return 'official'
    if p=='ps1': return 'gdr' if k in('gdr','cf27') else 'kakusei'
    if p=='snes': return 'github' if k=='github' else 'kakusei'
    if p in('gb','n64'): return 'gdr' if k=='gdr' else 'kakusei'
    return 'kakusei' if k in('kakuseix','sfcjp') else k
idx=collections.defaultdict(list)
for r in rows: idx[r[2]].append((n(r[3]),r))
alt=collections.defaultdict(list)
for l in open(os.path.join(ROOT,'research/japan-names.txt'),encoding='utf-8'):
    if l.strip() and l[0]!='#': p,t,j=l.rstrip('\n').split('|'); alt[(p,t)].append(n(j))
def near(cd,rd):
    try: return abs((D.date.fromisoformat(cd)-D.date.fromisoformat(rd)).days)<=21 if len(cd)==10 else rd.startswith(cd[:7]) if len(cd)==7 else abs(int(rd[:4])-int(cd[:4]))<=1
    except ValueError: return False
ok=[];hold=[];miss=[];wrongdate=[];evidence=[]
for (p,t),keys in alt.items():
    g=next((g for g in cat['games'] if g['title']==t and g['platform']==p),None)
    if not g: print('not in catalogue:',p,t); continue
    r=next(x for x in g['releases'] if x['region']=='JP'); cd=str(r.get('date') or ''); got={}; other=[]
    for nt,row in idx[p]:
        if row[5].endswith('-00') or (row[0]!='nintendo' and BAD.search(row[3])): continue
        for k in keys:
            rank=0 if nt==k else 1 if nt.startswith(k) else 2 if k in nt and len(k)>3 else None
            if rank is None or (nt.startswith(k) and re.match(r'\d|ii|iv|v|ix|x\b|dx|dine|ダイン',nt[len(k):])): continue
            if near(cd,row[5]):
                if row[0] not in got or rank<got[row[0]][0]: got[row[0]]=(rank,row)
            elif rank<2: other.append(row)
            break
    if not got:
        miss.append((p,t,cd))
        fams={(FAM(o[0],p),o[5],o[6]) for o in other}; common=[(d,a) for d,a in {(d,a) for _,d,a in fams} if len({f for f,x,b in fams if (x,b)==(d,a)})>1]
        if common: wrongdate.append((p,t,cd,sorted(common)[0]))
        continue
    pr={k:v[1][6] for k,v in got.items()}; date=max(v[1][5] for v in got.values()); lo=min(pr.values()); taxed=False
    if date>='2004-04' and len(set(pr.values()))==2 and round(lo*1.05)==max(pr.values()): pr={k:lo for k in pr}; taxed=True
    fam=collections.defaultdict(set)
    for k,v in pr.items(): fam[FAM(k,p)].add(v)
    off=pr.get('nintendo') or pr.get('sega'); agree=len(fam)>1 and len(set(pr.values()))==1
    price=off if off else lo if agree else None
    o=dict(id=g['id'],title=t,platform=p,date=cd,status=r['status'],ours=r.get('amount'),price=price,off=off,taxed=taxed,got={k:v[1] for k,v in got.items()})
    (ok if price else hold).append(o)
    for k,(rank,row) in got.items():
        evidence.append({'src':row[1],'publication':NAME[k],'issue':'','date':'','region':'JP','platforms':p,'currency':'JPY','printed':row[3],'publisher':row[4],'productCode':row[7] if k in('gdr','sega') else '','amount':row[6],
            'priceType':'official retail price' if k in('nintendo','sega') else 'list price (compiled database)','released':row[5],'how':'table','conf':'high','match':g['id'],'family':FAM(k,p) if FAM(k,p)!='official' else k,'state':'accepted' if price else 'held','researched':DAY})
print(f'{len(rows)} list rows read; accepted {len(ok)}, held {len(hold)}, not found {len(miss)}')
for o in hold: print('HELD',o['id'],{k:v[6] for k,v in o['got'].items()})
print('JAPANESE DATE LOOKS WRONG IN THE CATALOGUE (two families give another date):')
for w in wrongdate: print('  ',*w)
if '--write' in sys.argv:
    out=[]
    for o in sorted(ok,key=lambda o:o['id']):
        if o['status'] not in('estimated','unknown'): continue
        ks=list(o['got']); k=next((x for x in('nintendo','sega') if x in o['got']),None)
        if k:
            row=o['got'][k]; who='Nintendo' if k=='nintendo' else 'Sega'
            e=dict(sourceType='official publisher price list',source=f"{who}, {'Nintendo 64' if k=='nintendo' else 'Mega Drive'} software list: {row[3]}",url=row[1],
                note=f"{who}'s own software list gives ¥{o['price']:,}"+(', before consumption tax.' if k=='nintendo' else '. This is a retrospective official list, and it does not say whether consumption tax is included.')+(' The game was sold with a controller.' if 'コントローラ' in row[3] else ' The game was sold with a Rumble Pak.' if '振動パック付' in row[3] else ''))
        else:
            order=[x for x in('gdr','github','kakuseix','sfcjp','cf27') if x in o['got']]; a=order[0]; b=next(x for x in order if FAM(x,o['platform'])!=FAM(a,o['platform'])); row=o['got'][a]
            e=dict(sourceType='retro game database',source=f"{NAME[a]} and {NAME[b]}: {row[3]}",url=row[1],
                note=f"¥{o['price']:,} in two separately compiled Japanese software lists ({NAME[a]} and {NAME[b]}). These are later databases, not adverts or price lists from the time."+(' Price before 5% consumption tax.' if o['taxed'] else ''))
        out.append(dict(title=o['title'],platform=o['platform'],region='JP',currency='JPY',amount=o['price'],status='documented',**e))
    json.dump(out,open(os.path.join(ROOT,f'data/sources/price-research/japan-lists-{DAY}.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
    os.makedirs(os.path.join(ROOT,'research/evidence'),exist_ok=True)
    open(os.path.join(ROOT,'research/evidence/japan.jsonl'),'w',encoding='utf-8').writelines(json.dumps(x,ensure_ascii=False)+'\n' for x in sorted(evidence,key=lambda x:(x['match'],x['src'])))
    print('written',len(out),'prices and',len(evidence),'readings')
