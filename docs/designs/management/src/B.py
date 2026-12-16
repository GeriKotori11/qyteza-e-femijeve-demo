"""B. The groups are the page. One row per group: its places, who waits, whether the children come. Who something waits for
stands beside it, the places and their hours as a table under it."""
from common import *
CSS_B="""
.top{margin-top:24px;display:grid;grid-template-columns:minmax(0,1fr) 272px;column-gap:32px;align-items:start}
.hd{display:flex;align-items:center;gap:12px;min-height:32px}.hd h2{font-size:20px;line-height:24px;font-weight:700;color:var(--main)}.hd p{color:var(--muted)}.hd>.when,.per{margin-left:auto}.per{display:flex;align-items:center;gap:8px;color:var(--muted)}
.groups{padding:8px}.g,.gh{display:grid;grid-template-columns:44px 100px minmax(0,1fr) 96px 172px;column-gap:14px;align-items:center;padding:0 14px 0 10px}
.gh{height:40px;color:var(--muted);font-size:14px;line-height:18px}.gh>:nth-child(2){grid-column:3}.gh .when{justify-self:end;margin-right:-8px}
.g{height:66px;border-radius:12px}.g:hover{background:var(--tint)}.g strong,.g small{display:block}.g strong{font-size:17px;line-height:22px}.g small{font-size:14px;line-height:18px;color:var(--muted)}.g .dots{margin-bottom:6px}
.q{justify-self:start;height:32px;line-height:32px;border-radius:16px;padding:0 12px;background:var(--course-ground);font-weight:600;white-space:nowrap}
.att{display:grid;grid-template-columns:48px 1fr;align-items:center;justify-items:end}.att>strong{font-size:19px}.marks{display:grid;grid-template-columns:repeat(3,34px);justify-content:end;text-align:right;font-size:15px}.gh .marks{justify-items:end}
.key{display:flex;gap:20px;align-items:center;margin-top:12px;font-size:14px;line-height:20px;color:var(--muted)}.key>span{display:flex;align-items:center;gap:7px;white-space:nowrap}.key .dots i{--s:14px}
.note{max-width:640px;text-wrap:pretty;font-size:14px;line-height:20px;color:var(--muted);margin-top:6px}
.wait ul{margin-top:8px}.wait li{padding:12px 0 13px}.wait h3{display:flex;align-items:center;gap:10px;font-size:17px;line-height:22px;font-weight:600}.wait h3 .i{color:var(--main)}.wait h3 b{margin-left:auto;font-weight:600}
.wait p{padding:4px 0 0 30px;line-height:21px;text-wrap:pretty}.wait p em{display:block;font-style:normal;color:var(--muted)}.wait p em b{color:var(--text)}
.hours{margin-top:32px}.hours table{width:100%;border-collapse:separate;border-spacing:4px 4px;margin:8px -4px 0;width:calc(100% + 8px)}.hours th{font-weight:400;text-align:left;font-size:14px;line-height:18px;color:var(--muted);padding:4px 10px}.hours th .i{display:inline-block;vertical-align:-3px;margin-right:6px;color:var(--main)}
.hours tbody th{font-size:16px;font-weight:600;color:var(--text);padding:0 0 0 4px;width:170px}.hours td{height:34px;width:136px;font-weight:500}.hours td span{display:block;width:72px;height:34px;line-height:34px;border-radius:8px;padding:0 10px;margin-left:8px;text-align:right}.hours td.sum{font-weight:600;text-align:right;width:92px;font-size:16px}.hours thead .r{text-align:right;padding-right:0}
"""
D=lambda t:f"<b>{t}</b>"
def row(g):
    t=f'{g["en"]+g["held"]} nga {g["cap"]} të zëna'+(f', {g["held"]} të mbajtura' if g["held"]>1 else ", 1 i mbajtur" if g["held"] else "")
    fr="plot" if not g["free"] else "1 i lirë" if g["free"]==1 else f'{g["free"]} të lira'
    q=f'<span class="q" style="{cs(g["c"])}">{g["q"]} në radhë</span>' if g["q"] else "<span></span>"
    return f'<li><a class="g" href="#">{tile(dict(course=g["c"]))}<span><strong>{g["name"]}</strong><small>{g["age"]} vjeç</small></span><span>{dots(g)}<small><b style="color:var(--text)">{fr[0].upper()+fr[1:]}</b> · {t}</small></span>{q}<span class="att"><strong>{g["pct"]}%</strong><span class="marks"><span>{g["p"]}</span><span>{g["a"]}</span><span>{g["e"]}</span></span></span></a></li>'
