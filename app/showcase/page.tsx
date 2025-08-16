'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { collection, query, where, orderBy, onSnapshot, limit, getDoc, doc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { DashboardNav } from '@/components/dashboard/DashboardNav'
import { DiaryEntryCard } from '@/components/diary/DiaryEntryCard'
import { Button } from '@/components/ui/Button'
import { 
  Search, 
  Filter, 
  Users, 
  Calendar,
  TrendingUp,
  BookOpen,
  Globe
} from 'lucide-react'
import { format } from 'date-fns'
import toast from 'react-hot-toast'

interface PublicDiaryEntry {
  id: string
  title: string
  content: string
  date: string
  userId: string
  username?: string
  createdAt: string
  updatedAt: string
}

export default function ShowcasePage() {
  const router = useRouter()
  const [entries, setEntries] = useState<PublicDiaryEntry[]>([])
  const [filteredEntries, setFilteredEntries] = useState<PublicDiaryEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sortBy, setSortBy] = useState<'date' | 'created' | 'popular'>('date')
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    const q = query(
      collection(db, 'diaries'),
      where('isPublic', '==', true),
      orderBy('createdAt', 'desc'),
      limit(100)
    )

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const entriesData: PublicDiaryEntry[] = []
      
      for (const doc of snapshot.docs) {
        const entryData = doc.data()
        
        // Get username from users collection
        try {
          const userDoc = await getDoc(doc(db, 'users', entryData.userId))
          const userData = userDoc.data()
          
          entriesData.push({
            id: doc.id,
            ...entryData,
            username: userData?.username || 'Anonymous'
          } as PublicDiaryEntry)
        } catch (error) {
          entriesData.push({
            id: doc.id,
            ...entryData,
            username: 'Anonymous'
          } as PublicDiaryEntry)
        }
      }
      
      setEntries(entriesData)
      setFilteredEntries(entriesData)
      setLoading(false)
    }, (error) => {
      console.error('Error fetching public entries:', error)
      toast.error('Failed to load public entries')
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  useEffect(() => {
    let filtered = entries

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(entry =>
        entry.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.username?.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'date':
          return new Date(b.date).getTime() - new Date(a.date).getTime()
        case 'created':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'popular':
          // For now, sort by creation date as a proxy for popularity
          // In a real app, you'd track views, likes, etc.
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        default:
          return 0
      }
    })

    setFilteredEntries(filtered)
  }, [entries, searchTerm, sortBy])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    // Search is handled by useEffect
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSortBy('date')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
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
                Public Showcase
              </h1>
              <p className="text-gray-600 dark:text-gray-300">
                Discover inspiring thoughts and experiences from the community
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-primary-100 dark:bg-primary-900 rounded-lg">
                  <Globe className="h-5 w-5 text-primary-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Public Entries</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">{entries.length}</p>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-dairy-100 dark:bg-dairy-900 rounded-lg">
                  <Users className="h-5 w-5 text-dairy-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Writers</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
                    {new Set(entries.map(entry => entry.userId)).size}
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">This Month</p>
                  <p className="text-xl font-bold text-gray-900 dark:text-white">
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
          </div>
        </div>

        {/* Search and Filters */}
        {showFilters && (
          <div className="card p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
                    placeholder="Search titles, content, or authors..."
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
                  onChange={(e) => setSortBy(e.target.value as 'date' | 'created' | 'popular')}
                  className="input-field"
                >
                  <option value="date">Entry Date</option>
                  <option value="created">Creation Date</option>
                  <option value="popular">Popularity</option>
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
            Showing {filteredEntries.length} of {entries.length} public entries
          </p>
          {searchTerm && (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Results for "{searchTerm}"
            </p>
          )}
        </div>

        {/* Entries Grid */}
        {filteredEntries.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
              {searchTerm ? 'No entries found' : 'No public entries yet'}
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              {searchTerm 
                ? 'Try adjusting your search terms or filters.'
                : 'Be the first to share your thoughts with the community!'
              }
            </p>
            {!searchTerm && (
              <div className="mt-6">
                <Button
                  onClick={() => router.push('/entries/new')}
                  className="bg-primary-600 hover:bg-primary-700"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create Your First Entry
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEntries.map((entry) => (
              <div key={entry.id} className="card p-6 hover:shadow-md transition-shadow duration-200">
                {/* Header */}
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
                    {entry.title}
                  </h3>
                  <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      <span>{entry.username}</span>
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      <span>{format(new Date(entry.date), 'MMM d')}</span>
                    </div>
                  </div>
                </div>

                {/* Content Preview */}
                <div className="mb-4">
                  <p className="text-gray-600 dark:text-gray-300 line-clamp-3">
                    {entry.content.replace(/<[^>]*>/g, '').substring(0, 150)}...
                  </p>
                </div>

                {/* Read More Link */}
                <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <Button
                    variant="ghost"
                    onClick={() => router.push(`/entries/${entry.id}`)}
                    className="text-primary-600 hover:text-primary-700 p-0 h-auto"
                  >
                    Read more →
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Community Guidelines */}
        <div className="mt-12 card p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Community Guidelines
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-300">
            <div>
              <p className="font-medium mb-2">• Be respectful</p>
              <p>Share your thoughts while being mindful of others' feelings.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Stay authentic</p>
              <p>Write from your heart and share your genuine experiences.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Inspire others</p>
              <p>Your words might help someone else on their journey.</p>
            </div>
            <div>
              <p className="font-medium mb-2">• Privacy first</p>
              <p>Only share what you're comfortable with the world seeing.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
