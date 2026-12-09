# Gera ofi/data.json: larguras das fontes padrão do PDF (Helvetica, WinAnsi)
# e o brasão em PNG indexado, já no formato que o PDF aceita sem recompactar.
# O brasão.png vem do brasão.svg (o mesmo do gerador de pautas), rasterizado
# em 200 px de largura e reduzido a 64 cores.
import json, struct, zlib, base64, pymupdf
W = {}
for key, nm in (('n', 'helv'), ('b', 'hebo'), ('i', 'heit')):
    f = pymupdf.Font(nm); row = []
    for c in range(256):
        try: ch = bytes([c]).decode('cp1252')
        except UnicodeDecodeError: row.append(0); continue
        row.append(round(f.glyph_advance(ord(ch)) * 1000) if c >= 32 else 0)
    W[key] = row
b = open('ofi/brasao.png', 'rb').read(); i = 8; idat = b''; plte = b''
while i < len(b):
    n, = struct.unpack('>I', b[i:i+4]); t = b[i+4:i+8]; d = b[i+8:i+8+n]; i += 12 + n
    if t == b'IHDR': w, h, bd, ct = struct.unpack('>IIBB', d[:10])
    elif t == b'PLTE': plte = d
    elif t == b'IDAT': idat += d
assert ct == 3, 'esperado PNG indexado'
json.dump({'w': W, 'img': {'w': w, 'h': h, 'bpc': bd, 'pal': plte.hex(), 'dat': base64.b64encode(idat).decode()},
           'png': base64.b64encode(b).decode()},
          open('ofi/data.json', 'w'), separators=(',', ':'))
print('ok', w, h, bd, len(idat), 'bytes')
