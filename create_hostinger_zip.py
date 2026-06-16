import os
import zipfile
import shutil
import subprocess

# Paths
root_dir = r"d:\Quicktools"
dist_dir = os.path.join(root_dir, "dist")
backend_dir = os.path.join(root_dir, "backend")
output_zip = os.path.join(root_dir, "quicktools-hostinger.zip")

print("Starting build process...")
# Run build command first
subprocess.run(["npm", "run", "build"], cwd=root_dir, shell=True, check=True)
print("Build complete.")

# Create the ZIP
print(f"Creating ZIP file at {output_zip}...")
with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
    
    # 1. Add dist contents to the root of the ZIP
    # Since dist is already built, it contains index.html, assets/, .htaccess etc.
    if os.path.exists(dist_dir):
        for root, dirs, files in os.walk(dist_dir):
            for file in files:
                file_path = os.path.join(root, file)
                arcname = os.path.relpath(file_path, dist_dir)
                zipf.write(file_path, arcname)
                print(f"Added frontend file: {arcname}")
    
    # 2. Add backend contents into 'backend/' folder inside ZIP
    if os.path.exists(backend_dir):
        for root, dirs, files in os.walk(backend_dir):
            if '__pycache__' in dirs:
                dirs.remove('__pycache__')
            if '.venv' in dirs:
                dirs.remove('.venv')
            if 'venv' in dirs:
                dirs.remove('venv')
            for file in files:
                file_path = os.path.join(root, file)
                # Ensure it goes into a 'backend' directory inside the ZIP
                rel_path = os.path.relpath(file_path, os.path.dirname(backend_dir))
                zipf.write(file_path, rel_path)
                print(f"Added backend file: {rel_path}")

    # 3. Add root config files like .env.example
    env_example = os.path.join(root_dir, ".env.example")
    if os.path.exists(env_example):
        zipf.write(env_example, ".env.example")
        print("Added .env.example")
        
    # Also grab .env if user wants it (though standard practice is just .env.example)
    # usually better not to include actual .env, but for "semua file", we'll stick to .env.example.

print("Done! Ready for Hostinger Deployment.")
