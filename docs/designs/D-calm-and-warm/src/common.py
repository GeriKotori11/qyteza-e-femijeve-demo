import re, math
L="/Users/gerikotori/Documents/PROJECTS/Side Quests/Qyteza e Femijeve/node_modules/lucide-react/dist/esm/icons/"
def icon(n,s=18,w=2):
    t=open(f"{L}{n}.mjs").read(); t=t[t.index("node: ["):t.index("__iconData.node")]
    out=""
    for tag,attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]',t,re.S):
        a=dict(re.findall(r'(\w+):\s*"([^"]*)"',attrs)); a.pop("key",None)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a.items())+"/>"
    return f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'


_n=[0]
def nid(): _n[0]+=1; return f"u{_n[0]}"
def C(x,y,r): return f"M{x-r} {y}A{r} {r} 0 1 1 {x+r} {y}A{r} {r} 0 1 1 {x-r} {y}Z"
def soft(pts,r):
    """Straight-sided shape with evenly rounded corners."""
    d=""; n=len(pts)
    for k,(x,y) in enumerate(pts):
        a=pts[k-1]; b=pts[(k+1)%n]; out=[]
        u=[((p[0]-x)/math.dist(p,(x,y)),(p[1]-y)/math.dist(p,(x,y))) for p in (a,b)]
        half=math.acos(max(-1,min(1,u[0][0]*u[1][0]+u[0][1]*u[1][1])))/2; t=r/math.tan(half)
        s=1 if u[0][0]*u[1][1]-u[0][1]*u[1][0]<0 else 0
        d+=f"{'L' if k else 'M'}{x+u[0][0]*t:.2f} {y+u[0][1]*t:.2f}A{r} {r} 0 0 {s} {x+u[1][0]*t:.2f} {y+u[1][1]*t:.2f}"
    return d+"Z"
def ngon(cx,cy,r,n,rot): return [(cx+r*math.cos(rot+2*math.pi*k/n),cy+r*math.sin(rot+2*math.pi*k/n)) for k in range(n)]
def box(x,y,w,h): return [(x,y),(x+w,y),(x+w,y+h),(x,y+h)]

# C's four course symbols on the same 100-unit grid. Corners are rounded and the guitar is whole.
def ball():
    u=nid(); rot=-1.32; s=f'<path d="{soft(ngon(50,50,17,5,rot),2.5)}"/>'
    for k in range(5):
        a=rot+2*math.pi*k/5; s+=f'<path d="{soft(ngon(50+47*math.cos(a),50+47*math.sin(a),17,5,a+math.pi),2.5)}"/>'
    return (f'<mask id="{u}" maskUnits="userSpaceOnUse" x="-2" y="-2" width="104" height="104"><path d="M-2 -2H102V102H-2Z" fill="#fff"/><g fill="#000">{s}</g></mask>'
            f'<path d="{C(50,50,50)}" fill="var(--fut-g)"/><path d="{C(50,50,50)}" fill="var(--fut)" mask="url(#{u})"/><path d="{C(50,50,48.5)}" fill="none" stroke="var(--fut)" stroke-width="3"/>')
def guitar():            # 75 wide, stands on y=112.5, head at y=-62
    g="var(--kit-g)"
    return (f'<path d="{soft(box(45,-48,10,70),1)}{soft([(41.5,-62),(58.5,-62),(56,-38),(44,-38)],2.5)}" fill="var(--kit)"/><path d="{C(50,29,28)}" fill="var(--kit)"/><path d="{C(50,75,37.5)}" fill="var(--kit)"/>'
            f'<path d="{C(50,51,12.5)}" fill="{g}"/><path d="{soft(box(33,85,34,6),3)}" fill="{g}"/>')
def palette():
    u=nid(); g="var(--pik-g)"
    return (f'<mask id="{u}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><path d="{C(50,50,50)}" fill="#fff"/><path d="{C(14.6,85.4,25)}" fill="#000"/></mask>'
            f'<path d="{C(50,50,50)}" fill="var(--pik)" mask="url(#{u})"/><path d="{C(27,40,12.5)}{C(56,22,12.5)}{C(79,46,12.5)}" fill="{g}"/>')
def maths(): return f'<path fill-rule="evenodd" fill="var(--mat)" d="{soft([(-3,100),(50,-4),(103,100)],4)}{C(32,62,25)}"/>'

NAMES=dict(pik="Pikturë",mat="Matematikë",kit="Kitarë",fut="Futboll")
ART=dict(pik=palette,mat=maths,kit=guitar,fut=ball)
CROP=dict(pik='translate(15 15) scale(.7)',mat='translate(16 14) scale(.68)',kit='translate(47 55) rotate(28) scale(.58) translate(-50 -42)',fut='translate(15 15) scale(.7)')
def tile(c,s=44): # whole symbol, small, on its own tint
    return f'<svg class="tile" width="{s}" height="{s}" viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="26" fill="var(--{c}-g)"/><g transform="{CROP[c]}">{ART[c]()}</g></svg>'

CSS="""
:root{
 --paper:#fdfbf6;--sheet:#fff;--ink:#17343a;--ink-2:#4f686c;--line:#e2e8e2;
 --main:#0e5e66;--main-2:#0a4c53;--tint:#e4f0ec;--on-main:#fff;--on-main-2:#cfe6e3;
 --pik:#e2705a;--pik-g:#fde3da; --mat:#4f7bd0;--mat-g:#dde9fa; --kit:#8b4a73;--kit-g:#fadb8e; --fut:#3f8a63;--fut-g:#e0efcd;
 --r:16px;--ease-out:cubic-bezier(.23,1,.32,1)}
*{box-sizing:border-box;margin:0}
html{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
body{font-family:"Gabarito",sans-serif;color:var(--ink);background:var(--paper);font-size:16px;line-height:1.4;font-variant-numeric:tabular-nums}
::selection{background:var(--kit-g);color:var(--ink)}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
:focus-visible{outline:3px solid var(--main);outline-offset:3px}
.i,.tile{flex:none;display:block}
h1,h2,h3{font-weight:600;line-height:1.1;letter-spacing:-.015em;text-wrap:balance}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;border-radius:12px;font-weight:600;font-size:16px;white-space:nowrap;transition:transform 140ms var(--ease-out),background-color 140ms ease}
.btn:active{transform:scale(.97)}
.btn.p{background:var(--main);color:var(--on-main)}.btn.s{background:var(--tint);color:var(--main-2)}.btn.t{color:var(--main-2);font-weight:500}
.btn.p:hover{background:var(--main-2)}.btn.t:hover{text-decoration:underline;text-underline-offset:4px}
.demo{display:inline-flex;align-items:center;height:28px;padding:0 12px;border-radius:14px;font-size:14px;font-weight:500;background:var(--kit-g);color:var(--ink);letter-spacing:0}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important;animation:none!important}}
"""
def page(title,css,body):
    return f"""<!doctype html><html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{title}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gabarito:wght@400..900&display=block">
<style>{CSS}{css}</style></head><body>{body}</body></html>"""
