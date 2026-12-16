"""What the three drawings of Kontratat share. The frame (values, menu, bar, symbols) is copied from
docs/designs/management/src/common.py, which was copied from finance. New here: the contracts of the demo, their dates,
the parts of a record (steps, facts, months, conflicts) and the grounds of the calendar of places."""
import re, pathlib, datetime as dt
HERE=pathlib.Path(__file__).resolve().parent
ICONS=HERE.parents[3]/"node_modules/lucide-react/dist/esm/icons"

def icon(n,s=18,w=2,cls=""):
    t=(ICONS/f"{n}.mjs").read_text()
    m=re.search(r"from '\./([\w-]+)\.mjs'",t)
    if "node: [" not in t and m: t=(ICONS/f"{m.group(1)}.mjs").read_text()
    t=t[t.index("node: ["):t.index("__iconData.node")]; out=""
    for tag,attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]',t,re.S):
        a=dict(re.findall(r'(\w+):\s*"([^"]*)"',attrs)); a.pop("key",None)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a.items())+"/>"
    return f'<svg class="i {cls}" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'

# ---- course symbols, only for the town in the menu --------------------------------------------------------------------
_tsx=(HERE.parents[3]/"src/components/qyteza/course-symbol.tsx").read_text()
BALL=re.search(r'd="(M52\.53[^"]+)"',_tsx).group(1)
GUITAR=re.search(r'guitarBody =\s*"([^"]+)"',_tsx).group(1)
_n=[0]
def uid(): _n[0]+=1; return f"u{_n[0]}"
def ball(size):
    u=uid(); return f'<clipPath id="{u}"><circle cx="50" cy="50" r="47"/></clipPath><circle cx="50" cy="50" r="50" fill="var(--course)"/><path clip-path="url(#{u})" fill="var(--course-ground)" d="{BALL}"/>'
def guitar(size):
    pegs="".join(f'<rect x="34.5" y="{y}" width="31" height="5" rx="2.5"/>' for y in (-57,-49,-41))
    return (f'<g fill="var(--course)">{pegs}<path d="M39.2 -58.66A3 3 0 0 1 42.18 -62H57.82A3 3 0 0 1 60.8 -58.66L57.5 -34V10H42.5V-34Z"/><path d="{GUITAR}"/></g>'
            '<circle cx="50" cy="55" r="12.5" fill="var(--course-ground)"/><rect x="32" y="87" width="36" height="6.5" rx="3.25" fill="var(--course-ground)"/>')
def square(size):
    m=[f"M{x-1.3} 100V{89.3 if k%2==0 else 93.8}a1.3 1.3 0 0 1 2.6 0V100Z" for k,x in enumerate((91,81.6,72.2,62.8,53.4,44,34.6,25.2,15.8))]
    return '<path fill="var(--course)" fill-rule="evenodd" d="M8.07 100A5 5 0 0 1 4.54 91.46L91.46 4.54A5 5 0 0 1 100 8.07V96A4 4 0 0 1 96 100ZM45.04 78.5A3.5 3.5 0 0 1 42.57 72.53L75.53 39.57A3.5 3.5 0 0 1 81.5 42.04V75A3.5 3.5 0 0 1 78 78.5Z"/><g fill="var(--course-ground)">'+"".join(f'<path d="{d}"/>' for d in m)+"</g>"
def palette(size):
    brush='<g transform="translate(80 -42) rotate(13) scale(1.25)"><path d="M0 -1C9 9 10 18 7.5 29H-7.5C-10 18 -8 10 0 -1Z" fill="var(--blue)"/><path d="M-6.5 39H6.5L4 74H-4Z" fill="var(--plum)"/><rect x="-8" y="27" width="16" height="13" rx="2.5" fill="var(--marigold)"/></g>'
    dabs="".join(f'<g transform="{a}"><path d="M-11 1C-11 -6 -5 -9 1 -9C8 -9 12 -5 11 1C10 7 5 8 0 8C-6 8 -11 7 -11 1Z" fill="var(--{f})"/></g>' for a,f in (("translate(16 52) rotate(70)","sky"),("translate(42 27) rotate(-18) scale(1.3)","marigold"),("translate(80 37) rotate(35) scale(1.15)","plum")))
    return brush+'<path fill="var(--course)" fill-rule="evenodd" d="M47 100C17 100 -6 80 -6 53C-6 24 21 8 53 8C85 8 107 26 107 48C107 63 96 70 83 70C70 70 64 76 66 84C68 94 60 100 47 100ZM34 75A11 11 0 1 0 56 75A11 11 0 1 0 34 75Z"/>'+dabs
