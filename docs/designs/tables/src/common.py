"""What the drawings of the table pattern share. Copied from docs/designs/management/src: the app's values, menu, bar, symbols.
New here: the rows of the demo (rows.txt), the line of search and filters, the table, the pages."""
import re, pathlib
HERE=pathlib.Path(__file__).resolve().parent
ICONS=HERE.parents[3]/"node_modules/lucide-react/dist/esm/icons"

def icon(n,s=18,w=2,cls=""):
    t=(ICONS/f"{n}.mjs").read_text(); t=t[t.index("node: ["):t.index("__iconData.node")]; out=""
    for tag,attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]',t,re.S):
        a=dict(re.findall(r'(\w+):\s*"([^"]*)"',attrs)); a.pop("key",None)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a.items())+"/>"
    return f'<svg class="i {cls}" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'

# ---- course symbols -------------------------------------------------------------------------------------------------
_n=[0]
def uid(): _n[0]+=1; return f"u{_n[0]}"
_tsx=(HERE.parents[3]/"src/components/qyteza/course-symbol.tsx").read_text()
BALL=re.search(r'd="(M52\.53[^"]+)"',_tsx).group(1)
GUITAR=re.search(r'guitarBody =\s*"([^"]+)"',_tsx).group(1)
def ball(size):
    u=uid(); return f'<clipPath id="{u}"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="50" fill="var(--course)"/><path clip-path="url(#{u})" fill="var(--course-ground)" d="{BALL}"/>'
def guitar(size):
    pegs="".join(f'<rect x="34.5" y="{y}" width="31" height="5" rx="2.5"/>' for y in (-57,-49,-41))
    return (f'<g fill="var(--course)">{pegs}<path d="M39.2 -58.66A3 3 0 0 1 42.18 -62H57.82A3 3 0 0 1 60.8 -58.66L57.5 -34V10H42.5V-34Z"/><path d="{GUITAR}"/></g>'
            '<circle cx="50" cy="55" r="12.5" fill="var(--course-ground)"/><rect x="32" y="87" width="36" height="6.5" rx="3.25" fill="var(--course-ground)"/>')
def square(size):
    t=size=="tile"
    hole="M48.63 73A3 3 0 0 1 46.51 67.88L74.88 39.51A3 3 0 0 1 80 41.63V70A3 3 0 0 1 77 73Z" if t else "M45.04 78.5A3.5 3.5 0 0 1 42.57 72.53L75.53 39.57A3.5 3.5 0 0 1 81.5 42.04V75A3.5 3.5 0 0 1 78 78.5Z"
    m=[f"M{x-3.05} 100V89.05a3.05 3.05 0 0 1 6.1 0V100Z" for x in (83.7,65.3,46.9,28.5)] if t else [f"M{x-1.3} 100V{89.3 if k%2==0 else 93.8}a1.3 1.3 0 0 1 2.6 0V100Z" for k,x in enumerate((91,81.6,72.2,62.8,53.4,44,34.6,25.2,15.8))]
    return f'<path fill="var(--course)" fill-rule="evenodd" d="M8.07 100A5 5 0 0 1 4.54 91.46L91.46 4.54A5 5 0 0 1 100 8.07V96A4 4 0 0 1 96 100Z{hole}"/><g fill="var(--course-ground)">'+"".join(f'<path d="{d}"/>' for d in m)+"</g>"
def palette(size):
    brush='<g transform="translate(80 -42) rotate(13) scale(1.25)"><path d="M0 -1C9 9 10 18 7.5 29H-7.5C-10 18 -8 10 0 -1Z" fill="var(--blue)"/><path d="M-6.5 39H6.5L4 74H-4Z" fill="var(--plum)"/><rect x="-8" y="27" width="16" height="13" rx="2.5" fill="var(--marigold)"/></g>'
    dabs="".join(f'<g transform="{a}"><path d="M-11 1C-11 -6 -5 -9 1 -9C8 -9 12 -5 11 1C10 7 5 8 0 8C-6 8 -11 7 -11 1Z" fill="var(--{f})"/></g>' for a,f in (("translate(16 52) rotate(70)","sky"),("translate(42 27) rotate(-18) scale(1.3)","marigold"),("translate(80 37) rotate(35) scale(1.15)","plum")))
    return ("" if size=="tile" else brush)+'<path fill="var(--course)" fill-rule="evenodd" d="M47 100C17 100 -6 80 -6 53C-6 24 21 8 53 8C85 8 107 26 107 48C107 63 96 70 83 70C70 70 64 76 66 84C68 94 60 100 47 100ZM34 75A11 11 0 1 0 56 75A11 11 0 1 0 34 75Z"/>'+dabs
