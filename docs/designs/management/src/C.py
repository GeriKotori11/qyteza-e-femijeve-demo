"""C. The week as a picture. The courses and the places stand on one floor, like the town in the menu: a group is as high as its
places, an ambient as high as its hours. What waits stands above, one square per case, solid when it is for tonight."""
from common import *
CSS_C="""
.wait{margin-top:20px;display:grid;grid-template-columns:repeat(4,auto);justify-content:space-between;column-gap:24px}.wait a{display:block}.wait h2{font-size:20px;line-height:24px;font-weight:700;color:var(--main)}
.sq{display:flex;gap:4px;margin:8px 0 8px}.sq i{width:30px;height:30px;border-radius:9px;background:var(--tint);color:var(--main);display:grid;place-items:center}.sq i.now{background:var(--main);color:#fff}
.wait p{line-height:20px}.wait p b,.wait p span{display:block}.wait p span{color:var(--muted)}.wait em{font-style:normal;font-weight:600;color:var(--text)}
.town2{margin-top:18px;display:grid;grid-template-columns:600px 1fr;column-gap:32px}.hd{display:flex;align-items:center;justify-content:space-between;height:32px}.hd h2{font-size:20px;line-height:24px;font-weight:700;color:var(--main)}.hd h2 span{font-size:15px}
.field{display:grid;align-items:end;height:276px;border-bottom:2px solid var(--main)}.gs{grid-template-columns:repeat(7,1fr)}.ps{grid-template-columns:repeat(8,1fr)}
.house{width:67px;border-radius:14px 14px 0 0;background:var(--course-ground);padding:9px 9px 6px;display:grid;grid-template-columns:21px 21px;gap:8px 7px;justify-content:space-between;direction:ltr}
.col{display:flex;align-items:end;gap:2px;position:relative}.house i{width:21px;height:21px;border-radius:50%;display:block}.line{display:grid;gap:5px;padding-bottom:2px;color:var(--main)}
.ft{display:grid;margin-top:8px}.ft strong,.ft small{display:block}.ft strong{font-size:14px;letter-spacing:-.005em;line-height:19px}.ft small{font-size:14px;line-height:18px;color:var(--muted)}
.pl{width:50px;display:flex;flex-direction:column-reverse;gap:2px}.pl span{display:grid;place-items:center;font-size:14px;line-height:1;font-weight:500;border-radius:4px}.pl span:first-child{border-radius:4px 4px 0 0}.pl span:last-child{border-top-left-radius:12px;border-top-right-radius:12px}
.hd p{color:var(--muted)}.ft div>span,.ft div>b{display:block;font-size:14px;line-height:18px}.ft div>span{margin-top:6px;font-weight:500}.ft div>b,.ft div>span{font-size:15px}.ft strong{white-space:nowrap}
.plc{display:grid;justify-items:start;gap:4px}.plc>b{width:50px;text-align:center;font-size:15px;line-height:18px}.ps .pl span{overflow:hidden}
.key{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;font-size:14px;line-height:22px;color:var(--muted)}.key span{display:flex;align-items:center;gap:7px;white-space:nowrap}.key i{width:14px;height:14px;border-radius:50%;display:grid;place-items:center}.key .i{color:var(--main)}
.kk{display:grid;grid-template-columns:repeat(3,auto);justify-content:space-between}.kk i{width:24px;height:22px;border-radius:6px;color:var(--main)}
.pres{margin-top:12px}.note{margin-top:20px;text-wrap:pretty}.pres .hd{justify-content:flex-start;gap:12px}.pres strong{font-size:19px;line-height:24px}.note{font-size:14px;line-height:20px;color:var(--muted)}.note b{color:var(--text);font-weight:500}
"""

