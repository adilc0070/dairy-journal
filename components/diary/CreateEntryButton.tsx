'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Plus, BookOpen } from 'lucide-react'

export function CreateEntryButton() {
  const router = useRouter()

  const handleCreateEntry = () => {
    router.push('/entries/new')
  }

  return (
    <Button
      onClick={handleCreateEntry}
      className="bg-primary-600 hover:bg-primary-700 text-white flex items-center"
    >
      <Plus className="h-5 w-5 mr-2" />
      New Entry
    </Button>
  )
}
