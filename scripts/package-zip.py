import os
import zipfile
import shutil

source_dir = 'dist-desktop/LANVERSE-win32-x64'
output_zip = 'dist-desktop/LANVERSE-Windows-x64.zip'
public_dir = 'public/downloads'
dist_dir = 'dist/downloads'

os.makedirs(public_dir, exist_ok=True)
os.makedirs(dist_dir, exist_ok=True)

print(f"📦 Zipping {source_dir} -> {output_zip}...")
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(source_dir):
        for file in files:
            file_path = os.path.join(root, file)
            # Create relative path inside the zip file under LANVERSE/
            rel_path = os.path.relpath(file_path, source_dir)
            arcname = os.path.join('LANVERSE', rel_path)
            zipf.write(file_path, arcname)

size_mb = os.path.getsize(output_zip) / (1024 * 1024)
print(f"✅ Archive created: {output_zip} ({size_mb:.2f} MB)")

# Copy to public and dist downloads
shutil.copyfile(output_zip, os.path.join(public_dir, 'LANVERSE-Windows-x64.zip'))
shutil.copyfile(output_zip, os.path.join(dist_dir, 'LANVERSE-Windows-x64.zip'))

# Also copy the standalone LANVERSE.exe for direct single-file access
exe_source = os.path.join(source_dir, 'LANVERSE.exe')
if os.path.exists(exe_source):
    shutil.copyfile(exe_source, os.path.join(public_dir, 'LANVERSE.exe'))
    shutil.copyfile(exe_source, os.path.join(dist_dir, 'LANVERSE.exe'))
    print("✅ LANVERSE.exe copied to downloads")

print("🚀 Deployable Windows packages ready in public/downloads and dist-desktop!")
