import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import { X, Crown, Zap, Check, Star } from 'lucide-react'

interface Props {
  show: boolean
  onClose: () => void
  toolName: string
  dailyLimit: number
}

export default function UpgradeModal({ show, onClose, toolName, dailyLimit }: Props) {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg glass-card p-8 text-center"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg text-gray-500 hover:text-white hover:bg-white/5 transition-colors">
              <X className="w-4 h-4" />
            </button>

            <div className="mx-auto w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center mb-5 shadow-lg shadow-amber-500/20">
              <Crown className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-2xl font-bold text-white mb-2">Daily Limit Reached!</h2>
            <p className="text-gray-400 mb-6">
              You have used <span className="text-white font-semibold">{toolName}</span> for a total of{' '}
              <span className="text-amber-400 font-bold">{dailyLimit}x</span> times today.
              Choose a plan below to upgrade your quota!
            </p>

            <div className="space-y-3 mb-6 text-left">
              {[
                { icon: Star, name: 'Pro Plan', price: 'Rp 19,900/mo', quota: '50x uses/day', color: 'text-blue-400' },
                { icon: Crown, name: 'Lifetime (Early Bird)', price: 'Rp 50,000 once', quota: 'UNLIMITED forever', color: 'text-amber-400', popular: true },
              ].map((plan) => {
                const Icon = plan.icon
                const isSelected = selectedPlan === plan.name
                return (
                  <button
                    key={plan.name}
                    onClick={() => setSelectedPlan(plan.name)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${
                      isSelected
                        ? 'border-primary ring-1 ring-primary bg-primary/10 shadow-[0_0_15px_rgba(99,102,241,0.15)]'
                        : plan.popular 
                          ? 'border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50' 
                          : 'border-white/[0.06] bg-surface/80 hover:bg-surface hover:border-white/[0.15]'
                    } relative`}
                  >
                    {plan.popular && !isSelected && <div className="absolute -top-2 right-3 px-2 py-0.5 bg-primary rounded text-[10px] font-bold text-white">BEST DEAL</div>}
                    {isSelected && <div className="absolute -top-2 right-3 px-2 py-0.5 bg-primary rounded text-[10px] font-bold text-white flex items-center gap-1"><Check className="w-3 h-3"/> SELECTED</div>}
                    
                    <Icon className={`w-5 h-5 ${plan.color} shrink-0`} />
                    <div className="flex-1">
                      <p className="text-sm font-semibold text-white">{plan.name}</p>
                      <p className="text-xs text-gray-500">{plan.quota}</p>
                    </div>
                    <span className="text-sm font-bold text-white">{plan.price}</span>
                  </button>
                )
              })}
            </div>

            <Link
              to="/pricing"
              onClick={onClose}
              className={`btn-primary w-full flex items-center justify-center gap-2 !py-3.5 transition-all duration-300 shadow-lg ${
                selectedPlan ? 'shadow-primary/30 scale-[1.02]' : ''
              }`}
              id="upgrade-btn"
            >
              <Crown className="w-5 h-5" />
              {selectedPlan ? `Continue with ${selectedPlan}` : 'View Pricing Details'}
            </Link>

            <p className="text-xs text-gray-600 mt-4">
              Or wait until tomorrow for {dailyLimit}x more free uses.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
