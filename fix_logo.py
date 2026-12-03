import shutil, os

src = r"d:\projet\njeeda\frontend\src\assets\logo\najeeda_logo.png.jpeg"

# Replace the logo in assets (used by React import)
dst1 = r"d:\projet\njeeda\frontend\src\assets\logo\najeeda_logo.png"
# Replace the logo in public/images (used for production/print)
dst2 = r"d:\projet\njeeda\frontend\public\images\najeeda_logo.png"

os.makedirs(os.path.dirname(dst2), exist_ok=True)

shutil.copy2(src, dst1)
print(f"✅ Copied to: {dst1}")

shutil.copy2(src, dst2)
print(f"✅ Copied to: {dst2}")

print("\nDone! Logo replaced successfully.")
