import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ScanLine, Camera, Download, AlertCircle, Smartphone, CheckCircle, RefreshCw, Search } from 'lucide-react'
import { jsPDF } from 'jspdf'
import { QRCodeSVG } from 'qrcode.react'
import { useUsageLimit } from '../hooks/useUsageLimit'
import UsageBadge from '../components/UsageBadge'
import UpgradeModal from '../components/UpgradeModal'

const ScanImage = ({ sessionId, filename, API_URL, idx }: { sessionId: string, filename: string, API_URL: string, idx: number }) => {
    const [imgSrc, setImgSrc] = useState<string>('');
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;
        fetch(`${API_URL}/convert/scan-image?session_id=${sessionId}&filename=${filename}`, {
            headers: { 'ngrok-skip-browser-warning': 'true' }
        })
        .then(res => {
            if (!res.ok) throw new Error('Failed');
            return res.json();
        })
        .then(data => {
            if (isMounted && data.image_data) {
                setImgSrc(data.image_data);
            } else if (isMounted) {
                setError(true);
            }
        })
        .catch(() => {
            if (isMounted) setError(true);
        });

        return () => {
            isMounted = false;
        };
    }, [sessionId, filename, API_URL]);

    const handlePreview = () => {
        if (!imgSrc) return;
        const newTab = window.open('', '_blank');
        if (newTab) {
            newTab.document.write(`<html><head><title>Preview Page ${idx + 1}</title></head><body style="margin:0;background:#0f1016;display:flex;justify-content:center;align-items:center;min-height:100vh;"><img src="${imgSrc}" style="max-width:100%;max-height:100vh;object-fit:contain;" /></body></html>`);
            newTab.document.close();
        }
    }

    if (error) return <div className="w-full h-[250px] bg-slate-800 flex items-center justify-center text-rose-500 text-xs text-center p-2">Failed to load</div>;
    if (!imgSrc) return <div className="w-full h-[250px] bg-slate-800 animate-pulse" />;
    
    return (
        <div onClick={handlePreview} className="block w-full h-[250px] relative cursor-pointer group/preview">
            <img src={imgSrc} alt={`Hal ${idx+1}`} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/preview:opacity-100 transition-opacity flex flex-col items-center justify-center pointer-events-none">
                <Search className="w-8 h-8 text-white mb-2" />
                <span className="text-white font-bold text-sm">Click to Preview</span>
            </div>
        </div>
    );
}

