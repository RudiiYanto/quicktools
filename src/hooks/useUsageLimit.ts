import { useState, useCallback, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'

interface UsageData {
  count: number
  date: string
}

function getTodayKey(): string {
  return new Date().toISOString().split('T')[0]
}

function getLocalUsageData(toolId: string): UsageData {
  try {
    const raw = localStorage.getItem(`quicktools_usage_${toolId}`)
    if (!raw) return { count: 0, date: getTodayKey() }
    const data: UsageData = JSON.parse(raw)
    if (data.date !== getTodayKey()) return { count: 0, date: getTodayKey() }
    return data
  } catch {
    return { count: 0, date: getTodayKey() }
  }
}

function saveLocalUsageData(toolId: string, data: UsageData): void {
  localStorage.setItem(`quicktools_usage_${toolId}`, JSON.stringify(data))
}

export function useUsageLimit(toolId: string) {
  const { user, openAuthModal } = useAuth()
  
  const getLimits = () => {
    let limit = Infinity
    let maxFileSizeMB = 15 // default for Free

    const plan = user?.plan || 'Free'

    // Calculate usage limits
    if (plan === 'Free') {
      if (['compress-image', 'image-compressor'].includes(toolId) || toolId.includes('image')) {
        limit = 20
      } else if (['compress-pdf'].includes(toolId) || toolId.includes('pdf')) {
        // As request: Compress PDF 20 kali, but Scan PDF 2 kali
        if (toolId === 'scan-to-pdf' || toolId === 'scan-pdf' || toolId === 'ocr-pdf') {
          limit = 2
        } else {
          limit = 20
        }
      } else if (['project-generator', 'ping-monitor', 'dns-lookup', 'jwt-decoder', 'sql-formatter', 'dummy-data-generator', 'cron-generator', 'glassmorphism-generator', 'curl-converter'].includes(toolId)) {
        limit = 2 // Developer tools
      }
      maxFileSizeMB = 15
    } else if (plan === 'Starter' || plan === 'Pro') {
      if (['compress-image', 'image-compressor'].includes(toolId) || toolId.includes('image')) {
        limit = 50
      } else if (['compress-pdf'].includes(toolId) || toolId.includes('pdf')) {
        if (toolId === 'scan-to-pdf' || toolId === 'scan-pdf' || toolId === 'ocr-pdf') {
          limit = 5
        } else {
          limit = 50
        }
      } else if (['project-generator', 'ping-monitor', 'dns-lookup', 'jwt-decoder', 'sql-formatter', 'dummy-data-generator', 'cron-generator', 'glassmorphism-generator', 'curl-converter'].includes(toolId)) {
        limit = 5
      }
      maxFileSizeMB = 50
    } else if (plan === 'Ultimate') {
      limit = Infinity
      maxFileSizeMB = Infinity
    }
    
    return { limit, maxFileSizeMB }
  }

  const { limit: localLimit, maxFileSizeMB } = getLimits()

  const [usage, setUsage] = useState<UsageData>(() => getLocalUsageData(toolId))
  const [dailyLimit, setDailyLimit] = useState(localLimit)
  const [showUpgrade, setShowUpgrade] = useState(false)

  // Update effect to sync from backend if logged in
  useEffect(() => {
    if (user) {
      const fetchBackendUsage = async () => {
        try {
          const token = localStorage.getItem('token')
          const API_URL = import.meta.env.VITE_API_URL || "https://f7ac-113-212-162-99.ngrok-free.app"
          const res = await fetch(`${API_URL}/usage/${toolId}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'ngrok-skip-browser-warning': 'true'
            }
          })
          if (res.ok) {
            const data = await res.json()
            setDailyLimit(data.limit)
            const syncedUsage = { count: data.count, date: getTodayKey() }
            setUsage(syncedUsage)
            saveLocalUsageData(toolId, syncedUsage)
          }
        } catch (e) {
          console.error("Failed to sync usage from backend", e)
        }
      }
      fetchBackendUsage()
    } else {
      setUsage(getLocalUsageData(toolId))
      setDailyLimit(localLimit)
    }
  }, [toolId, user, localLimit])

  const remaining = Math.max(0, dailyLimit - usage.count)
  const isLimited = remaining <= 0

  const trackUsage = useCallback((): boolean => {
    const current = getLocalUsageData(toolId)
    if (current.count >= dailyLimit) {
      if (!user) {
        openAuthModal() // Just to prompt to sign in instead of directly upgrade sometimes, but upgrade is fine too
      }
      setShowUpgrade(true)
      return false
    }
    
    const updated = { count: current.count + 1, date: getTodayKey() }
    saveLocalUsageData(toolId, updated)
    setUsage(updated)

    if (user) {
      const token = localStorage.getItem('token')
      const API_URL = import.meta.env.VITE_API_URL || "https://f7ac-113-212-162-99.ngrok-free.app"
      fetch(`${API_URL}/usage/${toolId}/track`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'ngrok-skip-browser-warning': 'true'
        }
      }).then(res => res.json())
        .then(data => {
            if (data.count !== undefined) {
                 const newUsage = { count: data.count, date: getTodayKey() }
                 saveLocalUsageData(toolId, newUsage)
                 setUsage(newUsage)
            }
        }).catch(e => console.error("Failed to track usage in backend", e))
    }

    return true
  }, [toolId, dailyLimit, user, openAuthModal])

  const closeUpgrade = useCallback(() => setShowUpgrade(false), [])

  return { 
    remaining, 
    isLimited, 
    trackUsage, 
    showUpgrade, 
    closeUpgrade, 
    usageCount: usage.count, 
    dailyLimit,
    maxFileSizeMB
  }
}
