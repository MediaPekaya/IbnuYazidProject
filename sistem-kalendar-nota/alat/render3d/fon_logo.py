"""Buat fon.ttf (Fredoka 700 statik, lesen OFL) untuk logo.py daripada fon aplikasi. Perlu: pip install fonttools brotli"""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
S = os.path.dirname(os.path.abspath(__file__))
f = TTFont(os.path.join(S, '../../public/aset/fon/Fredoka-400_700.woff2'))
paksi = {a.axisTag: (700 if a.axisTag == 'wght' else a.defaultValue) for a in f['fvar'].axes}
f = instantiateVariableFont(f, paksi); f.flavor = None; f.save(os.path.join(S, 'fon.ttf')); print('fon.ttf', paksi)
