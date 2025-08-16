'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { DiaryEntryCard } from '@/components/diary/DiaryEntryCard'
import { CreateEntryButton } from '@/components/diary/CreateEntryButton'
import { Button } from '@/components/ui/Button'
import { 
  Search, 
  Filter, 
  BookOpen, 
  Calendar,
  SortAsc,
  SortDesc,
  Grid,
  List
} from 'lucide-react'
import { format } from 'date-fns'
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

export default function EntriesPage() {
  const { user, loading } = useAuth()
  const router = useRouter()
  const [entries, setEntries] = useState<DiaryEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<DiaryEntry[]>([])
  const [entriesLoading, setEntriesLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'created' | 'title'>('date')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  const [filterPrivacy, setFilterPrivacy] = useState<'all' | 'public' | 'private'>('all')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [showFilters, setShowFilters] = useState(false)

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
      setFilteredEntries(entriesData)
      setEntriesLoading(false)
    }, (error) => {
      console.error('Error fetching entries:', error)
      toast.error('Failed to load diary entries')
      setEntriesLoading(false)
    })

    return () => unsubscribe()
  }, [user])

  useEffect(() => {
    let filtered = entries

    // Apply privacy filter
    if (filterPrivacy !== 'all') {
      filtered = filtered.filter(entry => 
        filterPrivacy === 'public' ? entry.isPublic : !entry.isPublic
      )
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.content.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date).getTime() - new Date(b.date).getTime()
          break
        case 'created':
          comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          break
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
      }
      
      return sortOrder === 'asc' ? comparison : -comparison
    })

    setFilteredEntries(filtered)
  }, [entries, searchTerm, sortBy, sortOrder, filterPrivacy])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled by useEffect
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSortBy('date')
    setSortOrder('desc')
    setFilterPrivacy('all')
  }

  const toggleSortOrder = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')
  }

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
                My Entries
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Manage and organize your diary entries
              </p>
            </div>
            <CreateEntryButton />
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="card p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary-600">{entries.length}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Entries</p>
              </div>
            </div>
            <div className="card p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {entries.filter(entry => entry.isPublic).length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Public</p>
              </div>
            </div>
            <div className="card p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-600">
                  {entries.filter(entry => !entry.isPublic).length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Private</p>
              </div>
            </div>
            <div className="card p-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-dairy-600">
                  {entries.filter(entry => {
                    const entryDate = new Date(entry.date)
                    const now = new Date()
                    return entryDate.getMonth() === now.getMonth() && 
                           entryDate.getFullYear() === now.getFullYear()
                  }).length}
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">This Month</p>
              </div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          {/* Search and Filters */}
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filters
            </Button>
            
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={toggleSortOrder}
                className="flex items-center"
              >
                {sortOrder === 'asc' ? (
                  <SortAsc className="h-4 w-4 mr-1" />
                ) : (
                  <SortDesc className="h-4 w-4 mr-1" />
                )}
                {sortBy === 'date' ? 'Date' : sortBy === 'created' ? 'Created' : 'Title'}
              </Button>
            </div>
          </div>

          {/* View Mode Toggle */}
          <div className="flex items-center space-x-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="card p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Search */}
              <div>
                <label htmlFor="search" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Search Entries
                </label>
                <form onSubmit={handleSearch} className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    id="search"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="input-field pl-10"
                    placeholder="Search titles or content..."
                  />
                </form>
              </div>

              {/* Sort By */}
              <div>
                <label htmlFor="sort" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Sort By
                </label>
                <select
                  id="sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'created' | 'title')}
                  className="input-field"
                >
                  <option value="date">Entry Date</option>
                  <option value="created">Creation Date</option>
                  <option value="title">Title</option>
                </select>
              </div>

              {/* Privacy Filter */}
              <div>
                <label htmlFor="privacy" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Privacy
                </label>
                <select
                  id="privacy"
                  value={filterPrivacy}
                  onChange={(e) => setFilterPrivacy(e.target.value as 'all' | 'public' | 'private')}
                  className="input-field"
                >
                  <option value="all">All Entries</option>
                  <option value="public">Public Only</option>
                  <option value="private">Private Only</option>
                </select>
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <Button
                  variant="outline"
                  onClick={clearFilters}
                  className="w-full"
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Results Count */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Showing {filteredEntries.length} of {entries.length} entries
          </p>
          {(searchTerm || filterPrivacy !== 'all') && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Filtered results
            </p>
          )}
        </div>

        {/* Entries Display */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {searchTerm || filterPrivacy !== 'all' ? 'No entries found' : 'No entries yet'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm || filterPrivacy !== 'all'
                ? 'Try adjusting your search terms or filters.'
                : 'Get started by creating your first diary entry.'
              }
            </p>
            {!searchTerm && filterPrivacy === 'all' && (
              <div className="mt-6">
                <CreateEntryButton />
              </div>
            )}
          </div>
        ) : (
          <div className={viewMode === 'grid' 
            ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            : "space-y-4"
          }>
            {filteredEntries.map((entry) => (
              <DiaryEntryCard 
                key={entry.id} 
                entry={entry}
                className={viewMode === 'list' ? 'flex-row items-center' : ''}
              />
            ))}
          </div>
        )}

        {/* Quick Actions */}
        {filteredEntries.length > 0 && (
          <div className="mt-8 card p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Quick Actions
            </h3>
            <div className="flex flex-wrap gap-3">
              <Button
                variant="outline"
                onClick={() => router.push('/calendar')}
                className="flex items-center"
              >
                <Calendar className="h-4 w-4 mr-2" />
                View Calendar
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/showcase')}
                className="flex items-center"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                Public Showcase
              </Button>
              <Button
                variant="outline"
                onClick={() => router.push('/entries/new')}
                className="flex items-center"
              >
                <BookOpen className="h-4 w-4 mr-2" />
                New Entry
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
