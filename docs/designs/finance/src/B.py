"""B. Two sides that meet. Owed on the left, the statement on the right. A pair that matches is one piece, the others stand apart."""
from common import *
CSS_B="""
.grid{margin-top:22px}.r,.caps{display:grid;grid-template-columns:minmax(0,1fr) 44px 300px 212px;align-items:center}
.caps{margin-bottom:14px;font-size:20px;line-height:24px;font-weight:700;letter-spacing:-.01em;color:var(--main)}.caps :nth-child(1){display:flex;justify-content:space-between;padding-right:16px}.caps :nth-child(3){padding-left:16px}
section{margin-bottom:18px}section>h2{margin-bottom:8px;font-size:15px}section>h2 p{display:inline;font-weight:400;color:var(--muted);margin-left:8px}
.r{height:72px;margin-bottom:6px}.half{height:100%;display:grid;align-items:center;padding:0 16px}
.doc{width:36px;height:44px;display:grid;place-items:center;color:var(--main);border-radius:12px;margin-right:-8px}.doc:hover{background:var(--tint-strong)}.o{grid-template-columns:auto 1fr auto auto;gap:14px;padding-left:12px}.a{grid-template-columns:auto 1fr;gap:20px}
.half strong{display:block;font-size:17px;line-height:24px}.half small{display:block;font-size:15px;line-height:22px;color:var(--muted);white-space:nowrap}.half b{color:var(--text)}
.o .m{text-align:right}.half .m small{color:var(--text)}.a .w{text-align:right}.a .w strong{font-weight:500;font-size:15px;line-height:24px}
.seam{height:100%;display:grid;place-items:center;color:var(--main)}.act{padding-left:20px;display:grid;gap:0;justify-items:start}.act .btn{width:100%}
.match .half,.match .seam{background:var(--tint)}.match .o,.no .o{border-radius:16px}.match .o{border-radius:16px 0 0 16px}.match .a{border-radius:0 16px 16px 0}.match{--muted:var(--on-ground-muted);--no-ground:#fff}.match .tinted{background:var(--tint)}
.no{height:104px}.no .half{background:#fff;box-shadow:inset 0 0 0 1.5px var(--main);border-radius:16px}.no .act .btn{height:44px;margin-top:8px}.act small{font-size:14px;line-height:20px;color:var(--muted);padding-left:37px}.o mark{margin-right:-4px}.a strong mark{margin-left:-4px}
.missing .half{border-radius:16px}.missing .o{background:#fff;box-shadow:inset 0 0 0 1px var(--border)}.missing .a{border:1.5px dashed var(--input);display:flex;color:var(--muted)}
.done{display:grid;grid-template-columns:auto 1fr;gap:24px;align-items:center;border-top:1px solid var(--border);padding-top:14px;margin:0}.done h2{font-size:15px}.done ul{display:flex;justify-content:space-between}.done li{display:flex;gap:8px;align-items:center;color:var(--muted)}.done li strong{color:var(--text);font-weight:500}
"""
def r(p,first=False):
    k=p["state"]; ra,rb=refs(p) if p["got"] else (p["ref"],"")
    am=lambda n: f"<mark>{lek(n)}</mark>" if k=="part" else lek(n)
    due=f' · afati {"sot" if p["today"] else p["due"]}' if p["due"] else ""
    o=f'<div class="half o">{tile(p)}<div><strong>{p["payer"]}</strong><small>{p["what"]}{due}</small></div><button class="doc" aria-label="Shiko dokumentin e pagesës" title="Shiko dokumentin e pagesës">{icon("file-text",20)}</button><div class="m"><strong>{am(p["owed"])}</strong><small>{ra}</small></div></div>'
    a=f'<div class="half a"><div class="m"><strong>{am(p["got"])}</strong><small>{rb}</small></div><div class="w"><strong>{p["payer"]}</strong><small>{p["on"]}</small></div></div>' if p["got"] else '<div class="half a">Pagesa nuk është ende në ekstrakt.</div>'
    seam={"match":icon("check",22,2.5),"missing":""}.get(k,icon("equal-not",22,2.5))
    act={"match":f'<button class="btn {"solid" if first else "tinted"}">Verifiko pagesën</button>',"reference":state(k)+"<small>dy shifra të shkëmbyera</small>"+'<button class="btn tinted">Hap rast</button>',"part":state(k)+"<small>mungojnë 500 lekë</small>"+'<button class="btn tinted">Hap rast</button>',"missing":state(k)}[k]
    return f'<div class="r {k} {"no" if k in("reference","part") else ""}">{o}<div class="seam">{seam}</div>{a}<div class="act">{act}</div></div>'
d="".join(f'<li>{icon("check",16,2.25)}{t} <strong>{n}</strong> {x} · {lek(a)}</li>' for t,n,x,a in DONE)
body=f"""<div class="grid"><div class="caps"><span>Detyrimet</span><span></span><span>Ekstrakti</span></div>
<section><h2>Nuk përputhen<span>2</span></h2>{r(BY["0135"])}{r(BY["0309"])}</section>
<section><h2>Përputhen<span>2</span></h2>{r(BY["0134"],True)}{r(BY["0305"])}</section>
<section><h2>Ende pa mbërritur<span>1</span></h2>{r(BY["0318"])}</section>
<div class="done"><h2>Verifikuar sot<span>3</span></h2><ul>{d}</ul></div></div>"""
page("B",CSS_B,body,SEARCH)