SHAPE=dict(pikture=palette,matematike=square,kitare=guitar,futboll=ball)
TILE=dict(pikture="translate(14.6 12.2) scale(.7)",kitare="translate(50.5 50) rotate(28) scale(.56) translate(-50 -32.5)",matematike="translate(16 15.33) scale(.68)",futboll="translate(15 15) scale(.7)")
def cs(c): return f"--course:var(--{c});--course-ground:var(--{c}-ground)"
def tile(p,s=44):
    """A course has its shape. A place has no colour: the ticket of a booking on grey, as in the calendar."""
    c=p["course"]
    if c: return f'<svg class="tile" style="{cs(c)}" width="{s}" height="{s}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" fill="var(--tile-ground,var(--course-ground))"/><g transform="{TILE[c]}">{SHAPE[c]("tile")}</g></svg>'
    return f'<span class="tile place" style="width:{s}px;height:{s}px">{icon("ticket",round(s*.5),2)}</span>'
def figure(c,w=100): return f'<svg class="figure" style="{cs(c)}" width="{w}" height="{w*1.36}" viewBox="0 0 100 136" aria-hidden="true"><g transform="translate(0 36)">{SHAPE[c]("figure")}</g></svg>'
def town():
    toys=(("pikture","translate(176 90) scale(.6)"),("matematike","translate(60 85) scale(.65)"),("kitare","translate(111 66.75) scale(.74)"),("futboll","translate(22 112) scale(.38)"))
    return '<svg class="town" viewBox="0 0 248 150" width="224" aria-hidden="true"><circle cx="148" cy="72" r="42" fill="var(--kitare-ground)"/>'+"".join(f'<g style="{cs(c)}"><g transform="{t}">{SHAPE[c]("figure")}</g></g>' for c,t in toys)+"</svg>"

# ---- the rows of the demo ---------------------------------------------------------------------------------------------
N="\u00a0"
COURSE=dict(Pikturë="pikture",Kitarë="kitare",Matematikë="matematike",Futboll="futboll")
STATUS=dict(submitted=("Dorëzuar","inbox"),under_review=("Në shqyrtim","search"),needs_info=("Kërkon plotësim","pen-line"),waiting_list=("Në listë pritjeje","hourglass"),
 offered=("Ofertë aktive","ticket"),awaiting_payment=("Në pritje pagese","wallet"),payment_verification=("Pagesë në verifikim","landmark"),
 paid_awaiting_staff=("Paguar · Në pritje konfirmimi nga stafi","stamp"),registered=("Regjistruar","check"),refused=("Refuzuar","x"),expired=("Skaduar","clock"),cancelled=("Anuluar","minus"))
LETTERS="a b c ç d dh e ë f g gj h i j k l ll m n nj o p q r rr s sh t th u v x xh y z zh".split()
def sq(t):
    """The order of the Albanian alphabet: ç, ë and the nine double letters are letters of their own."""
    t=t.lower(); out=[]; i=0
    while i<len(t):
        w=t[i:i+2] if t[i:i+2] in LETTERS else t[i]; out.append(LETTERS.index(w) if w in LETTERS else -1); i+=len(w)
    return out
_k,_a=(HERE/"rows.txt").read_text().split("# Aplikimet")
def _rows(t): return [[c.strip() for c in l.split("|")] for l in t.splitlines()[1:] if "|" in l]
KIDS=[dict(name=n,age=int(a),parent=p,phone=f,groups=[] if g=="—" else g.split(" + "),marks=[int(x) for x in m.split("/")]) for n,a,p,f,g,m in _rows(_k)]
KIDS.sort(key=lambda k:sq(k["name"]))
AGE={k["name"]:k["age"] for k in KIDS}
APPS=[dict(id=i,name=n,parent=p,group=g,status=s,at=t) for i,n,p,g,s,t in _rows(_a)]
APPS.sort(key=lambda a:(a["at"],a["id"]),reverse=True)
MONTH="janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor".split()
def moment(t):
    d,h=t.split("T"); m,d=int(d[5:7]),int(d[8:]); return f"{dict({14:'Sot',13:'Dje'}).get(d) if m==12 and d>12 else f'{d} {MONTH[m-1]}'}, {h}"