export default function ScanPdf() {
  const [images, setImages] = useState<string[]>([]) // Store URL from backend server
  const [processing, setProcessing] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // QRCode State
  const [sessionId, setSessionId] = useState<string>('')
  
  // Detect device mode: Whether opened from Phone (Camera) or Desktop (Viewer)
  const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent)
  
  const inputRef = useRef<HTMLInputElement>(null)
  const API_URL = import.meta.env.VITE_API_URL || "https://f7ac-113-212-162-99.ngrok-free.app" // Ganti config global
  
  const { remaining, trackUsage, showUpgrade, closeUpgrade, dailyLimit } = useUsageLimit('scan-pdf')
  
  // 1. Initialize session ID for this computer
  useEffect(() => {
     // Check if URL has ?session=xxxx query string (means this is a phone camera view)
     const urlParams = new URLSearchParams(window.location.search)
     const sessionParam = urlParams.get('session')
     
     if (sessionParam) {
         setSessionId(sessionParam)
     } else {
         // Desktop Screen: Automatically generate unique code
         const newSession = Math.random().toString(36).substring(2, 10).toUpperCase()
         setSessionId(newSession)
         
         // Clean up old session data from server memory
         fetch(`${API_URL}/convert/scan-clear`, {
            method: 'POST',
            body: new URLSearchParams({ session_id: newSession })
         }).catch(()=>console.log("Cleanup ignored"))
     }
  }, [])
  
  // 2. Polling engine: computer checks for new photos every 3 seconds
  useEffect(() => {
     if (isMobile || !sessionId) return;
     
     const pollData = async () => {
         try {
             const res = await fetch(`${API_URL}/convert/scan-poll?session_id=${sessionId}`, {
                 headers: { 'ngrok-skip-browser-warning': 'true' }
             })
             if(res.ok) {
                 const data = await res.json()
                 if(data.images && data.images.length > images.length) {
                     // Ada foto baru mendarat!
                     setImages(data.images)
                 }
             }
         } catch(e) { /* silent fail */ }
     }
     
     const interval = setInterval(pollData, 3000)
     return () => clearInterval(interval)
  }, [sessionId, images.length, isMobile])


  // 3. Phone captures photo and sends it to the server
  const handleCaptureMobile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null)
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return

    setProcessing(true)
    for (const file of files) {
        const formData = new FormData()
        formData.append('session_id', sessionId)
        formData.append('file', file)
        
        try {
            const res = await fetch(`${API_URL}/convert/scan-upload`, {
                method: 'POST',
                headers: { 'ngrok-skip-browser-warning': 'true' },
                body: formData
            })
            if (!res.ok) {
                 throw new Error("Failed to upload");
            }
            // Successfully sent!
        } catch (e: any) {
            setErrorMsg(`Failed to send captured image to the main computer. (${e.message})`)
        }
    }
    setProcessing(false)
    if (inputRef.current) inputRef.current.value = ''
    
    // Trik pancing refresh foto HP
    fetchSessionManual()
  }

  // Pull manual list specifically for phone
  const fetchSessionManual = async () => {
       try {
         const res = await fetch(`${API_URL}/convert/scan-poll?session_id=${sessionId}`, {
             headers: { 'ngrok-skip-browser-warning': 'true' }
         })
         const data = await res.json()
         if(data.images) setImages(data.images)
       } catch {}
  }


  // 4. Download / Rakit PDF Final (Berjalan di Komputer/Desktop)
  const generatePdf = async () => {
    if (images.length === 0) return
    if (!trackUsage()) return
    
    setProcessing(true)
    setErrorMsg(null)

    try {
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()

      for (let i = 0; i < images.length; i++) {
        if (i > 0) pdf.addPage()
        
        // Fetch original image from server (resolves Ngrok Block and CORS natively via JSON response)
        const responseData = await fetch(`${API_URL}/convert/scan-image?session_id=${sessionId}&filename=${images[i]}`, {
            headers: { 'ngrok-skip-browser-warning': 'true' }
        }).then(r => r.json())
        
        if (!responseData || !responseData.image_data) {
           throw new Error(`Failed to load image partition ${i+1}. Connection interrupted.`);
        }
        
        const img = new Image()
        img.src = responseData.image_data
        
        await new Promise<void>((resolve, reject) => {
          img.onload = () => {
             // 1. Bake EXIF orientation onto canvas so jsPDF draws exactly what we see
             const canvas = document.createElement('canvas')
             canvas.width = img.width
             canvas.height = img.height
             const ctx = canvas.getContext('2d')
             if (!ctx) return reject('No canvas context')
             ctx.drawImage(img, 0, 0, img.width, img.height)
             const bakedDataUrl = canvas.toDataURL('image/jpeg', 0.9)
             
             // 2. Load baked image to normalize dimensions and apply auto-rotation if landscape
             const bakedImg = new Image()
             bakedImg.onload = () => {
                 const isLandscape = bakedImg.width > bakedImg.height
                 const margin = 10
                 const maxWidth = pageWidth - (margin * 2)
                 const maxHeight = pageHeight - (margin * 2)
                 
                 if (isLandscape) {
                     // 3. Rotate 90 deg using secondary canvas so jsPDF doesn't calculate offset wrongly
                     const rotCanvas = document.createElement('canvas')
                     rotCanvas.width = bakedImg.height  // Swapped sizes
                     rotCanvas.height = bakedImg.width
                     const rotCtx = rotCanvas.getContext('2d')
                     if (rotCtx) {
                         rotCtx.translate(rotCanvas.width / 2, rotCanvas.height / 2)
                         rotCtx.rotate(Math.PI / 2)
                         rotCtx.drawImage(bakedImg, -bakedImg.width / 2, -bakedImg.height / 2)
                         
                         const rotImg = new Image()
                         rotImg.onload = () => {
                             const ratio = Math.min(maxWidth / rotImg.width, maxHeight / rotImg.height)
                             const pW = rotImg.width * ratio
                             const pH = rotImg.height * ratio
                             const x = (pageWidth - pW) / 2
                             const y = (pageHeight - pH) / 2
                             pdf.addImage(rotImg, 'JPEG', x, y, pW, pH, undefined, 'FAST')
                             resolve()
                         }
                         rotImg.src = rotCanvas.toDataURL('image/jpeg', 0.9)
                     }
                 } else {
                     // Portrait Standard Render
                     const ratio = Math.min(maxWidth / bakedImg.width, maxHeight / bakedImg.height)
                     const printWidth = bakedImg.width * ratio
                     const printHeight = bakedImg.height * ratio
                     const x = (pageWidth - printWidth) / 2
                     const y = (pageHeight - printHeight) / 2
                     
                     pdf.addImage(bakedImg, 'JPEG', x, y, printWidth, printHeight, undefined, 'FAST')
                     resolve()
                 }
             }
             bakedImg.onerror = () => reject(new Error(`Failed processing EXIF on image ${i+1}`))
             bakedImg.src = bakedDataUrl
          }
          img.onerror = () => reject(new Error(`Failed to load image partition ${i+1}. Ensure Ngrok isn't blocking the image stream.`))
        })
      }
      
      pdf.save(`QuickTools_Scanner_${sessionId}.pdf`)
    } catch (e: any) {
        setErrorMsg(e.message || "An error occurred while assembling the PDF.")
    } finally {
        setProcessing(false)
    }
  }

  // RENDER FOR SMARTPHONE (CAMERA MODE) WITH ACTIVE SESSION
  if (isMobile && sessionId) {
      return (
         <div className="min-h-screen bg-[#0a0f1e] text-white p-4 flex flex-col items-center">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-orange-400 to-red-500 mb-6">Mobile Scanner</h1>
            
            <input ref={inputRef} type="file" accept="image/*" capture="environment" multiple onChange={handleCaptureMobile} className="hidden" />
            
            <button 
                onClick={() => inputRef.current?.click()} 
                disabled={processing}
                className="w-full max-w-sm aspect-square rounded-full border-4 border-dashed border-orange-500/50 bg-orange-500/10 flex flex-col items-center justify-center gap-4 hover:bg-orange-500/20 transition-all focus:outline-none focus:ring focus:ring-orange-500"
            >
                {processing ? (
                    <RefreshCw className="w-16 h-16 text-orange-400 animate-spin" />
                ) : (
                    <Camera className="w-16 h-16 text-orange-400" />
                )}
                <span className="font-bold text-lg">{processing ? 'Sending to PC...' : 'CAPTURE NOW'}</span>
            </button>
            
            <p className="mt-8 text-center text-gray-400 text-sm max-w-sm">Capture documents from this phone. Your photos will automatically sync and appear on the main PC screen.</p>
            
            {images.length > 0 && (
                <div className="mt-8 flex items-center gap-2 p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-emerald-400">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold text-sm">{images.length} Documents already saved on PC.</span>
                </div>
            )}
            
            {errorMsg && <p className="mt-4 text-center text-rose-400 text-sm">{errorMsg}</p>}
         </div>
      )
  }

  // RENDER FOR PC DESKTOP (VIEWER & DOWNLOADER)
  const frontendUrl = window.location.origin
  const qrLink = `${API_URL}/convert/scan-redirect?session_id=${sessionId}&frontend_url=${encodeURIComponent(frontendUrl)}`

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center min-h-[100dvh] bg-[#0f1016] relative overflow-x-hidden font-sans py-24 sm:py-32">
        {/* Dynamic Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-red-500/20 to-orange-600/20 blur-[120px] rounded-full animate-pulse z-0"></div>
            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-orange-500/10 blur-[100px] rounded-full z-0"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-red-500/10 blur-[100px] rounded-full z-0"></div>
        </div>
        
        <motion.div 
            initial={{ opacity: 0, y: 30, scale: 0.95 }} 
            animate={{ opacity: 1, y: 0, scale: 1 }} 
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-5xl relative z-10 px-6 my-auto"
        >
            <div className="text-center mb-10 mt-12 md:mt-0">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-white/[0.03] border border-white/10 shadow-[0_0_40px_rgba(249,115,22,0.15)] mb-6 backdrop-blur-xl relative">
                    <div className="absolute inset-0 bg-gradient-to-tr from-red-500/20 to-orange-600/20 rounded-3xl animate-pulse"></div>
                    <ScanLine className="w-10 h-10 text-orange-500 relative z-10" />
                </div>
                <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 mb-4 tracking-tight">Smart Scan to PDF</h1>
                <p className="text-lg text-gray-400 max-w-xl mx-auto leading-relaxed">Turn your smartphone into a document scanner. Scan the QR code below, capture photos, and the PDF will automatically assemble here.</p>
                <div className="mt-8">
                  <UsageBadge remaining={remaining} dailyLimit={dailyLimit} />
                </div>
            </div>

            <div className="relative group">
                <div className="absolute -inset-1 bg-orange-500/50 rounded-3xl blur-md opacity-40 group-hover:opacity-100 animate-pulse transition duration-1000 group-hover:duration-200"></div>
                
                <div className="relative bg-[#14151a]/95 backdrop-blur-xl border border-white/10 rounded-3xl p-6 md:p-10 shadow-2xl transition-all duration-300">
                    <div className="flex flex-col md:flex-row gap-6 min-h-[500px]">
        
        {/* Kolom Kiri - QR Code Control Panel */}
        <div className="w-full md:w-[340px] flex flex-col gap-6 shrink-0">
            <div className="bg-white/[0.02] hover:bg-white/[0.04] transition-colors border border-white/10 backdrop-blur-xl rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden group/qr">
                <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 via-transparent to-red-500/5 opacity-0 group-hover/qr:opacity-100 transition-opacity duration-500"></div>
                
                <div className="flex items-center justify-center gap-3 mb-4 text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-400 font-extrabold tracking-wide uppercase text-sm relative z-10">
                    <Smartphone className="w-5 h-5 text-orange-400" /> SCAN THIS BARCODE
                </div>
                <p className="text-sm text-gray-400 mb-8 leading-relaxed relative z-10">Open your phone camera and scan this QR code to connect instantly.</p>
                
                {/* Embedded QR Code Generate using React */}
                <div className="bg-white p-4 rounded-2xl inline-block shadow-[0_0_40px_rgba(249,115,22,0.15)] ring-1 ring-white/50 group-hover/qr:ring-orange-500/50 transition-all duration-500 relative z-10">
                    <QRCodeSVG 
                        value={qrLink} 
                        size={200} 
                        bgColor={"#ffffff"} 
                        fgColor={"#000000"} 
                        level={"Q"} 
                        includeMargin={false} 
                    />
                </div>
            </div>
            
            <div className="bg-gradient-to-br from-orange-500/10 to-red-500/5 border border-orange-500/20 rounded-3xl p-6 flex-1 relative overflow-hidden group backdrop-blur-md">
                <div className="absolute right-0 top-0 w-40 h-40 bg-orange-500/20 blur-[60px] rounded-full mix-blend-screen" />
                <h3 className="font-bold text-orange-100 mb-2">Help Center</h3>
                <ul className="text-xs text-orange-200/70 space-y-2 list-disc pl-4">
                    <li>Camera access must be allowed by your browser (Chrome/Safari).</li>
                    <li>All data is transferred securely through an encrypted connection.</li>
                    <li>Do not refresh this page during the capture session.</li>
                </ul>
            </div>
        </div>

        {/* Kolom Kanan - Live Sync Viewer */}
        <div className="flex-1 bg-[#0a0f1e]/40 border border-white/5 rounded-3xl p-8 flex flex-col relative backdrop-blur-sm shadow-inner overflow-hidden">
            <div className="absolute top-0 right-0 w-full h-full bg-gradient-to-br from-emerald-500/5 to-transparent pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-5 border-b border-white/10 relative z-10 gap-4">
                <h3 className="font-extrabold text-xl text-white flex items-center gap-3">
                   <div className="relative flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></span>
                   </div>
                   Live Incoming Scan
                </h3>
                <span className="text-sm font-bold text-emerald-300 px-4 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-full shadow-[0_0_15px_rgba(16,185,129,0.15)]">{images.length} Pages Captured</span>
            </div>

            {errorMsg && (
                <div className="mb-6 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-start gap-3 backdrop-blur-md relative z-10">
                    <AlertCircle className="w-5 h-5 text-orange-400 shrink-0 mt-0.5" />
                    <p className="text-orange-300 text-sm whitespace-pre-wrap leading-relaxed">{errorMsg}</p>
                </div>
            )}

            {images.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center opacity-70 relative z-10 mix-blend-plus-lighter">
                    <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(16,185,129,0.1)]">
                        <Camera className="w-12 h-12 text-emerald-400 animate-pulse drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]" />
                    </div>
                    <p className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-emerald-100 to-emerald-300 mb-3 tracking-tight">Waiting for Camera Transmission...</p>
                    <p className="text-base text-center max-w-sm text-emerald-100/60 leading-relaxed">After capturing from your phone, scanned pages will magically appear here.</p>
                 </div>
            ) : (
                <div className="flex flex-col h-full justify-between">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 auto-rows-max h-[45vh] overflow-y-auto pr-2 custom-scrollbar p-2">
                      <AnimatePresence>
                          {images.map((filename, idx) => (
                            <motion.div 
                                initial={{ opacity: 0, scale: 0.8 }} 
                                animate={{ opacity: 1, scale: 1 }} 
                                key={filename} 
                                className="relative group rounded-xl overflow-hidden border border-white/10 shadow-lg shadow-black/50 bg-slate-800 transition-transform hover:scale-[1.02]"
                            >
                               <ScanImage sessionId={sessionId} filename={filename} API_URL={API_URL} idx={idx} />
                               <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 to-transparent pt-12 pb-3 px-4 flex justify-between items-end pointer-events-none">
                                   <span className="text-white text-base font-bold font-mono tracking-wider drop-shadow-md">Page #{idx+1}</span>
                               </div>
                            </motion.div>
                          ))}
                      </AnimatePresence>
                    </div>

                    <div className="pt-8 mt-6 border-t border-white/10 relative z-10">
                      <button 
                        onClick={generatePdf} 
                        disabled={processing} 
                        className="w-full relative overflow-hidden group bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 border border-emerald-400/30 text-white px-8 py-5 rounded-2xl font-black tracking-wide shadow-[0_0_40px_rgba(16,185,129,0.25)] hover:shadow-[0_0_60px_rgba(16,185,129,0.4)] disabled:opacity-50 transition-all flex items-center justify-center gap-3 uppercase text-sm sm:text-base"
                      >
                        {processing ? (
                          <><div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Merakit PDF Scanner ({images.length} Hal)...</>
                        ) : (
                          <>
                            <div className="absolute inset-y-0 -inset-x-2 bg-gradient-to-r from-transparent via-white/40 to-transparent -translate-x-[150%] stow-x-[30deg] group-hover:translate-x-[150%] transition-transform duration-1000" />
                            <Download className="w-6 h-6" /> ASSEMBLE AND COMPILE ALL IMAGES
                          </>
                        )}
                      </button>
                    </div>
                </div>
            )}
        </div>
                    </div>
                </div>
            </div>
        </motion.div>
        
        <UpgradeModal 
          show={showUpgrade} 
          onClose={closeUpgrade} 
          toolName="Scan PDF" 
          dailyLimit={dailyLimit}
        />
    </motion.div>
  )
}