SHAPE=dict(pikture=palette,matematike=square,kitare=guitar,futboll=ball)
def cs(c): return f"--course:var(--{c});--course-ground:var(--{c}-ground)"
def town():
    toys=(("pikture","translate(176 90) scale(.6)"),("matematike","translate(60 85) scale(.65)"),("kitare","translate(111 66.75) scale(.74)"),("futboll","translate(22 112) scale(.38)"))
    return '<svg class="town" viewBox="0 0 248 150" width="224" aria-hidden="true"><circle cx="148" cy="72" r="42" fill="var(--kitare-ground)"/>'+"".join(f'<g style="{cs(c)}"><g transform="{t}">{SHAPE[c]("figure")}</g></g>' for c,t in toys)+"</svg>"

# ---- words and numbers ------------------------------------------------------------------------------------------------
N=" "
def lek(n): return f"{n:,}".replace(",",N)+N+"lekë"
MONTH="janar shkurt mars prill maj qershor korrik gusht shtator tetor nëntor dhjetor".split()
DAY="e hënë,e martë,e mërkurë,e enjte,e premte,e shtunë,e diel".split(",")
def plural(n,one,other): return f"{n}{N}{one if n==1 else other}"
def dmy(d,year=True): return f"{d.day}{N}{MONTH[d.month-1]}"+(f" {d.year}" if year else "")
D=dt.date
TODAY=D(2026,12,14)

def dates(a,b,wd):
    out=[]; x=a
    while x<=b:
        if x.weekday() in wd: out.append(x)
        x+=dt.timedelta(1)
    return out

# ---- the contracts of the demo ----------------------------------------------------------------------------------------
# step: prep (Përgatitje) · check (Kontroll dhe miratim) · approved (miratuar, waits for Aktivizim) · active · closed
STATUS=dict(prep=("Në përgatitje","file-pen-line"),check=("Në kontroll","calendar-search"),approved=("Miratuar · Në pritje aktivizimi","stamp"),active=("Aktive","file-check"),closed=("Mbyllur","archive"))
def C(**k): return k
K=[
 C(no="K-2026-016",party="Klubi i veteranëve të futbollit",kind="Klub sportiv",rep="Ilir Tona",phone="069 000 00 81",place="Fusha 2",
   wd=[2,6],time="10:00–11:30",hours=1.5,rate=1800,start=D(2026,12,16),end=D(2027,6,30),step="check",
   waits="staff",what="2 konflikte për t’u zgjidhur",when="Nis më 16 dhjetor, pas 2 ditësh",holidays=[D(2027,3,14),D(2027,3,28),D(2027,5,2)],
   conflicts=[D(2026,12,16),D(2026,12,20)]),
 C(no="K-2026-004",party="Klubi i volejbollit",kind="Klub sportiv",rep="Arjan Shehu",phone="069 000 00 84",place="Palestra 1",
   wd=[1],time="17:00–18:00",hours=1,rate=1500,start=D(2026,9,1),end=D(2026,12,31),step="active",
   waits="staff",what="Mbaron më 31 dhjetor: rinovimi",when="Pas 17 ditësh",holidays=[D(2026,12,8)],out=[D(2026,12,29)],act="Nr. prot. 1184, 28 gusht 2026"),
 C(no="K-2026-013",party="Klubi i hendbollit të vajzave",kind="Klub sportiv",rep="Gentian Bello",phone="069 000 00 83",place="Palestra 1",
   wd=[3],time="18:00–19:30",hours=1.5,rate=1500,start=D(2027,1,7),end=D(2027,6,24),step="approved",
   waits="auth",what="Akti i nënshkruar, për aktivizim",when="Miratuar më 11 dhjetor"),
 C(no="K-2026-017",party="Shkolla e vallëzimit “Ritmi”",kind="Shkollë private",rep="Dorina Leka",phone="069 000 00 82",place="Palestra 2",
   wd=[1,4],time="17:00–18:30",hours=1.5,rate=1500,start=D(2027,1,12),end=D(2027,6,25),step="prep",
   waits="party",what="Mungon autorizimi i përfaqësueses",when="Kërkuar më 9 dhjetor"),
 C(no="K-2026-007",party="Klubi i basketbollit",kind="Klub sportiv",rep="Erion Marku",phone="069 000 00 85",place="Palestra 2",
   wd=[0,3],time="19:00–20:30",hours=1.5,rate=1500,start=D(2026,9,3),end=D(2027,6,28),step="active",waits=None,what="Detyrimi i dhjetorit: pagesë në verifikim",when="Deri më 28 qershor 2027"),
 C(no="K-2026-009",party="Klubi i futsallit",kind="Klub sportiv",rep="Besnik Hoxha",phone="069 000 00 86",place="Sporti i Vogël",
   wd=[2],time="20:00–21:30",hours=1.5,rate=1200,start=D(2026,10,7),end=D(2027,5,26),step="active",waits=None,what="Versioni 2: aneks për orën, nga 4 nëntori",when="Deri më 26 maj 2027"),
 C(no="K-2026-010",party="Shkolla e futbollit",kind="Shkollë sportive",rep="Klodian Rama",phone="069 000 00 87",place="Fusha 2",
   wd=[5],time="10:00–12:00",hours=2,rate=1800,start=D(2026,9,5),end=D(2027,6,26),step="active",waits=None,what="Asnjë hap në pritje",when="Deri më 26 qershor 2027"),
]
BY={k["no"]:k for k in K}
WAITS=dict(staff="Presin stafin e QSK-së",auth="Presin përgjegjësin e autorizuar",party="Presin palën")
def pattern(k,every=True):
    days=[DAY[i][2:] for i in k["wd"]]; d=" dhe të ".join(days)
    return (f"Çdo të {d}" if every else f"{d[0].upper()+d[1:]}")+f", {k['time']}"
