"""Langit mendung untuk hujan dan ribut: Poly Haven overcast_soil_puresky (CC0), separuh atas, julat dimampat seperti langit.py. python3 -I mendung.py fail.4k.hdr aset/langit"""
import cv2, numpy as np, sys
from PIL import Image
f, K = sys.argv[1:3]; b = cv2.imread(f, -1).astype(np.float32); b /= float(np.median(b[:900].mean(2))); b = b[:1088]; b = b / (1 + b); b = np.where(b <= .0031308, b * 12.92, 1.055 * np.maximum(b, 1e-6) ** (1 / 2.4) - .055); b += (np.random.default_rng(1).random(b.shape, np.float32) - .5) / 255
b = (b * 255 + .5).clip(0, 252).astype(np.uint8)[:, :, ::-1]; Image.fromarray(b).save(f'{K}/mendung.webp', quality=88, method=6); Image.fromarray(cv2.resize(b, (2048, 544), interpolation=cv2.INTER_AREA)).save(f'{K}/mendung-4k.webp', quality=88, method=6)
