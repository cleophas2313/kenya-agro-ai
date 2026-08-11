import { useEffect, useState } from 'react'

const legacyKeyMap = {
  farmers: 'kenyaAgroFarmers',
  products: 'kenyaAgroProducts',
  transactions: 'kenyaAgroTransactions',
  ai_history: 'kenyaAgroChatLearning',
  premium_users: 'kenyaAgroPremiumUsers',
  buyers: 'kenyaAgroBuyers',
  chat_cache: 'kenyaAgroChatCache',
  ai_settings: 'kenyaAgroAiSettings',
  ads: 'kenyaAgroAds',
}

export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key)
      if (stored) {
        return JSON.parse(stored)
      }

      const legacyKey = legacyKeyMap[key]
      if (legacyKey) {
        const legacyStored = window.localStorage.getItem(legacyKey)
        if (legacyStored) {
          const parsed = JSON.parse(legacyStored)
          window.localStorage.setItem(key, JSON.stringify(parsed))
          return parsed
        }
      }

      return initialValue
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue]
}