def course(g): return COURSE[g.split()[0]]
def small(c,s=24): return tile(dict(course=c),s)
def group(g,s=24): return f'<span class="g">{small(course(g),s)}<span>{g.replace(" vjeç",N+"vjeç")}</span></span>'
def status(s): return f'<span class="st">{icon(STATUS[s][1],16,2.25)}<span>{STATUS[s][0]}</span></span>'

# ---- the pattern ------------------------------------------------------------------------------------------------------
def search(t): return f'<label class="search">{icon("search",18)}<input type="search" placeholder="{t}" aria-label="{t}"></label>'
def filt(name,chosen=(),opened=False):
    """The button says what is chosen: nothing, the one value, or the first value and how many more."""
    v=f': <b>{chosen[0]}</b>' if chosen else ""; more=f' <b class="more">+{len(chosen)-1}</b>' if len(chosen)>1 else ""
    return f'<button class="f{" on" if chosen else ""}" aria-expanded="{str(opened).lower()}"><span>{name}{v}{more}</span>{icon("chevron-up" if opened else "chevron-down",16)}</button>'
def th(t,cls="",sort=None):
    a=f' aria-sort="{dict(up="ascending",down="descending")[sort]}"' if sort else ""
    return f'<th scope="col" class="{cls}"{a}><button>{t}{icon("arrow-"+sort,16,2.25) if sort else ""}</button></th>'
def pager(text,n):
    nums="".join(f'<li><button{" aria-current=page" if i==1 else ""} aria-label="Faqja {i}">{i}</button></li>' for i in range(1,n+1))
    return f'<div class="pager"><p>{text}</p><nav aria-label="Faqet"><ul><li><button class="step" disabled>{icon("chevron-left",18)}E mëparshmja</button></li>{nums}<li><button class="step">Tjetra{icon("chevron-right",18)}</button></li></ul></nav></div>'

