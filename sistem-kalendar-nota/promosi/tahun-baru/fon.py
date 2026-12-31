"""Sediakan fon .ttf untuk set3d.py daripada fon aplikasi. Guna: python fon.py <folder keluar>   (perlu fonttools, brotli)"""
import os, sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/aset/fon/'); O = sys.argv[1]; os.makedirs(O, exist_ok=True)
f = TTFont(A + 'PlayfairDisplay-700.woff2'); f.flavor = None; f.save(os.path.join(O, 'PlayfairDisplay-700.ttf'))
f = TTFont(A + 'Fredoka-400_700.woff2'); f = instantiateVariableFont(f, {a.axisTag: 700 if a.axisTag == 'wght' else a.defaultValue for a in f['fvar'].axes}); f.flavor = None; f.save(os.path.join(O, 'angka.ttf'))
