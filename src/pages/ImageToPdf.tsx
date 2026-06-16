import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { FileImage, Upload, Download, Trash2, Plus } from 'lucide-react'
import { jsPDF } from 'jspdf'

export default function ImageToPdf() {
  const [images, setImages] = useState<{ file: File; url: string }[]>([])
  const [processing, setProcessing] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    const newImages = files.map(file => ({ file, url: URL.createObjectURL(file) }))
    setImages(prev => [...prev, ...newImages])
  }

  const removeImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx))
  }

  const generatePdf = async () => {
    if (images.length === 0) return
    setProcessing(true)

    try {
      const pdf = new jsPDF('p', 'pt', 'a4')

      for (let i = 0; i < images.length; i++) {
        const img = new Image()
        img.src = images[i].url
        await new Promise<void>(resolve => {
          img.onload = () => {
            const isLandscape = img.width > img.height
            const pdfWidth = isLandscape ? 841.89 : 595.28
            const pdfHeight = isLandscape ? 595.28 : 841.89
            
            if (i === 0) {
              // Re-initialize for first page to set orientation correctly
              pdf.deletePage(1)
              pdf.addPage([pdfWidth, pdfHeight], isLandscape ? 'l' : 'p')
            } else {
              pdf.addPage([pdfWidth, pdfHeight], isLandscape ? 'l' : 'p')
            }

            // Calculate scaled dimensions to fit inside the page, maintaining aspect ratio
            const imgRatio = img.width / img.height
            const pdfRatio = pdfWidth / pdfHeight

            let finalW, finalH
            if (imgRatio > pdfRatio) {
              finalW = pdfWidth
              finalH = pdfWidth / imgRatio
            } else {
              finalW = pdfHeight * imgRatio
              finalH = pdfHeight
            }

            // Center the image
            const x = (pdfWidth - finalW) / 2
            const y = (pdfHeight - finalH) / 2

            pdf.addImage(img, 'JPEG', x, y, finalW, finalH)
            resolve()
          }
          img.onerror = () => resolve() // fallback on render error for corrupted files
        })
      }
      
      pdf.save('QuickTools_Images.pdf')
    } catch (err) {
      console.error('File conversion failed:', err)
    }
    setProcessing(false)
  }

  return (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-red-500/20 to-red-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(79,70,229,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-orange-600/20 rounded-3xl animate-pulse"></div>
                    <FileImage className="w-10 h-10 text-red-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Image to PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Merge images into a single PDF file</p>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-red-500 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300 space-y-6">
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />

        {images.length === 0 ? (
          <div onClick={() => inputRef.current?.click()} className="relative border-2 border-dashed border-red-500/30 rounded-2xl p-12 text-center cursor-pointer hover:border-red-500 hover:bg-red-500/[0.02] transition-all duration-300 group/dropzone flex flex-col items-center justify-center min-h-[300px]">
            <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-red-500/5 opacity-0 group-hover/dropzone:opacity-100 rounded-2xl transition-opacity duration-300"></div>
            <div className="w-20 h-20 bg-[#1c1d24] border border-white/5 rounded-2xl flex items-center justify-center mb-6 shadow-xl group-hover/dropzone:scale-110 transition-transform duration-300 ease-out z-10 relative">
              <Upload className="w-8 h-8 text-red-500" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 relative z-10">Upload your Images</h3>
            <p className="text-gray-400 text-sm max-w-sm mx-auto relative z-10">Multiple selection allowed (JPG, PNG, WebP). They will be merged into a single PDF.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((img, idx) => (
                <div key={idx} className="relative group rounded-xl overflow-hidden border border-white/[0.06]">
                  <img src={img.url} alt={`Page ${idx + 1}`} className="w-full h-32 object-cover" />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <button onClick={() => removeImage(idx)} className="p-2 rounded-lg bg-red-500/80 text-white">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/60 text-[10px] text-white">{idx + 1}</div>
                </div>
              ))}
              <div onClick={() => inputRef.current?.click()}
                className="h-32 border-2 border-dashed border-white/10 rounded-xl flex items-center cursor-pointer hover:border-primary/30 transition-colors">
                <Plus className="w-6 h-6 text-gray-500" />
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={generatePdf} disabled={processing} className="btn-primary flex-1 flex justify-center items-center gap-2 disabled:opacity-50">
                <Download className="w-4 h-4" /> {processing ? 'Creating PDF...' : `Create PDF (${images.length} pages)`}
              </button>
              <button onClick={() => setImages([])} className="btn-secondary flex items-center gap-2">
                <Trash2 className="w-4 h-4" /> Reset
              </button>
            </div>
          </>
        )}
      </div>
    </div>
        </motion.div>
      </motion.div>
  )
}