# ---- page -----------------------------------------------------------------------------------------------------------
CSS="""
:root{--text:oklch(.3053 .0364 212.78);--main:oklch(.4417 .0714 205.54);--main-strong:oklch(.382 .0615 206.11);--main-muted:oklch(.9071 .0247 187.28);
--tint:oklch(.945 .0138 174.16);--tint-strong:oklch(.9139 .0193 176.4);--background:oklch(.9882 .0069 88.64);--card:#fff;--muted:oklch(.4988 .0302 208.32);
--on-ground-muted:oklch(.4338 .0303 202.3);--border:oklch(.9247 .0103 145.49);--input:oklch(.6366 .0285 190.5);--shadow-sheet:0 12px 32px -16px oklch(.3053 .0364 212.78/.16);
--marigold:oklch(.9005 .1018 88.38);--sky:oklch(.9301 .0265 257.03);--blue:oklch(.5921 .1392 262.31);--plum:oklch(.5013 .1025 342.92);
--pikture:oklch(.6742 .1467 32.36);--pikture-ground:oklch(.9346 .0312 40.08);--matematike:var(--blue);--matematike-ground:var(--sky);--kitare:var(--plum);--kitare-ground:var(--marigold);
--futboll:oklch(.5746 .0969 158.47);--futboll-ground:oklch(.932 .0477 126.75);--no-ground:oklch(.9247 .0103 145.49)}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-font-smoothing:antialiased}
body{font-family:Gabarito,system-ui,sans-serif;font-size:15px;line-height:22px;color:var(--text);background:var(--tint);font-variant-numeric:tabular-nums;width:1440px;height:900px;overflow:hidden;position:relative}
button{font:inherit;color:inherit;background:none;border:0;text-align:left;cursor:pointer}ul,ol{list-style:none}
:focus-visible{outline:2px solid var(--main);outline-offset:2px}
.i,.mark,.tile{display:block;flex:none}.muted{color:var(--muted)}b,strong{font-weight:600}
aside{position:absolute;inset:0 auto 0 0;width:248px}
.logo{display:block;width:112px;margin:12px auto 0}.fold{position:absolute;left:209px;top:21px;color:var(--main)}
nav{position:absolute;top:127px;left:12px;right:12px;display:grid;gap:4px}
nav a{display:flex;align-items:center;gap:12px;height:56px;padding:0 12px;border-radius:16px;text-decoration:none;color:inherit}nav .i{color:var(--main)}
nav strong{display:block;font-size:16px;line-height:22px}nav small{display:block;font-size:14px;line-height:18px;color:var(--muted)}
nav [aria-current]{background:var(--main);color:#fff}nav [aria-current] .i{color:#fff}nav [aria-current] small{color:var(--main-muted)}
.foot{position:absolute;left:0;right:0;bottom:0}.town{display:block;margin:0 12px}.floor{height:20px;border-top:2px solid var(--main)}
.bar{position:absolute;left:248px;right:32px;top:0;height:60px;display:flex;align-items:center;gap:8px;color:var(--main)}
.find{display:flex;align-items:center;gap:10px;width:300px;height:40px;background:#fff;border-radius:12px;padding:0 10px 0 14px;color:var(--main)}.find span{color:var(--muted)}
.find kbd{margin-left:auto;font:600 11px/18px Gabarito;border:1px solid oklch(.4417 .0714 205.54/.3);border-radius:5px;padding:0 6px}
.demo{margin:0 8px 0 auto;height:28px;border-radius:14px;background:var(--marigold);color:var(--text);padding:0 12px;font-size:14px;line-height:28px;font-weight:500}
.ib{width:44px;height:44px;display:grid;place-items:center}
.who{display:flex;align-items:center;gap:10px;margin-left:8px;color:var(--text);white-space:nowrap}.who>span{width:36px;height:36px;border-radius:50%;background:#fff;color:var(--main);font-weight:700;font-size:14px;display:grid;place-items:center}
.who strong,.who small{display:block;font-size:15px;line-height:18px}.who small{font-size:14px;color:var(--muted)}
main{position:absolute;left:248px;right:0;top:60px;bottom:0;background:var(--background);border-top-left-radius:20px;padding:28px 32px 0;overflow:hidden}
.head{display:flex;justify-content:space-between;align-items:center}
h1{font-size:42px;line-height:42px;font-weight:700;letter-spacing:-.02em;color:var(--main)}.head p{margin-top:8px;color:var(--muted)}
h2{font-size:17px;line-height:20px;font-weight:600}h2 span{font-weight:400;color:var(--muted);margin-left:8px}
.tile{border-radius:26%;overflow:hidden}.tile.place{display:grid;place-items:center;background:var(--tile-ground,var(--no-ground));color:var(--main)}
a{color:inherit;text-decoration:none}"""
TABLE="""
button:disabled{cursor:default}
.tools{display:flex;align-items:center;gap:8px}
.search{display:flex;align-items:center;gap:8px;width:340px;height:40px;border:1px solid var(--input);border-radius:12px;background:#fff;padding:0 12px;color:var(--main)}
.search input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;font-size:16px;color:var(--text)}.search input::placeholder{color:var(--muted);opacity:1}
.f{display:inline-flex;align-items:center;gap:6px;height:40px;border-radius:12px;background:#fff;border:1px solid var(--input);padding:0 10px 0 14px;font-weight:500;white-space:nowrap}.f .i{color:var(--main)}
.f.on{background:var(--tint-strong);border-color:var(--main);font-weight:400}.more{color:var(--main)}
.count{margin-left:auto;white-space:nowrap;color:var(--muted)}.count b{color:var(--text)}
.chips{display:flex;align-items:center;gap:6px;margin-top:10px}
.chip{display:inline-flex;align-items:center;gap:4px;height:28px;border-radius:9px;background:var(--tint-strong);padding:0 6px 0 10px;font-size:14px;font-weight:500;white-space:nowrap}.chip .i{color:var(--main)}
.clear{height:28px;padding:0 8px;font-size:14px;font-weight:600;color:var(--main);white-space:nowrap}
table{border-collapse:separate;border-spacing:0;table-layout:fixed;width:calc(100% + 24px);margin:10px -12px 0}
th{height:36px;padding:0;border-bottom:1px solid var(--border);font-weight:500;text-align:left}
th button{display:inline-flex;align-items:center;gap:4px;height:36px;font-size:14px;font-weight:500;color:var(--muted)}th[aria-sort] button{color:var(--main);font-weight:700}
td{height:36px;padding:0;white-space:nowrap}tbody tr:first-child td{height:40px;padding-top:4px}
th:first-child,td:first-child{padding-left:12px}th:last-child,td:last-child{padding-right:12px}
td:first-child{border-radius:12px 0 0 12px}td:last-child{border-radius:0 12px 12px 0}
.r{text-align:right}.n{font-weight:600}.age{color:var(--muted);font-weight:400;margin-left:6px}
.g{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}.st{display:flex;align-items:center;gap:6px;font-weight:500;white-space:nowrap}.st .i{color:var(--main)}
.pager{display:flex;align-items:center;justify-content:space-between;margin:12px -12px 0;padding:12px 2px 0 12px;border-top:1px solid var(--border)}.pager p{color:var(--muted)}
.pager nav{position:static;display:block}.pager ul{display:flex;gap:4px}.pager button{display:flex;align-items:center;justify-content:center;gap:4px;min-width:40px;height:40px;border-radius:12px;font-weight:500}
.pager .step{padding:0 10px;color:var(--main);font-weight:600}.pager .step:disabled{color:var(--muted);font-weight:400}.pager .i{color:inherit}.pager [aria-current]{background:var(--tint-strong);color:var(--main);font-weight:700}
.bell{position:relative}.bell b{position:absolute;right:2px;top:3px;width:19px;height:19px;border-radius:50%;background:var(--main);color:#fff;font-size:12px;line-height:19px;text-align:center}
.tabs{display:flex;gap:28px;height:44px;margin:16px -32px 0;padding:0 32px;border-bottom:1px solid var(--border)}.tabs button{position:relative;font-size:16px;font-weight:500;color:var(--muted);white-space:nowrap}.tabs button span{margin-left:4px}
.tabs [aria-selected=true]{color:var(--main);font-weight:700}.tabs [aria-selected=true]::after{content:"";position:absolute;left:0;right:0;bottom:-1px;height:4px;border-radius:3px 3px 0 0;background:var(--main)}
.box{display:grid;place-items:center;flex:none;width:18px;height:18px;border-radius:5px;border:1.5px solid var(--input);background:#fff}.box.on{background:var(--main);border-color:var(--main)}.opts .box .i{color:#fff}
.opts button{display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 10px;border-radius:10px;white-space:nowrap}.opts .i{color:var(--main)}.opts [aria-checked=true]{font-weight:600}.opts em{margin-left:auto;font-style:normal;font-weight:400;color:var(--muted)}
"""
TABS=(("Për shqyrtim",6),("Lista e pritjes",6),("Pagesat",4),("Për konfirmim",1),("Të gjitha",23))
def tabs(now): return '<div class="tabs" role="tablist" aria-label="Radhët e punës">'+"".join(f'<button role="tab" aria-selected="{str(t==now).lower()}">{t} <span>{n}</span></button>' for t,n in TABS)+"</div>"
def chips(names): return '<div class="chips">'+"".join(f'<button class="chip" aria-label="Hiq filtrin: {t}">{t}{icon("x",14,2.25)}</button>' for t in names)+'<button class="clear">Pastro filtrat</button></div>'
def box(on): return f'<span class="box{" on" if on else ""}">{icon("check",14,3) if on else ""}</span>'
def options(chosen):
    """All the states in the order of the process, each with the number of rows it would bring."""
    return '<ul class="opts" role="group" aria-label="Gjendja">'+"".join(f'<li><button role="checkbox" aria-checked="{str(k in chosen).lower()}">{box(k in chosen)}{icon(i,16,2.25)}<span>{t}</span><em>{sum(a["status"]==k for a in APPS)}</em></button></li>' for k,(t,i) in STATUS.items())+"</ul>"
