import sys
from PIL import Image, ImageDraw
out = sys.argv[1]; files = sys.argv[2:]
W, H = 960, 540
cols = 2; rows = (len(files) + cols - 1) // cols
sheet = Image.new('RGB', (W * cols, H * rows), (20, 20, 20))
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((W, H), Image.LANCZOS)
    d = ImageDraw.Draw(im); d.rectangle([0, 0, 220, 22], fill=(0, 0, 0)); d.text((6, 4), f.split('/')[-1], fill=(255, 220, 0))
    sheet.paste(im, ((i % cols) * W, (i // cols) * H))
sheet.save(out)
print(out, sheet.size)