def short(k):
    ab=dict(zip(range(7),"hën mar mër enj pre sht die".split()))
    return " e ".join(ab[i] for i in k["wd"])+f" {k['time']}"
def period(k):
    a,b=k["start"],k["end"]
    return f"{a.day}{N}{MONTH[a.month-1]}"+(f" {a.year}" if a.year!=b.year else "")+f" – {dmy(b)}"
for k in K:
    k["all"]=dates(k["start"],k["end"],k["wd"]); k.setdefault("holidays",[]); k.setdefault("out",[]); k.setdefault("conflicts",[])
    k["kept"]=[d for d in k["all"] if d not in k["holidays"] and d not in k["out"]]
    k["per"]=round(k["hours"]*k["rate"])
V=BY["K-2026-004"]; VET=BY["K-2026-016"]
assert len(V["all"])==18 and len(V["kept"])==16 and len(VET["all"])==57 and len(VET["kept"])==54

def status(k,extra=""):
    t,i=STATUS[k["step"]]; return f'<span class="st">{icon(i,17)}<span>{t}{extra}</span></span>'

# ---- page ------------------------------------------------------------------------------------------------------------
CSS="""
:root{--text:oklch(.3053 .0364 212.78);--main:oklch(.4417 .0714 205.54);--main-strong:oklch(.382 .0615 206.11);--main-muted:oklch(.9071 .0247 187.28);
--tint:oklch(.945 .0138 174.16);--tint-strong:oklch(.9139 .0193 176.4);--background:oklch(.9882 .0069 88.64);--card:#fff;--muted:oklch(.4988 .0302 208.32);
--on-ground-muted:oklch(.4338 .0303 202.3);--border:oklch(.9247 .0103 145.49);--input:oklch(.6366 .0285 190.5);--shadow-sheet:0 12px 32px -16px oklch(.3053 .0364 212.78/.16);
--marigold:oklch(.9005 .1018 88.38);--sky:oklch(.9301 .0265 257.03);--blue:oklch(.5921 .1392 262.31);--plum:oklch(.5013 .1025 342.92);
--pikture:oklch(.6742 .1467 32.36);--pikture-ground:oklch(.9346 .0312 40.08);--matematike:var(--blue);--matematike-ground:var(--sky);--kitare:var(--plum);--kitare-ground:var(--marigold);
--futboll:oklch(.5746 .0969 158.47);--futboll-ground:oklch(.932 .0477 126.75);--no-ground:oklch(.9247 .0103 145.49);
--contract:color-mix(in oklab,var(--main) 24%,#fff);--contract-soft:color-mix(in oklab,var(--main) 9%,#fff);--house:color-mix(in oklab,var(--marigold) 18%,var(--no-ground))}
*{box-sizing:border-box;margin:0;padding:0}html{-webkit-font-smoothing:antialiased}
body{font-family:Gabarito,system-ui,sans-serif;font-size:15px;line-height:22px;color:var(--text);background:var(--tint);font-variant-numeric:tabular-nums;width:1440px;overflow:hidden;position:relative}
button{font:inherit;color:inherit;background:none;border:0;text-align:left;cursor:pointer}ul,ol{list-style:none}
.i{display:block;flex:none}.muted{color:var(--muted)}b,strong{font-weight:600}
aside{position:absolute;left:0;top:0;height:900px;width:248px}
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
.who strong{display:block;font-size:15px;line-height:18px}
main{position:absolute;left:248px;right:0;top:60px;bottom:0;background:var(--background);border-top-left-radius:20px;padding:28px 32px 0;overflow:hidden}
.head{display:flex;justify-content:space-between;align-items:center;gap:16px}
h1{font-size:42px;line-height:42px;font-weight:700;letter-spacing:-.02em;color:var(--main)}.head p{margin-top:8px;color:var(--muted)}
.tools{display:flex;gap:8px;align-items:center}
.search{display:flex;align-items:center;gap:8px;width:280px;height:44px;background:#fff;border:1px solid var(--input);border-radius:12px;padding:0 14px;font-size:16px;color:var(--muted)}.search .i{color:var(--main)}
.filter{display:inline-flex;align-items:center;gap:8px;height:44px;border-radius:12px;background:#fff;border:1px solid var(--input);padding:0 14px;font-size:16px;font-weight:500;color:var(--text)}.filter .i{color:var(--main)}
h2{font-size:17px;line-height:22px;font-weight:600}h2 span{font-weight:400;color:var(--muted);margin-left:8px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;border-radius:12px;padding:0 18px;font-size:16px;font-weight:600;white-space:nowrap}
.solid{background:var(--main);color:#fff}.tinted{background:var(--tint);color:var(--main)}.quiet{color:var(--main);font-weight:500;padding:0 10px}
.btn[aria-disabled]{background:oklch(.9247 .0103 145.49);color:oklch(.5 .02 208)}
.sm{height:36px;padding:0 12px;font-size:15px;border-radius:10px}
.st{display:inline-flex;align-items:center;gap:7px;font-weight:500;line-height:20px;white-space:nowrap}.st .i{color:var(--main)}
.sheet{background:#fff;border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sheet)}
a{color:inherit;text-decoration:none}.ln{color:var(--main);font-weight:600;text-decoration:underline;text-decoration-color:oklch(.4417 .0714 205.54/.35);text-decoration-thickness:1.5px;text-underline-offset:4px}

/* ---- the record ---- */
.rec{overflow:hidden}
.rhead{background:var(--contract);padding:22px 28px 20px;position:relative}
.rhead .no{display:flex;gap:12px;align-items:center;color:var(--on-ground-muted);font-weight:500}
.rhead h2{font-size:30px;line-height:36px;font-weight:700;letter-spacing:-.02em;color:var(--main);margin-top:6px;text-wrap:balance}
.rhead .sub{margin-top:4px;font-size:16px}.rhead .glyph{position:absolute;right:24px;top:22px;color:var(--main);opacity:.9}
.rsec{padding:20px 28px;border-top:1px solid var(--border)}.rsec:first-of-type{border-top:0}
.rsec h3{font-size:17px;line-height:22px;font-weight:600;display:flex;flex-wrap:wrap;align-items:baseline;column-gap:8px}.rsec h3 span{font-weight:400;color:var(--muted)}
.rsec h3 .right{margin-left:auto}
.next p{margin-top:6px;max-width:620px;text-wrap:pretty}.next .acts{display:flex;gap:8px;margin-top:14px;align-items:center;flex-wrap:wrap}
.why{display:flex;gap:8px;align-items:flex-start;margin-top:10px;font-weight:500}.why .i{color:var(--main);margin-top:2px}
.steps{display:flex;gap:0;margin-top:16px;align-items:center}
.steps li{display:flex;align-items:center;gap:7px;font-size:14px;line-height:18px;white-space:nowrap;color:var(--on-ground-muted)}
.steps li+li::before{content:"";display:block;width:18px;height:1.5px;background:oklch(.4417 .0714 205.54/.35);margin:0 8px}
.steps .dot{width:16px;height:16px;border-radius:50%;display:grid;place-items:center;flex:none}
.steps .done .dot{background:var(--main);color:#fff}.steps .now{color:var(--text);font-weight:600}.steps .now .dot{border:2px solid var(--main);background:#fff}.steps .now .dot::after{content:"";width:6px;height:6px;border-radius:50%;background:var(--main)}
.steps .later .dot{border:1.5px dashed var(--on-ground-muted)}
.facts{display:grid;grid-template-columns:150px 1fr;column-gap:16px;row-gap:8px;margin-top:12px}.facts dt{color:var(--muted)}.facts dd{font-weight:500}
.facts.st2{grid-template-columns:1fr 1fr;row-gap:12px}.facts.st2 dt{font-size:14px;line-height:18px}.facts.st2 dd{line-height:20px}
/* months: one square per date */
.legend{display:flex;gap:16px;margin-top:8px;font-size:14px;color:var(--muted);flex-wrap:wrap}.legend span{display:inline-flex;gap:6px;align-items:center}
.legend .d{width:16px;height:16px;font-size:0}.legend .d.clash::after{position:static;background:none;color:var(--text);font-size:12px;line-height:16px;width:auto;height:auto}
.months{margin-top:12px;display:grid;row-gap:6px}
.mrow{display:grid;grid-template-columns:92px 1fr auto;column-gap:12px;align-items:center;min-height:36px}
.mrow .m{font-weight:500}.mrow .sq{display:flex;gap:5px;flex-wrap:wrap}.mrow .amt{text-align:right;line-height:18px;white-space:nowrap}.mrow .amt small{display:flex;justify-content:flex-end;font-size:14px;color:var(--muted)}.mrow .amt .st{gap:5px;font-weight:400}
.d{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font-size:13px;font-weight:600;position:relative;flex:none}
.d.past{background:var(--contract)}
.d.next{background:#fff;box-shadow:inset 0 0 0 1.5px var(--main)}
.d.prop{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--main)}
.d.out{border:1.5px dashed var(--muted);color:var(--muted);font-weight:500;text-decoration:line-through}
.d.clash{background:#fff;box-shadow:inset 0 0 0 2.5px var(--text)}
.d.clash::after{content:"≠";position:absolute;right:-6px;top:-7px;width:16px;height:16px;border-radius:50%;background:var(--text);color:#fff;font-size:12px;line-height:16px;text-align:center;font-weight:700}
.d.today{outline:2px solid var(--marigold);outline-offset:2px}
/* conflicts */
.cf{border-radius:14px;background:#fff;border:1.5px solid var(--text);padding:14px 16px 16px;margin-top:12px}
.cf .when{display:flex;align-items:baseline;gap:10px}.cf .when strong{font-size:16px}
.cf .with{display:flex;gap:8px;align-items:flex-start;margin-top:6px}.cf .with .i{color:var(--main);margin-top:2px}
.cf .opts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;align-items:center}.cf .hint{font-size:14px;color:var(--muted);margin-top:8px}
.stripw{position:relative;padding-left:86px;margin-top:12px}.stripw .lb{position:absolute;left:0;top:0;height:28px;display:flex;align-items:center;font-size:13px;font-weight:500;color:var(--muted)}
.strip{position:relative;height:60px;border-radius:8px;background:#fff;box-shadow:inset 0 0 0 1px var(--border)}
.strip .b{position:absolute;height:22px;border-radius:6px}
.strip .ov{position:absolute;top:0;bottom:0;z-index:2;background:oklch(.3053 .0364 212.78/.13);border-left:2px solid var(--text);border-right:2px solid var(--text)}
.strip .mt{background:repeating-linear-gradient(-45deg,color-mix(in oklab,var(--no-ground) 45%,#fff) 0 5px,var(--no-ground) 5px 10px)}
.strip .bk{background:var(--tint)}
.strip .ct{background:var(--contract-soft);box-shadow:inset 0 0 0 1.5px var(--main);color:var(--main);font-weight:600}
.ticks{position:relative;height:16px;font-size:12px;color:var(--muted);margin-top:2px}.ticks span{position:absolute;transform:translateX(-50%)}
/* documents, history */
.docs li{display:flex;gap:10px;align-items:center;padding:7px 0}.docs .i{color:var(--main)}.docs small{color:var(--muted);margin-left:auto;font-size:14px}
.hist{margin-top:10px;display:grid;row-gap:10px}.hist li{display:grid;grid-template-columns:96px 1fr;column-gap:12px;line-height:20px}.hist time{color:var(--muted)}
.ver{display:inline-block;font-size:13px;font-weight:600;border-radius:6px;background:var(--tint);color:var(--main);padding:0 6px;margin-right:6px}
.folds{padding-top:8px;padding-bottom:8px}.fd{display:flex;gap:10px;align-items:center;width:100%;min-height:48px}.fd b{font-size:17px}.fd .muted{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.fd .i{color:var(--main)}
.scrim{position:absolute;inset:0;background:oklch(.3053 .0364 212.78/.28)}
"""
NAV=(("layout-dashboard","Paneli","Drejtimi i QSK-së"),("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi"),("landmark","Pagesat","Financa"),("file-pen-line","Kontratat","QSK"))
def page(name,css,content,height=900,tools="",scrim=""):
    nav="".join(f'<a href="#"{" aria-current=page" if t=="Kontratat" else ""}>{icon(i,20)}<span><strong>{t}</strong><small>{c}</small></span></a>' for i,t,c in NAV)
    html=f"""<!doctype html><html lang="sq"><head><meta charset="utf-8"><title>Kontratat, {name}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=block"><style>{CSS}{css}body{{height:{height}px}}</style></head><body>
<aside><img class="logo" src="../../../../public/brand/qyteza-logo.svg" alt="Qyteza e Fëmijëve, Korçë"><span class="fold">{icon("panel-left",18)}</span><nav>{nav}</nav><div class="foot">{town()}<div class="floor"></div></div></aside>
<div class="bar"><div class="find">{icon("search",20)}<span>Kërkoni një faqe…</span><kbd>⌘ J</kbd></div><span class="demo">Të dhëna demo</span><span class="ib">{icon("bell",20)}</span><span class="ib">{icon("moon",20)}</span><div class="who"><span>SQ</span><div><strong>Stafi i QSK-së</strong></div></div></div>
<main><header class="head"><div><h1>Kontratat</h1><p>E hënë, 14 dhjetor 2026, ora 16:40</p></div>{tools}</header>{content}</main>{scrim}</body></html>"""
    (HERE/f"{name}.html").write_text(html)
