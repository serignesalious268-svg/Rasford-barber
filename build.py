import re,io,base64
from PIL import Image
S="/home/claude/rb/Rasford barber/"
rd=lambda p:open(S+p,encoding="utf-8").read().replace("\r\n","\n")
css=re.sub(r"@import url\([^)]*\);","",rd("css/style.css"))
extra=r"""
:root{box-sizing:border-box;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}
html{scroll-padding-top:env(safe-area-inset-top,0px)}.site-header{top:env(safe-area-inset-top,0px)}
body::before{content:"";position:fixed;inset:0 0 auto;height:env(safe-area-inset-top,0px);background:var(--bg);z-index:60}
.view[hidden]{display:none}.card img{width:100%;height:230px;object-fit:cover;border-radius:12px;margin-bottom:14px;display:block}
.q{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:12px 0;border-bottom:1px solid var(--border)}.q b{font-family:var(--font-display);font-size:1.4rem;color:var(--gold);min-width:56px}.q .grow{flex:1;min-width:160px}.q small{color:var(--text-muted)}
.q button{font:inherit;font-size:.8rem;padding:7px 12px;border-radius:8px;border:1px solid var(--border);background:transparent;color:var(--text);cursor:pointer}.q button:hover{border-color:var(--gold);color:var(--gold)}
.payopt{display:flex!important;gap:8px;align-items:center;border:1px solid var(--border);border-radius:10px;padding:10px 14px;text-transform:none!important;letter-spacing:0!important;cursor:pointer}.payopt input{width:auto!important}
"""
extra+='\n.ic svg,.footer-socials svg{width:20px;height:20px;fill:currentColor}\n.ic{color:#fff!important;animation:icfloat 3.2s ease-in-out infinite}.ic-wa{background:#25D366!important}.ic-ig{background:linear-gradient(45deg,#f9ce34,#ee2a7b 55%,#6228d7)!important}.ic-tt{background:#010101!important;box-shadow:2px 2px 0 #fe2c55,-2px -2px 0 #25f4ee}.ic-tel{background:linear-gradient(135deg,var(--crimson),var(--gold))!important}\n.contact-card:nth-child(2) .ic{animation-delay:.4s}.contact-card:nth-child(3) .ic{animation-delay:.8s}.contact-card:nth-child(4) .ic{animation-delay:1.2s}\n.contact-card:hover .ic{animation:icpop .6s ease}\n@keyframes icfloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}\n@keyframes icpop{0%{transform:scale(1)}40%{transform:scale(1.25) rotate(-10deg)}100%{transform:scale(1)}}\n.footer-socials a{color:#fff!important;border:0!important;position:relative;transition:transform .25s}.footer-socials a:hover{transform:translateY(-4px) scale(1.12)}\n.footer-socials a::after{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid currentColor;opacity:0;animation:ring 2.6s ease-out infinite}\n.footer-socials a:nth-child(2)::after{animation-delay:.6s}.footer-socials a:nth-child(3)::after{animation-delay:1.2s}\n@keyframes ring{0%{transform:scale(1);opacity:.55}100%{transform:scale(1.7);opacity:0}}\n.footer-socials a[aria-label=Instagram]{background:linear-gradient(45deg,#f9ce34,#ee2a7b 55%,#6228d7)}.footer-socials a[aria-label=TikTok]{background:#010101;box-shadow:2px 2px 0 #fe2c55,-2px -2px 0 #25f4ee}.footer-socials a[aria-label=WhatsApp]{background:#25D366}\n.hstatus{display:inline-flex;align-items:center;gap:8px;font-weight:700;font-size:.9rem;padding:8px 14px;border-radius:99px;margin-bottom:12px}\n.hstatus::before{content:"";width:9px;height:9px;border-radius:50%;background:currentColor;animation:pulse 1.4s ease-in-out infinite}\n.hstatus.open{color:#4cc27f;background:color-mix(in srgb,#2e7d32 22%,transparent)}.hstatus.closed{color:#ff9aa8;background:color-mix(in srgb,var(--crimson) 20%,transparent)}\n@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.7);opacity:.35}}\n.hrow{display:flex;justify-content:space-between;padding:11px 14px;border-radius:10px;border:1px solid transparent;opacity:0;animation:hin .6s cubic-bezier(.2,.7,.2,1) forwards}\n@keyframes hin{from{opacity:0;transform:translateX(-22px)}to{opacity:1;transform:none}}\n.hrow.today{background:color-mix(in srgb,var(--gold) 14%,transparent);border-color:var(--gold);font-weight:700;animation:hin .6s cubic-bezier(.2,.7,.2,1) forwards,glow 2.4s ease-in-out 1s infinite}\n@keyframes glow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 18px color-mix(in srgb,var(--gold) 45%,transparent)}}\n.pdot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--gold);margin-right:8px;animation:pulse 1.4s ease-in-out infinite}\n.tkimg{margin-top:18px}.tkimg img{width:100%;max-width:360px;display:block;margin:0 auto 14px;border-radius:14px;height:auto;border:1px solid var(--border);animation:hin .7s ease both}\n'
def img(name,w=520):
    im=Image.open(S+"image/"+name).convert("RGB");im.thumbnail((w,w*2));b=io.BytesIO();im.save(b,"JPEG",quality=70,optimize=True)
    return "data:image/jpeg;base64,"+base64.b64encode(b.getvalue()).decode()
