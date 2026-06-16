import { Crown, Infinity as InfinityIcon } from 'lucide-react'

interface Props {
  remaining: number
  dailyLimit: number
}

export default function UsageBadge({ remaining, dailyLimit }: Props) {
  if (dailyLimit === Infinity) {
    return (
      <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-xs">
        <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
          <InfinityIcon className="w-3.5 h-3.5" />
          Unlimited
        </span>
      </div>
    )
  }

  const used = dailyLimit - remaining
  const percentage = (used / dailyLimit) * 100
  const color = percentage < 50 ? 'text-emerald-400' : percentage < 80 ? 'text-amber-400' : 'text-red-400'
  const bg = percentage < 50 ? 'bg-emerald-500' : percentage < 80 ? 'bg-amber-500' : 'bg-red-500'

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs">
      {remaining > 0 ? (
        <>
          <div className="flex items-center gap-1.5">
            <div className="w-16 h-1.5 rounded-full bg-white/10 overflow-hidden relative">
              <div
                className={`absolute left-0 top-0 bottom-0 rounded-full ${bg} transition-all duration-500`}
                style={{ width: `${percentage}%` }}
              />
            </div>
            <span className={`font-medium ${color}`}>{used}/{dailyLimit}</span>
          </div>
          <span className="text-gray-400 font-semibold">used</span>
        </>
      ) : (
        <span className="flex items-center gap-1.5 text-rose-400 font-medium font-bold">
          <Crown className="w-4 h-4" />
          Limit reached
        </span>
      )}
    </div>
  )
}