def wt(i,who,n,t,when_): return f'<li><a href="#"><h3>{icon(i,20)}{who}<b>{n}</b></h3><p>{t}<em>{when_}</em></p></a></li>'
key=f'<div class="key" style="--course:var(--main);--course-ground:#fff"><span><span class="dots"><i class=en></i></span>i zënë</span><span><span class="dots"><i class=held></i></span>i mbajtur</span><span><span class="dots"><i class=free></i></span>i lirë</span><span style="margin-left:auto">{disc("p")}të pranishëm</span><span>{disc("a")}mungesa</span><span>{disc("e")}të justifikuara</span></div>'
groups=f"""<section><div class="hd"><h2>Grupet</h2><p>19 vende të lira nga 74 · 5 familje në radhë</p><span class="per">Prezenca {when("2–14 dhjetor")}</span></div>
<div class="sheet groups" style="margin-top:8px"><div class="gh"><span></span><span>Vendet</span><span>Radha</span><span class="att"><span style="justify-self:end">Prezenca</span><span class="marks">{disc("p")}{disc("a")}{disc("e")}</span></span></div><ul>{"".join(map(row,G))}</ul></div>{key}<p class="note">Prezenca nga 21 seanca të dorëzuara, asnjë me evidencë të paplotë. Përqindja: të pranishmit nga të gjitha shënimet, edhe mungesat e justifikuara. 1 seancë e anuluar sot: Pikturë 4–6{N}vjeç, punime elektrike.</p></section>"""
wait=f"""<section class="wait"><div class="hd"><h2>Çfarë pret, dhe kë</h2></div><ul>
{wt("calendar-days","Recepsioni",3,"Rezervime të paguara për t’u konfirmuar","Njëri "+D("sonte, ora 19:00"))}
{wt("landmark","Financa",5,"Pagesa për t’u verifikuar: 2"+N+"regjistrime, 3 rezervime","Një rezervim "+D("sonte, ora 20:00")+"<br>Më e vjetra që nga 11"+N+"dhjetori")}
{wt("clipboard-list","Stafi i Qytezës",6,"5 aplikime për shqyrtim, 1"+N+"i"+N+"paguar për konfirmim","1 vend për t’u ofruar në "+D("Pikturë 7–9"+N+"vjeç"))}
{wt("users-round","Familjet dhe qytetarët",6,"1 plotësim, 1 ofertë, 2 pagesa, 2"+N+"rezervime pa paguar","Oferta deri më "+D("16"+N+"dhjetor")+"<br>Plotësimi që nga 11"+N+"dhjetori")}
</ul></section>"""
th="".join(f'<th scope="col">{icon(KIND[k][1],16)}{KIND[k][0]}</th>' for k in KINDS)
tr="".join(f'<tr><th scope="row"><a href="#">{p["name"]}</a></th>'+"".join(f'<td><span class="{ground(k,p)}">{h(p[k])}</span></td>' if p[k] else "<td></td>" for k in KINDS)+f'<td class="sum">{h(p["sum"])}</td></tr>' for p in P)
hours=f"""<section class="hours"><div class="hd"><h2>Orët e zëna në ambiente</h2>{when("14–20 dhjetor")}</div><table><thead><tr><th></th>{th}<th class="r">Gjithsej</th></tr></thead><tbody>{tr}</tbody></table></section>"""
page("B",CSS_B,f'<div class="top">{groups}{wait}</div>{hours}',1260)
