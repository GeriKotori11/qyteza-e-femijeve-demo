"""A. List beside record, as Aplikimet. The list is grouped by who the contract waits for; the record is the whole file."""
import sys
from common import *
CSS_A="""
.cols{display:grid;grid-template-columns:432px minmax(0,1fr);column-gap:24px;margin-top:24px;align-items:start}
.list h2{margin:18px 0 6px 12px}.list h2:first-child{margin-top:0}
.row{display:grid;grid-template-columns:1fr auto;column-gap:12px;padding:12px 14px;border-radius:16px;width:100%}
.row strong{font-size:16px;line-height:22px}.row .nr{color:var(--muted);font-size:14px}
.row p{grid-column:1/-1;line-height:20px}.row .w{grid-column:1/-1;display:flex;justify-content:space-between;gap:12px;margin-top:6px;font-size:14px}
.row .w .st{font-size:14px}.row .w .t{color:var(--muted);white-space:nowrap}
.row[aria-current]{background:var(--contract)}.row[aria-current] .nr,.row[aria-current] .t{color:var(--on-ground-muted)}
.row.flat{padding:9px 14px}.row.flat .w{margin-top:2px}
.closed{margin:14px 0 0 14px}
"""
def row(k,cur=False,flat=False):
    return f"""<button class="row{" flat" if flat else ""}"{" aria-current=true" if cur else ""}><strong>{k["party"]}</strong><span class="nr">{k["no"]}</span>
<p>{k["place"]} · {short(k)}</p><div class="w">{status(k)}<span class="t">{k["when"]}</span></div><p class="muted" style="font-size:14px">{k["what"]}</p></button>"""
def lst(cur):
    s=lambda w:[k for k in K if k["waits"]==w]
    out=""
    for w in ("staff","auth","party"):
        out+=f'<h2>{WAITS[w]}<span>{len(s(w))}</span></h2>'+"".join(row(k,k["no"]==cur) for k in s(w))
    act=[k for k in K if k["step"]=="active" and not k["waits"]]
    out+=f'<h2>Aktive<span>{len(act)}</span></h2>'+"".join(row(k,k["no"]==cur,True) for k in act)
    return f'<div class="list">{out}<p class="closed"><a class="ln" href="#">Të mbyllura: 2</a></p></div>'
which=sys.argv[1] if len(sys.argv)>1 else "A"
if which=="A":
    page("A",CSS_A,f'<div class="cols">{lst("K-2026-004")}{record_active()}</div>',1540,TOOLS)
else:
    page("A-conflicts",CSS_A,f'<div class="cols">{lst("K-2026-016")}{record_check()}</div>',2090,TOOLS)
