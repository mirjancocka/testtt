# Splits tall screenshots into readable chunks: python3 scripts/crop.py shots/x.png 1200
import sys
from PIL import Image
p, h = sys.argv[1], int(sys.argv[2])
im = Image.open(p)
n = 0
for y in range(0, im.height, h):
    im.crop((0, y, im.width, min(im.height, y + h))).save(p.replace(".png", f"-{n}.png"))
    n += 1
print(n)
