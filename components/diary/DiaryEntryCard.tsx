'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { doc, updateDoc, deleteDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { Button } from '@/components/ui/Button'
import { 
  Edit, 
  Trash2, 
  Eye, 
  EyeOff, 
  Calendar, 
  Clock,
  Globe,
  Lock
} from 'lucide-react'
import { formatDate, truncateText } from '@/lib/utils'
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

interface DiaryEntryCardProps {
  entry: DiaryEntry
  showActions?: boolean
}

export function DiaryEntryCard({ entry, showActions = true }: DiaryEntryCardProps) {
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  const handleTogglePublic = async () => {
    setIsUpdating(true)
    try {
      await updateDoc(doc(db, 'diaries', entry.id), {
        isPublic: !entry.isPublic,
        updatedAt: new Date().toISOString(),
      })
      toast.success(entry.isPublic ? 'Entry made private' : 'Entry made public')
    } catch (error) {
      console.error('Error updating entry:', error)
      toast.error('Failed to update entry')
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
      return
    }

    setIsDeleting(true)
    try {
      await deleteDoc(doc(db, 'diaries', entry.id))
      toast.success('Entry deleted successfully')
    } catch (error) {
      console.error('Error deleting entry:', error)
      toast.error('Failed to delete entry')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleEdit = () => {
    router.push(`/entries/${entry.id}/edit`)
  }

  const handleView = () => {
    router.push(`/entries/${entry.id}`)
  }

  // Strip HTML tags for preview
  const stripHtml = (html: string) => {
    const tmp = document.createElement('div')
    tmp.innerHTML = html
    return tmp.textContent || tmp.innerText || ''
  }

  const contentPreview = stripHtml(entry.content)
  const isToday = new Date(entry.date).toDateString() === new Date().toDateString()

  return (
    <div className="card p-6 hover:shadow-md transition-shadow duration-200">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2">
            {entry.title}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <div className="flex items-center">
              <Calendar className="h-4 w-4 mr-1" />
              {isToday ? 'Today' : formatDate(new Date(entry.date))}
            </div>
            <div className="flex items-center">
              <Clock className="h-4 w-4 mr-1" />
              {new Date(entry.createdAt).toLocaleTimeString([], { 
                hour: '2-digit', 
                minute: '2-digit' 
              })}
            </div>
            <div className="flex items-center">
              {entry.isPublic ? (
                <>
                  <Globe className="h-4 w-4 mr-1 text-green-500" />
                  <span className="text-green-600 dark:text-green-400">Public</span>
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4 mr-1 text-gray-500" />
                  <span>Private</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content Preview */}
      <div className="mb-4">
        <p className="text-gray-600 dark:text-gray-300 line-clamp-3">
          {contentPreview || 'No content'}
        </p>
      </div>

      {/* Actions */}
      {showActions && (
        <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleView}
              className="flex items-center"
            >
              <Eye className="h-4 w-4 mr-1" />
              View
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEdit}
              className="flex items-center"
            >
              <Edit className="h-4 w-4 mr-1" />
              Edit
            </Button>
          </div>
          
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTogglePublic}
              loading={isUpdating}
              className="flex items-center"
            >
              {entry.isPublic ? (
                <>
                  <Lock className="h-4 w-4 mr-1" />
                  Make Private
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4 mr-1" />
                  Make Public
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleDelete}
              loading={isDeleting}
              className="flex items-center text-red-600 hover:text-red-700 hover:border-red-300"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Read More Link (when not showing actions) */}
      {!showActions && (
        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
          <Link
            href={`/entries/${entry.id}`}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            Read more →
          </Link>
        </div>
      )}
    </div>
  )
}