# One choice, used by T2 at both widths: who waits for a place and who has one.
CHOSEN=("waiting_list","registered"); NAMES=[STATUS[k][0] for k in CHOSEN]; FOUND=[a for a in APPS if a["status"] in CHOSEN]
assert len(KIDS)==45 and len(APPS)==23 and len(FOUND)==8 and all(a["name"] in AGE for a in APPS)
PHONE="""
body{width:390px;background:var(--background);overflow:hidden}
.mbar{display:flex;align-items:center;height:56px;background:var(--tint);color:var(--main);padding:0 12px 0 8px}.mbar .demo{margin:0 auto 0 0}.mbar .me{width:36px;height:36px;margin-left:4px;border-radius:50%;background:#fff;font-weight:700;font-size:14px;display:grid;place-items:center}
.m{padding:20px 16px 0}h1{font-size:38px;line-height:38px}.when2{margin-top:6px;color:var(--muted)}
.m .search{width:100%;height:44px;margin-top:20px}.two{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}.two .f{height:44px;width:100%;font-size:16px}.two .f>.i:last-child{margin-left:auto}.num{min-width:20px;height:20px;border-radius:10px;background:var(--main);color:#fff;font-size:13px;line-height:20px;font-weight:600;text-align:center}
.m .chips{margin-top:8px}.m .chip{height:44px;border-radius:12px;font-size:15px;padding:0 10px 0 12px}.m .clear{height:44px;font-size:15px}
.m .count{margin:18px 0 6px;font-size:17px;line-height:22px}
.cards>li{padding:11px 0;border-radius:16px}.l{display:flex;justify-content:space-between;align-items:baseline;gap:12px;line-height:24px}.l>*{white-space:nowrap}.l.c{align-items:center}.l .n{font-size:17px}.l .n .age{font-size:15px}.sub{color:var(--muted)}
.m .pager{display:block;margin:8px 0 0;padding:14px 0 0}.m .pager ul{justify-content:space-between;margin:6px -10px 0}.m .pager button{min-width:44px;height:44px}
"""
def mbar(): return f'<div class="mbar"><span class="ib">{icon("panel-left",20)}</span><span class="demo">Të dhëna demo</span><span class="ib">{icon("search",20)}</span><span class="ib bell">{icon("bell",20)}<b>3</b></span><span class="me">MF</span></div>'
def phone(name,title,css,content,height):
    (HERE/f"{name}.html").write_text(f'<!doctype html><html lang="sq"><head>{HEAD}<title>{title}</title><style>{CSS}{TABLE}{PHONE}{css}body{{height:{height}px}}</style></head><body>{content}</body></html>')