U=10.4 # height of one hour
def sq(i,n,now): return '<div class="sq" aria-hidden="true">'+"".join(f'<i class="now">{icon(i_,17)}</i>' if k<now else f"<i>{icon(i_,17)}</i>" for k,i_ in enumerate(x for x,c in zip(i,n) for _ in range(c)))+"</div>"
def w(who,marks,n,now,a,b): return f'<a href="#"><h2>{who}</h2>{sq(marks,n,now)}<p>{a}<span>{b}</span></p></a>'
wait=f"""<section class="wait" aria-label="Çfarë pret, dhe kë">
{w("Recepsioni",["ticket"],[3],1,"<b>3 rezervime për konfirmim</b>","njëri <em>sonte, ora 19:00</em>")}
{w("Financa",["ticket","clipboard-list"],[3,2],1,"<b>3 rezervime, 2 regjistrime për verifikim</b>","një rezervim <em>sonte, ora 20:00</em><br>më e vjetra që nga 11 dhjetori")}
{w("Stafi i Qytezës",["clipboard-list"],[6],0,"<b>5 aplikime për shqyrtim, 1 për konfirmim</b>","aplikimet për shqyrtim janë të sotme<br>1 vend për t’u ofruar, Pikturë 7–9"+N+"vjeç")}
{w("Familjet dhe qytetarët",["clipboard-list","ticket"],[4,2],0,"<b>1 plotësim, 1 ofertë, 4 pagesa</b>","oferta deri më 16 dhjetor<br>plotësimi që nga 11 dhjetori")}
</section>"""
def house(g):
    c=["en"]*g["en"]+["held"]*g["held"]+["free"]*g["free"]; rows=[c[i:i+2] for i in range(0,len(c),2)][::-1]
    q=f'<span class="line">{icon("user-round",15,2.75)*g["q"]}</span>' if g["q"] else ""
    return f'<a href="#" class="col" style="{cs(g["c"])}"><span class="house">{"".join(f"<i class={x}></i>" for r in rows for x in r)}</span>{q}</a>'
def foot(g):
    fr="Plot" if not g["free"] else "1 i lirë" if g["free"]==1 else f'{g["free"]} të lira'
    return f'<div><strong>{g["name"]}</strong><small>{g["age"]} vjeç</small><span>{fr}</span>'+(f'<b>{g["q"]} në radhë</b>' if g["q"] else "")+'</div>'
def att(g): return f'<div><strong>{g["pct"]}%</strong><small>{g["p"]} · {g["a"]} · {g["e"]}</small></div>'
def pl(p): return f'<a href="#" class="plc"><b>{h(p["sum"])}</b><span class="pl">'+"".join(f'<span class="{ground(k,p)};height:{p[k]*U-2:.1f}px">{h(p[k]) if p[k]>=1.5 and p[k]!=p["sum"] else ""}</span>' if k=="course" else f'<span class="{ground(k)}" style="height:{p[k]*U-2:.1f}px">{h(p[k]) if p[k]>=1.5 and p[k]!=p["sum"] else ""}</span>' for k in KINDS if p[k])+"</span></a>"
def two(n):
    a,b=n.rsplit(" ",1); return f"<div><strong>{a}<br>{b}</strong></div>"
courses=f"""<section><div class="hd"><h2>Grupet</h2><p>19 vende të lira nga 74 · 5 familje në radhë</p></div><div class="field gs">{"".join(map(house,G))}</div><div class="ft gs">{"".join(map(foot,G))}</div>{{PRES}}</section>"""
kinds="".join(f'<span><i class="{"k-"+k}"{" style=--course-ground:var(--futboll-ground)" if k=="course" else ""}>{icon(KIND[k][1],14)}</i>{KIND[k][0]}</span>' for k in KINDS)
halls=f"""<section><div class="hd"><h2>Orët e zëna në ambiente</h2>{when("14–20 dhjetor")}</div><div class="field ps">{"".join(map(pl,P))}</div><div class="ft ps">{"".join(two(p["name"]) for p in P)}</div><div class="key kk">{kinds}</div></section>"""
note=f"""<p class="note"><b>Prezenca: të pranishëm · mungesa · të justifikuara.</b> Përqindja: të pranishmit nga të gjitha shënimet, edhe mungesat e justifikuara. 21 seanca të dorëzuara, asnjë me evidencë të paplotë. 1 seancë e anuluar sot: Pikturë 4–6{N}vjeç, punime elektrike.</p>"""
pres=f"""<div class="pres"><div class="hd"><h2>Prezenca</h2>{when("2–14 dhjetor")}</div><div class="ft gs">{"".join(map(att,G))}</div></div><div class="key" style="--course:var(--main);--course-ground:#fff"><span><i class="en"></i>i zënë</span><span><i class="held"></i>i mbajtur</span><span><i class="free"></i>i lirë</span><span>{icon("user-round",15,2.75)}familje në radhë</span></div>"""
page("C",CSS_C,f'{wait}<div class="town2">{courses.replace("{PRES}",pres)}{halls.replace("</section>",note+"</section>")}</div>',900)
