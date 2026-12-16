"""C. One at a time. The next payment large, each fact compared across the middle, what is left as a short line. Made for the keyboard."""
from common import *
CSS_C="""
.one{margin-top:26px;background:#fff;border-radius:16px;box-shadow:0 0 0 1px var(--border),var(--shadow-sheet);overflow:hidden}
.top{position:relative;height:100px;padding:20px 28px;background:var(--course-ground);--muted:var(--on-ground-muted)}.top h2{font-size:30px;line-height:34px;font-weight:700;letter-spacing:-.02em}.top p{font-size:16px;line-height:24px;color:var(--muted);margin-top:2px}
.top .figure{position:absolute;right:28px;bottom:0}.top .quiet{position:absolute;right:140px;top:28px}
.two{padding:16px 28px 0}.piece{background:var(--tint);border-radius:16px;padding:8px 0 10px}
.l{position:relative;display:grid;grid-template-columns:1fr 72px 1fr;align-items:center;height:46px;font-size:20px;font-weight:500}
.l>.v{padding:0 20px}.l>.v:nth-child(2){text-align:right}.l>.lab{position:absolute;left:20px;font-size:16px;font-weight:400;letter-spacing:0;color:var(--on-ground-muted)}
.cap{height:28px;font-size:17px;font-weight:600;align-items:start}.big{height:84px;font-size:52px;font-weight:700;letter-spacing:-.02em}
.mid{display:grid;place-items:center;color:var(--main)}
.no{margin:2px 0 4px}.no>.v{background:#fff;box-shadow:inset 0 0 0 1.5px var(--main);height:46px;display:flex;align-items:center;border-radius:12px;width:230px}.no>.v:nth-child(2){justify-self:end;justify-content:flex-end}
.act{display:flex;align-items:center;gap:12px;padding:18px 28px 20px}.act>p{margin-right:auto;font-size:16px;display:flex;gap:16px;align-items:center}
kbd{min-width:26px;height:22px;border-radius:6px;padding:0 6px;border:1px solid currentColor;display:inline-grid;place-items:center;font:600 13px/20px Gabarito}
.left{margin-top:24px}.left ul{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:10px -12px 0}
.left button{width:100%;display:grid;gap:2px;padding:8px 12px;border-radius:16px}.left button:hover{background:var(--tint)}.left .n{display:flex;justify-content:space-between;font-size:16px;font-weight:600}.left .state{margin-top:2px}
.left small{font-size:14px;line-height:20px;color:var(--muted);white-space:nowrap}.left b{color:var(--text)}
.done{margin-top:14px;border-top:1px solid var(--border);padding-top:14px;display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center}.done h2{font-size:15px}.done ul{display:flex;justify-content:space-between}.done li{display:flex;gap:8px;align-items:center;color:var(--muted)}.done li strong{color:var(--text);font-weight:500}
"""
def l(label,a,b,ok=True,cls=""): return f'<div class="l {cls} {"" if ok else "no"}"><span class="lab">{label}</span><span class="v">{a}</span><span class="mid">{icon("check" if ok else "equal-not",24,2.75)}</span><span class="v">{b}</span></div>'
d="".join(f'<li>{icon("check",16,2.25)}{t} <strong>{n}</strong> {x} · {lek(a)}</li>' for t,n,x,a in DONE)
def draw(name,cur,rest):
    p=BY[cur]; ra,rb=refs(p); ok=p["state"]=="match"; due="Afati "+("sot, " if p["today"] else "")+p["due"]
    q="".join(f'<li><button><span class="n"><span>{x["payer"]}</span><span>{lek(x["owed"])}</span></span><small>{x["what"]}</small>{state(x["state"])}</button></li>' for x in (BY[k] for k in rest))
    skip=f'<button class="btn quiet">Kalo te tjetra <kbd>{icon("arrow-right",14,2.25)}</kbd></button>'
    acts=skip+('<button class="btn tinted">Hap rast <kbd>R</kbd></button>'+f'<button class="btn solid">Verifiko pagesën <kbd>{icon("corner-down-left",14,2.25)}</kbd></button>' if ok else '<button class="btn tinted">Hap rast: referencë e pasaktë <kbd>R</kbd></button>')
    say="Pas verifikimit, regjistrimi kalon te Stafi i Qytezës." if ok else "Dy shifrat e fundit janë shkëmbyer."
    page(name,CSS_C,f"""<article class="one" style="{cs(p["course"])}"><header class="top"><h2>{p["payer"]}</h2><p>{p["kind"]}: {p["what"]}</p><button class="btn quiet">{icon("file-text",18)}Shiko dokumentin</button>{figure(p["course"],88)}</header>
<div class="two"><div class="l cap"><span class="lab"></span><span class="v">Detyrimi</span><span></span><span class="v">Në ekstrakt</span></div><div class="piece">{l("Shuma",lek(p["owed"]),lek(p["got"]),True,"big")}{l("Referenca",ra,rb,ok)}{l("Paguesi",p["payer"],p["payer"])}{l("Data",due,p["on"])}</div></div>
<div class="act"><p>{state(p["state"])}<span class="muted">{say}</span></p>{acts}</div></article>
<section class="left"><h2>Më pas<span>{len(rest)}</span></h2><ul>{q}</ul></section>
<div class="done"><h2>Verifikuar sot<span>3</span></h2><ul>{d}</ul></div>""",SEARCH)
draw("C","0134",("0305","0135","0309","0318"))
