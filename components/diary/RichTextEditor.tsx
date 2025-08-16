'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import 'react-quill/dist/quill.snow.css'

// Dynamically import React Quill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
  loading: () => (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 bg-gray-50 dark:bg-gray-700">
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded mb-2"></div>
        <div className="h-4 bg-gray-200 dark:bg-gray-600 rounded"></div>
      </div>
    </div>
  ),
})

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  readOnly?: boolean
}

export function RichTextEditor({ 
  value, 
  onChange, 
  placeholder = "Start writing...",
  readOnly = false 
}: RichTextEditorProps) {
  // Quill modules configuration
  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'align': [] }],
      ['link', 'image'],
      ['clean']
    ],
    clipboard: {
      matchVisual: false,
    }
  }

  // Quill editor formats
  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'color', 'background',
    'list', 'bullet',
    'indent',
    'align',
    'link', 'image'
  ]

  // Custom styles for the editor
  const quillStyles = {
    '.ql-editor': {
      minHeight: '200px',
      fontSize: '16px',
      lineHeight: '1.6',
      fontFamily: 'Inter, system-ui, sans-serif',
    },
    '.ql-toolbar': {
      borderTopLeftRadius: '8px',
      borderTopRightRadius: '8px',
      borderColor: 'rgb(209 213 219)',
      backgroundColor: 'rgb(249 250 251)',
    },
    '.ql-container': {
      borderBottomLeftRadius: '8px',
      borderBottomRightRadius: '8px',
      borderColor: 'rgb(209 213 219)',
      fontSize: '16px',
    },
    '.ql-editor.ql-blank::before': {
      color: 'rgb(156 163 175)',
      fontStyle: 'italic',
    }
  }

  // Apply custom styles
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = Object.entries(quillStyles)
      .map(([selector, rules]) => {
        const cssRules = Object.entries(rules)
          .map(([property, value]) => `${property}: ${value}`)
          .join('; ')
        return `${selector} { ${cssRules} }`
      })
      .join('\n')
    
    document.head.appendChild(style)
    
    return () => {
      document.head.removeChild(style)
    }
  }, [])

  return (
    <div className="rich-text-editor">
      <ReactQuill
        theme="snow"
        value={value}
        onChange={onChange}
        modules={modules}
        formats={formats}
        placeholder={placeholder}
        readOnly={readOnly}
        className="bg-white dark:bg-gray-700"
      />
      
      {/* Custom styling for dark mode */}
      <style jsx global>{`
        .dark .ql-toolbar {
          background-color: rgb(55 65 81);
          border-color: rgb(75 85 99);
        }
        
        .dark .ql-container {
          background-color: rgb(55 65 81);
          border-color: rgb(75 85 99);
        }
        
        .dark .ql-editor {
          color: rgb(243 244 246);
        }
        
        .dark .ql-editor.ql-blank::before {
          color: rgb(156 163 175);
        }
        
        .dark .ql-stroke {
          stroke: rgb(156 163 175);
        }
        
        .dark .ql-fill {
          fill: rgb(156 163 175);
        }
        
        .dark .ql-picker {
          color: rgb(156 163 175);
        }
        
        .dark .ql-picker-options {
          background-color: rgb(55 65 81);
          border-color: rgb(75 85 99);
        }
        
        .dark .ql-picker-item {
          color: rgb(243 244 246);
        }
        
        .dark .ql-picker-item:hover {
          background-color: rgb(75 85 99);
        }
        
        .dark .ql-picker-item.ql-selected {
          background-color: rgb(59 130 246);
          color: white;
        }
      `}</style>
    </div>
  )
}
