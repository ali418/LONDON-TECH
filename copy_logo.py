import shutil, os

src = r"d:\projet\njeeda\frontend\src\assets\logo\najeeda_logo.png"
dst = r"d:\projet\njeeda\frontend\public\images\najeeda_logo.png"

os.makedirs(os.path.dirname(dst), exist_ok=True)
shutil.copy2(src, dst)

print("Logo copied to public/images/")
