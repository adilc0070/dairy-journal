'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import Calendar from 'react-calendar'
import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { Button } from '@/components/ui/Button'
import { DiaryEntryCard } from '@/components/diary/DiaryEntryCard'
import { CreateEntryButton } from '@/components/diary/CreateEntryButton'
import { 
  Calendar as CalendarIcon, 
  Plus, 
  BookOpen,
  ArrowLeft,
  ArrowRight
} from 'lucide-react'
import { format, isSameDay, parseISO } from 'date-fns'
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

export default function CalendarPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [entriesLoading, setEntriesLoading] = useState(true)
  const [viewMode, setViewMode] = useState<'month' | 'year'>('month')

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

  const handleDateChange = (date: Date) => {
    setSelectedDate(date)
  }

  const handleDateClick = (date: Date) => {
    setSelectedDate(date)
  }

  const getEntriesForDate = (date: Date) => {
    return entries.filter(entry => 
      isSameDay(parseISO(entry.date), date)
    )
  }

  const tileContent = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dayEntries = getEntriesForDate(date)
      if (dayEntries.length > 0) {
        return (
          <div className="absolute bottom-1 left-1/2 transform -translate-x-1/2">
            <div className="w-2 h-2 bg-primary-500 rounded-full"></div>
          </div>
        )
      }
    }
    return null
  }

  const tileClassName = ({ date, view }: { date: Date; view: string }) => {
    if (view === 'month') {
      const dayEntries = getEntriesForDate(date)
      const isSelected = isSameDay(date, selectedDate)
      const isToday = isSameDay(date, new Date())
      
      let classes = []
      
      if (isSelected) {
        classes.push('bg-primary-600 text-white')
      } else if (isToday) {
        classes.push('bg-dairy-200 dark:bg-dairy-800')
      }
      
      if (dayEntries.length > 0) {
        classes.push('font-semibold')
      }
      
      return classes.join(' ')
    }
    return ''
  }

  const selectedDateEntries = getEntriesForDate(selectedDate)
  const hasEntryForSelectedDate = selectedDateEntries.length > 0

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

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <DashboardNav />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Calendar View
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Navigate your journal entries by date
              </p>
            </div>
            <CreateEntryButton />
          </div>
          
          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'month' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('month')}
            >
              Month
            </Button>
            <Button
              variant={viewMode === 'year' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('year')}
            >
              Year
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Calendar */}
          <div className="lg:col-span-2">
            <div className="card p-6">
              <Calendar
                onChange={handleDateChange}
                value={selectedDate}
                view={viewMode}
                tileContent={tileContent}
                tileClassName={tileClassName}
                onClickDay={handleDateClick}
                className="w-full"
                maxDetail="month"
                minDetail="year"
              />
            </div>
          </div>

          {/* Selected Date Info */}
          <div className="space-y-6">
            {/* Selected Date Header */}
            <div className="card p-6">
              <div className="flex items-center space-x-3 mb-4">
                <CalendarIcon className="h-6 w-6 text-primary-600" />
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {format(selectedDate, 'EEEE, MMMM d, yyyy')}
                </h2>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Entries:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {selectedDateEntries.length}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Status:</span>
                  <span className={`text-sm font-medium ${
                    hasEntryForSelectedDate 
                      ? 'text-green-600 dark:text-green-400' 
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {hasEntryForSelectedDate ? 'Has entries' : 'No entries'}
                  </span>
                </div>
              </div>

              {!hasEntryForSelectedDate && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                    No entries for this date. Start writing about your day!
                  </p>
                  <Button
                    onClick={() => router.push('/entries/new')}
                    className="w-full bg-primary-600 hover:bg-primary-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Entry
                  </Button>
                </div>
              )}
            </div>

            {/* Quick Stats */}
            <div className="card p-6">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
                This Month
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Total Entries:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {entries.filter(entry => {
                      const entryDate = parseISO(entry.date)
                      return entryDate.getMonth() === selectedDate.getMonth() && 
                             entryDate.getFullYear() === selectedDate.getFullYear()
                    }).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600 dark:text-gray-400">Writing Streak:</span>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {(() => {
                      let streak = 0
                      const today = new Date()
                      for (let i = 0; i < 30; i++) {
                        const checkDate = new Date(today)
                        checkDate.setDate(today.getDate() - i)
                        if (getEntriesForDate(checkDate).length > 0) {
                          streak++
                        } else {
                          break
                        }
                      }
                      return streak
                    })()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Entries for Selected Date */}
        {hasEntryForSelectedDate && (
          <div className="mt-8">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-6">
              Entries for {format(selectedDate, 'MMMM d, yyyy')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {selectedDateEntries.map((entry) => (
                <DiaryEntryCard key={entry.id} entry={entry} />
              ))}
            </div>
          </div>
        )}

        {/* Navigation Help */}
        <div className="mt-8 card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Calendar Tips
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
            <div>
              <p className="font-medium mb-2">• Click on any date</p>
              <p>View entries for that specific date or create a new one.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Dots indicate entries</p>
              <p>Dates with entries show a small dot below the number.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Switch views</p>
              <p>Toggle between month and year views for different perspectives.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Track your progress</p>
              <p>See your writing streak and monthly entry count.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
