"""T1, Fëmijët: no filter, sorted by name, the first page of 45 children."""
from common import *
def marks(m):
    return f'<b>{m[0]}</b> <span class="muted">nga {sum(m)}</span>' if sum(m) else '<span class="muted" aria-label="Pa shënuar">–</span>'
def row(k):
    g="".join(group(x) for x in k["groups"]) or '<span class="muted">Pa grup</span>'
    return f'<tr><td class="n">{k["name"]}</td><td class="r">{k["age"]}</td><td class="p">{k["parent"]}</td><td>{k["phone"]}</td><td><div class="gs">{g}</div></td><td class="r">{marks(k["marks"])}</td></tr>'
if __name__=="__main__":
    page("T1","Fëmijët",""".tools{margin-top:18px}.gs{display:grid;grid-template-columns:186px 1fr;align-items:center}.p,.ph{padding-left:44px}
""",f"""<div class="tools">{search("Fëmija, prindi, telefoni ose grupi")}{filt("Aktiviteti")}{filt("Grupi")}{filt("Mosha")}<p class="count" aria-live="polite"><b>{len(KIDS)}</b> fëmijë</p></div>
<table><colgroup><col style="width:170px"><col style="width:66px"><col style="width:204px"><col style="width:152px"><col><col style="width:116px"></colgroup>
<thead><tr>{th("Fëmija",sort="up")}{th("Mosha","r")}{th("Prindi","ph")}{th("Telefoni")}{th("Grupet")}{th("Prezenca","r")}</tr></thead><tbody>{"".join(map(row,KIDS[:20]))}</tbody></table>
{pager(f"1–20 nga {len(KIDS)} fëmijë",3)}""",1080)
