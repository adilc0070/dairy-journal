'use client'

import { createContext, useContext } from 'react'
import { AuthProvider } from '@/components/providers/AuthProvider'

// Re-export the useAuth hook from the provider
export { useAuth } from '@/components/providers/AuthProvider'
export { AuthProvider }