SEARCH=f'<div class="search">{icon("search",18)}Pala, ambienti ose numri</div>'
FILTER=f'<button class="filter">{icon("list-filter",18)}Filtro</button>'
NEW=f'<button class="btn tinted">{icon("plus",18)}Kontratë e re</button>'
TOOLS=f'<div class="tools">{SEARCH}{FILTER}{NEW}</div>'

# ---- parts of a record ---------------------------------------------------------------------------------------------
STEPS=("Përgatitje","Kontroll dhe miratim","Aktivizim","Ndryshim ose mbyllje")
def steps(k):
    now=dict(prep=0,check=1,approved=2,active=3)[k["step"]]
    out=""
    for i,s in enumerate(STEPS):
        c="done" if i<now else "now" if i==now else "later"
        out+=f'<li class="{c}"><span class="dot">{icon("check",11,3.5) if c=="done" else ""}</span>{s}</li>'
    return f'<ol class="steps" aria-label="Hapat e kontratës">{out}</ol>'

def rhead(k,extra="",glyph=True):
    return f"""<div class="rhead"><div class="no"><span>{k["no"]}</span>{status(k,extra)}</div><h2>{k["party"]}</h2>
<p class="sub">{k["place"]} · {pattern(k)}</p>{steps(k)}{f'<span class="glyph">{icon("file-pen-line",40,1.6)}</span>' if glyph else ""}</div>"""

