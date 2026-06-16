import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Heart, Globe, Zap, Bug, Lightbulb, X, Send, Bot, User, Languages } from 'lucide-react'

// URL Email Target (menggunakan FormSubmit API yang tidak butuh backend)
const TARGET_EMAIL = 'rudiyantozone@gmail.com';
const API_URL = 'https://f7ac-113-212-162-99.ngrok-free.app';

export default function About() {
  const [isChatOpen, setIsChatOpen] = useState(false)
  const [chatType, setChatType] = useState<'bug' | 'feature'>('bug')
  const [lang, setLang] = useState<'id' | 'en'>('id') // State Bahasa
  const [messages, setMessages] = useState<{ sender: 'bot' | 'user', text: string }[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [chatState, setChatState] = useState<'initial' | 'analyzing' | 'finished' | 'sending' | 'sent' | 'rejected'>('initial')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Kumpulan kata tidak relevan (filter)
  const isUnrelatedMessage = (msg: string) => {
    const str = msg.toLowerCase().trim();
    const testWords = ['test', 'tes', 'halo', 'hai', 'p', 'ping', 'coba'];
    if (str.length < 10 && testWords.some(w => str.includes(w))) return true;
    if (str.length < 5) return true; // Terlalu pendek
    return false;
  }

  const openChat = (type: 'bug' | 'feature') => {
    setChatType(type)
    setMessages([{
      sender: 'bot',
      text: lang === 'id' 
        ? (type === 'bug' ? "Hi! Saya QuickTools AI Assistant. Silakan ceritakan detail error atau bug yang Anda temukan." : "Halo! Saya QuickTools AI Assistant. Ide fitur unik apa yang ingin Anda tambahkan ke platform ini?")
        : (type === 'bug' ? "Hi! I am the QuickTools AI Assistant. Please describe the error or bug you encountered in detail." : "Hello! I am the QuickTools AI Assistant. What unique feature idea would you like to add to this platform?")
    }])
    setChatState('initial')
    setInputValue('')
    setIsChatOpen(true)
  }

  const handleSendMessage = async () => {
    if (!inputValue.trim() || chatState !== 'initial') return
    
    const userMsg = inputValue.trim()
    setMessages(prev => [...prev, { sender: 'user', text: userMsg }])
    setInputValue('')
    setChatState('analyzing')
    setIsTyping(true)

    // Deteksi Cepat Filter "Test"
    if (isUnrelatedMessage(userMsg)) {
       setTimeout(() => {
           setIsTyping(false)
           setChatState('rejected')
           setMessages(prev => [...prev, { 
              sender: 'bot', 
              text: lang === 'id' 
                ? "âŒ Mohon maaf, saya mendeteksi percakapan Anda sebagai *Uji Coba* atau tidak berkaitan dengan isu / fitur website. Laporan tidak dapat dilanjutkan." 
                : "âŒ Sorry, I detected your message as a test or unrelated to any website issue/feature. This session cannot proceed."
           }])
       }, 1500)
       return;
    }

    // Tanya AI Backend Asli
    try {
        setMessages(prev => [...prev, { sender: 'bot', text: lang === 'id' ? "Sedang Menganalisis laporan Anda..." : "Analyzing your report..." }])
        
        const formData = new FormData()
        formData.append('report_type', chatType)
        formData.append('user_message', userMsg)
        formData.append('lang', lang)

        const res = await fetch(`${API_URL}/convert/ai-analyze`, {
            method: 'POST',
            headers: { 'ngrok-skip-browser-warning': 'true' },
            body: formData
        })
        
        setIsTyping(false)

        if (!res.ok) throw new Error("API Failure")
        
        const data = await res.json()
        setChatState('finished')

        setMessages(prev => {
            const newArr = [...prev]
            newArr[newArr.length - 1] = { sender: 'bot', text: data.analysis || "Analysis received." }
            return newArr
        })

    } catch (e) {
        setIsTyping(false)
        setChatState('finished')
        setMessages(prev => {
            const newArr = [...prev]
            newArr[newArr.length - 1] = { sender: 'bot', text: lang === 'id' ? "âš ï¸ Koneksi AI terganggu. Tidak apa-apa, Anda tetap bisa mengirimnya manual di tombol bawah ini!" : "âš ï¸ AI Connection failed. That's okay, you can still submit it manually below!" }
            return newArr
        })
    }
  }

  const sendReportToBackend = async () => {
    setChatState('sending');
    const userMsg = messages[1]?.text || '';
    const aiMsg = messages[2]?.text || '';
    
    // Mendapatkan nama pengguna dari akun yang sedang login
    let senderName = 'Guest';
    const savedUser = localStorage.getItem('quicktools_user');
    if (savedUser) {
        try {
            const userObj = JSON.parse(savedUser);
            if (userObj && userObj.name) senderName = userObj.name;
        } catch (e) {}
    }

    try {
      const response = await fetch(`https://formsubmit.co/ajax/${TARGET_EMAIL}`, {
        method: "POST",
        headers: { 
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        },
        body: JSON.stringify({
            name: senderName, // Kunci rahasia FormSubmit agar Nama Pengirim ganti
            _subject: `[${chatType.toUpperCase()} ALERT] New Report from QuickTools`,
            _template: "table",
            "Report Type": chatType.toUpperCase(),
            "User Message": userMsg,
            "AI Assistant Logs": aiMsg,
        })
      });

      const data = await response.json();

      if (response.ok || data.success) {
        setChatState('sent');
        setMessages(prev => [...prev, { sender: 'bot', text: lang === 'id' ? 'âœ… Laporan berhasil dikirim ke Developer! Terima kasih atas partisipasinya.' : 'âœ… Report successfully sent to the Developer! Thank you for your contribution.' }]);
      } else {
        setChatState('rejected');
        setMessages(prev => [...prev, { sender: 'bot', text: lang === 'id' ? 'âŒ Mohon maaf, API sedang menolak pengiriman laporan. Laporan teknis tidak terkirim.' : 'âŒ We apologize, the API rejected the submission. The technical report was not sent.' }]);
      }
    } catch (error) {
      setChatState('rejected');
      setMessages(prev => [...prev, { sender: 'bot', text: lang === 'id' ? 'ðŸ”Œ Terjadi kesalahan jaringan antarmuka. Pastikan Anda memiliki koneksi internet.' : 'ðŸ”Œ A network error occurred. Please make sure you have an active internet connection.' }]);
    }
  }

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isTyping, isChatOpen, chatState])

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-transparent relative overflow-x-hidden pt-20 pb-24 font-sans w-full">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EF99F4]/15 blur-[120px] rounded-full z-0 animate-pulse"></div>
          <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-[#92E9A1]/15 blur-[120px] rounded-full z-0"></div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 w-full relative z-10">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <div className="mx-auto w-16 h-16 rounded-3xl bg-gradient-to-br from-[#6404A9] to-[#EF99F4] flex items-center justify-center mb-6 shadow-xl shadow-[#EF99F4]/30">
          <Sparkles className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-5 tracking-tight">
          About <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#EF99F4] to-[#DD68B2]">QuickTools</span>
        </h1>
        <p className="text-lg text-gray-400 font-medium max-w-2xl mx-auto leading-relaxed">
          QuickTools is an online web tools platform designed to help everyone — developers, designers, content creators, students, and more — complete everyday tasks quickly, easily, and for free.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-16">
        {[
          { icon: Zap, title: 'Fast & Light', desc: 'All tools run securely in your browser.', color: 'from-[#EF99F4] to-[#DD68B2]' },
          { icon: Heart, title: 'Free for All', desc: 'Many tools can be used without limits. No excessive ads, no mandatory registration.', color: 'from-[#DD68B2] to-[#E49DD5]' },
          { icon: Globe, title: 'Modern & Responsive', desc: 'Built with the latest technology. Accessible from phones, tablets, and desktops.', color: 'from-[#6404A9] to-[#EF99F4]' },
        ].map((item, idx) => {
          const Icon = item.icon
          return (
            <motion.div key={idx} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }} className="bg-[#150d1e]/80 backdrop-blur-xl border border-white/10 p-8 rounded-[2rem] text-center shadow-xl hover:-translate-y-2 transition-transform duration-300">
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${item.color} flex items-center justify-center mx-auto mb-5 shadow-lg`}>
                <Icon className="w-7 h-7 text-white" />
              </div>
              <h3 className="text-[17px] font-extrabold text-white mb-2">{item.title}</h3>
              <p className="text-sm text-gray-400 font-medium leading-relaxed">{item.desc}</p>
            </motion.div>
          )
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pb-12">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="bg-[#150d1e]/80 backdrop-blur-2xl border border-white/10 shadow-xl rounded-[2rem] p-10 text-center relative overflow-hidden group flex flex-col items-center justify-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#DD68B2]/15 blur-[80px] rounded-full pointer-events-none group-hover:bg-[#DD68B2]/30 transition-all duration-500" />
          <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-[#DD68B2] to-[#E49DD5] flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#DD68B2]/20 relative z-10 transition-transform duration-500 group-hover:scale-110">
            <Bug className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-[22px] font-extrabold text-white mb-3 relative z-10 tracking-tight">Report a Bug</h2>
          <p className="text-gray-400 font-medium mb-8 max-w-sm mx-auto leading-relaxed relative z-10 text-[15px]">
            Found a tool that isn't working correctly? Experienced an error or strange behavior? Let us know so we can fix it immediately!
          </p>
          <div className="mt-auto w-full max-w-xs relative z-10">
            <button onClick={() => openChat('bug')} className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white hover:text-white hover:bg-[#DD68B2] hover:border-[#DD68B2] font-extrabold transition-all shadow-md hover:-translate-y-1 hover:shadow-[#DD68B2]/30 text-[15px]">
              <Bug className="w-5 h-5" /> REPORT ISSUE
            </button>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} className="bg-[#150d1e]/80 backdrop-blur-2xl border border-white/10 shadow-xl rounded-[2rem] p-10 text-center relative overflow-hidden group flex flex-col items-center justify-center">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#92E9A1]/15 blur-[80px] rounded-full pointer-events-none group-hover:bg-[#92E9A1]/30 transition-all duration-500" />
          <div className="w-20 h-20 rounded-[2rem] bg-gradient-to-br from-[#92E9A1] to-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-[#92E9A1]/20 relative z-10 transition-transform duration-500 group-hover:scale-110">
            <Lightbulb className="w-10 h-10 text-teal-950" />
          </div>
          <h2 className="text-[22px] font-extrabold text-white mb-3 relative z-10 tracking-tight">Feature Request</h2>
          <p className="text-gray-400 font-medium mb-8 max-w-sm mx-auto leading-relaxed relative z-10 text-[15px]">
            Have a brilliant idea for a new tool? Or suggestions to improve existing ones? We're always eager to add fresh features!
          </p>
          <div className="mt-auto w-full max-w-xs relative z-10">
             <button onClick={() => openChat('feature')} className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-white hover:text-teal-950 hover:bg-[#92E9A1] hover:border-[#92E9A1] font-extrabold transition-all shadow-md hover:-translate-y-1 hover:shadow-[#92E9A1]/30 text-[15px]">
              <Lightbulb className="w-5 h-5" /> SEND IDEAS
            </button>
          </div>
        </motion.div>
      </div>

      {/* Bot Chat Modal */}
      <AnimatePresence>
        {isChatOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm"
              onClick={() => setIsChatOpen(false)}
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-lg bg-[#0B1120] border border-slate-700 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[600px] max-h-[85vh]"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center bg-gradient-to-br ${chatType === 'bug' ? 'from-rose-500 to-red-600' : 'from-emerald-500 to-teal-600'}`}>
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold">{chatType === 'bug' ? 'Bug Inspector AI' : 'Idea Brainstorm AI'}</h3>
                    <p className="text-xs text-emerald-400 flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Online
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setLang(lang === 'id' ? 'en' : 'id')} className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-700 hover:bg-slate-800 text-xs text-slate-300 font-medium transition-colors">
                    <Languages className="w-3.5 h-3.5" /> 
                    {lang.toUpperCase()}
                  </button>
                  <button onClick={() => setIsChatOpen(false)} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Chat Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans">
                {messages.map((msg, i) => (
                  <motion.div 
                    key={i} 
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 max-w-[85%] ${msg.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center ${msg.sender === 'user' ? 'bg-indigo-500' : 'bg-slate-800'}`}>
                      {msg.sender === 'user' ? <User className="w-4 h-4 text-white" /> : <Bot className="w-4 h-4 text-white" />}
                    </div>
                    <div className={`p-3 rounded-2xl text-[15px] leading-relaxed ${
                      msg.sender === 'user' 
                        ? 'bg-indigo-500 text-white rounded-tr-none' 
                        : 'bg-slate-800 text-slate-200 rounded-tl-none border border-slate-700'
                    }`}>
                      {msg.text}
                    </div>
                  </motion.div>
                ))}
                
                {isTyping && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 max-w-[85%]">
                     <div className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center bg-slate-800">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="p-4 rounded-2xl bg-slate-800 rounded-tl-none border border-slate-700 flex items-center gap-2">
                       <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                       <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                       <span className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </motion.div>
                )}
                
                {chatState === 'finished' && (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="pt-4 flex justify-center pb-2">
                    <button 
                      onClick={sendReportToBackend}
                      className={`inline-flex items-center justify-center gap-2 px-6 py-4 rounded-xl text-white font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 ${chatType === 'bug' ? 'bg-gradient-to-r from-rose-500 to-red-600 shadow-rose-500/25 w-full bg-[#f43f5e]' : 'bg-gradient-to-r from-emerald-500 to-teal-600 shadow-emerald-500/25 w-full bg-[#10b981]'}`}
                    >
                      <Send className="w-5 h-5" /> 
                      {lang === 'id' ? 'Kirim ke Developer (Otomatis)' : 'Send to Developer (Auto)'}
                    </button>
                  </motion.div>
                )}
                
                {chatState === 'sending' && (
                   <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-4 flex justify-center pb-2">
                      <div className="w-full text-center px-6 py-4 rounded-xl text-white font-bold bg-slate-800 border border-slate-700 animate-pulse">
                         {lang === 'id' ? 'Mengirim...' : 'Sending...'}
                      </div>
                   </motion.div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-slate-800 bg-slate-900/50">
                <form 
                  onSubmit={(e) => { e.preventDefault(); handleSendMessage(); }}
                  className="flex gap-2"
                >
                  <input 
                    type="text" 
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder={chatState === 'initial' ? (lang === 'id' ? "Ketik laporan Anda di sini..." : "Type your report here...") : (lang === 'id' ? "Sesi input telah ditutup." : "Input session closed.")}
                    disabled={chatState !== 'initial'}
                    className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-indigo-500 disabled:opacity-50 transition-colors"
                  />
                  <button 
                    type="submit"
                    disabled={!inputValue.trim() || chatState !== 'initial'}
                    className="px-5 transition-colors bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl flex items-center justify-center"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
      </div>
    </div>
  )
}
