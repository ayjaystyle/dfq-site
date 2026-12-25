"""Rebuilds src/app/first-screen.css: the letters of the header and hero, cut from the brand fonts.

They are built into the page, so the first paint already has the right type and nothing jumps.
Run it after changing any words in the header or hero:
    pip install fonttools brotli && python3 scripts/first-screen-fonts.py
Letters that are missing here still show, but only once the full font has loaded.
"""
import base64, io, re, urllib.request
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

FONTS = [
    # name in the CSS, CSS weight and style, Google Fonts query, fixed axes, letters
    ("First Display", "800", "normal", "Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,200..800", {"wght": 800, "opsz": 96, "wdth": 100}, "Ayjay."),
    ("First Serif", "400", "italic", "Instrument+Serif:ital@1", None, "Creative Director AI Video Creator Motion Graphics Brand Films"),
    ("First Sans", "400 700", "normal", "Plus+Jakarta+Sans:wght@200..800", {"wght": (400, 700)},
     "ayjay about work projects contact let\u2019s talk X \u00b7 @ayjaystyle Telegram \u00b7 @ayjayxbt Email "
     "Promos and brand films for AI products, directed from the first frame to the final cut."),
    ("First Mono", "400", "normal", "JetBrains+Mono:wght@100..800", {"wght": 400},
     "creative director \u00b7 ai video + motion graphics SCROLL move touch to bend the domain DOMAIN 01 // AYJAY \u00b7 X Y 0123456789"),
]
AGENT = {"User-Agent": "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/130 Safari/537.36"}
get = lambda url: urllib.request.urlopen(urllib.request.Request(url, headers=AGENT), timeout=30).read()

out = ["/* Made by scripts/first-screen-fonts.py. Do not edit by hand. All four fonts: SIL Open Font License. */"]
for name, weight, style, query, axes, letters in FONTS:
    css = get("https://fonts.googleapis.com/css2?family=" + query).decode()
    font = TTFont(io.BytesIO(get(re.search(r"/\* latin \*/.*?url\((.*?)\)", css, re.S)[1])))
    options = subset.Options()
    options.hinting = False
    options.layout_features = ["kern", "liga", "calt", "ccmp", "mark", "locl"]
    cutter = subset.Subsetter(options)
    cutter.populate(text=letters)
    cutter.subset(font)
    if axes:
        font = instancer.instantiateVariableFont(font, axes)
    font.flavor = "woff2"
    file = io.BytesIO()
    font.save(file)
    data = base64.b64encode(file.getvalue()).decode()
    out.append(f'@font-face {{ font-family: "{name}"; font-weight: {weight}; font-style: {style}; font-display: block; src: url(data:font/woff2;base64,{data}) format("woff2"); }}')
    print(name, len(file.getvalue()), "bytes")
out.append("""
.first-screen {
  --font-display: "First Display", var(--font-bricolage), system-ui, sans-serif;
  --font-serif: "First Serif", var(--font-instrument), Georgia, serif;
  --font-sans: "First Sans", var(--font-jakarta), system-ui, sans-serif;
  --font-mono: "First Mono", var(--font-jetbrains), ui-monospace, monospace;
  font-family: var(--font-sans);
}
""")
open("src/app/first-screen.css", "w").write("\n".join(out))
