import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { LucideIcon } from 'lucide-react'
import { ArrowRight } from 'lucide-react'

interface ToolCardProps {
  title: string
  description: string
  icon: LucideIcon
  path: string
  gradient: string
  isPremium?: boolean
  delay?: number
}

export default function ToolCard({ title, description, icon: Icon, path, gradient, delay = 0 }: ToolCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: delay * 0.06 }}
      className="h-full"
    >
      <Link to={path} className="block group h-full" id={`tool-card-${path.replace(/\//g, '')}`}>
        <div className="glass-card-hover p-5 h-full flex flex-col">
          {/* Icon + PRO badge row */}
          <div className="flex items-center justify-between mb-3">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
              <Icon className="w-5 h-5 text-white" />
            </div>
            </div>

          {/* Title - fixed height */}
          <h3 className="text-[17px] font-extrabold text-white mb-1.5 leading-tight min-h-[22px]">
            {title}
          </h3>

          {/* Description - fixed 2 lines */}
          <div className="flex-1">
            <p className="text-[13px] font-medium text-gray-400 leading-relaxed min-h-[2.5rem]" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
              {description}
            </p>
          </div>

          {/* Bottom link */}
          <div className="flex justify-end mt-4 pt-3 border-t border-white/5">
            <span className="flex items-center gap-1 text-[11px] uppercase tracking-wider font-bold text-gray-500 group-hover:text-[#EF99F4] transition-colors">
              Open Tool <ArrowRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  )
}