def facts(k,stacked=False):
    rows=[("Pala",f'{k["party"]} · {k["kind"].lower()}'),("Përfaqësuesi",f'{k["rep"]}, {k["phone"]}'),("Ambienti",k["place"]),("Periudha",period(k)),
          ("Modeli javor",pattern(k)),("Tarifa",f'{lek(k["rate"])} në orë · {lek(k["per"])} për datë'),("Plani i pagesave","Çdo muaj, për datat e muajit"),]
    if k.get("act"): rows.append(("Akti i nënshkruar",k["act"]))
    if stacked: return '<dl class="facts st2">'+"".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a,b in rows)+"</dl>"
    return '<dl class="facts">'+"".join(f"<dt>{a}</dt><dd>{b}</dd>" for a,b in rows)+"</dl>"

def sq(d,k,mode):
    """past: in the calendar and gone · next: in the calendar · prop: proposed, not yet in the calendar · out: left out · clash"""
    if d in k["conflicts"]: c="clash"
    elif d in k["holidays"] or d in k["out"]: c="out"
    elif mode=="prop": c="prop"
    else: c="past" if d<TODAY else "next"
    return f'<span class="d {c}" title="{DAY[d.weekday()]}, {dmy(d)}">{d.day}</span>'

PAID={(2026,9):"Paguar",(2026,10):"Paguar",(2026,11):"Paguar",(2026,12):"Pret pagesën"}
def months(k,mode="active",limit=None,amounts=True):
    by={}
    for d in k["all"]: by.setdefault((d.year,d.month),[]).append(d)
    rows=""
    items=list(by.items())
    for (y,m),ds in (items[:limit] if limit else items):
        n=sum(1 for d in ds if d in k["kept"] and d not in k["conflicts"])+sum(1 for d in ds if d in k["conflicts"])
        amt=""
        if amounts:
            if mode=="active":
                st=PAID.get((y,m),""); ic="check" if st=="Paguar" else "wallet"
                amt=f'<div class="amt"><b>{lek(n*k["per"])}</b><small class="st">{icon(ic,15)}{st}</small></div>'
            else:
                amt=f'<div class="amt"><b>{lek(n*k["per"])}</b><small>{plural(n,"datë","data")}</small></div>'
        lab=MONTH[m-1]; lab=lab[0].upper()+lab[1:]
        rows+=f'<div class="mrow"><span class="m">{lab}{f" {y}" if y!=k["start"].year and m==1 else ""}</span><div class="sq">{"".join(sq(d,k,mode) for d in ds)}</div>{amt}</div>'
    more=f'<p style="margin-top:8px"><a class="ln" href="#">Shfaq {plural(len(items)-limit,"muaj tjetër","muaj të tjerë")}</a></p>' if limit and len(items)>limit else ""
    return f'<div class="months">{rows}</div>{more}'

