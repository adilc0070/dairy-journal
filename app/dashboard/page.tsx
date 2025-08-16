'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { DiaryEntryCard } from '@/components/diary/DiaryEntryCard'
import { CreateEntryButton } from '@/components/diary/CreateEntryButton'
import { Button } from '@/components/ui/Button'
import { BookOpen, Plus, Calendar, Users, Settings } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import toast from 'react-hot-toast'

interface DiaryEntry {
  id: string
  title: string
  content: string
  date: string
  isPublic: boolean
  createdAt: string
  updatedAt: string
}

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [entriesLoading, setEntriesLoading] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  useEffect(() => {
    if (!user) return

    const q = query(
      collection(db, 'diaries'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const entriesData: DiaryEntry[] = []
      snapshot.forEach((doc) => {
        entriesData.push({
          id: doc.id,
          ...doc.data(),
        } as DiaryEntry)
      })
      setEntries(entriesData)
      setEntriesLoading(false)
    }, (error) => {
      console.error('Error fetching entries:', error)
      toast.error('Failed to load diary entries')
      setEntriesLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  if (loading || entriesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const recentEntries = entries.slice(0, 5)
  const totalEntries = entries.length
  const publicEntries = entries.filter(entry => entry.isPublic).length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardNav />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user.displayName || user.email?.split('@')[0] || 'User'}!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-300">
            Continue your journaling journey or start a new entry
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
                <BookOpen className="h-6 w-6 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Entries</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalEntries}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-dairy-100 dark:bg-dairy-900 rounded-lg">
                <Calendar className="h-6 w-6 text-dairy-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">This Month</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {entries.filter(entry => {
                    const entryDate = new Date(entry.date)
                    const now = new Date()
                    return entryDate.getMonth() === now.getMonth() && 
                           entryDate.getFullYear() === now.getFullYear()
                  }).length}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Users className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Public Entries</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{publicEntries}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <CreateEntryButton />
          <Button
            variant="outline"
            onClick={() => router.push('/calendar')}
            className="flex items-center"
          >
            <Calendar className="h-5 w-5 mr-2" />
            View Calendar
          </Button>
          <Button
            variant="outline"
            onClick={() => router.push('/showcase')}
            className="flex items-center"
          >
            <Users className="h-5 w-5 mr-2" />
            Public Showcase
          </Button>
        </div>

        {/* Recent Entries */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Recent Entries
            </h2>
            {entries.length > 0 && (
              <Button
                variant="ghost"
                onClick={() => router.push('/entries')}
                className="text-primary-600 hover:text-primary-700"
              >
                View All
              </Button>
            )}
          </div>

          {entries.length === 0 ? (
            <div className="text-center py-12">
              <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No entries yet</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Get started by creating your first diary entry.
              </p>
              <div className="mt-6">
                <CreateEntryButton />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentEntries.map((entry) => (
                <DiaryEntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}
        </div>

        {/* Quick Tips */}
        <div className="card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Journaling Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
            <div>
              <p className="font-medium mb-2">• Write regularly</p>
              <p>Even a few sentences each day can help you reflect and grow.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Be honest</p>
              <p>Your journal is a safe space for your true thoughts and feelings.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Include details</p>
              <p>Capture the small moments that make life meaningful.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Review and reflect</p>
              <p>Look back on your entries to see your personal growth.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
