'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Button } from '@/components/ui/Button'
import { BookOpen, Calendar, Users, Shield } from 'lucide-react'

export default function HomePage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-dairy-50 dark:from-gray-900 dark:to-gray-800">
      {/* Navigation */}
      <nav className="px-6 py-4 flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <BookOpen className="h-8 w-8 text-primary-600" />
          <span className="text-2xl font-bold text-gray-900 dark:text-white">Dairy Journal</span>
        </div>
        <div className="flex space-x-4">
          <Button 
            variant="ghost" 
            onClick={() => router.push('/login')}
            className="text-gray-700 dark:text-gray-300 hover:text-primary-600"
          >
            Login
          </Button>
          <Button 
            onClick={() => router.push('/signup')}
            className="bg-primary-600 hover:bg-primary-700"
          >
            Get Started
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="px-6 py-20 text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6">
          Your Personal
          <span className="text-primary-600 block">Digital Diary</span>
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
          Capture your thoughts, memories, and experiences in a beautiful, secure, and organized way. 
          Write with rich text, view by calendar, and share what you choose.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            size="lg"
            onClick={() => router.push('/signup')}
            className="bg-primary-600 hover:bg-primary-700 text-lg px-8 py-3"
          >
            Start Writing Today
          </Button>
          <Button 
            variant="outline"
            size="lg"
            onClick={() => router.push('/showcase')}
            className="text-lg px-8 py-3"
          >
            View Public Entries
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="px-6 py-20 bg-white dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-16">
            Everything you need for personal journaling
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <BookOpen className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Rich Text Editor</h3>
              <p className="text-gray-600 dark:text-gray-300">Write with formatting, images, and links</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Calendar View</h3>
              <p className="text-gray-600 dark:text-gray-300">Navigate your entries by date</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Public Showcase</h3>
              <p className="text-gray-600 dark:text-gray-300">Share your thoughts with the world</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-primary-100 dark:bg-primary-900 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-primary-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Secure & Private</h3>
              <p className="text-gray-600 dark:text-gray-300">Your data is protected and private</p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="px-6 py-20 text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Ready to start your journaling journey?
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
          Join thousands of users who are already documenting their lives
        </p>
        <Button 
          size="lg"
          onClick={() => router.push('/signup')}
          className="bg-primary-600 hover:bg-primary-700 text-lg px-8 py-3"
        >
          Create Your Account
        </Button>
      </div>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-6xl mx-auto text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2024 Dairy Journal Application. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
