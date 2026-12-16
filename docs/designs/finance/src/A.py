"""A. List and record. The open payment beside the list, what is owed beside what arrived, line by line."""
from common import *
CSS_A="""
.cols{display:grid;grid-template-columns:minmax(0,17fr) minmax(0,25fr);gap:36px;margin-top:28px;align-items:start}
.list{margin:0 -12px;display:grid;gap:20px}.list h2{padding:0 12px 8px}
.row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 14px;align-items:center;width:100%;min-height:68px;border-radius:16px;padding:6px 14px 6px 12px}.row+.row{margin-top:4px}
.row:hover{background:var(--tint)}.row[aria-current]{background:var(--course-ground);--tile-ground:#fff;--muted:var(--on-ground-muted)}
.row p{display:flex;justify-content:space-between;gap:12px;align-items:center;line-height:22px}.row p+p{margin-top:2px}.row .n{font-size:17px;line-height:24px;font-weight:600}
.row .say{justify-content:flex-start;gap:8px;font-weight:500}.row b{color:var(--text)}
.done{padding:0 14px 0 12px}.done h2{padding:0 0 6px}.done li{grid-template-columns:20px 44px 1fr auto 92px;gap:0 8px;line-height:28px;color:var(--muted);align-items:center}.done li>:last-child{text-align:right}.done li strong{color:var(--text);font-weight:500}
.sheet{background:#fff;border-radius:16px;box-shadow:0 0 0 1px var(--border),var(--shadow-sheet);overflow:hidden}
.top{position:relative;min-height:124px;padding:22px 28px;background:var(--course-ground);--muted:var(--on-ground-muted)}.top h2{font-size:30px;line-height:32px;font-weight:700;letter-spacing:-.02em}
.top p{font-size:16px;line-height:22px;margin:2px 0 8px;color:var(--muted)}.top .figure{position:absolute;right:28px;bottom:0}
.cmp{padding:20px 28px 22px;display:grid;gap:6px}.line{display:grid;grid-template-columns:84px 1fr 40px 1fr;align-items:center;height:42px}.line.big{height:56px}
.line>:first-child{color:var(--muted)}.cap{height:20px;font-size:15px;font-weight:600}.cap span{padding-left:16px}.cap :nth-child(4){grid-column:4}
.v{height:100%;display:flex;align-items:center;padding:0 16px;font-size:16px;font-weight:500;white-space:nowrap}.big .v{font-size:24px;font-weight:700;letter-spacing:-.01em}
.s{height:100%;display:grid;place-items:center;color:var(--main)}
.ok .v,.ok .s{background:var(--tint)}.ok .v:nth-child(2){border-radius:12px 0 0 12px}.ok .v:nth-child(4){border-radius:0 12px 12px 0}
.no .v{box-shadow:inset 0 0 0 1.5px var(--main);border-radius:12px}
.next{padding:18px 28px 22px;border-top:1px solid var(--border)}.next h3,.doc h3{font-size:18px;line-height:24px;font-weight:600}.next p{font-size:16px;line-height:22px;margin:4px 0 16px;max-width:65ch;text-wrap:balance}
.acts{display:flex;gap:12px}
.doc{border-top:1px solid var(--border);padding:16px 16px 18px 28px;display:flex;align-items:center;justify-content:space-between;gap:16px}.doc h3{font-size:16px;line-height:22px}
"""
def row(p,open_):
    say={"reference":"Referencë e pasaktë","part":f"Pagesë e pjesshme, mungojnë {lek(p['owed']-(p['got'] or 0))}"}.get(p["state"])
    st=f' aria-current="true" style="{cs(p["course"])}"' if open_ else ""
    # The word of a mismatch stands in the row. For the others it is the heading, so the mark is enough.
    return (f'<button class="row"{st}>{tile(p)}<span><p class="n"><span>{p["payer"]}</span><span>{lek(p["owed"])}</span></p>'
            f'<p><span class="muted">{p["what"]}</span>{"" if say else mark(p["state"])}</p>'+(f'<p class="say">{mark(p["state"])}{say}</p>' if say else "")+'</span></button>')
def lst(cur):
    g=(("Përputhen",("0134","0305")),("Nuk përputhen",("0135","0309")),("Ende pa mbërritur",("0318",)))
    s="".join(f'<section><h2>{h}<span>{len(r)}</span></h2>{"".join(row(BY[k],k==cur) for k in r)}</section>' for h,r in g)
    d="".join(f'<li>{icon("check",16,2.25)}<span>{t}</span><strong>{n}</strong><span>{r}</span><span>{lek(a)}</span></li>' for t,n,r,a in DONE)
    return f'<div class="list">{s}<section class="done"><h2>Verifikuar sot<span>3</span></h2><ul>{d}</ul></section></div>'
def line(label,a,b,ok=True,cls=""):
    return f'<div class="line {"ok" if ok else "no"} {cls}"><span>{label}</span><span class="v">{a}</span><span class="s">{icon("check" if ok else "equal-not",20,2.5)}</span><span class="v">{b}</span></div>'
def record(p):
    ra,rb=refs(p); ok=p["state"]=="match"
    due="Afati "+("sot, " if p["today"] else "")+p["due"]
    c=('<div class="line cap"><span></span><span>Detyrimi</span><span></span><span>Në ekstrakt</span></div>'+line("Shuma",lek(p["owed"]),lek(p["got"]),True,"big")+line("Referenca",ra,rb,p["ref"]==p["gotref"])+line("Paguesi",p["payer"],p["payer"])+line("Data",due,p["on"]))
    if ok: txt="Të katër të dhënat përputhen. Pas verifikimit, regjistrimi kalon te Stafi i Qytezës."; acts='<button class="btn solid">Verifiko pagesën</button><button class="btn tinted">Hap rast</button>'
    else: txt="Shuma, paguesi dhe data përputhen.<br>Dy shifrat e fundit të referencës janë shkëmbyer."; acts='<button class="btn tinted">Hap rast: referencë e pasaktë</button>'
    return (f'<article class="sheet" style="{cs(p["course"])}"><header class="top"><h2>{p["payer"]}</h2><p>{p["kind"]}: {p["what"]}</p>{state(p["state"])}{figure(p["course"])}</header>'
            f'<div class="cmp">{c}</div><section class="next"><h3>Hapi i radhës</h3><p>{txt}</p><div class="acts">{acts}</div></section>'
            f'<section class="doc"><div><h3>Dokumenti i pagesës</h3><p class="muted">Dërguar {p["doc"]}. Shërben vetëm si evidencë.</p></div><button class="btn quiet">Shiko dokumentin</button></section></article>')
for name,cur in (("A","0134"),("A-mismatch","0135")):
    page(name,CSS_A,f'<div class="cols">{lst(cur)}{record(BY[cur])}</div>',SEARCH)
