"""Semak setiap drone (badan + cakera kipas) muat dalam rumahnya dengan pintu tertutup: jarak negatif = di dalam (mm)."""
import sys, os, glob, importlib, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A + '/armada'); import rumah
for n, s in rumah.R.items():
    M = importlib.import_module(n).M; V = []
    for f in glob.glob(f'{A}/_binaan/{n}/*.npz') :
        D = np.load(f); nod = str(D['nod'])
        if not nod.startswith('Motor'): V += [D['v'] @ m[:3, :3].T + m[:3, 3] + (np.array(M.gp) if nod != 'Badan' else 0) for m in D['di']]
    for m in M.motor_.values():
        t = np.linspace(0, 6.2832, 90); a = np.radians(m['rx']); c, u = np.array(m['pos']), np.array([np.cos(t), np.sin(t), 0 * t]).T * m['R'] + [0, 0, m['z'] + 6]; V.append(u @ np.array([[1, 0, 0], [0, np.cos(a), np.sin(a)], [0, -np.sin(a), np.cos(a)]]) + c)
    v = np.vstack(V) * getattr(M, 'skala', 1.) / s.skala; tp = s.lantai * 1000 / (s.skala if n == 'kelip' else 1); v[:, 2] += s.H + tp; x, y = (v[:, 1], -v[:, 0]) if s.putar else (v[:, 0], v[:, 1]); d = s.isi(x, y, v[:, 2]) + (14.5 if s.T > 200 else 8); i = d.argmax(); bw = v[:, 2].min() - s.H; k = s.pelan(x, y)
    print(f'{n}: ruang paling sempit {-d.max():.0f} mm di {v[i].round()}, tapak {bw:.1f} mm dari pelapik, tinggi {v[:, 2].max() - s.H:.0f}/{s.T}')
