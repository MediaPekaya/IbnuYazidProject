"""Bina jejaring armada -> _binaan/<model>/. Guna: python3 armada_bina.py model [nama ...]   (KASAR=2 untuk pratonton cepat)"""
import sys, os, json, time, importlib, numpy as np
from multiprocessing import Pool
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), 'armada'))
import kit; from sdf import jejaring
K = os.path.join(os.path.dirname(os.path.abspath(__file__)), '_binaan'); KS = float(os.environ.get('KASAR', 1))
def kerja(q):
    nama, kel = q; t0 = time.time()
    if nama in kit.KONGSI and kel is None: f, kot, vx, tri, bh = kit.KONGSI[nama]; nod, di, p = 'Kongsi', None, f'{K}/{nama}.npz'
    else: f, kot, vx, tri, bh, nod, di = M.P[nama]; vx *= KS; p = f'{K}/{M.nama}/{nama}.npz'
    try: v, t, n = jejaring(f, kot, vx, tri)
    except Exception as e: return f'{nama}: GAGAL {type(e).__name__} {e}'
    lo, hi = v.min(0), v.max(0); tepi = [i for i in range(3) if lo[i] < kot[0][i] - vx * 1.2 or hi[i] > kot[1][i] + vx * 1.2]  # bentuk terpotong oleh kotak
    np.savez(p, v=v, t=t, n=n, bahan=bh, nod=nod, **({'di': np.array(di)} if di is not None else {})); return f'{nama}: {len(t)}, {time.time() - t0:.0f}s' + (f'  !! TERPOTONG paksi {tepi} {lo.round(1)} {hi.round(1)}' if tepi else '')
if __name__ == '__main__':
    M = importlib.import_module(sys.argv[1]).M; os.makedirs(f'{K}/{M.nama}', exist_ok=True); pil = sys.argv[2:]
    L = [(q, None) for q in kit.KONGSI if not os.path.exists(f'{K}/{q}.npz')] + [(q, 1) for q in M.P if not pil or any(q.startswith(w) for w in pil)]
    if not pil:
        for f in os.listdir(f'{K}/{M.nama}'): os.remove(f'{K}/{M.nama}/{f}')
    for q, (v, t, n, bh, nod, di) in M.J.items(): np.savez(f'{K}/{M.nama}/{q}.npz', v=v, t=t, n=n, bahan=bh, nod=nod, di=np.array(di))
    with Pool(4) as p:
        for r in p.imap_unordered(kerja, L, chunksize=1): print(r, flush=True)
