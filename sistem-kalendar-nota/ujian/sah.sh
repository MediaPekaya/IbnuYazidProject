#!/bin/bash
# sahkan versi live dan semua fail sama dengan kod; guna: sah.sh <versi>
H=https://kalendar-nota-bayu.firebaseapp.com
for i in $(seq 1 30); do curl -s "$H/version.json?x=$RANDOM" | grep -q "$1" && break; sleep 2; done
curl -s "$H/version.json?x=$RANDOM"; echo
cd "$(dirname "$0")/../public" || exit 1
export H
find . -type f | sed 's#^\./##' | xargs -P 12 -I{} sh -c 'a=$(sha1sum < "{}"); b=$(curl -s --compressed "$H/{}" | sha1sum); [ "$a" = "$b" ] || echo "BEZA {}"'
echo "fail disemak: $(find . -type f | wc -l)"
