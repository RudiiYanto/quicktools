import { useState, useEffect } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, X, ChevronRight, Mail, Phone, MapPin, ArrowUp, Instagram, Youtube, Twitter, LogOut, User, Settings } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import ProfileModal from './ProfileModal'

const navItems = [
  { path: '/', label: 'Home' },
  { path: '/tools', label: 'Tools' },
  { path: '/pricing', label: 'Pricing' },
  { path: '/about', label: 'About' },
]

export default function Layout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [profileModalOpen, setProfileModalOpen] = useState(false)
  const location = useLocation()
  const { user, logout, openAuthModal } = useAuth()

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <div className="min-h-screen flex flex-col bg-transparent">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[#0d0a15]/80 backdrop-blur-2xl border-b border-white/5 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="relative transform transition-transform duration-300 group-hover:scale-110 flex items-center justify-center px-2">
                <span className="inline-block text-3xl leading-normal font-black italic tracking-tighter gradient-text animate-pulse drop-shadow-[0_0_8px_rgba(34,138,124,0.4)] pr-1">QT&nbsp;</span>
              </div>
              <span className="text-xl font-extrabold ml-1 tracking-tight">
                <span className="text-white">Quick</span>
                <span className="gradient-text">Tools</span>
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-1 bg-[#231437]/60 border border-white/10 rounded-full px-2 py-1.5 shadow-sm backdrop-blur-xl">
              {navItems.map(item => (
                <Link key={item.path} to={item.path}
                  className={`px-4 py-2 rounded-full text-sm font-bold transition-all duration-300 ${isActive(item.path) ? 'text-[#EF99F4] bg-[#6404A9]/40 shadow-sm' : 'text-gray-400 hover:text-white hover:bg-white/10'}`}>
                  {item.label}
                </Link>
              ))}
              <div className="w-px h-5 bg-white/10 mx-2" />
              {user ? (
                <div className="flex items-center gap-3 ml-1">
                  <div className="flex items-center gap-2 text-sm text-gray-300">
                    <User className="w-4 h-4 text-[#EF99F4]" />
                    <span className="font-bold text-white">{user.name}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-[#DD68B2]/30 to-[#6404A9]/30 text-[#EF99F4] border border-[#DD68B2]/40">
                      {user.plan}
                    </span>
                  </div>
                  <button onClick={() => setProfileModalOpen(true)} className="p-2 ml-1 rounded-full text-gray-500 hover:text-[#EF99F4] hover:bg-[#EF99F4]/10 transition-colors" title="Edit Profile">
                    <Settings className="w-4 h-4" />
                  </button>
                  <button onClick={logout} className="p-2 mr-1 rounded-full text-gray-500 hover:text-rose-400 hover:bg-rose-500/20 transition-colors" title="Logout">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button onClick={openAuthModal} className="ml-1 mr-1 px-5 py-2 rounded-full text-sm font-bold bg-gradient-to-r from-[#DD68B2] to-[#EF99F4] hover:from-[#EF99F4] hover:to-[#DD68B2] text-[#0d0a15] transition-all shadow-md hover:shadow-lg active:scale-[0.98]">
                  Login / Register
                </button>
              )}
            </nav>

            <div className="flex items-center gap-2 md:hidden">
              {!user && (
                <button onClick={openAuthModal} className="px-3 py-1.5 rounded-lg text-xs font-bold bg-[#EF99F4]/20 text-[#EF99F4] hover:bg-[#EF99F4]/30 transition-colors">
                  Login
                </button>
              )}
              <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors" id="mobile-menu-btn">
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }}
              className="md:hidden border-t border-white/10 bg-[#140c22]/90 backdrop-blur-xl overflow-hidden shadow-lg">
              <nav className="px-4 py-3 space-y-1">
                {navItems.map(item => (
                  <Link key={item.path} to={item.path} onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-bold transition-all duration-200 ${isActive(item.path) ? 'text-[#EF99F4] bg-[#6404A9]/40 border border-[#6404A9]/50' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                    {item.label}
                    <ChevronRight className="w-4 h-4 opacity-40" />
                  </Link>
                ))}
                
                {user && (
                  <div className="mt-4 pt-4 border-t border-white/10 px-4 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-[#EF99F4]/20 flex items-center justify-center">
                        <User className="w-5 h-5 text-[#EF99F4]" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{user.name}</p>
                        <p className="text-xs font-semibold text-[#EF99F4]">{user.plan} Plan</p>
                      </div>
                    </div>
                    <button onClick={() => { setProfileModalOpen(true); setMobileMenuOpen(false); }} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white font-bold hover:bg-white/10 transition-colors">
                      <Settings className="w-4 h-4" />
                      Edit Profile
                    </button>
                    <button onClick={() => { logout(); setMobileMenuOpen(false); }} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-rose-500/20 text-rose-400 font-bold hover:bg-rose-500/30 transition-colors">
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1"><Outlet /></main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#0d0a15]/80 backdrop-blur-3xl relative overflow-hidden">
        {/* Decorative Gradients */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#EF99F4]/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-[#92E9A1]/10 rounded-full blur-[120px] pointer-events-none -translate-y-1/2"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-10">
            {/* Brand */}
            <div>
              <Link to="/" className="flex items-center gap-2 mb-4 group w-fit">
                <div className="relative transform transition-transform duration-300 group-hover:scale-110 flex items-center justify-center px-2">
                  <span className="inline-block text-3xl leading-normal font-black italic tracking-tighter gradient-text animate-pulse drop-shadow-[0_0_8px_rgba(239,153,244,0.4)] pr-1">QT&nbsp;</span>
                </div>
                <span className="text-xl font-extrabold ml-1 tracking-tight">
                  <span className="text-white">Quick</span>
                  <span className="gradient-text">Tools</span>
                </span>
              </Link>
              <p className="text-sm text-gray-400 leading-relaxed mb-5 font-medium">
                QuickTools — A trusted online web tools platform. Fast, free, and easy to use 24/7.
              </p>
              <div className="flex items-center gap-3">
                {[Instagram, Twitter, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="group w-9 h-9 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 hover:text-[#EF99F4] hover:bg-white/10 hover:border-[#EF99F4]/50 hover:shadow-[0_0_15px_rgba(239,153,244,0.3)] transition-all duration-300">
                    <Icon className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                  </a>
                ))}
              </div>
            </div>

            {/* Tools Popular */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Popular Tools</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'PDF to Word', path: '/pdf-to-word' },
                  { label: 'Merge PDF', path: '/merge-pdf' },
                  { label: 'Unlock PDF', path: '/unlock-pdf' },
                  { label: 'Compress PDF', path: '/compress-pdf' },
                  { label: 'Image Compressor', path: '/image-compressor' },
                  { label: 'QR Code Generator', path: '/qr-code' },
                ].map(item => (
                  <li key={item.path}>
                    <Link to={item.path} className="text-sm font-medium text-gray-400 hover:text-[#EF99F4] transition-colors">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Informasi */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Information</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'About Us', path: '/about' },
                  { label: 'Pricing & Plans', path: '/pricing' },
                  { label: 'Terms of Service', path: '/terms' },
                  { label: 'Privacy Policy', path: '/privacy' },
                ].map((item, i) => (
                  <li key={i}>
                    <Link to={item.path} className="text-sm font-medium text-gray-400 hover:text-[#EF99F4] transition-colors">{item.label}</Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Us */}
            <div>
              <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">Contact Us</h4>
              <ul className="space-y-3 mb-5">
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#EF99F4] shrink-0" />
                  <span className="text-sm font-medium text-gray-400">quicktools@gmail.com</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#EF99F4] shrink-0" />
                  <span className="text-sm font-medium text-gray-400">+62 813-7243-1572</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <MapPin className="w-4 h-4 text-[#EF99F4] shrink-0" />
                  <span className="text-sm font-medium text-gray-400">Batam, Riau Islands</span>
                </li>
              </ul>
              <p className="text-xs text-gray-500 font-bold mb-2">Payment Methods:</p>
              <div className="flex flex-wrap gap-1.5">
                {['QRIS', 'BNI', 'Mandiri'].map(m => (
                  <span key={m} className="px-2 py-1 rounded-md bg-white/5 border border-white/10 text-[10px] text-gray-400 font-bold shadow-sm">{m}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="pt-6 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm font-medium text-gray-500">
              © {new Date().getFullYear()} QuickTools. Created by Rudi Yanto.
            </p>
            <button onClick={scrollToTop} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-gray-400 font-bold hover:text-white hover:border-[#EF99F4]/50 hover:bg-[#EF99F4]/10 transition-all shadow-sm">
              Back to top <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>
      </footer>
      <ProfileModal show={profileModalOpen} onClose={() => setProfileModalOpen(false)} />
    </div>
  )
}
