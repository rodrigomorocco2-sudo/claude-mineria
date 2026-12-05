"""Genera un informe .docx con formato APA 7 a partir de un JSON de contenido.

Uso:  python generar_informe.py contenido.json salida.docx

Solo usa la biblioteca estandar de Python (sin python-docx).
Ver SKILL.md para el formato del JSON.
"""
import json
import os
import re
import struct
import sys
import zipfile
from datetime import datetime, timezone
from xml.sax.saxutils import escape

AQUI = os.path.dirname(os.path.abspath(__file__))
PLANTILLA = os.path.join(AQUI, '..', 'plantilla')

NS = ('xmlns:wpc="http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas" '
      'xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" '
      'xmlns:o="urn:schemas-microsoft-com:office:office" '
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" '
      'xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" '
      'xmlns:v="urn:schemas-microsoft-com:vml" '
      'xmlns:wp14="http://schemas.microsoft.com/office/word/2010/wordprocessingDrawing" '
      'xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" '
      'xmlns:w10="urn:schemas-microsoft-com:office:word" '
      'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" '
      'xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" '
      'xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml" '
      'xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" '
      'xmlns:wpi="http://schemas.microsoft.com/office/word/2010/wordprocessingInk" '
      'xmlns:wne="http://schemas.microsoft.com/office/word/2006/wordml" '
      'xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" '
      'mc:Ignorable="w14 w15 wp14"')

ANCHO_UTIL_TWIPS = 9360          # 6,5 pulgadas (carta con margenes de 2,54 cm)
EMU_POR_CM = 360000


# ---------------------------------------------------------------- texto
def runs(texto, base=''):
    """Convierte **negrita**, *cursiva*, ^superindice^ y ~subindice~ en runs."""
    out = []
    for parte in re.split(r'(\*\*.+?\*\*|\*.+?\*|\^.+?\^|~.+?~)', str(texto)):
        if not parte:
            continue
        rpr = base
        if parte.startswith('**') and parte.endswith('**') and len(parte) > 4:
            parte, rpr = parte[2:-2], rpr + '<w:b/><w:bCs/>'
        elif parte.startswith('*') and parte.endswith('*') and len(parte) > 2:
            parte, rpr = parte[1:-1], rpr + '<w:i/><w:iCs/>'
        elif parte.startswith('^') and parte.endswith('^') and len(parte) > 2:
            parte, rpr = parte[1:-1], rpr + '<w:vertAlign w:val="superscript"/>'
        elif parte.startswith('~') and parte.endswith('~') and len(parte) > 2:
            parte, rpr = parte[1:-1], rpr + '<w:vertAlign w:val="subscript"/>'
        trozos = parte.split('\n')
        for k, t in enumerate(trozos):
            br = '<w:br/>' if k else ''
            out.append(f'<w:r>{"<w:rPr>" + rpr + "</w:rPr>" if rpr else ""}{br}'
                       f'<w:t xml:space="preserve">{escape(t)}</w:t></w:r>')
    return ''.join(out)


def p(contenido, ppr=''):
    return f'<w:p>{"<w:pPr>" + ppr + "</w:pPr>" if ppr else ""}{contenido}</w:p>'


VACIO_CENTRO = p('', '<w:jc w:val="center"/>')
SALTO = '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'


# ---------------------------------------------------------------- imagenes
def tamano_imagen(ruta):
    with open(ruta, 'rb') as f:
        datos = f.read()
    if datos[:8] == b'\x89PNG\r\n\x1a\n':
        return struct.unpack('>II', datos[16:24])
    if datos[:2] == b'\xff\xd8':
        i = 2
        while i < len(datos):
            if datos[i] != 0xFF:
                i += 1
                continue
            marca = datos[i + 1]
            largo = struct.unpack('>H', datos[i + 2:i + 4])[0]
            if marca in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                alto, ancho = struct.unpack('>HH', datos[i + 5:i + 9])
                return ancho, alto
            i += 2 + largo
    if datos[:6] in (b'GIF87a', b'GIF89a'):
        return struct.unpack('<HH', datos[6:10])
    raise ValueError(f'Formato de imagen no soportado (usa PNG o JPG): {ruta}')


