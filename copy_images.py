import shutil, os

src = r"d:\projet\njeeda\marketing_page\images"
dst = r"d:\projet\njeeda\frontend\public\images"

os.makedirs(dst, exist_ok=True)

copied = []
for f in os.listdir(src):
    shutil.copy2(os.path.join(src, f), os.path.join(dst, f))
    copied.append(f)

print(f"✅ Copied {len(copied)} images to frontend/public/images:")
for f in copied:
    print(f"  - {f}")
