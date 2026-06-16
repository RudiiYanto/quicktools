import { motion, AnimatePresence } from 'framer-motion'
import { Check, Crown, Zap, Star, X, QrCode, CreditCard, Building2, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const plans = [
  {
    name: 'Free',
    price: '0',
    period: '',
    description: 'For testing and light usage',
    icon: Zap,
    color: 'from-[#1a1625] to-[#2a2235]',
    borderColor: 'border-white/10',
    features: [
      'Unlimited casual tools',
      'Compress / Format: 20x uses',
      'Dev Tools / Scan PDF: 2x uses',
      'Max file size: 15 MB / file',
    ],
    cta: 'Start Free',
    popular: false,
  },
  {
    name: 'Pro Plan',
    price: '19.900',
    period: '/month',
    description: 'Unleash full potential for daily needs',
    icon: Star,
    color: 'from-blue-500 to-indigo-600',
    borderColor: 'border-blue-500/30 bg-blue-500/5',
    features: [
      'Unlimited casual tools',
      'Compress / Format: 50x uses',
      'Dev Tools / Scan PDF: 5x uses',
      'Max file size: 50 MB / file',
      'Priority fast processing',
      'Ad-free experience',
    ],
    cta: 'Choose Pro',
    popular: false,
  },
  {
    name: 'Lifetime (Early Bird)',
    price: '50.000',
    period: '/forever',
    description: 'Best deal for early adopters',
    icon: Crown,
    color: 'from-[#EF99F4] to-[#6404A9]',
    borderColor: 'border-[#EF99F4]/30 bg-[#EF99F4]/5',
    features: [
      'Unlimited ALL tools usage',
      'Unlimited file sizes',
      'Pay once, yours forever',
      'No monthly subscriptions',
      'Early access to new tools',
      '24/7 Priority support',
    ],
    cta: 'Get Lifetime Deal',
    popular: false,
  },
]

export default function Pricing() {
  const { user, token, openAuthModal } = useAuth()
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<'qris' | 'bni' | 'mandiri' | null>(null)
  const [step, setStep] = useState<1 | 2>(1)
  const [paymentLoading, setPaymentLoading] = useState(false)

  const planData = plans.find(p => p.name === selectedPlan)

  const handleAction = (planName: string) => {
    if (planName === 'Free') {
      window.location.href = '/'
      return
    }
    if (!user) {
      openAuthModal()
      return
    }
    setSelectedPlan(planName)
    setSelectedMethod(null)
    setStep(1)
  }

  const handleConfirmPayment = async () => {
    if (!planData || !selectedMethod) return
    setPaymentLoading(true)
    try {
      // Rekam di database
      await fetch('https://f7ac-113-212-162-99.ngrok-free.app/payment/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          plan_name: planData.name,
          amount: parseInt(planData.price.replace(/\./g, '')),
          payment_method: selectedMethod
        })
      })
      
      // Lanjut ke WhatsApp Admin
      const text = encodeURIComponent(`Hello Admin, I have paid Rp ${planData.price} for the ${planData.name} plan via ${selectedMethod?.toUpperCase()}. Please verify my payment. Thank you!`)
      window.open(`https://wa.me/6281372431572?text=${text}`, '_blank')
    } catch (err) {
      console.error(err)
      alert("Something went wrong recording your payment. Please proceed to WhatsApp directly.")
      const text = encodeURIComponent(`Hello Admin, I have paid Rp ${planData.price} for the ${planData.name} plan via ${selectedMethod?.toUpperCase()}. Please verify my payment. Thank you!`)
      window.open(`https://wa.me/6281372431572?text=${text}`, '_blank')
    } finally {
      setSelectedPlan(null)
      setPaymentLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center min-h-[100dvh] bg-transparent relative overflow-x-hidden pt-20 pb-24 font-sans w-full">
      {/* Dynamic Background Effects */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#EF99F4]/15 blur-[120px] rounded-full z-0 animate-pulse"></div>
          <div className="absolute top-1/2 left-0 w-[600px] h-[600px] bg-[#92E9A1]/15 blur-[120px] rounded-full z-0"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full relative z-10">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
        <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-white/5 border border-white/10 text-[#EF99F4] text-sm font-bold mb-6 shadow-sm backdrop-blur-md">
          <Crown className="w-4 h-4" />
          Affordable Pricing
        </div>
        <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 tracking-tight">
          Choose the Right Plan for You
        </h1>
        <p className="text-lg text-gray-400 font-medium max-w-xl mx-auto">
          Start for free, upgrade anytime. All plans include unlimited access to our free tools collection.
        </p>
      </motion.div>

      {/* Plans Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto gap-5">
        {plans.map((plan, idx) => {
          const Icon = plan.icon
          return (
            <motion.div
              key={plan.name}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`relative bg-[#150d1e]/80 backdrop-blur-2xl border border-white/10 p-9 rounded-3xl flex flex-col transition-all duration-500 hover:scale-[1.03] hover:-translate-y-2 shadow-xl hover:shadow-2xl ${plan.borderColor} ${plan.popular ? 'ring-2 ring-[#EF99F4]/50 shadow-[0_0_30px_rgba(239,153,244,0.15)]' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-5 py-1.5 rounded-full bg-gradient-to-r from-[#EF99F4] to-[#6404A9] text-white text-xs font-bold shadow-lg shadow-[#EF99F4]/30 uppercase tracking-widest">
                  Popular
                </div>
              )}

              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-5 shadow-lg`}>
                <Icon className="w-7 h-7 text-white" />
              </div>

              <h3 className="text-[22px] font-extrabold text-white mb-1.5 leading-tight">{plan.name}</h3>
              <p className="text-[15px] font-medium text-gray-400 mb-6 min-h-[44px]">{plan.description}</p>

              <div className="mb-8 flex items-baseline gap-1">
                <span className="text-3xl md:text-4xl font-black tracking-tight text-white whitespace-nowrap">Rp {plan.price}</span>
                {plan.period && <span className="text-base md:text-lg font-bold text-gray-500 whitespace-nowrap">{plan.period}</span>}
              </div>

              <div className="space-y-4 mb-8 flex-1">
                {plan.features.map((feature, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <Check className="w-5 h-5 text-[#92E9A1] shrink-0 mt-0.5" />
                    <span className="text-[15px] font-medium text-gray-300">{feature}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => handleAction(plan.name)}
                className={`w-full py-4 rounded-xl font-bold text-base transition-all duration-300 shadow-xl ${
                  plan.popular
                    ? 'bg-gradient-to-r from-[#EF99F4] to-[#6404A9] text-white hover:-translate-y-1 hover:shadow-2xl hover:shadow-[#EF99F4]/30 active:scale-[0.98]'
                    : 'bg-white/5 border border-white/10 text-white hover:bg-white/10 hover:-translate-y-1 active:scale-[0.98]'
                }`}
                id={`plan-${plan.name.toLowerCase()}`}
              >
                {!user && plan.name !== 'Free' ? 'Login to Purchase' : plan.cta}
              </button>
            </motion.div>
          )
        })}
      </div>

      {/* FAQ */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="mt-20 max-w-2xl mx-auto">
        <h2 className="text-2xl font-bold text-white text-center mb-8">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: 'Are the tools actually free?', a: 'Yes! You can use our tools unlimited times. The only restriction for the Free plan is the file size limit (up to 15MB) and usage count limits on some heavy processing tools.' },
            { q: 'What happens if my file is larger than 15MB?', a: 'You will simply be prompted to upgrade to our Pro or Lifetime plan to lift file size restrictions and enjoy our high-speed priority servers.' },
            { q: 'What payment methods are supported?', a: 'We currently accept secure local payments via QRIS, BNI, and Mandiri.' },
            { q: 'Is the Lifetime Deal really a one-time payment?', a: 'Yes! Pay once and enjoy all the premium features of QuickTools forever. No hidden fees or recurring monthly subscriptions.' },
          ].map((faq, i) => (
            <div key={i} className="glass-card p-5">
              <h3 className="text-sm font-semibold text-white mb-2">{faq.q}</h3>
              <p className="text-sm text-gray-400 leading-relaxed">{faq.a}</p>
            </div>
          ))}
        </div>
      </motion.div>
      </div>

      {/* Modern Custom Modal for Checkout Mock */}
      <AnimatePresence>
        {selectedPlan && planData && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0d0a15]/80 backdrop-blur-md p-4"
            onClick={() => setSelectedPlan(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#150d1e] backdrop-blur-2xl border border-white/10 rounded-[2rem] p-8 max-w-md w-full shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#EF99F4] to-[#6404A9]" />
              
              <button 
                onClick={() => setSelectedPlan(null)} 
                className="absolute top-5 right-5 text-gray-400 hover:text-white transition-colors bg-white/5 hover:bg-white/10 p-2 rounded-full z-10"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="mb-6 mt-2 text-left shrink-0">
                <h3 className="text-2xl font-extrabold text-white mb-2 tracking-tight">
                  {step === 1 ? 'Select Payment' : 'Complete Payment'}
                </h3>
                {step === 1 ? (
                  <p className="text-[15px] text-gray-400 font-medium">
                    You are upgrading to <strong className="text-white bg-white/10 px-2 py-0.5 rounded-md mx-1">{selectedPlan}</strong> for Rp {planData.price}
                  </p>
                ) : (
                  <p className="text-[15px] text-gray-400 font-medium">
                    Please transfer exactly <strong className="text-white">Rp {planData.price}</strong> to the account below.
                  </p>
                )}
              </div>
              
              <div className="flex-1 overflow-y-auto pr-1 -mr-1 custom-scrollbar">
                {step === 1 ? (
                  <div className="space-y-3 pb-4">
                    {/* QRIS */}
                    <button 
                      onClick={() => setSelectedMethod('qris')}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                        selectedMethod === 'qris' ? 'bg-[#EF99F4]/10 border-[#EF99F4] shadow-[0_0_15px_rgba(239,153,244,0.15)]' : 'bg-white/5 border-white/10 hover:border-[#EF99F4]/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${selectedMethod === 'qris' ? 'bg-blue-500 text-white' : 'bg-blue-500/20 text-blue-400 group-hover:bg-blue-500/30'}`}>
                          <QrCode className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                          <h4 className="font-bold text-white text-[15px]">QRIS</h4>
                          <p className="text-[12px] text-gray-400">Scan & Pay (All E-Wallet)</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMethod === 'qris' ? 'border-[#EF99F4]' : 'border-gray-500 group-hover:border-[#EF99F4]'}`}>
                        {selectedMethod === 'qris' && <div className="w-2.5 h-2.5 rounded-full bg-[#EF99F4]" />}
                      </div>
                    </button>

                    {/* BNI */}
                    <button 
                      onClick={() => setSelectedMethod('bni')}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                        selectedMethod === 'bni' ? 'bg-[#EF99F4]/10 border-[#EF99F4] shadow-[0_0_15px_rgba(239,153,244,0.15)]' : 'bg-white/5 border-white/10 hover:border-[#EF99F4]/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${selectedMethod === 'bni' ? 'bg-orange-500 text-white' : 'bg-orange-500/20 text-orange-400 group-hover:bg-orange-500/30'}`}>
                          <Building2 className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                          <h4 className="font-bold text-white text-[15px]">Bank BNI</h4>
                          <p className="text-[12px] text-gray-400">Manual Transfer</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMethod === 'bni' ? 'border-[#EF99F4]' : 'border-gray-500 group-hover:border-[#EF99F4]'}`}>
                        {selectedMethod === 'bni' && <div className="w-2.5 h-2.5 rounded-full bg-[#EF99F4]" />}
                      </div>
                    </button>

                    {/* Mandiri */}
                    <button 
                      onClick={() => setSelectedMethod('mandiri')}
                      className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all group ${
                        selectedMethod === 'mandiri' ? 'bg-[#EF99F4]/10 border-[#EF99F4] shadow-[0_0_15px_rgba(239,153,244,0.15)]' : 'bg-white/5 border-white/10 hover:border-[#EF99F4]/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${selectedMethod === 'mandiri' ? 'bg-indigo-500 text-white' : 'bg-indigo-500/20 text-indigo-400 group-hover:bg-indigo-500/30'}`}>
                          <CreditCard className="w-6 h-6" />
                        </div>
                        <div className="text-left">
                          <h4 className="font-bold text-white text-[15px]">Bank Mandiri</h4>
                          <p className="text-[12px] text-gray-400">Manual Transfer</p>
                        </div>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selectedMethod === 'mandiri' ? 'border-[#EF99F4]' : 'border-gray-500 group-hover:border-[#EF99F4]'}`}>
                        {selectedMethod === 'mandiri' && <div className="w-2.5 h-2.5 rounded-full bg-[#EF99F4]" />}
                      </div>
                    </button>
                  </div>
                ) : (
                  <div className="pb-4">
                    {/* Bank Transfer Details */}
                    {selectedMethod !== 'qris' && (
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
                        <div className="flex justify-between items-center border-b border-white/5 pb-4">
                          <span className="text-gray-400 text-sm">Bank Destination</span>
                          <span className="text-white font-bold uppercase">{selectedMethod}</span>
                        </div>
                        <div className="flex justify-between items-center border-b border-white/5 pb-4">
                          <span className="text-gray-400 text-sm">Account Name</span>
                          <span className="text-white font-bold">RUDI YANTO</span>
                        </div>
                        <div>
                          <span className="text-gray-400 text-sm block mb-1">Account Number</span>
                          <div className="flex items-center justify-between">
                            <span className="text-2xl tracking-widest text-[#EF99F4] font-black">
                              {selectedMethod === 'bni' ? '1399060229' : '1090023833296'}
                            </span>
                            <button 
                              onClick={() => {
                                navigator.clipboard.writeText(selectedMethod === 'bni' ? '1399060229' : '1090023833296');
                                alert('Account number copied!');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-white/10 text-white text-xs font-bold hover:bg-white/20 transition-colors"
                            >
                              COPY
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* QRIS Placeholder */}
                    {selectedMethod === 'qris' && (
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-center">
                        <div className="w-48 h-48 mx-auto bg-white rounded-2xl p-4 flex items-center justify-center mb-4">
                          <QrCode className="w-full h-full text-[#150d1e]" strokeWidth={1} />
                        </div>
                        <p className="text-sm text-gray-400 font-medium">Please scan this QR code using any supported E-Wallet or banking application.</p>
                      </div>
                    )}
                    
                    <div className="mt-6 p-4 rounded-xl bg-orange-500/10 border border-orange-500/20">
                      <p className="text-sm text-orange-400 font-medium leading-relaxed">
                        ⚠️ <strong className="text-orange-300">Important:</strong> Make sure to transfer the exact amount. After transferring, click the confirmation button below to send your proof of payment via WhatsApp.
                      </p>
                    </div>
                  </div>
                )}
              </div>
              
              <div className="shrink-0 mt-4 pt-4 border-t border-white/5">
                {step === 1 ? (
                  <button 
                    disabled={!selectedMethod}
                    onClick={() => setStep(2)}
                    className="w-full py-4 rounded-xl font-bold text-[15px] transition-all duration-300 shadow-xl bg-gradient-to-r from-[#EF99F4] to-[#6404A9] text-white hover:shadow-2xl hover:shadow-[#EF99F4]/30 hover:-translate-y-1 active:scale-[0.98] disabled:opacity-50 disabled:grayscale disabled:pointer-events-none flex items-center justify-center gap-2"
                  >
                    Proceed to Verification <ArrowRight className="w-5 h-5" />
                  </button>
                ) : (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setStep(1)}
                      className="px-5 py-4 rounded-xl font-bold transition-all duration-300 bg-white/5 border border-white/10 text-white hover:bg-white/10 active:scale-[0.98]"
                    >
                      Back
                    </button>
                    <button 
                      onClick={handleConfirmPayment}
                      disabled={paymentLoading}
                      className="flex-1 py-4 rounded-xl font-bold text-[15px] transition-all duration-300 shadow-xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white hover:shadow-2xl hover:shadow-emerald-500/30 hover:-translate-y-1 active:scale-[0.98] flex items-center justify-center gap-2 tracking-tight disabled:opacity-50 disabled:grayscale"
                    >
                      <Check className="w-5 h-5" /> {paymentLoading ? 'Processing...' : 'I Have Transferred'}
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
