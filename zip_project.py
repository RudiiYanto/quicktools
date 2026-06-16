import zipfile
import os

dist_dir = r"d:\Quicktools\dist"
backend_dir = r"d:\Quicktools\backend"
output_zip = r"d:\Quicktools\QuickTools-Deploy-Hostinger.zip"

with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    # 1. Add dist contents securely to the root
    if os.path.exists(dist_dir):
        for root, dirs, files in os.walk(dist_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, dist_dir)
                zipf.write(file_path, arcname)
    
    # 2. Add backend contents preserving the 'backend' folder
    if os.path.exists(backend_dir):
        for root, dirs, files in os.walk(backend_dir):
            if '__pycache__' in dirs:
                dirs.remove('__pycache__')
            for file in files:
                file_path = os.path.join(root, file)
                # Keep 'backend/' prefix
                rel_path = os.path.relpath(file_path, os.path.dirname(backend_dir))
                zipf.write(file_path, rel_path)

print(f"Deployment ZIP created successfully at: {output_zip}")
