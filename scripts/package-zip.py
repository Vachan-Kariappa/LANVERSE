import os
import zipfile
import shutil
import json
import hashlib

source_dir = 'dist-desktop/LANVERSE-win32-x64'
with open('package.json', encoding='utf-8') as package_file:
    version = json.load(package_file)['version']

release_dir = os.path.join('release', f'LANVERSE-{version}-Windows-x64')
os.makedirs(release_dir, exist_ok=True)
output_zip = os.path.join('dist-desktop', f'LANVERSE-{version}-Windows-x64.zip')
generic_zip = 'dist-desktop/LANVERSE-Windows-x64.zip'
public_dir = 'public/downloads'
dist_dir = 'dist/downloads'

os.makedirs(public_dir, exist_ok=True)
os.makedirs(dist_dir, exist_ok=True)

print(f"Zipping {source_dir} -> {output_zip}...")
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    for root, dirs, files in os.walk(source_dir):
        for file in files:
            file_path = os.path.join(root, file)
            # Create relative path inside the zip file under LANVERSE/
            rel_path = os.path.relpath(file_path, source_dir)
            arcname = os.path.join('LANVERSE', rel_path)
            zipf.write(file_path, arcname)

size_mb = os.path.getsize(output_zip) / (1024 * 1024)
print(f"Archive created: {output_zip} ({size_mb:.2f} MB)")

# Copy to public and dist downloads
shutil.copyfile(output_zip, os.path.join(public_dir, 'LANVERSE-Windows-x64.zip'))
shutil.copyfile(output_zip, os.path.join(dist_dir, 'LANVERSE-Windows-x64.zip'))
shutil.copyfile(output_zip, generic_zip)

# Ensure the packaged app entrypoint exists inside the ZIP.
exe_source = os.path.join(source_dir, 'LANVERSE.exe')
if not os.path.exists(exe_source):
    raise FileNotFoundError(f"Electron executable not found: {exe_source}")

shutil.copyfile(output_zip, os.path.join(release_dir, f'LANVERSE-{version}-Windows-x64.zip'))
print("Electron executable and runtime resources are included in the Windows ZIP.")

release_notes = 'RELEASE_NOTES.md'
if os.path.exists(release_notes):
    shutil.copyfile(release_notes, os.path.join(release_dir, release_notes))

manifest_files = [
    f'LANVERSE-{version}-Windows-x64.zip',
    'RELEASE_NOTES.md'
]
with open(os.path.join(release_dir, 'SHA256SUMS.txt'), 'w', encoding='ascii', newline='\n') as manifest:
    for name in manifest_files:
        file_path = os.path.join(release_dir, name)
        if not os.path.exists(file_path):
            continue
        digest = hashlib.sha256()
        with open(file_path, 'rb') as asset:
            for block in iter(lambda: asset.read(1024 * 1024), b''):
                digest.update(block)
        manifest.write(f'{digest.hexdigest()}  {name}\n')

print("Deployable Windows packages ready in public/downloads and dist-desktop!")
