import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, UserCheck } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

interface Props {
  show: boolean
  onClose: () => void
}

export default function ProfileModal({ show, onClose }: Props) {
  const { user, token, updateUser } = useAuth()
  
  const [name, setName] = useState(user?.name || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  
  const API_URL = "https://f7ac-113-212-162-99.ngrok-free.app"

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const res = await fetch(`${API_URL}/auth/profile`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, password: password || undefined })
      })
      
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Failed to update profile')
      
      updateUser({ name: data.user.name })
      setSuccess('Profile updated successfully!')
      setPassword('')
      
      // Auto close after 2 seconds
      setTimeout(() => {
        onClose()
      }, 2000)
    } catch (err: any) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  // Update local state when user changes
  useState(() => {
    if (user?.name) setName(user.name)
  })

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-[#0a0f1e]/90 backdrop-blur-2xl border border-white/10 rounded-3xl p-8 shadow-[0_0_50px_rgba(239,153,244,0.15)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#EF99F4] to-[#6404A9]" />
            
            <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-gray-400 hover:text-white hover:bg-white/10 transition-colors z-10">
              <X className="w-5 h-5" />
            </button>

            <div className="mb-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#EF99F4] to-[#6404A9] flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                Edit Profile
              </h2>
              <p className="text-gray-400 text-sm">
                Update your account details below.
              </p>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-500 text-sm font-medium text-center">
                {error}
              </div>
            )}
            
            {success && (
              <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium text-center">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Email (Fixed)</label>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full bg-slate-900/30 border border-white/5 rounded-xl px-4 py-3 text-gray-500 cursor-not-allowed"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#EF99F4]/50 focus:ring-1 focus:ring-[#EF99F4]/30 transition-all placeholder:text-gray-500"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">
                  New Password <span className="text-gray-500 text-xs">(Leave blank to keep current)</span>
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-slate-900/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#EF99F4]/50 focus:ring-1 focus:ring-[#EF99F4]/30 transition-all placeholder:text-gray-500"
                  placeholder="••••••••"
                />
              </div>

              <button disabled={loading} type="submit" className="w-full py-3.5 rounded-xl font-bold bg-gradient-to-r from-[#EF99F4] to-[#6404A9] text-white shadow-lg shadow-[#EF99F4]/20 hover:shadow-[#EF99F4]/40 hover:-translate-y-0.5 transition-all duration-300 mt-6 text-[15px] disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? 'Saving Changes...' : 'Save Profile'}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