def legend(mode):
    if mode=="active":
        items=(("past","E kaluar"),("next","E ardhshme"),("out","E lënë jashtë"))
    else:
        items=(("prop","E propozuar"),("clash","Me konflikt"),("out","Festë zyrtare, lënë jashtë"))
    return '<p class="legend">'+"".join(f'<span><i class="d {c}"></i>{t}</span>' for c,t in items)+"</p>"

def strip(lo,hi,blocks):
    """Two lanes on one hour line: above what is already there, below the date of the contract. Words stand at the left,
    the overlap is shaded and framed in ink."""
    def x(t): h,m=map(int,t.split(":")); return (h+m/60-lo)/(hi-lo)*100
    (a1,z1,c1,t1),(a2,z2,_,t2)=blocks
    o1,o2=max(x(a1),x(a2)),min(x(z1),x(z2))
    track=(f'<span class="b {c1}" style="left:{x(a1)}%;width:{x(z1)-x(a1)}%;top:5px"></span>'
           f'<span class="b ct" style="left:{x(a2)}%;width:{x(z2)-x(a2)}%;top:33px"></span>'
           f'<span class="ov" style="left:{o1}%;width:{o2-o1}%"></span>')
    ticks="".join(f'<span style="left:{(h-lo)/(hi-lo)*100}%">{h:02d}:00</span>' for h in range(lo,hi+1) if lo<h<hi)
    return (f'<div class="stripw" aria-hidden="true"><span class="lb">{t1}</span><span class="lb" style="top:28px">{t2}</span>'
            f'<div class="strip">{track}</div><div class="ticks">{ticks}</div></div>')