class Doc:
    def __init__(self, base_dir):
        self.base_dir = base_dir
        self.medios = []          # (nombre_en_zip, ruta_local, rid)
        self.n_fig = 0
        self.n_tab = 0
        self.n_draw = 0

    def ruta(self, r):
        return r if os.path.isabs(r) else os.path.join(self.base_dir, r)

    def imagen(self, ruta, ancho_cm=15.0, alto_max_cm=19.0):
        ruta = self.ruta(ruta)
        if not os.path.exists(ruta):
            raise FileNotFoundError(f'No existe la imagen: {ruta}')
        ancho_px, alto_px = tamano_imagen(ruta)
        ancho_cm = min(float(ancho_cm), 16.5)
        alto_cm = ancho_cm * alto_px / ancho_px
        if alto_cm > alto_max_cm:
            ancho_cm *= alto_max_cm / alto_cm
            alto_cm = alto_max_cm
        cx, cy = int(ancho_cm * EMU_POR_CM), int(alto_cm * EMU_POR_CM)
        self.n_draw += 1
        n = self.n_draw
        ext = os.path.splitext(ruta)[1].lower().replace('.jpg', '.jpeg')
        rid = f'rIdImg{n}'
        self.medios.append((f'word/media/imagen{n}{ext}', ruta, rid))
        return (f'<w:r><w:rPr><w:noProof/></w:rPr><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
                f'<wp:extent cx="{cx}" cy="{cy}"/><wp:docPr id="{n}" name="Imagen {n}"/>'
                '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'
                '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
                f'<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="{n}" name="Imagen {n}"/><pic:cNvPicPr/></pic:nvPicPr>'
                f'<pic:blipFill><a:blip r:embed="{rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
                f'<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{cx}" cy="{cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
                '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>')

    # ------------------------------------------------------------ portada
    def portada(self, d):
        x = []
        linea360 = '<w:spacing w:line="360" w:lineRule="auto"/><w:jc w:val="center"/>'
        if d.get('universidad'):
            x.append(p(runs(d['universidad'], '<w:b/><w:bCs/><w:sz w:val="32"/><w:szCs w:val="32"/>'), linea360))
        for clave in ('facultad', 'escuela'):
            if d.get(clave):
                x.append(p(runs(d[clave], '<w:b/><w:bCs/><w:sz w:val="28"/><w:szCs w:val="28"/>'), linea360))
        logo = d.get('logo')
        if logo:
            ruta = os.path.join(PLANTILLA, 'logo.jpeg') if logo == 'predeterminado' else logo
            x.append(p(self.imagen(ruta, d.get('logo_ancho_cm', 4.49)),
                       '<w:spacing w:before="300" w:after="300"/><w:jc w:val="center"/>'))
        x.append(VACIO_CENTRO)
        x.append(p(runs(d.get('titulo', 'Título del informe'), '<w:b/><w:bCs/>'), '<w:jc w:val="center"/>'))
        if d.get('subtitulo'):
            x.append(p(runs(d['subtitulo']), '<w:jc w:val="center"/>'))
        x.append(VACIO_CENTRO)
        if d.get('curso'):
            x.append(p(runs('Curso: ' + d['curso']), '<w:jc w:val="center"/>'))
        if d.get('docente'):
            x.append(p(runs('Docente: ' + d['docente']), '<w:jc w:val="center"/>'))
        autores = d.get('autores') or []
        if autores:
            x.append(VACIO_CENTRO)
            etiqueta = d.get('etiqueta_autores', 'Elaborado por:')
            x.append(p(runs(etiqueta, '<w:b/><w:bCs/>'), '<w:jc w:val="center"/>'))
            x.append(VACIO_CENTRO)
            for a in autores:
                x.append(p(runs(a), linea360))
        # empuja lugar y anio hacia el pie de la portada
        blancos = max(1, 8 - max(0, len(autores) - 9))
        x.extend([VACIO_CENTRO] * blancos)
        if d.get('lugar'):
            x.append(p(runs(d['lugar']), '<w:jc w:val="center"/>'))
        x.append(p(runs(str(d.get('anio', datetime.now().year))), '<w:jc w:val="center"/>'))
        x.append(SALTO)
        return ''.join(x)

    # ------------------------------------------------------------ indice
    def indice(self, titulo='Tabla de contenido'):
        # mismo aspecto que Ttulo1, sin el estilo para que no aparezca dentro del propio indice
        cab = p(runs(titulo, '<w:b/><w:bCs/>'),
                '<w:spacing w:before="240" w:after="240" w:line="480" w:lineRule="auto"/>')
        campo = ('<w:sdt><w:sdtPr><w:docPartObj><w:docPartGallery w:val="Table of Contents"/><w:docPartUnique/></w:docPartObj></w:sdtPr><w:sdtContent>'
                 '<w:p><w:pPr><w:pStyle w:val="TDC1"/><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9350"/></w:tabs></w:pPr>'
                 '<w:r><w:fldChar w:fldCharType="begin" w:dirty="true"/></w:r>'
                 '<w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r>'
                 '<w:r><w:fldChar w:fldCharType="separate"/></w:r>'
                 '<w:r><w:t>Abra el documento en Word y acepte actualizar los campos (o clic derecho aquí → Actualizar campo).</w:t></w:r>'
                 '<w:r><w:fldChar w:fldCharType="end"/></w:r></w:p></w:sdtContent></w:sdt>')
        return cab + campo + SALTO

    # ------------------------------------------------------------ bloques
    def bloque(self, b):
        t = b.get('tipo', 'p')
        if t in ('h1', 'h2', 'h3'):
            estilo = {'h1': 'Ttulo1', 'h2': 'Ttulo2', 'h3': 'Ttulo3'}[t]
            extra = '<w:jc w:val="center"/>' if b.get('centrado') else ''
            salto = '<w:pageBreakBefore/>' if b.get('nueva_pagina') else ''
            return p(runs(b['texto']), f'<w:pStyle w:val="{estilo}"/>{salto}{extra}')
        if t == 'p':
            return p(runs(b['texto']), '<w:spacing w:line="480" w:lineRule="auto"/><w:ind w:firstLine="720"/>')
        if t == 'p_sin_sangria':
            return p(runs(b['texto']), '<w:spacing w:line="480" w:lineRule="auto"/>')
        if t == 'cita_bloque':   # cita textual de 40+ palabras (APA)
            return p(runs(b['texto']), '<w:spacing w:line="480" w:lineRule="auto"/><w:ind w:left="720"/>')
        if t == 'lista':
            return ''.join(p(runs(i), '<w:pStyle w:val="Prrafodelista"/><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>'
                                       '<w:spacing w:after="100" w:line="480" w:lineRule="auto"/>') for i in b['items'])
        if t == 'figura':
            return self.figura(b)
        if t == 'tabla':
            return self.tabla(b)
        if t == 'diagrama':
            return self.diagrama(b)
        if t == 'salto':
            return SALTO
        if t == 'referencias':
            x = [p(runs(b.get('titulo', 'Referencias')), '<w:pStyle w:val="Ttulo1"/><w:pageBreakBefore/>')]
            for r in sorted(b['items'], key=lambda s: re.sub(r'[*^~]', '', s).lower()) if b.get('ordenar', True) else b['items']:
                x.append(p(runs(r), '<w:spacing w:line="480" w:lineRule="auto"/><w:ind w:left="720" w:hanging="720"/>'))
            return ''.join(x)
        raise ValueError(f'Tipo de bloque desconocido: {t}')

    def rotulo(self, etiqueta, titulo):
        return (p(runs(etiqueta, '<w:b/><w:bCs/>'), '<w:keepNext/><w:spacing w:before="240" w:line="276" w:lineRule="auto"/>') +
                p(runs(titulo, '<w:i/><w:iCs/>'), '<w:keepNext/><w:spacing w:after="120" w:line="276" w:lineRule="auto"/>'))

    def nota(self, texto, ppr):
        return p(runs('Nota.', '<w:i/><w:iCs/>') + runs(' ' + texto), ppr)

    def figura(self, b):
        self.n_fig += 1
        x = [self.rotulo(f'Figura {self.n_fig}', b.get('titulo', ''))]
        x.append(p(self.imagen(b['imagen'], b.get('ancho_cm', 15)),
                   '<w:keepNext/><w:spacing w:after="200" w:line="276" w:lineRule="auto"/><w:jc w:val="center"/>'))
        if b.get('nota'):
            x.append(self.nota(b['nota'], '<w:spacing w:before="60" w:after="240" w:line="276" w:lineRule="auto"/>'))
        return ''.join(x)

    # ------------------------------------------------------------ diagramas nativos de Word
    # Formato del usuario ("formato diagramas.docx"): cuadros sin relleno con borde negro de 1,5 pt,
    # texto negro centrado y flechas verdes (#538135) de 2,25 pt con punta triangular.
    FORMAS = {'rect': 'rect', 'redondeado': 'roundRect', 'elipse': 'ellipse', 'rombo': 'flowChartDecision',
              'proceso': 'rect', 'terminal': 'flowChartTerminator', 'datos': 'flowChartInputOutput',
              'cilindro': 'can', 'hexagono': 'hexagon'}

    def _id(self):
        self.n_shape = getattr(self, 'n_shape', 10000) + 1
        return self.n_shape

    @staticmethod
    def _emu(cm):
        return int(round(float(cm) * EMU_POR_CM))

    def _caja(self, x, y, w, h, texto, forma='rect', borde=True, relleno=None, negrita=False, tam=10,
              color_borde='0D0D0D', grosor=19050, alinear='center'):
        e = self._emu
        n = self._id()
        fill = f'<a:solidFill><a:srgbClr val="{relleno}"/></a:solidFill>' if relleno else '<a:noFill/>'
        ln = (f'<a:ln w="{grosor}"><a:solidFill><a:srgbClr val="{color_borde}"/></a:solidFill></a:ln>'
              if borde else '<a:ln><a:noFill/></a:ln>')
        rpr = (f'<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman"/><w:color w:val="000000"/>'
               f'<w:sz w:val="{int(tam*2)}"/><w:szCs w:val="{int(tam*2)}"/>')
        if negrita:
            rpr = '<w:b/><w:bCs/>' + rpr
        parrafos = ''.join(
            p(runs(linea, rpr) if linea else '',
              '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'
              f'<w:ind w:left="0" w:firstLine="0"/><w:jc w:val="{alinear}"/>')
            for linea in str(texto).split('\n'))
        prst = self.FORMAS.get(forma, forma)
        return (f'<wps:wsp><wps:cNvPr id="{n}" name="Cuadro {n}"/><wps:cNvSpPr/><wps:spPr>'
                f'<a:xfrm><a:off x="{e(x)}" y="{e(y)}"/><a:ext cx="{e(w)}" cy="{e(h)}"/></a:xfrm>'
                f'<a:prstGeom prst="{prst}"><a:avLst/></a:prstGeom>{fill}{ln}</wps:spPr>'
                f'<wps:txbx><w:txbxContent>{parrafos}</w:txbxContent></wps:txbx>'
                '<wps:bodyPr rot="0" vert="horz" wrap="square" lIns="36000" tIns="18000" rIns="36000" bIns="18000" '
                'anchor="ctr" anchorCtr="0"><a:noAutofit/></wps:bodyPr></wps:wsp>')

    def _segmento(self, x1, y1, x2, y2, punta_fin=True, punta_ini=False, color='538135', grosor=28575, punteada=False):
        e = self._emu
        n = self._id()
        flip = (' flipH="1"' if x2 < x1 else '') + (' flipV="1"' if y2 < y1 else '')
        dash = '<a:prstDash val="dash"/>' if punteada else ''
        cab = '<a:headEnd type="triangle"/>' if punta_ini else ''
        cola = '<a:tailEnd type="triangle"/>' if punta_fin else ''
        return (f'<wps:wsp><wps:cNvPr id="{n}" name="Flecha {n}"/><wps:cNvCnPr/><wps:spPr>'
                f'<a:xfrm{flip}><a:off x="{e(min(x1, x2))}" y="{e(min(y1, y2))}"/>'
                f'<a:ext cx="{e(abs(x2 - x1))}" cy="{e(abs(y2 - y1))}"/></a:xfrm>'
                '<a:prstGeom prst="straightConnector1"><a:avLst/></a:prstGeom>'
                f'<a:ln w="{grosor}"><a:solidFill><a:srgbClr val="{color}"/></a:solidFill>{dash}<a:round/>{cab}{cola}</a:ln>'
                '</wps:spPr><wps:bodyPr/></wps:wsp>')

    @staticmethod
    def _ancla(nodo, lado):
        x, y, w, h = nodo['x'], nodo['y'], nodo['w'], nodo['h']
        return {'der': (x + w, y + h / 2), 'izq': (x, y + h / 2),
                'arriba': (x + w / 2, y), 'abajo': (x + w / 2, y + h)}[lado]

    def dibujo_diagrama(self, b):
        nodos = {nd['id']: nd for nd in b['nodos']}
        W = float(b.get('ancho_cm') or max(nd['x'] + nd['w'] for nd in b['nodos']) + 0.1)
        H = float(b.get('alto_cm') or max(nd['y'] + nd['h'] for nd in b['nodos']) + 0.1)
        hijos = []
        for nd in b['nodos']:
            hijos.append(self._caja(nd['x'], nd['y'], nd['w'], nd['h'], nd.get('texto', ''), nd.get('forma', 'rect'),
                                    nd.get('borde', True), nd.get('relleno'), nd.get('negrita', False),
                                    nd.get('tam', b.get('tam', 10)), alinear=nd.get('alinear', 'center')))
        for f in b.get('flechas', []):
            a, z = nodos[f['de']], nodos[f['a']]
            dx = (z['x'] + z['w'] / 2) - (a['x'] + a['w'] / 2)
            dy = (z['y'] + z['h'] / 2) - (a['y'] + a['h'] / 2)
            if abs(dx) >= abs(dy):
                desde, hasta = ('der', 'izq') if dx > 0 else ('izq', 'der')
            else:
                desde, hasta = ('abajo', 'arriba') if dy > 0 else ('arriba', 'abajo')
            pts = ([self._ancla(a, f.get('desde', desde))] + [tuple(v) for v in f.get('via', [])]
                   + [self._ancla(z, f.get('hasta', hasta))])
            for k in range(len(pts) - 1):
                hijos.append(self._segmento(*pts[k], *pts[k + 1], punta_fin=(k == len(pts) - 2),
                                            punta_ini=(k == 0 and f.get('doble', False)),
                                            color=f.get('color', '538135'), punteada=f.get('punteada', False)))
            if f.get('texto'):
                ancho = f.get('texto_ancho', 2.4)
                if f.get('texto_pos'):
                    tx, ty = f['texto_pos']
                    alin = 'left'
                else:
                    k = max(range(len(pts) - 1),
                            key=lambda i: abs(pts[i + 1][0] - pts[i][0]) + abs(pts[i + 1][1] - pts[i][1]))
                    (x1, y1), (x2, y2) = pts[k], pts[k + 1]
                    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
                    if abs(x2 - x1) < abs(y2 - y1):      # tramo vertical: etiqueta a la derecha
                        tx, ty, alin = mx + 0.12, my - 0.3, 'left'
                    else:                                # tramo horizontal: etiqueta encima
                        tx, ty, alin = mx - ancho / 2, my - 0.65, 'center'
                alto = f.get('texto_alto', 0.42 * (str(f['texto']).count(chr(10)) + 1) + 0.2)
                hijos.append(self._caja(tx, ty, ancho, alto, f['texto'], borde=False, tam=f.get('tam', 9), alinear=alin))
        for t in b.get('textos', []):
            hijos.append(self._caja(t['x'], t['y'], t.get('w', 3), t.get('h', 0.42 * (str(t['texto']).count(chr(10)) + 1) + 0.2), t['texto'], borde=False,
                                    tam=t.get('tam', 9), negrita=t.get('negrita', False), alinear=t.get('alinear', 'center')))
        e = self._emu
        self.n_draw += 1
        n = self.n_draw
        return (f'<w:r><w:rPr><w:noProof/></w:rPr><mc:AlternateContent><mc:Choice Requires="wpg"><w:drawing>'
                f'<wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="{e(W)}" cy="{e(H)}"/>'
                f'<wp:effectExtent l="19050" t="19050" r="19050" b="19050"/><wp:docPr id="{n}" name="Diagrama {n}"/>'
                '<wp:cNvGraphicFramePr/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
                '<a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup"><wpg:wgp><wpg:cNvGrpSpPr/>'
                f'<wpg:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{e(W)}" cy="{e(H)}"/>'
                f'<a:chOff x="0" y="0"/><a:chExt cx="{e(W)}" cy="{e(H)}"/></a:xfrm></wpg:grpSpPr>'
                + ''.join(hijos) +
                '</wpg:wgp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice></mc:AlternateContent></w:r>')

    def diagrama(self, b):
        self.n_fig += 1
        x = [self.rotulo(f'Figura {self.n_fig}', b.get('titulo', ''))]
        x.append(p(self.dibujo_diagrama(b),
                   '<w:keepNext/><w:spacing w:before="120" w:after="200" w:line="240" w:lineRule="auto"/>'
                   '<w:ind w:firstLine="0"/><w:jc w:val="center"/>'))
        if b.get('nota'):
            x.append(self.nota(b['nota'], '<w:spacing w:before="60" w:after="240" w:line="276" w:lineRule="auto"/>'))
        return ''.join(x)

    def tabla(self, b):
        self.n_tab += 1
        enc = b['encabezados']
        filas = b.get('filas', [])
        ncol = len(enc)
        if b.get('anchos'):
            total = sum(b['anchos'])
            anchos = [int(ANCHO_UTIL_TWIPS * a / total) for a in b['anchos']]
        else:
            anchos = [ANCHO_UTIL_TWIPS // ncol] * ncol
        alinear = b.get('alinear', 'center')
        linea = '<w:{0} w:val="single" w:sz="4" w:space="0" w:color="000000"/>'
        nil = '<w:{0} w:val="nil"/>'

        def celda(texto, ancho, arriba, abajo, negrita, jc):
            bordes = ((linea if arriba else nil).format('top') + nil.format('left') +
                      (linea if abajo else nil).format('bottom') + nil.format('right'))
            rpr = ('<w:b/><w:bCs/>' if negrita else '') + '<w:sz w:val="22"/><w:szCs w:val="22"/>'
            parrafo = p(runs(texto, rpr), '<w:jc w:val="%s"/>' % jc)
            return (f'<w:tc><w:tcPr><w:tcW w:w="{ancho}" w:type="dxa"/><w:tcBorders>{bordes}</w:tcBorders>'
                    '<w:tcMar><w:top w:w="60" w:type="dxa"/><w:left w:w="80" w:type="dxa"/><w:bottom w:w="60" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar>'
                    f'<w:vAlign w:val="center"/></w:tcPr>{parrafo}</w:tc>')

        x = [self.rotulo(f'Tabla {self.n_tab}', b.get('titulo', ''))]
        x.append('<w:tbl><w:tblPr><w:tblW w:w="%d" w:type="dxa"/><w:jc w:val="center"/>'
                 '<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="10" w:type="dxa"/><w:right w:w="10" w:type="dxa"/></w:tblCellMar>'
                 '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/></w:tblPr>' % sum(anchos))
        x.append('<w:tblGrid>' + ''.join(f'<w:gridCol w:w="{a}"/>' for a in anchos) + '</w:tblGrid>')
        x.append('<w:tr><w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>' +
                 ''.join(celda(e, anchos[i], True, True, True, 'center') for i, e in enumerate(enc)) + '</w:tr>')
        for k, fila in enumerate(filas):
            ultima = k == len(filas) - 1
            fila = list(fila) + [''] * (ncol - len(fila))
            x.append('<w:tr><w:trPr><w:cantSplit/></w:trPr>' +
                     ''.join(celda(v, anchos[i], False, ultima, False,
                                   'left' if (alinear == 'left' or (alinear == 'primera_izq' and i == 0)) else 'center')
                             for i, v in enumerate(fila[:ncol])) + '</w:tr>')
        x.append('</w:tbl>')
        if b.get('nota'):
            x.append(self.nota(b['nota'], '<w:spacing w:before="80" w:after="200" w:line="276" w:lineRule="auto"/>'))
        else:
            x.append(p('', '<w:spacing w:after="200"/>'))
        return ''.join(x)


# ---------------------------------------------------------------- empaquetado
def leer(nombre):
    with open(os.path.join(PLANTILLA, nombre), encoding='utf-8') as f:
        return f.read()


def generar(spec, salida, base_dir):
    d = Doc(base_dir)
    cuerpo = []
    if spec.get('portada') is not False:
        cuerpo.append(d.portada(spec.get('portada', {})))
    if spec.get('indice', True):
        cuerpo.append(d.indice(spec.get('titulo_indice', 'Tabla de contenido')))
    for b in spec.get('bloques', []):
        cuerpo.append(d.bloque(b))

    sect = ('<w:sectPr><w:headerReference w:type="default" r:id="rIdHdr"/><w:pgSz w:w="12240" w:h="15840"/>'
            '<w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>'
            '<w:cols w:space="720"/><w:docGrid w:linePitch="360"/></w:sectPr>')
    documento = (f'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:document {NS}><w:body>'
                 + ''.join(cuerpo) + sect + '</w:body></w:document>')

    R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/'
    rels = [('rIdSty', 'styles', 'styles.xml'), ('rIdNum', 'numbering', 'numbering.xml'),
            ('rIdSet', 'settings', 'settings.xml'), ('rIdWeb', 'webSettings', 'webSettings.xml'),
            ('rIdFnt', 'fontTable', 'fontTable.xml'), ('rIdThm', 'theme', 'theme/theme1.xml'),
            ('rIdHdr', 'header', 'header1.xml'), ('rIdFoot', 'footnotes', 'footnotes.xml'),
            ('rIdEnd', 'endnotes', 'endnotes.xml')]
    rels += [(rid, 'image', zipname[5:]) for zipname, _, rid in d.medios]
    rels_xml = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
                '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
                + ''.join(f'<Relationship Id="{i}" Type="{R}{t}" Target="{g}"/>' for i, t, g in rels)
                + '</Relationships>')

    WML = 'application/vnd.openxmlformats-officedocument.wordprocessingml.'
    tipos = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
             '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
             '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
             '<Default Extension="xml" ContentType="application/xml"/>'
             '<Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/>'
             '<Default Extension="gif" ContentType="image/gif"/>'
             f'<Override PartName="/word/document.xml" ContentType="{WML}document.main+xml"/>'
             f'<Override PartName="/word/styles.xml" ContentType="{WML}styles+xml"/>'
             f'<Override PartName="/word/numbering.xml" ContentType="{WML}numbering+xml"/>'
             f'<Override PartName="/word/settings.xml" ContentType="{WML}settings+xml"/>'
             f'<Override PartName="/word/webSettings.xml" ContentType="{WML}webSettings+xml"/>'
             f'<Override PartName="/word/fontTable.xml" ContentType="{WML}fontTable+xml"/>'
             f'<Override PartName="/word/header1.xml" ContentType="{WML}header+xml"/>'
             f'<Override PartName="/word/footnotes.xml" ContentType="{WML}footnotes+xml"/>'
             f'<Override PartName="/word/endnotes.xml" ContentType="{WML}endnotes+xml"/>'
             '<Override PartName="/word/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
             '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
             '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>'
             '</Types>')
    raiz = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
            '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>'
            '</Relationships>')
    ahora = datetime.now(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    titulo = escape(spec.get('portada', {}).get('titulo', '') if isinstance(spec.get('portada'), dict) else '')
    autores = escape('; '.join(spec.get('portada', {}).get('autores', [])) if isinstance(spec.get('portada'), dict) else '')
    core = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
            '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
            'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
            'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">'
            f'<dc:title>{titulo}</dc:title><dc:creator>{autores}</dc:creator><dc:language>es-PE</dc:language>'
            f'<dcterms:created xsi:type="dcterms:W3CDTF">{ahora}</dcterms:created>'
            f'<dcterms:modified xsi:type="dcterms:W3CDTF">{ahora}</dcterms:modified></cp:coreProperties>')
    app = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
           '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">'
           '<Application>Microsoft Office Word</Application></Properties>')

    settings = leer('settings.xml')
    if spec.get('indice', True) and 'w:updateFields' not in settings:
        settings = re.sub(r'(<w:settings[^>]*>)', r'\1<w:updateFields w:val="true"/>', settings, count=1)

    with zipfile.ZipFile(salida, 'w', zipfile.ZIP_DEFLATED) as z:
        z.writestr('[Content_Types].xml', tipos)
        z.writestr('_rels/.rels', raiz)
        z.writestr('docProps/core.xml', core)
        z.writestr('docProps/app.xml', app)
        z.writestr('word/document.xml', documento)
        z.writestr('word/_rels/document.xml.rels', rels_xml)
        z.writestr('word/settings.xml', settings)
        for n in ('styles.xml', 'numbering.xml', 'webSettings.xml', 'fontTable.xml',
                  'header1.xml', 'footnotes.xml', 'endnotes.xml'):
            z.writestr('word/' + n, leer(n))
        z.writestr('word/theme/theme1.xml', leer('theme1.xml'))
        for zipname, ruta, _ in d.medios:
            z.write(ruta, zipname)
    print(f'OK: {salida}  ({d.n_fig} figuras, {d.n_tab} tablas)')


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('Uso: python generar_informe.py contenido.json salida.docx')
    with open(sys.argv[1], encoding='utf-8') as f:
        spec = json.load(f)
    generar(spec, sys.argv[2], os.path.dirname(os.path.abspath(sys.argv[1])))
