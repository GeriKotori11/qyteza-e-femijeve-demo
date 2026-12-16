"""A. The morning page. Who something waits for, in sentences, then the three quieter answers. Reads from top to bottom."""
from common import *
CSS_A="""
.lead{margin-top:24px;padding:10px 12px}.w{display:grid;grid-template-columns:44px 240px minmax(0,1fr) 160px;column-gap:16px;padding:12px 16px 14px;border-radius:12px}
.w>.ic{width:44px;height:44px;border-radius:26%;background:var(--tint);color:var(--main);display:grid;place-items:center}
.w h2{font-size:23px;line-height:28px;font-weight:700;letter-spacing:-.01em;color:var(--main);padding-top:8px;text-wrap:balance}
.w p{font-size:18px;line-height:28px;padding-top:8px;max-width:590px;text-wrap:pretty}.w .t{text-align:right;padding-top:10px;line-height:24px}.w .t strong{display:block;font-size:17px}.w .t span{color:var(--muted)}
.three{margin-top:40px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(0,1.3fr);column-gap:28px}.three section{display:grid;grid-template-rows:32px 72px auto auto;align-content:start}
.three header{display:flex;justify-content:space-between;align-items:center}.three h2{font-size:20px;line-height:24px;font-weight:700;color:var(--main)}
.three .s{padding-top:8px;line-height:22px;text-wrap:pretty}.three li a{display:grid;grid-template-columns:1fr auto;column-gap:12px;padding:6px 0;align-items:baseline}.three li a.g{grid-template-columns:32px 1fr auto;align-items:center}.three li .tile{grid-row:span 2}
.three li strong{line-height:20px}.three li strong:first-of-type{justify-self:start;text-decoration:underline;text-decoration-color:oklch(.4417 .0714 205.54/.2);text-decoration-thickness:1px;text-underline-offset:3px}.three li small{display:block;grid-column:1/-1;font-size:14px;line-height:18px;color:var(--muted)}.three .g small{grid-column:2/-1}
.note{margin-top:12px;font-size:14px;line-height:20px;color:var(--muted)}
"""
L=lambda t:f'<a class="l" href="#">{t}</a>'
def w(i,who,text,t1,t2): return f'<div class="w"><span class="ic">{icon(i,22)}</span><h2>{who}</h2><p>{text}</p><div class="t"><strong>{t1}</strong><span>{t2}</span></div></div>'
lead=f"""<section class="sheet lead" aria-label="Çfarë pret, dhe kë">
{w("calendar-days","Recepsioni",f'{L("3 rezervime të paguara")} presin konfirmimin.',"Sonte, ora 19:00","rezervimi më i afërt")}
{w("landmark","Financa",f'{L("5 pagesa")} presin verifikimin: 2 për regjistrime dhe 3 për rezervime. Më e vjetra pret që nga 11{N}dhjetori.',"Sonte, ora 20:00","rezervimi më i afërt")}
{w("clipboard-list","Stafi i Qytezës",f'{L("5 aplikime")} presin shqyrtimin dhe {L("1 i paguar")} pret konfirmimin. Në {L("Pikturë 7–9"+N+"vjeç")} ka 1 vend për t’u ofruar dhe 3 familje në radhë.',"Të sotme","aplikimet për shqyrtim")}
{w("users-round","Familjet dhe qytetarët",f'Nga {L("4 familje")} priten 1 plotësim (që nga 11{N}dhjetori), 1 përgjigje për ofertën dhe 2 pagesa. {L("2"+N+"rezervime")} nuk janë paguar ende.',"Deri më 16 dhjetor","afati i ofertës")}
</section>"""
def gfree(g):
    t=f'{g["en"]} të regjistruar nga {g["cap"]}'+(f' · {g["held"]} të mbajtura' if g["held"]>1 else " · 1 i mbajtur" if g["held"] else "")
    r=("Plot" if not g["free"] else "1 i lirë" if g["free"]==1 else f'{g["free"]} të lira')
    return f'<li><a class="g" href="#">{tile(dict(course=g["c"]),32)}<strong>{g["full"]}</strong><strong>{r}</strong><small>{t}{f""" · <b>{g["q"]} në radhë</b>""" if g["q"] else ""}</small></a></li>'
def gatt(g): return f'<li><a href="#"><strong>{g["full"]}</strong><strong>{g["pct"]}%</strong><small>{g["p"]} të pranishëm · {g["a"]} {"mungesë" if g["a"]==1 else "mungesa"} · {g["e"]} {"e justifikuar" if g["e"]==1 else "të justifikuara"}</small></a></li>'
PL=dict(course="kurs",school="mësim shkollor",contract="kontratë",booking="rezervime",event="aktivitet publik",maintenance="mirëmbajtje")
def gpl(p):
    ks=sorted((k for k in KINDS if p[k]),key=lambda k:-p[k]); t=" · ".join(f"{PL[k]} {h(p[k])}".replace(" ",N) if len(ks)>1 else PL[k] for k in ks)
    return f'<li><a href="#"><strong>{p["name"]}</strong><strong>{h(p["sum"])} orë</strong><small>{t[0].upper()+t[1:]}</small></a></li>'
three=f"""<div class="three">
<section><header><h2>Vendet në grupe</h2></header><p class="s">19 vende të lira nga 74. Në dy grupe ka familje në radhë: gjithsej 5.</p><ul>{"".join(map(gfree,G))}</ul></section>
<section><header><h2>Prezenca</h2>{when("2–14 dhjetor")}</header><p class="s">21 seanca me prezencë të dorëzuar. Asnjë me evidencë të paplotë.</p><ul>{"".join(map(gatt,G))}</ul><p class="note">Përqindja: të pranishmit nga të gjitha shënimet, edhe mungesat e justifikuara. 1 seancë e anuluar sot: Pikturë 4–6{N}vjeç, punime elektrike.</p></section>
<section><header><h2>Orët e zëna</h2>{when("14–20 dhjetor")}</header><p class="s">Sa orë është zënë çdo ambient këtë javë, dhe me çfarë.</p><ul>{"".join(map(gpl,P))}</ul></section></div>"""
page("A",CSS_A,lead+three,1160)
