"""What the three drawings share: the app's values, menu, bar, symbols, the sample payments and the mark of a match.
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
TILE=dict(matematike="translate(16 15.33) scale(.68)",futboll="translate(15 15) scale(.7)")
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

# ---- the mark: what is owed is the left half, what arrived is the right half ----------------------------------------
def mark(k,h=18):
    """match: one whole piece · reference: both there, but they do not meet · part: the right half is not full · missing: an empty place"""
    L='<path d="M13 1V19H6A5 5 0 0 1 1 14V6A5 5 0 0 1 6 1Z" fill="currentColor"/>'
    out={"match":'<rect x="1" y="1" width="30" height="18" rx="5" fill="currentColor"/><path d="M10.5 10.2L14.4 14L21.5 6.5" fill="none" stroke="var(--mark-on,#fff)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
     "reference":'<path d="M13 1V14H6A5 5 0 0 1 1 9V6A5 5 0 0 1 6 1Z" fill="currentColor"/><path d="M19 6H26A5 5 0 0 1 31 11V14A5 5 0 0 1 26 19H19Z" fill="currentColor"/>',
     "part":L+'<path d="M17 11H31V14A5 5 0 0 1 26 19H17Z" fill="currentColor"/><path d="M17.9 1.9H26A4.1 4.1 0 0 1 30.1 6V14A4.1 4.1 0 0 1 26 18.1H17.9Z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
     "missing":L+'<path d="M17.9 1.9H26A4.1 4.1 0 0 1 30.1 6V14A4.1 4.1 0 0 1 26 18.1H17.9Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3.2 2.6"/>'}[k]
    return f'<svg class="mark" width="{round(h*1.6,1)}" height="{h}" viewBox="0 0 32 20" aria-hidden="true">{out}</svg>'
WORD=dict(match="Përputhet",reference="Referencë e pasaktë",part="Pagesë e pjesshme",missing="Pa mbërritur")
def state(k,extra=""): return f'<span class="state">{mark(k)}<span>{WORD[k]}{extra}</span></span>'

# ---- the sample payments, as in the brief ---------------------------------------------------------------------------
N=" "
def lek(n): return f"{n:,}".replace(",",N)+N+"lekë"
PAY=[
 dict(ref="P-2026-0134",payer="Kastriot Mema",course="matematike",what="Enis Mema, Matematikë 8–10 vjeç",kind="Regjistrimi",owed=2000,due="14 dhjetor",today=True,doc="më 11 dhjetor, 13:35",state="match",got=2000,gotref="P-2026-0134",on="11 dhjetor"),
 dict(ref="P-2026-0135",payer="Migena Dhima",course="futboll",what="Alea Dhima, Futboll 5–7 vjeç",kind="Regjistrimi",owed=2000,due="15 dhjetor",today=False,doc="sot, 12:48",state="reference",got=2000,gotref="P-2026-0153",on="14 dhjetor"),
 dict(ref="R-2026-0305",payer="Endrit Kaso",course=None,what=f"Fusha e Qytezës, <b>sot 20:00–21:00</b>",kind="Rezervimi",owed=2000,due=None,doc="",state="match",got=2000,gotref="R-2026-0305",on="14 dhjetor"),
 dict(ref="R-2026-0309",payer="Silvana Dodi",course=None,what="Palestra 1, 16 dhjetor 18:00–19:00",kind="Rezervimi",owed=1500,due=None,doc="",state="part",got=1000,gotref="R-2026-0309",on="14 dhjetor"),
 dict(ref="R-2026-0318",payer="Bledar Cuka",course=None,what="Fusha e Qytezës, 19 dhjetor 17:00–18:00",kind="Rezervimi",owed=2000,due=None,doc="",state="missing",got=None,gotref=None,on=None)]
BY={p["ref"][-4:]:p for p in PAY}
DONE=[("15:25","Jonida Pano","R-2026-0307",1200),("12:15","Florian Duka","R-2026-0302",1800),("11:40","Ledia Ndoni","P-2026-0133",2000)]
def refs(p):
    """Both references, with the digits that differ in a frame."""
    a,b=p["ref"],p["gotref"]
    if a==b: return a,b
    k=next(i for i,(x,y) in enumerate(zip(a,b)) if x!=y); return tuple(f'{r[:k]}<mark>{r[k:]}</mark>' for r in (a,b))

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
.search{display:flex;align-items:center;gap:8px;width:290px;height:40px;background:#fff;border:1px solid var(--input);border-radius:12px;padding:0 14px;font-size:16px;color:var(--muted)}.search .i{color:var(--main)}
h2{font-size:17px;line-height:20px;font-weight:600}h2 span{font-weight:400;color:var(--muted);margin-left:8px}
.tile{border-radius:26%;overflow:hidden}.tile.place{display:grid;place-items:center;background:var(--tile-ground,var(--no-ground));color:var(--main)}
.mark{color:var(--main)}.state{display:inline-flex;align-items:center;gap:8px;font-weight:500;line-height:20px;white-space:nowrap}
mark{background:var(--tint-strong);color:inherit;font-weight:700;border-radius:6px;padding:1px 4px;margin-left:2px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;height:44px;border-radius:12px;padding:0 20px;font-size:16px;font-weight:600;white-space:nowrap}
.solid{background:var(--main);color:#fff}.solid:hover{background:var(--main-strong)}.tinted{background:var(--tint);color:var(--main)}.tinted:hover{background:var(--tint-strong)}
.quiet{color:var(--main);font-weight:500;padding:0 12px}.quiet:hover{text-decoration:underline;text-underline-offset:4px}
.done li{display:grid;align-items:baseline;line-height:20px}.done .i{color:var(--main)}
"""
NAV=(("clipboard-list","Aplikimet","Stafi i Qytezës"),("user-check","Prezenca","Instruktori"),("calendar-days","Kalendari i ambienteve","Recepsioni"),("users-round","Fëmijët e mi","Prindi"),("landmark","Pagesat","Financa"))
def page(name,css,content,aside=""):
    nav="".join(f'<a href="#"{" aria-current=page" if t=="Pagesat" else ""}>{icon(i,20)}<span><strong>{t}</strong><small>{c}</small></span></a>' for i,t,c in NAV)
    html=f"""<!doctype html><html lang="sq"><head><meta charset="utf-8"><title>Pagesat, {name}</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=block"><style>{CSS}{css}</style></head><body>
<aside><img class="logo" src="../../../../public/brand/qyteza-logo.svg" alt="Qyteza e Fëmijëve, Korçë"><span class="fold">{icon("panel-left",18)}</span><nav>{nav}</nav><div class="foot">{town()}<div class="floor"></div></div></aside>
<div class="bar"><div class="find">{icon("search",20)}<span>Kërkoni një faqe…</span><kbd>⌘ J</kbd></div><span class="demo">Të dhëna demo</span><span class="ib">{icon("bell",20)}</span><span class="ib">{icon("moon",20)}</span><div class="who"><span>FQ</span><div><strong>Financa e QSK-së</strong><small>Zyra e Financës</small></div></div></div>
<main><header class="head"><div><h1>Pagesat</h1><p>E hënë, 14 dhjetor 2026, ora 16:40</p></div>{aside}</header>{content}</main></body></html>"""
    (HERE/f"{name}.html").write_text(html)
SEARCH=f'<div class="search">{icon("search",18)}Paguesi, fëmija ose referenca</div>'
