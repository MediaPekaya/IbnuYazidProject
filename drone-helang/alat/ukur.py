"""Ukuran sebenar setiap model armada (kotak lingkungan, paras tapak, lensa) daripada _binaan."""
import sys, os, glob, importlib, numpy as np
A = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, A + '/armada')
for n in sys.argv[1:] or ['pipit', 'layang', 'rajawali', 'enggang', 'camar']:
    M = importlib.import_module(n).M; lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    for f in glob.glob(f'{A}/_binaan/{n}/*.npz'):
        D = np.load(f); nod = str(D['nod'])
        if nod.startswith('Motor'): continue
        for m in D['di']: v = D['v'] @ m[:3, :3].T + m[:3, 3] + (np.array(M.gp) if nod != 'Badan' else 0); lo, hi = np.minimum(lo, v.min(0)), np.maximum(hi, v.max(0))
    R = max(np.hypot(*m['pos'][:2]) + m['R'] for m in M.motor_.values()); print(n, 'lo', lo.round(), 'hi', hi.round(), 'gp', M.gp, 'jejari', round(R), 'motor', len(M.motor_), 'pepenjuru', round(2 * max(np.hypot(*m['pos'][:2]) for m in M.motor_.values())))
