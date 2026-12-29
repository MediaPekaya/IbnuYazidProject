"""Buat dela.ttf (Dela Gothic One) dan poppins.ttf untuk set3d.py daripada fon aplikasi (lesen OFL). Perlu: pip install fonttools brotli"""
import os,glob
from fontTools.ttLib import TTFont
S = os.path.dirname(os.path.abspath(__file__)); F = os.path.join(S, '../../public/aset/fon/')
for k, c in (('DelaGothicOne*', 'dela.ttf'), ('Poppins*600*', 'poppins.ttf')):
    n = [x for x in sorted(glob.glob(F + k)) if 'italic' not in x.lower() and 'ext' not in x.lower()][0]; f = TTFont(n); f.flavor = None; f.save(os.path.join(S, c)); print(c, '<-', os.path.basename(n))