CONFLICTS=[
 dict(when="E mërkurë, 16 dhjetor",time="10:00–11:30",icon="wrench",
      with_='Përplaset me mirëmbajtjen <b>“Riparimi i ndriçimit”</b>, 08:00–12:00.',
      strip=(7,13,[("08:00","12:00","mt","Mirëmbajtja"),("10:00","11:30","ct","Kontrata")]),
      move="I lirë: e enjte, 17 dhjetor, 10:00–11:30"),
 dict(when="E diel, 20 dhjetor",time="10:00–11:30",icon="ticket",
      with_='Përplaset me një rezervim të konfirmuar, 10:00–11:00 <span class="muted">(Taulant Biba)</span>.',
      strip=(8,13,[("10:00","11:00","bk","Rezervimi"),("10:00","11:30","ct","Kontrata")]),
      move="I lirë po atë ditë: 11:00–12:30"),
]
def conflict(c,compact=False):
    return f"""<div class="cf"><div class="when"><strong>{c["when"]}</strong><span class="muted">{c["time"]}</span></div>
<p class="with">{icon(c["icon"],17)}<span>{c["with_"]}</span></p>{"" if compact else strip(*c["strip"])}
<div class="opts"><button class="btn tinted sm">{icon("calendar-arrow-right",17)}Zhvendos datën</button><button class="btn tinted sm">{icon("calendar-x-2",17)}Hiqe nga kontrata</button></div>
<p class="hint">{c["move"]}</p></div>"""

def docs(items):
    return '<ul class="docs">'+"".join(f'<li>{icon(i,18)}<span>{t}</span><small>{s}</small></li>' for i,t,s in items)+"</ul>"
def hist(items):
    return '<ol class="hist">'+"".join(f"<li><time>{a}</time><span>{b}</span></li>" for a,b in items)+"</ol>"

