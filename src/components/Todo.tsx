import { useDocument } from '@automerge/automerge-repo-react-hooks'
import type { AutomergeUrl } from '@automerge/automerge-repo'
import classNames from 'classnames'
import { useState } from 'react'
import type { TodoData, Filter } from '../types.js'

interface TodoProps {
  url: AutomergeUrl
  onDestroy: (url: AutomergeUrl) => void
  filter?: Filter
}

export const Todo = ({ url, onDestroy, filter }: TodoProps) => {
  const [doc, changeDoc] = useDocument<TodoData>(url)
  const [isEditing, setIsEditing] = useState(false)
  const [editText, setEditText] = useState('')

  if (!doc) return <div>Loading todo...</div>

  // Apply filter
  if (filter && filter !== 'all') {
    if (filter === 'completed' && !doc.completed) return null
    if (filter === 'incomplete' && doc.completed) return null
  }

  const handleToggleComplete = () => {
    changeDoc(doc => {
      doc.completed = !doc.completed
      doc.updated = Date.now()
    })
  }

  const handleStartEdit = () => {
    setEditText(doc.content)
    setIsEditing(true)
  }

  const handleSaveEdit = () => {
    if (editText.trim()) {
      changeDoc(doc => {
        doc.content = editText.trim()
        doc.updated = Date.now()
      })
    }
    setIsEditing(false)
    setEditText('')
  }

  const handleCancelEdit = () => {
    setIsEditing(false)
    setEditText('')
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSaveEdit()
    } else if (e.key === 'Escape') {
      handleCancelEdit()
    }
  }

  return (
    <li className={classNames(
      'flex items-center justify-between p-3 border border-gray-200 rounded',
      doc.completed && 'bg-gray-50'
    )}>
      <div className="flex items-center gap-3 flex-1">
        <input
          type="checkbox"
          checked={doc.completed}
          onChange={handleToggleComplete}
          className="w-4 h-4"
        />
        
        {isEditing ? (
          <input
            type="text"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleKeyDown}
            className="flex-1 border border-gray-300 rounded px-2 py-1"
            autoFocus
          />
        ) : (
          <span
            className={classNames(
              'flex-1 cursor-pointer',
              doc.completed && 'line-through text-gray-500'
            )}
            onDoubleClick={handleStartEdit}
          >
            {doc.content}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!isEditing && (
          <button
            onClick={handleStartEdit}
            className="button button-white button-xs"
          >
            Edit
          </button>
        )}
        
        <button
          onClick={() => onDestroy(url)}
          className="button button-danger button-xs"
        >
          Delete
        </button>
      </div>
    </li>
  )
}