def mtools(placeholder,sort,arrow,n=0):
    return f'{search(placeholder)}<div class="two"><button class="f{" on" if n else ""}">{icon("sliders-horizontal",18)}<b>Filtrat</b>{f"<span class=num>{n}</span>" if n else ""}</button><button class="f" aria-label="Rendit sipas: {sort}">{icon("arrow-"+arrow,18)}<span>{sort}</span>{icon("chevron-down",16)}</button></div>'
NAV=(("clipboard-list","Aplikimet","Stafi i Qytezës"),("backpack","Fëmijët","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi"),("landmark","Pagesat","Financa"))
HEAD='<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=block">'
TIME="E hënë, 14 dhjetor 2026, ora 16:40"
def page(name,title,css,content,height=900):
    nav="".join(f'<a href="#"{" aria-current=page" if t==title else ""}>{icon(i,20)}<span><strong>{t}</strong><small>{c}</small></span></a>' for i,t,c in NAV)
    html=f"""<!doctype html><html lang="sq"><head>{HEAD}<title>{title}</title><style>{CSS}{TABLE}{css}body{{height:{height}px}}</style></head><body>
<aside><img class="logo" src="../../../../public/brand/qyteza-logo.svg" alt="Qyteza e Fëmijëve, Korçë"><span class="fold">{icon("panel-left",18)}</span><nav>{nav}</nav><div class="foot">{town()}<div class="floor"></div></div></aside>
<div class="bar"><div class="find">{icon("search",20)}<span>Kërkoni një faqe…</span><kbd>⌘ J</kbd></div><span class="demo">Të dhëna demo</span><span class="ib bell">{icon("bell",20)}<b>3</b></span><span class="ib">{icon("moon",20)}</span><div class="who"><span>MF</span><div><strong>Mimoza Frashëri</strong><small>Stafi i Qytezës</small></div></div></div>
<main><header class="head"><div><h1>{title}</h1><p>{TIME}</p></div></header>{content}</main></body></html>"""
    (HERE/f"{name}.html").write_text(html)
