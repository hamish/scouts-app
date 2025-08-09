import { AutomergeUrl } from '@automerge/automerge-repo'
import { useRepo } from '@automerge/automerge-repo-react-hooks'
import classNames from 'classnames'
import { useRef, useState } from 'react'
import { useRootDocument } from '../hooks/useRootDocument.js'
import { ExtendedArray, Filter, TodoData } from '../types.js'
import { Todo } from './Todo.js'
import { pluralize } from '../util/pluralize.js'

export const Todos = () => {
  const repo = useRepo()
  const newTodoInput = useRef<HTMLInputElement>(null)
  const [filter, setFilter] = useState<Filter>(Filter.all)

  const [state, changeState] = useRootDocument()

  if (!state) return <div className="text-center p-8">Loading todos...</div>

  const destroy = (url: AutomergeUrl) => {
    changeState(s => {
      const todos = s.todos as ExtendedArray<AutomergeUrl>
      const index = todos.findIndex(_ => _ === url)
      if (index >= 0) {
        todos.deleteAt(index)
      }
    })
    // Also delete the document from the repo
    repo.delete(url)
  }

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTodoInput.current) return

    const newTodoText = newTodoInput.current.value.trim()
    if (!newTodoText) return

    // Create new todo document
    const now = Date.now()
    const todoData: TodoData = {
      content: newTodoText,
      completed: false,
      created: now,
      updated: now,
    }

    const handle = repo.create(todoData)
    
    // Add to the root document
    changeState(s => {
      const todos = s.todos as ExtendedArray<AutomergeUrl>
      todos.insertAt(todos.length, handle.url)
    })

    newTodoInput.current.value = ''
  }

  const getFilteredTodos = async (filter: Filter): Promise<AutomergeUrl[]> => {
    if (!state) return []
    
    if (filter === Filter.all) {
      return state.todos
    }

    const filteredTodos: AutomergeUrl[] = []
    for (const url of state.todos) {
      const handle = repo.find<TodoData>(url)
      const doc = await handle.doc()
      if (doc) {
        if (filter === Filter.completed && doc.completed) {
          filteredTodos.push(url)
        } else if (filter === Filter.incomplete && !doc.completed) {
          filteredTodos.push(url)
        }
      }
    }
    return filteredTodos
  }

  const destroyCompleted = async () => {
    if (!state) return
    const completedTodos = await getFilteredTodos(Filter.completed)
    for (const url of completedTodos) {
      destroy(url)
    }
  }

  const toggleAll = async (completed: boolean) => {
    if (!state) return
    for (const url of state.todos) {
      const handle = repo.find<TodoData>(url)
      handle.change(doc => {
        if (doc) {
          doc.completed = completed
          doc.updated = Date.now()
        }
      })
    }
  }

  const todoCount = state.todos.length

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6 text-center">Collaborative Todos</h1>
      
      <form onSubmit={addTodo} className="mb-6">
        <div className="flex gap-2">
          <input
            ref={newTodoInput}
            type="text"
            placeholder="What needs to be done?"
            className="flex-1 text-lg border border-gray-300 rounded px-4 py-3"
            autoFocus
          />
          <button
            type="submit"
            className="button button-primary button-md"
          >
            Add Todo
          </button>
        </div>
      </form>

      {todoCount > 0 && (
        <>
          <div className="flex items-center justify-between mb-4 text-sm">
            <div className="flex gap-2">
              <button
                onClick={() => setFilter(Filter.all)}
                className={classNames(
                  'button button-sm',
                  filter === Filter.all ? 'button-primary' : 'button-white'
                )}
              >
                All
              </button>
              <button
                onClick={() => setFilter(Filter.incomplete)}
                className={classNames(
                  'button button-sm',
                  filter === Filter.incomplete ? 'button-primary' : 'button-white'
                )}
              >
                Active
              </button>
              <button
                onClick={() => setFilter(Filter.completed)}
                className={classNames(
                  'button button-sm',
                  filter === Filter.completed ? 'button-primary' : 'button-white'
                )}
              >
                Completed
              </button>
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={() => toggleAll(true)}
                className="button button-neutral button-xs"
              >
                Complete All
              </button>
              <button
                onClick={() => toggleAll(false)}
                className="button button-neutral button-xs"
              >
                Clear All
              </button>
              <button
                onClick={destroyCompleted}
                className="button button-danger button-xs"
              >
                Delete Completed
              </button>
            </div>
          </div>

          <ul className="space-y-2">
            {state.todos.map((url) => (
              <Todo key={url} url={url} onDestroy={destroy} filter={filter} />
            ))}
          </ul>

          <div className="mt-4 text-center text-sm text-gray-500">
            {todoCount} {pluralize('todo', todoCount)} total
          </div>
        </>
      )}

      {todoCount === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg mb-4">
            No todos yet. Add one above to get started!
          </p>
          <p className="text-gray-400 text-sm">
            This is a collaborative todo list. Changes are synced in real-time across all connected devices.
          </p>
        </div>
      )}
    </div>
  )
}