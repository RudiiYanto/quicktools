import os
import zipfile

root_dir = r"d:\Quicktools"
dist_dir = os.path.join(root_dir, "dist")
backend_dir = os.path.join(root_dir, "backend")
output_zip = os.path.join(root_dir, "QuickTools_Deploy.zip")

# Ensure .htaccess exists in dist
htaccess_path = os.path.join(dist_dir, ".htaccess")
if not os.path.exists(htaccess_path):
    with open(htaccess_path, 'w') as f:
        f.write("""<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /
  RewriteRule ^index\\.html$ - [L]
  RewriteCond %{REQUEST_FILENAME} !-f
  RewriteCond %{REQUEST_FILENAME} !-d
  RewriteRule . /index.html [L]
</IfModule>""")

SKIP_DIRS = {'__pycache__', '.venv', 'venv', 'node_modules', '.git', '.env'}
SKIP_EXTS = {'.pyc', '.pyo'}

print(f"Creating deployment ZIP: {output_zip}")
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    # 1. Add all dist files (frontend) at root level
    file_count = 0
    for root, dirs, files in os.walk(dist_dir):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
        for file in files:
            if any(file.endswith(ext) for ext in SKIP_EXTS):
                continue
            file_path = os.path.join(root, file)
            arcname = os.path.relpath(file_path, dist_dir)
            zipf.write(file_path, arcname)
            file_count += 1
    print(f"  Added {file_count} frontend files")

    # 2. Add backend files under backend/ folder
    be_count = 0
    if os.path.exists(backend_dir):
        for root, dirs, files in os.walk(backend_dir):
            dirs[:] = [d for d in dirs if d not in SKIP_DIRS]
            for file in files:
                if any(file.endswith(ext) for ext in SKIP_EXTS):
                    continue
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, os.path.dirname(backend_dir))
                zipf.write(file_path, arcname)
                be_count += 1
    print(f"  Added {be_count} backend files")

    total = file_count + be_count
    print(f"\nTotal: {total} files")

zip_size = os.path.getsize(output_zip) / (1024 * 1024)
print(f"ZIP created successfully: {output_zip} ({zip_size:.1f} MB)")
