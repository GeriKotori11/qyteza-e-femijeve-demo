"""B. By step, the work first. One section per step of the document, each says who acts in it; the row of a contract
opens in place into a wide record, so the list around it stays where it was."""
import sys
from common import *
CSS_B="""
.secs{margin-top:20px}
.sec{margin-top:22px}.sec:first-child{margin-top:0}
.sec>header{display:flex;align-items:baseline;gap:10px;padding:0 14px 6px}
.sec>header h2{font-size:20px;line-height:26px;font-weight:700;color:var(--main)}.sec>header h2 span{font-size:17px;font-weight:500}
.sec>header .by{display:inline-flex;gap:6px;align-items:center;color:var(--muted)}.sec>header .by .i{color:var(--main)}
.r{display:grid;grid-template-columns:320px 340px minmax(0,1fr) 24px;column-gap:16px;align-items:center;padding:11px 14px;border-radius:16px;width:100%}
.r strong{font-size:16px}.r small{display:block;font-size:14px;color:var(--muted);line-height:18px}.r .go{color:var(--main)}
.r .w{line-height:20px}
.open{border-radius:16px;background:#fff;border:1px solid var(--border);box-shadow:var(--shadow-sheet);overflow:hidden;margin-top:2px}
.open .rhead{display:grid;grid-template-columns:1fr auto;column-gap:24px;align-items:end}.open .rhead .steps{margin-top:0;margin-bottom:4px}
.open .rhead .x{position:absolute;right:16px;top:14px;color:var(--main);display:grid;place-items:center;width:44px;height:44px}
.wide{display:grid;grid-template-columns:390px minmax(0,1fr) 290px}
.wide>div{padding:20px 24px;border-left:1px solid var(--border)}.wide>div:first-child{border-left:0}
.wide h3{font-size:17px;line-height:22px;font-weight:600;display:flex;gap:8px;align-items:baseline}.wide h3 span{font-weight:400;color:var(--muted)}
.wide .blk+.blk{margin-top:26px}
.wide .next p{margin-top:6px}.wide .next .acts{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
.wide .docs li{display:grid;grid-template-columns:18px 1fr;column-gap:10px}.wide .docs small{grid-column:2;margin:0}.wide .hist li{grid-template-columns:1fr}
.wide.ck{grid-template-columns:390px minmax(0,1fr)}
.cfs{display:grid;grid-template-columns:1fr 1fr;column-gap:14px}.cfs .cf{margin-top:12px}
.cf .opts .btn{flex:1}
"""
def row(k,what,go=True):
    return f"""<button class="r"><span><strong>{k["party"]}</strong><small>{k["no"]}</small></span><span>{k["place"]}<small>{pattern(k)}</small></span>
<span class="w">{what}<small>{k["when"]}</small></span><span class="go">{icon("chevron-down" if go else "chevron-up",20)}</span></button>"""
def sec(title,by,rows,n=None):
    return f'<section class="sec"><header><h2>{title}<span class="muted"> {n if n is not None else ""}</span></h2><span class="by">{icon("user-round",16)}{by}</span></header>{rows}</section>'
def ohead(k,extra):
    return f"""<div class="rhead"><div><div class="no"><span>{k["no"]}</span>{status(k,extra)}</div><h2>{k["party"]}</h2><p class="sub">{k["place"]} · {pattern(k)}</p></div>
{steps(k)}<span class="x">{icon("chevron-up",22)}</span></div>"""
def open_active(k=V):
    return f"""<div class="open">{ohead(k,f" · mbaron më 31{N}dhjetor")}<div class="wide">
<div><div class="blk next"><h3>Hapi i radhës</h3><p>Kontrata mbaron më 31 dhjetor, pas 17 ditësh. Nëse klubi vazhdon, përgatitni rinovimin: datat e reja kontrollohen për konflikte si në një kontratë të re.</p>
<div class="acts"><button class="btn solid">{icon("refresh-cw",18)}Përgatit rinovimin</button><button class="btn tinted">Ndrysho{icon("chevron-down",18)}</button></div></div>
<div class="blk"><h3>Të dhënat</h3>{facts(k,True)}</div></div>
<div><h3>Datat dhe detyrimet<span>16 në kalendar</span></h3><p style="margin-top:6px">18 data nga modeli javor. Lënë jashtë: 8 dhjetori, festë zyrtare, dhe 29 dhjetori, me kërkesë të klubit.</p>{legend("active")}{months(k)}
<p style="margin-top:12px">Paguar {lek(19500)} nga {lek(24000)}.</p></div>
<div><div class="blk"><h3>Dokumentet<span>3</span></h3>{docs(V_DOCS)}</div><div class="blk"><h3>Versionet dhe ndryshimet</h3>{hist(V_HIST)}</div></div></div></div>"""
def open_check(k=VET):
    return f"""<div class="open">{ohead(k," · 2 konflikte")}<div class="wide ck">
<div><div class="blk next"><h3>Hapi i radhës</h3><p>Zgjidhni 2 konfliktet: zhvendoseni datën ose hiqeni nga kontrata. Pastaj kontrata miratohet dhe kalon te përgjegjësi i autorizuar për aktivizim.</p>
<div class="acts"><button class="btn solid" aria-disabled="true">{icon("lock",17)}Mirato kontratën</button></div>
<p class="why">{icon("info",18)}<span>Nuk mund të miratohet ende: 2 data përplasen me një mirëmbajtje dhe me një rezervim. Kontrata nis më 16 dhjetor, pas 2 ditësh.</span></p></div>
<div class="blk"><h3>Të dhënat</h3>{facts(k,True)}</div><div class="blk"><h3>Dokumentet<span>3</span></h3>{docs(VET_DOCS)}</div></div>
<div><h3>Konfliktet<span>2 të hapura</span></h3><div class="cfs">{"".join(conflict(c) for c in CONFLICTS)}</div>
<div class="blk" style="margin-top:26px"><h3>Datat e gjeneruara<span>57 nga modeli javor</span></h3><p style="margin-top:6px">54 data hyjnë në kontratë. Lënë jashtë: 14 marsi, 28 marsi dhe 2 maji, festa zyrtare. Detyrimet krijohen në aktivizim.</p>{legend("prop")}{months(k,"prop",3)}</div></div></div></div>"""
def body(cur):
    ck,au,pr,v=BY["K-2026-016"],BY["K-2026-013"],BY["K-2026-017"],V
    act=sorted([k for k in K if k["step"]=="active" and k is not v],key=lambda k:k["end"])
    s=sec("Kontroll dhe miratim","Vepron stafi i QSK-së",open_check() if cur==ck["no"] else row(ck,"2 konflikte për t’u zgjidhur"),1)
    s+=sec("Ndryshim ose mbyllje","Vepron stafi i QSK-së",open_active() if cur==v["no"] else row(v,"Rinovimi: mbaron më 31 dhjetor"),1)
    s+=sec("Aktivizim","Vepron përgjegjësi i autorizuar",row(au,"Pret aktin e nënshkruar"),1)
    s+=sec("Përgatitje","Pret palën",row(pr,"Mungon autorizimi i përfaqësueses"),1)
    s+=sec("Aktive","Asgjë për stafin e QSK-së",ROWS_ACT(act),len(act))
    return f'<div class="secs">{s}</div>'
def ROWS_ACT(act): return "".join(row(k,k["what"]) for k in act)
which=sys.argv[1] if len(sys.argv)>1 else "B"
if which=="B": page("B",CSS_B,body("K-2026-004"),1590,TOOLS)
else: page("B-conflicts",CSS_B,body("K-2026-016"),1810,TOOLS)
