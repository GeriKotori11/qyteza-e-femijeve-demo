"""What the three drawings of the management page share. Copied from docs/designs/finance/src: the app's values, menu, bar, symbols.
New here: the numbers of the demo, the places of a group, the discs of the attendance and the grounds of the calendar.
Values are from src/app/globals.css, shapes from src/components/qyteza/course-symbol.tsx and small-town.tsx."""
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

# ---- the numbers of the demo, as in the brief. Totals only, no name of a person ---------------------------------------
N="\u00a0"
def h(x): return f"{x:g}".replace(".",",")
# course, ages, capacity, enrolled, held, queue, present, absent, excused
G=[dict(zip("c age cap en held q p a e".split(),r)) for r in [
 ("pikture","4–6",10,7,0,0,22,2,4),("pikture","7–9",12,11,0,3,30,2,1),("pikture","10–12",10,6,0,0,15,0,3),("pikture","13–15",10,5,0,0,13,1,1),
 ("kitare","8–11",8,7,1,2,12,1,1),("matematike","8–10",10,5,3,0,9,1,0),("futboll","5–7",14,8,2,0,26,3,3)]]
NAME=dict(pikture="Pikturë",kitare="Kitarë",matematike="Matematikë",futboll="Futboll")
for g in G:
    g["free"]=g["cap"]-g["en"]-g["held"]; g["all"]=g["p"]+g["a"]+g["e"]; g["pct"]=int(g["p"]*100/g["all"]+.5); g["name"]=NAME[g["c"]]; g["full"]=f'{g["name"]} {g["age"]}{N}vjeç'
assert [g["free"] for g in G]==[3,1,4,5,0,2,4] and [g["pct"] for g in G]==[79,91,83,87,86,90,81]
assert (sum(g["cap"] for g in G),sum(g["en"] for g in G),sum(g["held"] for g in G),sum(g["free"] for g in G),sum(g["q"] for g in G))==(74,49,6,19,5)
KINDS=("course","school","contract","booking","event","maintenance")
KIND=dict(course=("Kurs","shapes"),school=("Mësim shkollor","school"),contract=("Kontratë","file-pen-line"),booking=("Rezervim","ticket"),event=("Aktivitet publik","megaphone"),maintenance=("Mirëmbajtje","wrench"))
P=[dict(zip(("name","course_id")+KINDS+("sum",),r)) for r in [
 ("Fusha e Qytezës","futboll",2,0,0,6.5,2.5,0,11),("Fusha 2",None,0,0,2,5.5,0,4,11.5),("Palestra 1",None,0,19.5,1,3.5,0,0,24),("Palestra 2",None,0,10.5,3,2.5,0,0,16),
 ("Sporti i Vogël",None,0,3,1.5,4,2.5,0,11),("Salla e pikturës","pikture",9,0,0,0,0,2.25,11.25),("Salla e muzikës","kitare",2,0,0,0,0,0,2),("Klasa 1","matematike",2,0,0,0,0,0,2)]]
assert all(sum(p[k] for k in KINDS)==p["sum"] for p in P)
def places(n): return "1 vend i lirë" if n==1 else f"{n} vende të lira" if n else "asnjë vend i lirë"
def dots(g,s=16):
    """PlaceStrip of the app: full = taken, light with a ring = held, dashed = free."""
    return f'<span class="dots" style="{cs(g["c"])};--s:{s}px" aria-hidden="true">'+"<i class=en></i>"*g["en"]+"<i class=held></i>"*g["held"]+"<i class=free></i>"*g["free"]+"</span>"
def disc(k,s=18): return f'<span class="disc {k}" style="width:{s}px;height:{s}px" aria-hidden="true">{icon(dict(p="check",a="x",e="file-text")[k],round(s*.62),3)}</span>'
def ground(k,p=None): return f'k-{k}" style="{cs(p["course_id"])}' if k=="course" and p else f'k-{k}'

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
.dots{display:flex;gap:5px}.dots i{display:block;flex:none;width:var(--s);height:var(--s);border-radius:50%}.en{background:var(--course)}.held{background:var(--course-ground);border:2.5px solid var(--course)}.free{border:1.5px dashed var(--muted)}
.disc{display:inline-grid;place-items:center;border-radius:50%;flex:none}.disc.p{background:var(--main);color:#fff}.disc.a{border:2px solid var(--text);background:#fff}.disc.e{background:var(--marigold)}
.k-course{background:var(--course-ground,var(--no-ground))}.k-school,.k-event{background:color-mix(in oklab,var(--marigold) 18%,var(--no-ground))}.k-contract{background:color-mix(in oklab,var(--main) 24%,#fff)}.k-booking{background:var(--tint)}
.k-maintenance{background:repeating-linear-gradient(-45deg,color-mix(in oklab,var(--no-ground) 45%,#fff) 0 5px,var(--no-ground) 5px 10px)}
a{color:inherit;text-decoration:none}a.l{font-weight:600;text-decoration:underline;text-decoration-color:oklch(.4417 .0714 205.54/.35);text-decoration-thickness:1.5px;text-underline-offset:4px}a.l:hover{text-decoration-color:var(--main)}
.pick{display:inline-flex;align-items:center;gap:8px;height:44px;border-radius:12px;background:#fff;border:1px solid var(--input);padding:0 12px 0 16px;font-size:16px;font-weight:500;white-space:nowrap}.pick .i{color:var(--main)}.picks{display:flex;gap:8px}
.when{display:inline-flex;align-items:center;gap:4px;height:32px;border-radius:10px;padding:0 8px 0 10px;background:var(--tint);color:var(--main);font-size:15px;font-weight:500;white-space:nowrap}
.sheet{background:#fff;border:1px solid var(--border);border-radius:16px;box-shadow:var(--shadow-sheet)}.go{color:var(--main)}
"""
NAV=(("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi"),("landmark","Pagesat","Financa"),("layout-dashboard","Pasqyra","Drejtimi i QSK-së"))
def pick(t): return f'<button class="pick">{t}{icon("chevron-down",18)}</button>'
def when(t): return f'<button class="when">{t}{icon("chevron-down",16)}</button>'
PICKS=f'<div class="picks">{pick("Të gjitha njësitë")}{pick("Të gjitha aktivitetet")}</div>'
def page(name,css,content,height=900,aside=PICKS):
    nav="".join(f'<a href="#"{" aria-current=page" if t=="Pasqyra" else ""}>{icon(i,20)}<span><strong>{t}</strong><small>{c}</small></span></a>' for i,t,c in NAV)
    html=f"""<!doctype html><html lang="sq"><head><meta charset="utf-8"><title>Pasqyra, {name}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=block"><style>{CSS}{css}body{{height:{height}px}}</style></head><body>
<aside><img class="logo" src="../../../../public/brand/qyteza-logo.svg" alt="Qyteza e Fëmijëve, Korçë"><span class="fold">{icon("panel-left",18)}</span><nav>{nav}</nav><div class="foot">{town()}<div class="floor"></div></div></aside>
<div class="bar"><div class="find">{icon("search",20)}<span>Kërkoni një faqe…</span><kbd>⌘ J</kbd></div><span class="demo">Të dhëna demo</span><span class="ib">{icon("bell",20)}</span><span class="ib">{icon("moon",20)}</span><div class="who"><span>DQ</span><div><strong>Drejtimi i QSK-së</strong></div></div></div>
<main><header class="head"><div><h1>Pasqyra</h1><p>E hënë, 14 dhjetor 2026, ora 16:40</p></div>{aside}</header>{content}</main></body></html>"""
    (HERE/f"{name}.html").write_text(html)
