"""T2, Aplikimet, the tab that holds everything: the filter Gjendja is open with two values chosen."""
from common import *
def row(a):
    return f'<tr><td>{a["id"]}</td><td><span class="n">{a["name"]}</span><span class="age">{AGE[a["name"]]} vjeç</span></td><td>{a["parent"]}</td><td>{group(a["group"])}</td><td>{status(a["status"])}</td><td class="r">{moment(a["at"])}</td></tr>'
if __name__=="__main__":
    page("T2","Aplikimet",""".tools{margin-top:14px}.drop{position:relative}.pop{position:absolute;z-index:2;left:0;top:46px;width:256px;padding:6px;background:#fff;border:1px solid var(--border);border-radius:16px;box-shadow:0 16px 40px -12px oklch(.3053 .0364 212.78/.28)}
.pop .opts button{height:auto;min-height:36px;padding-block:6px;white-space:normal;line-height:20px}td .g{display:flex}td .st{white-space:normal;align-items:flex-start;line-height:20px}td .st .i{margin-top:2px}
""",f"""{tabs("Të gjitha")}<div class="tools">{search("Numri, fëmija, prindi ose grupi")}<div class="drop">{filt("Gjendja",NAMES,True)}<div class="pop">{options(CHOSEN)}</div></div>{filt("Aktiviteti")}{filt("Periudha")}<p class="count" aria-live="polite"><b>{len(FOUND)}</b> nga {len(APPS)} aplikime</p></div>
{chips(NAMES)}<table><colgroup><col style="width:152px"><col style="width:214px"><col><col style="width:200px"><col style="width:184px"><col style="width:144px"></colgroup>
<thead><tr>{th("Numri")}{th("Fëmija")}{th("Prindi")}{th("Grupi")}{th("Gjendja")}{th("Dorëzuar më","r","down")}</tr></thead><tbody>{"".join(map(row,FOUND))}</tbody></table>""",900)
