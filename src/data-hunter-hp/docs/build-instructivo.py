# Compone el instructivo: mete fuentes, marca y glifos dentro del HTML y
# lo imprime a PDF tamano carta con el Chromium que ya trae Playwright.
# Uso: python3 build-instructivo.py
import base64
import io
import os
import pathlib
import subprocess

from PIL import Image

HERE = pathlib.Path(__file__).resolve().parent
REPO = HERE.parents[2]
# Las Montserrat viven aqui mismo: este proyecto no instala @fontsource y el
# manual no puede depender del node_modules de otro.
FONTS = HERE / 'fonts'
BRAND = REPO / 'src/gateway-react/assets'
CHROME = pathlib.Path.home() / '.cache/ms-playwright/chromium-1234/chrome-linux64/chrome'


def b64(path):
    return base64.b64encode(pathlib.Path(path).read_bytes()).decode('ascii')


# El QR va a 3000 px de lado: para la hoja sobra con 700 y el PDF pesa la
# tercera parte. El remuestreo es NEAREST para no difuminar los modulos.
def b64_qr(path, size=700):
    img = Image.open(path).convert('RGB').resize((size, size), Image.NEAREST)
    buf = io.BytesIO()
    img.save(buf, format='PNG')
    return base64.b64encode(buf.getvalue()).decode('ascii')


# El PNG del logo del Instituto trae mucho margen transparente alrededor: sin
# recortarlo, fijar su alto en la hoja deja el lettering diminuto.
def b64_trim(path):
    img = Image.open(path).convert('RGBA')
    box = img.getchannel('A').getbbox()
    buf = io.BytesIO()
    img.crop(box).save(buf, format='PNG')
    return base64.b64encode(buf.getvalue()).decode('ascii')


# Cruceta del mando: se dibuja entera y solo se encienden los brazos que valen,
# igual que en las instrucciones del propio juego.
def dpad(on):
    arms = {
        'up': 'M10 1 h4 v9 h-4 Z',
        'down': 'M10 14 h4 v9 h-4 Z',
        'left': 'M1 10 h9 v4 h-9 Z',
        'right': 'M14 10 h9 v4 h-9 Z',
    }
    parts = []
    for d, path in arms.items():
        color = '#009BDE' if d in on else '#B9CEE0'
        parts.append(f'<path d="{path}" fill="{color}" />')
    parts.append('<rect x="9" y="9" width="6" height="6" fill="#002E6D" />')
    return '<svg class="dpad" viewBox="0 0 24 24">' + ''.join(parts) + '</svg>'


def chip(good):
    color = '#2EA35C' if good else '#C62828'
    glyph = (
        '<path d="M12 22 L18 28 L28 15" fill="none" stroke="#fff" stroke-width="4.5" '
        'stroke-linecap="round" stroke-linejoin="round" />'
        if good
        else '<path d="M13 15 L27 29 M27 15 L13 29" fill="none" stroke="#fff" stroke-width="4.5" '
        'stroke-linecap="round" />'
    )
    return (
        f'<svg viewBox="0 0 40 44"><path d="M20 1 L38 11 V33 L20 43 L2 33 V11 Z" fill="{color}" />{glyph}</svg>'
    )


# MULTIPLICADOR: dos galones apilados, la forma universal de "esto va a mas".
ICON_COMBO = (
    '<svg viewBox="0 0 40 44">'
    '<path d="M20 3 L36 17 L30 23 L20 14 L10 23 L4 17 Z" fill="#54BBAB" />'
    '<path d="M20 21 L36 35 L30 41 L20 32 L10 41 L4 35 Z" fill="#009BDE" />'
    '</svg>'
)

# SELLO del pasaporte: marco a 30.3 grados, el angulo de la marca, con la
# banda diagonal cruzandolo como en un sello de entrada.
ICON_STAMP = (
    '<svg viewBox="0 0 40 44">'
    '<rect x="3" y="7" width="34" height="30" rx="3" fill="none" stroke="#FFC627" stroke-width="4" />'
    '<path d="M8 30 L30 17 L34 24 L12 37 Z" fill="#FFC627" />'
    '</svg>'
)

REPL = {
    '{{F400}}': b64(FONTS / 'montserrat-latin-400-normal.woff2'),
    '{{F600}}': b64(FONTS / 'montserrat-latin-600-normal.woff2'),
    '{{F700}}': b64(FONTS / 'montserrat-latin-700-normal.woff2'),
    '{{F900}}': b64(FONTS / 'montserrat-latin-900-normal.woff2'),
    '{{LOGO_INSTITUTO}}': b64_trim(BRAND / 'LogoInstitutoHP-color.png'),
    '{{DPAD_LR}}': dpad(('left', 'right')),
    '{{DPAD_U}}': dpad(('up',)),
    '{{DPAD_D}}': dpad(('down',)),
    '{{CHIP_GOOD}}': chip(True),
    '{{CHIP_BAD}}': chip(False),
    '{{ICON_COMBO}}': ICON_COMBO,
    '{{ICON_STAMP}}': ICON_STAMP,
}

html = (HERE / 'instructivo.tpl.html').read_text(encoding='utf-8')
for key, value in REPL.items():
    html = html.replace(key, value)
out_html = HERE / 'instructivo.html'
out_html.write_text(html, encoding='utf-8')

pdf = HERE / 'Port-Quest-Instructivo.pdf'
subprocess.run(
    [
        str(CHROME),
        '--headless',
        '--disable-gpu',
        '--no-sandbox',
        '--no-pdf-header-footer',
        f'--print-to-pdf={pdf}',
        out_html.as_uri(),
    ],
    check=True,
    capture_output=True,
)
print('OK', pdf, os.path.getsize(pdf), 'bytes')
