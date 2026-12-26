#!/bin/bash
# jalankan statik.mjs untuk semua saiz, empat kumpulan serentak
cd "$(dirname "$0")" || exit 1;
timeout 85 node statik.mjs tab-lanskap,tab-huawei,ipad-lanskap > r-st-1.log 2>&1 &
timeout 85 node statik.mjs ipad-potret,tab-potret,tab-7 > r-st-2.log 2>&1 &
timeout 85 node statik.mjs tab-kecil,laptop-kecil,rendah > r-st-3.log 2>&1 &
timeout 85 node statik.mjs laptop,pc,pc-2k > r-st-4.log 2>&1 &
timeout 85 node statik.mjs ipad-safari,potret-min > r-st-5.log 2>&1 &
wait
cat r-st-1.log r-st-2.log r-st-3.log r-st-4.log r-st-5.log > r-st.log
echo "lulus $(grep -c ^LULUS r-st.log) gagal $(grep -c ^GAGAL r-st.log)"
grep -v ^LULUS r-st.log | cut -c1-430
grep "8nota.*kini" r-st.log | cut -c1-110
