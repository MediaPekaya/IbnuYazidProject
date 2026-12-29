# matte → latent badan + kepala (selepas pra.sh). Bentuk yang gagal (tidak setinggi orang) diulang dengan benih lain
cd "${KERJA:?folder kerja}"; for k in "$@"; do python3 kbust.py $k
for b in ${BENIH:-1 2 4 5}; do [ -f b_$k.lat.npy ] || python3 bentuk.py g_${k}_a.png b_$k 16 $b > b_$k.log 2>&1; python3 jaring.py b_$k 512 > jb_$k.log 2>&1; python3 -c "
import trimesh,sys; m=trimesh.load('b_$k.ply',process=False); c=m.split(only_watertight=False); t=max(c,key=lambda q:len(q.faces)); h=t.bounds[1]-t.bounds[0]; print('tinggi',h.round(2)); sys.exit(not (h[1]>1.45 and h[0]>.4))" && break; echo "benih $b gagal"; mv b_$k.lat.npy gagal_$k.lat.npy; done
[ -f hb_$k.lat.npy ] || python3 bentuk.py hb_${k}_a.png hb_$k 12 3 > hb_$k.log 2>&1; python3 jaring.py hb_$k 256 > jh_$k.log 2>&1; python3 cantum.py $k; python3 hadap.py $k; python3 lentur.py $k 2>&1 | grep "muka\|IoU\|skala"; python3 tanah.py $k; python3 beri.py 11 v:$k; echo siap $k; done
