import { useState, useEffect } from 'react'
import { Check, X, Building2, QrCode, CreditCard, Clock, CheckCircle2, XCircle, Users, Eye, Activity, Hammer } from 'lucide-react'

// You might usually put this in a config file
const API_URL = 'https://f7ac-113-212-162-99.ngrok-free.app'
const ADMIN_SECRET = 'quicktools_admin_123' // For simple demo purpose, normally put in env or just enter manually

interface Payment {
  id: number;
  user_email: string;
  plan_name: string;
  amount: number;
  payment_method: string;
  status: string;
  created_at: string;
}

export default function AdminDashboard() {
  const [payments, setPayments] = useState<Payment[]>([])
  const [loading, setLoading] = useState(false)
  const [password, setPassword] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [verifyLoading, setVerifyLoading] = useState<number | null>(null)
  
  const [confirmDialog, setConfirmDialog] = useState<{isOpen: boolean, paymentId: number|null, status: 'success'|'rejected'|null}>({isOpen: false, paymentId: null, status: null})
  const [notification, setNotification] = useState<{isOpen: boolean, message: string, type: 'success'|'error'}>({isOpen: false, message: '', type: 'success'})
  
  const [stats, setStats] = useState<{
    total_page_visits: number,
    today_page_visits: number,
    total_users: number,
    tools_usage: {tool: string, count: number}[]
  } | null>(null)

  const fetchPayments = async (secret: string) => {
    setLoading(true)
    try {
      const res = await fetch(`${API_URL}/payment/admin/all`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ admin_secret: secret })
      })
      if (!res.ok) {
         if (res.status === 403) {
            alert("Wrong Admin Secret!")
            setIsAuthenticated(false)
         }
         throw new Error("Failed to fetch")
      }
      const data = await res.json()
      setPayments(data.payments || [])
      setIsAuthenticated(true)

      // Fetch analytics stats
      try {
        const statsRes = await fetch(`${API_URL}/analytics/stats`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ admin_secret: secret })
        });
        if (statsRes.ok) {
          setStats(await statsRes.json());
        }
      } catch (err) {
        console.error("Failed to fetch stats", err);
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    fetchPayments(password)
  }

  const requestVerify = (paymentId: number, status: 'success' | 'rejected') => {
    setConfirmDialog({ isOpen: true, paymentId, status })
  }

  const executeVerify = async () => {
    if (!confirmDialog.paymentId || !confirmDialog.status) return
    const { paymentId, status } = confirmDialog
    
    setVerifyLoading(paymentId)
    setConfirmDialog({ isOpen: false, paymentId: null, status: null })
    
    try {
      const res = await fetch(`${API_URL}/payment/${paymentId}/verify`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          status: status,
          admin_secret: password
        })
      })
      if (!res.ok) throw new Error("Verification failed")
      
      // Update local state gracefully
      setPayments(prev => prev.map(p => p.id === paymentId ? { ...p, status } : p))
      setNotification({ isOpen: true, message: `Payment #${paymentId} successfully marked as ${status.toUpperCase()}! User plan updated.`, type: 'success' })
    } catch (err) {
      console.error(err)
      setNotification({ isOpen: true, message: `Failed to verify payment #${paymentId}.`, type: 'error' })
    } finally {
      setVerifyLoading(null)
    }
  }

  const getMethodIcon = (method: string) => {
    switch (method.toLowerCase()) {
      case 'qris': return <QrCode className="w-4 h-4 text-blue-400" />
      case 'bni': return <Building2 className="w-4 h-4 text-orange-400" />
      case 'mandiri': return <CreditCard className="w-4 h-4 text-indigo-400" />
      default: return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch(status) {
      case 'pending':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-500 border border-amber-500/20"><Clock className="w-3 h-3"/> Pending</span>
      case 'success':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"><CheckCircle2 className="w-3 h-3"/> Success</span>
      case 'rejected':
        return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20"><XCircle className="w-3 h-3"/> Rejected</span>
      default:
        return <span>{status}</span>
    }
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#0d0a15] flex items-center justify-center p-4">
        <div className="bg-[#1a1625] p-8 rounded-3xl max-w-sm w-full border border-white/10 shadow-2xl">
          <h1 className="text-2xl font-bold text-white mb-6 text-center">Admin Login</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Admin Secret Key</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full bg-[#0d0a15] border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#EF99F4]/50 transition-colors"
                placeholder="Enter secret..."
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading && password !== ''}
              className="w-full bg-[#EF99F4] hover:bg-[#c974cd] text-white font-bold py-3 rounded-xl transition-colors"
            >
              {loading && password !== '' ? "Authenticating..." : "Login"}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0d0a15] text-white pt-24 pb-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Admin Dashboard</h1>
            <p className="text-gray-400 mt-1">Manage user payments and account upgrades.</p>
          </div>
          <button 
            onClick={() => fetchPayments(password)}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm font-medium transition-colors"
          >
            Refresh Data
          </button>
        </div>

        {stats && (
          <div className="mb-12">
            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><Activity className="w-5 h-5 text-[#EF99F4]" /> Platform Analytics</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-[#1a1625] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="text-gray-400 font-medium text-sm mb-1 flex items-center gap-2"><Eye className="w-4 h-4"/> Total Page Visits</div>
                  <div className="text-3xl font-black text-white">{stats.total_page_visits.toLocaleString()}</div>
                  <div className="text-emerald-400 text-xs mt-2">+{stats.today_page_visits.toLocaleString()} today</div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-[#EF99F4]/10 rounded-full blur-2xl"></div>
              </div>

              <div className="bg-[#1a1625] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="text-gray-400 font-medium text-sm mb-1 flex items-center gap-2"><Users className="w-4 h-4"/> Total Users</div>
                  <div className="text-3xl font-black text-white">{stats.total_users.toLocaleString()}</div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-blue-500/10 rounded-full blur-2xl"></div>
              </div>

              <div className="bg-[#1a1625] border border-white/10 rounded-2xl p-6 relative overflow-hidden">
                <div className="relative z-10">
                  <div className="text-gray-400 font-medium text-sm mb-1 flex items-center gap-2"><Hammer className="w-4 h-4"/> Total Tools Tracked</div>
                  <div className="text-3xl font-black text-white">{stats.tools_usage.length.toLocaleString()}</div>
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl"></div>
              </div>
            </div>

            <div className="bg-[#1a1625] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
               <div className="px-6 py-4 border-b border-white/10 bg-white/5">
                 <h3 className="font-bold text-white text-sm">Most Popular Tools</h3>
               </div>
               <div className="overflow-x-auto max-h-[300px] overflow-y-auto">
                 <table className="w-full text-left text-sm text-gray-400">
                   <thead className="text-xs uppercase bg-white/5 border-b border-white/10 text-gray-300 sticky top-0 z-10">
                     <tr>
                       <th className="px-6 py-3 font-bold">Tool Name</th>
                       <th className="px-6 py-3 font-bold text-right">Usage Count</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-white/5 relative">
                     {stats.tools_usage.map((t, idx) => (
                       <tr key={t.tool} className="hover:bg-white/[0.02] transition-colors">
                         <td className="px-6 py-3 font-medium text-white flex items-center gap-2">
                            <span className="text-xs font-bold text-gray-500 w-4">{idx + 1}.</span> {t.tool}
                         </td>
                         <td className="px-6 py-3 text-right">
                           <span className="inline-block px-2 py-0.5 bg-[#EF99F4]/10 text-[#EF99F4] font-bold rounded-md">{t.count.toLocaleString()}</span>
                         </td>
                       </tr>
                     ))}
                     {stats.tools_usage.length === 0 && (
                       <tr><td colSpan={2} className="px-6 py-8 text-center text-gray-500">No tool usage history recorded yet.</td></tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          </div>
        )}

        <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2"><CreditCard className="w-5 h-5 text-emerald-400" /> Pending Upgrades</h2>
        <div className="bg-[#1a1625] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
              <thead className="text-xs uppercase bg-white/5 border-b border-white/10 text-gray-300">
                <tr>
                  <th className="px-6 py-4 font-bold">ID / Date</th>
                  <th className="px-6 py-4 font-bold">User Email</th>
                  <th className="px-6 py-4 font-bold">Package</th>
                  <th className="px-6 py-4 font-bold">Amount & Method</th>
                  <th className="px-6 py-4 font-bold">Status</th>
                  <th className="px-6 py-4 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 relative">
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                      No payments found.
                    </td>
                  </tr>
                )}
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-bold text-white">#{p.id}</div>
                      <div className="text-xs mt-0.5">{new Date(p.created_at).toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 text-white font-medium">
                      {p.user_email}
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {p.plan_name}
                      </span>
                    </td>
                    <td className="px-6 py-4 align-middle">
                      <div className="flex items-center gap-3">
                        <div className="font-bold text-emerald-400">Rp {p.amount.toLocaleString('id-ID')}</div>
                        <div className="flex items-center gap-1.5 text-xs uppercase bg-white/5 px-2 py-0.5 rounded-sm border border-white/5">
                          {getMethodIcon(p.payment_method)}
                          {p.payment_method}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(p.status)}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {p.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => requestVerify(p.id, 'success')}
                              disabled={verifyLoading === p.id}
                              className="px-3 py-1.5 bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                            >
                              <Check className="w-3.5 h-3.5" /> Approve
                            </button>
                            <button
                              onClick={() => requestVerify(p.id, 'rejected')}
                              disabled={verifyLoading === p.id}
                              className="px-3 py-1.5 bg-red-500/10 text-red-500 hover:bg-red-500/20 border border-red-500/20 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                            >
                              <X className="w-3.5 h-3.5" /> Reject
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-gray-500">Processed</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Custom Confirmation Dialog */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a1625] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-fade-in-up">
            <h3 className="text-xl font-bold text-white mb-2">Confirm Action</h3>
            <p className="text-gray-400 mb-6">
              Are you sure you want to mark payment <span className="text-white font-bold">#{confirmDialog.paymentId}</span> as <span className={confirmDialog.status === 'success' ? 'text-emerald-400 font-bold uppercase' : 'text-red-400 font-bold uppercase'}>{confirmDialog.status}</span>?
            </p>
            <div className="flex justify-end gap-3">
              <button 
                onClick={() => setConfirmDialog({ isOpen: false, paymentId: null, status: null })}
                className="px-4 py-2 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-colors focus:outline-none"
              >
                Cancel
              </button>
              <button 
                onClick={executeVerify}
                className={`px-4 py-2 rounded-xl text-sm font-bold text-white transition-colors focus:outline-none ${confirmDialog.status === 'success' ? 'bg-emerald-500 hover:bg-emerald-600 shadow-[0_0_15px_rgba(16,185,129,0.3)]' : 'bg-red-500 hover:bg-red-600 shadow-[0_0_15px_rgba(239,68,68,0.3)]'}`}
              >
                Yes, {confirmDialog.status === 'success' ? 'Approve' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Notification Dialog */}
      {notification.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-[#1a1625] border border-white/10 rounded-2xl p-6 max-w-sm w-full shadow-2xl animate-fade-in-up flex flex-col items-center text-center">
            {notification.type === 'success' ? (
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center mb-4">
                <XCircle className="w-8 h-8" />
              </div>
            )}
            <h3 className="text-2xl font-bold text-white mb-2">{notification.type === 'success' ? 'Success!' : 'Error'}</h3>
            <p className="text-gray-400 mb-8">{notification.message}</p>
            <button 
              onClick={() => setNotification({ ...notification, isOpen: false })}
              className="w-full py-3 rounded-xl text-sm font-bold text-white bg-white/10 hover:bg-white/20 transition-colors focus:outline-none"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