V_DOCS=[("file-check","Kontrata e nënshkruar","PDF · 28 gusht 2026"),("file-text","Autorizimi i përfaqësuesit","PDF · 20 gusht 2026"),("file-text","Kërkesa e klubit","PDF · 12 gusht 2026")]
V_HIST=[("2 dhjetor 2026","Përjashtim: <b>29 dhjetor</b> hiqet me kërkesë të klubit. Klubi u njoftua."),
        ("28 gusht 2026",'<span class="ver">Versioni 1</span>Aktivizuar nga përgjegjësi i autorizuar, akt nr. prot. 1184.'),
        ("25 gusht 2026","Miratuar. 18 data, pa konflikte."),("12 gusht 2026","Përgatitur nga stafi i QSK-së.")]

def record_active(k=V,glyph=True,compact=False):
    tail=(folded(("Dokumentet","3"),("Versionet dhe ndryshimet","Versioni 1 · 1 përjashtim")) if compact else
          f'<section class="rsec"><h3>Dokumentet<span>3</span></h3>{docs(V_DOCS)}</section><section class="rsec"><h3>Versionet dhe ndryshimet</h3>{hist(V_HIST)}</section>')
    return f"""<article class="sheet rec">{rhead(k,f" · mbaron më 31{N}dhjetor",glyph)}
<section class="rsec next"><h3>Hapi i radhës</h3><p>Kontrata mbaron më 31 dhjetor, pas 17 ditësh. Nëse klubi vazhdon, përgatitni rinovimin: datat e reja kontrollohen për konflikte si në një kontratë të re.</p>
<div class="acts"><button class="btn solid">{icon("refresh-cw",18)}Përgatit rinovimin</button><button class="btn tinted">Ndrysho kontratën{icon("chevron-down",18)}</button></div></section>
<section class="rsec"><h3>Datat dhe detyrimet<span>{plural(len(k["kept"]),"datë","data")} në kalendar</span></h3>
<p style="margin-top:6px">18 data nga modeli javor. Lënë jashtë: 8 dhjetori, festë zyrtare, dhe 29 dhjetori, përjashtim me kërkesë të klubit. Paguar {lek(19500)} nga {lek(24000)}.</p>{legend("active")}{months(k)}</section>
<section class="rsec"><h3>Të dhënat</h3>{facts(k)}</section>
{tail}</article>"""

VET_HIST=[("Sot, 09:12","Datat u gjeneruan: 57 nga modeli javor, 3 festa zyrtare lënë jashtë, 2 me konflikt."),("10 dhjetor 2026","Përgatitur nga stafi i QSK-së.")]
VET_DOCS=[("file-text","Kërkesa e klubit","PDF · 3 dhjetor 2026"),("file-text","Autorizimi i përfaqësuesit","PDF · 3 dhjetor 2026"),("file-pen-line","Projekt-kontrata","PDF · 10 dhjetor 2026")]
def next_check():
    return f"""<section class="rsec next"><h3>Hapi i radhës</h3><p>Zgjidhni 2 konfliktet: zhvendoseni datën ose hiqeni nga kontrata. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.</p>
<div class="acts"><button class="btn solid" aria-disabled="true">{icon("lock",17)}Mirato kontratën</button></div>
<p class="why">{icon("info",18)}<span>Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh.</span></p></section>"""
def folded(*rows):
    return '<section class="rsec folds">'+"".join(f'<button class="fd"><b>{a}</b><span class="muted">{b}</span>{icon("chevron-down",18)}</button>' for a,b in rows)+"</section>"
def record_check(k=VET,glyph=True,limit=3,compact=False):
    tail=(folded(("Të dhënat","Ilir Tona, 069 000 00 81 · 1 800 lekë në orë"),("Dokumentet","3"),("Historiku","Datat u gjeneruan sot, 09:12")) if compact else
          f'<section class="rsec"><h3>Të dhënat</h3>{facts(k)}</section><section class="rsec"><h3>Dokumentet<span>3</span></h3>{docs(VET_DOCS)}</section><section class="rsec"><h3>Historiku</h3>{hist(VET_HIST)}</section>')
    return f"""<article class="sheet rec">{rhead(k," · 2 konflikte",glyph)}
{next_check()}
<section class="rsec"><h3>Konfliktet<span>2 të hapura</span></h3>{"".join(conflict(c,compact) for c in CONFLICTS)}</section>
<section class="rsec"><h3>Datat e gjeneruara<span>57 nga modeli javor</span></h3>
<p style="margin-top:6px">54 data hyjnë në kontratë{f", gjithsej {lek(54*k['per'])}" if compact else ""}. Lënë jashtë: 14 marsi, 28 marsi dhe 2 maji, festa zyrtare. Detyrimet krijohen në aktivizim.</p>{legend("prop")}{months(k,"prop",limit,not compact)}</section>
{tail}</article>"""