imgs={"image/M2.jpeg":img("m2.jpeg"),"image/m3.jpeg":img("m3.jpeg"),"image/M4.jpeg":img("M4.jpeg")}
def fix(h):
    for k,v in imgs.items():h=h.replace(k,v)
    for a,b in [("index.html","#accueil"),("service.html","#services"),("reservation.html","#reservation"),("contact.html","#contact")]:h=h.replace('href="%s"'%a,'href="%s"'%b)
    h=h.replace('<img src=','<img alt="" src=').replace(' style="color: blue;"',"")
    for a,b in [("Réserver un créneau","Prendre un ticket"),("Réserver maintenant","Prendre un ticket"),("Voir tarifs &amp; réserver","Voir tarifs &amp; prendre un ticket"),
      ("Choisissez votre créneau, vous recevez votre ticket de réservation immédiatement.","Prenez votre ticket numéroté en ligne et suivez votre place dans la file."),
      ("Réservez en ligne en moins d'une minute.","Prenez votre ticket en ligne en moins d'une minute."),
      ("Réservez <em>votre créneau.</em>","Prenez <em>votre ticket.</em>"),
      ("Choisissez votre prestation, votre date et votre heure. Vous recevez votre ticket de réservation instantanément.","Choisissez votre prestation : votre numéro est attribué dans l'ordre d'arrivée (1, 2, 3…).")]:h=h.replace(a,b)
    return h
main=lambda p:re.search(r"<main>(.*)</main>",rd(p),re.S).group(1)
idx=rd("index.html")
header=fix(re.search(r"<header.*?</header>",idx,re.S).group(0))
footer=fix(re.search(r"<footer.*?</footer>",idx,re.S).group(0))
footer=re.sub(r'\s*<a href="https://facebook[^>]*>FB</a>','',footer).replace("221783683961","221764896101")
footer=re.sub(r'\s*<a href="mailto[^>]*>[^<]*</a>','',footer)
footer=re.sub(r'<a href="tel:\+221764896101">[^<]*</a>','<a href="tel:+221764896101">+221 76 489 61 01</a><a href="tel:+221783683961">+221 78 368 39 61</a>',footer)
footer=re.sub(r'<a href="https://www.google.com/maps[^>]*>[^<]*</a>','<a href="https://www.google.com/maps/search/?api=1&query=Apix+Tivaouane+Peulh+rond-point+Mandoumb%C3%A9+S%C3%A9n%C3%A9gal" target="_blank" rel="noopener">Apix, Tivaouane Peulh — avant le rond-point Mandoumbé</a>',footer)

_c=open("contact.html",encoding="utf-8").read()
for lab,cl in [("IG","ig"),("TT","tt"),("WA","wa")]:
    svg=re.search(r'ic ic-%s">(<svg.*?</svg>)'%cl,_c,re.S).group(1)
    footer=footer.replace(">%s</a>"%lab,">%s</a>"%svg)
rs=main("reservation.html");rs=rs[:rs.index('<section class="section-alt">')]+open("booking.html",encoding="utf-8").read()
HSEC='<section class="section-alt"><div class="container"><div class="section-head reveal"><div class="eyebrow">Horaires</div><h2>Ouvert quand vous l\'êtes</h2><p>Passez au salon ou prenez votre ticket en ligne.</p></div><div class="card reveal" style="max-width:560px;margin:0 auto" data-hours></div></div></section>'
views={"accueil":main("index.html")+HSEC,"services":main("service.html"),"reservation":rs,"contact":open("contact.html",encoding="utf-8").read()}
body="".join('<main class="view" data-view="%s" hidden>%s</main>'%(k,fix(v)) for k,v in views.items())
html='''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Rasford Barber — Salon de coiffure &amp; barbier</title>
<meta name="claude:search" content="Site du salon de coiffure Rasford Barber à Tivaouane Peulh (Sénégal) : services, tarifs, horaires, contacts et réseaux sociaux. Les clients prennent un ticket numéroté dans la file d'attente en ligne et paient sur place. Thème sombre et doré de barbier, mode clair disponible.">
<meta name="description" content="Rasford Barber : coupes, dégradés, taille de barbe et soins. Prenez votre ticket en ligne.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Work+Sans:wght@400;500;600;700&display=swap">
<style>'''+css+extra+'''</style></head><body>
'''+header+body+footer+'<script>'+open("app.js",encoding="utf-8").read()+'</script></body></html>'
open("/mnt/user-data/outputs/rasford-barber.html","w",encoding="utf-8").write(html)
print(len(html)//1024,"KB")
