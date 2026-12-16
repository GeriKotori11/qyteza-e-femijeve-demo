import re, os, math, random
L="/Users/gerikotori/Documents/PROJECTS/Side Quests/Qyteza e Femijeve/node_modules/lucide-react/dist/esm/icons/"
def icon(n,s=18,w=2):
    t=open(f"{L}{n}.mjs").read(); t=t[t.index("node: ["):t.index("__iconData.node")]
    out=""
    for tag,attrs in re.findall(r'\[\s*"(\w+)",\s*\{(.*?)\}\s*\]',t,re.S):
        a=dict(re.findall(r'(\w+):\s*"([^"]*)"',attrs)); a.pop("key",None)
        out+=f"<{tag} "+" ".join(f'{k}="{v}"' for k,v in a.items())+"/>"
    return f'<svg class="i" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{out}</svg>'

def cut(cx,cy,r,seed=1,n=11,j=.007):
    """A circle cut by hand: smooth, slightly off true."""
    R=random.Random(seed); p=[]
    for k in range(n):
        a=2*math.pi*k/n; q=r*(1+R.uniform(-j,j)); p.append((cx+q*math.cos(a),cy+q*math.sin(a)))
    d=f"M{p[0][0]:.2f} {p[0][1]:.2f}"; t=4/3*math.tan(math.pi/(2*n))*n/ (n) 
    h=4/3*math.tan(2*math.pi/n/4)
    for k in range(n):
        a0=2*math.pi*k/n; a1=2*math.pi*(k+1)/n; x0,y0=p[k]; x1,y1=p[(k+1)%n]
        d+=f"C{x0-h*r*math.sin(a0):.2f} {y0+h*r*math.cos(a0):.2f} {x1+h*r*math.sin(a1):.2f} {y1-h*r*math.cos(a1):.2f} {x1:.2f} {y1:.2f}"
    return d+"Z"
def poly(cx,cy,r,n,rot):
    return "M"+"L".join(f"{cx+r*math.cos(rot+2*math.pi*k/n):.2f} {cy+r*math.sin(rot+2*math.pi*k/n):.2f}" for k in range(n))+"Z"

# --- The four course symbols. One 100-unit grid: true circles and straight cuts only,
# and the same r=12.5 circle in every one (sound hole, paint, ball centre; doubled in maths).
def C(x,y,r): return f"M{x-r} {y}A{r} {r} 0 1 1 {x+r} {y}A{r} {r} 0 1 1 {x-r} {y}Z"
def ball(uid):           # 100 x 100
    rot=-1.32
    s=f'<path d="{poly(50,50,17.5,5,rot)}"/>'
    for k in range(5):
        a=rot+2*math.pi*k/5
        s+=f'<path d="{poly(50+47*math.cos(a),50+47*math.sin(a),17.5,5,a+math.pi)}"/>'
    return f'<clipPath id="b{uid}"><path d="{C(50,50,50.25)}"/></clipPath><path d="{C(50,50,50)}" fill="var(--fut)"/><g fill="var(--fut-g)" clip-path="url(#b{uid})">{s}</g>'
def guitar():            # two circles and a strip, 75 x 112, neck runs up to y=-90
    g="var(--kit-g)"
    return (f'<path d="M43.75 20V-90H56.25V20Z" fill="var(--kit)"/><path d="{C(50,29,28)}" fill="var(--kit)"/><path d="{C(50,75,37.5)}" fill="var(--kit)"/>'
            f'<path d="{C(50,51,12.5)}" fill="{g}"/><path d="M31.25 85H68.75V91.25H31.25Z" fill="{g}"/>')
def palette():           # a circle with one circular bite and three equal paints
    g="var(--pik-g)"     # bite: circle r=25 centred on (14.6,85.4), on the rim
    return (f'<mask id="m{nid()}" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="100"><path d="{C(50,50,50)}" fill="#fff"/><path d="{C(14.6,85.4,25)}" fill="#000"/></mask>'
            f'<path d="{C(50,50,50)}" fill="var(--pik)" mask="url(#m{_n[0]})"/><path d="{C(27,40,12.5)}{C(56,22,12.5)}{C(79,46,12.5)}" fill="{g}"/>')
def maths():             # a triangle and a circle; where they meet, the paper shows through
    return f'<path fill-rule="evenodd" fill="var(--mat)" d="M0 100L50 0L100 100Z{C(32,62,25)}"/>'
_n=[0]
def nid(): _n[0]+=1; return _n[0]

NAMES=dict(pik="Pikturë",mat="Matematikë",kit="Kitarë",fut="Futboll")
def art(c):
    return dict(pik=lambda:palette(),mat=maths,kit=lambda:guitar(),fut=lambda:ball(nid()))[c]()
# confident crops for the square tile
CROP=dict(pik='translate(10 12) scale(1.02)',mat='translate(4 8) scale(.92)',kit='translate(47 56) rotate(24) scale(.84) translate(-50 -62)',fut='translate(14 14) scale(1.02)')
def tile(c,s=48,label=False):
    a=f'role="img" aria-label="{NAMES[c]}"' if label else 'aria-hidden="true"'
    return f'<svg class="tile" width="{s}" height="{s}" viewBox="0 0 100 100" {a}><rect width="100" height="100" fill="var(--{c}-g)"/><g transform="{CROP[c]}">{art(c)}</g></svg>'

CSS='''
:root{
 --paper:#fbf1e3;--sheet:#fffaf2;--ink:#1f1433;--ink-2:#5b4d68;--line:#e3d3c0;
 --pik:#d9321c;--pik-g:#ffb3c4; --mat:#2439c6;--mat-g:#a6d3f7; --kit:#6a1550;--kit-g:#ffb51f; --fut:#0a6b45;--fut-g:#c8e04a;
 --ease-out:cubic-bezier(.23,1,.32,1)}
*{box-sizing:border-box;margin:0}
html{-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
body{font-family:"Bricolage Grotesque",sans-serif;font-optical-sizing:auto;color:var(--ink);background:var(--paper);font-size:15px;line-height:1.4;font-variant-numeric:tabular-nums}
::selection{background:var(--kit-g);color:var(--ink)}
a{color:inherit;text-decoration:none}button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
:focus-visible{outline:3px solid var(--mat);outline-offset:3px}
.i,.tile{flex:none;display:block}
h1,h2,h3{font-weight:800;line-height:1;letter-spacing:-.03em;text-wrap:balance}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:44px;padding:0 20px;font-weight:700;font-size:15px;white-space:nowrap;transition:transform 140ms var(--ease-out),background-color 140ms ease}
.btn:active{transform:scale(.97)}
.btn.p{background:var(--ink);color:var(--sheet)}.btn.s{box-shadow:inset 0 0 0 2px var(--ink)}.btn.t{text-decoration:underline;text-decoration-thickness:2px;text-underline-offset:4px}
.demo{display:inline-flex;align-items:center;height:28px;padding:0 12px;font-size:13px;font-weight:700;background:var(--ink);color:var(--sheet)}
@media (prefers-reduced-motion:reduce){*{transition-duration:.01ms!important;animation:none!important}}
'''
def page(title,css,body,vw="width=device-width, initial-scale=1"):
    return f'''<!doctype html><html lang="sq"><head><meta charset="utf-8"><meta name="viewport" content="{vw}"><title>{title}</title>
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800&display=block">
<style>{CSS}{css}</style></head><body>{body}</body></html>'''
