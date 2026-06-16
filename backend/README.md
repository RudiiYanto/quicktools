# Setup Server Konversi PDF to Word (Persis iLovePDF)

1. **Copy folder `bactond` ini** from komputer Anda saat ini, lalu **paste to dalam RDP Anda**.

2. Di RDP, buka **Command Prompt (CMD)**, and arahkan to folder ini:
   ```cmd
   cd C:/path/to/folder/bactond
   ```

3. Jalankan perintah instalasi mesin konverter di CMD:
   ```cmd
   pip install -r requirements.txt
   ```
   *(Tunggu sampai selesai download mesinnya)*

4. Setelah instalasi sukses, **nyalakan Server** Anda:
   ```cmd
   uvicorn main:app --host 0.0.0.0 --port 8000
   ```
   *(The server is now running 24/7 and ready to receive files from the QuickTools website.)*

---

**Next Steps for the QuickTools Website:**

Kalau RDP Anda memiliki IP Publik (misalnya `192.168.1.10`), React harus dikirim file to sana. Nanti kita akan merombak halaman `PdfToWord.tsx` agar totika ditekan tombol **Convert**, dia langsung melempar file PDF-nya to `http://[IP-RDP-ANDA]:8000/convert/pdf-to-word`.
