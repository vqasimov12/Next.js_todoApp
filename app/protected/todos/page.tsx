'use client'
import Link from 'next/link'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

type Todo = {
    id: string
    title: string
    description?: string
    created_at?: string
    isCompleted?: boolean
}

export default function TodosPage() {
    const supabase = createClient()
    const [todos, setTodos] = useState<Todo[]>([])
    const [loadingIds, setLoadingIds] = useState<Record<string, boolean>>({})

    useEffect(() => {
        let mounted = true
            ; (async () => {
                const { data, error } = await supabase.from('todos').select('*')
                if (error) console.error(error)
                if (mounted) setTodos((data as Todo[]) ?? [])
            })()
        return () => {
            mounted = false
        }
    }, [])

    function setLoading(id: string, v: boolean) {
        setLoadingIds((s) => ({ ...s, [id]: v }))
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Delete this todo?')) return
        try {
            setLoading(id, true)
            const { error } = await supabase.from('todos').delete().eq('id', id)
            if (error) throw error
            setTodos((prev) => prev.filter((t) => t.id !== id))
        } catch (e) {
            console.error('Delete failed', e)
            alert('Could not delete todo')
        } finally {
            setLoading(id, false)
        }
    }

    const toggleCompleted = async (id: string) => {
        const todo = todos.find((t) => t.id === id)
        if (!todo) return
        try {
            setLoading(id, true)
            const { data, error } = await supabase
                .from('todos')
                .update({ isCompleted: !todo.isCompleted })
                .eq('id', id)
                .select()
                .single()
            if (error) throw error
            setTodos((prev) => prev.map((t) => (t.id === id ? (data as Todo) : t)))
        } catch (e) {
            console.error('Toggle failed', e)
            alert('Could not toggle todo')
        } finally {
            setLoading(id, false)
        }
    }

    const formatDate = (dateStr?: string) => {
        if (!dateStr) return ''
        const date = new Date(dateStr)
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString()
    }

    const BUTTON_SIZE = 'w-20 h-10'

    return (
        <div className="p-6 max-w-xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-center text-gray-800">My Todos</h1>

            <div className="flex justify-center mb-6">
                <button
                    className="flex justify-center items-center gap-2 w-28 h-12 cursor-pointer rounded-md shadow-2xl text-white font-semibold 
                 bg-gradient-to-r from-[#14b8a6] via-[#059669] to-[#047857] 
                 hover:shadow-xl hover:shadow-green-500 hover:scale-105 duration-300 
                 hover:from-[#047857] hover:to-[#14b8a6]"
                    onClick={() => window.location.href = `/protected/todos/add`}
                >
                    <svg className="w-5 fill-white" viewBox="0 0 15 15">
                        <svg
                            className="w-6 h-6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            viewBox="0 0 24 24"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z"
                                strokeLinejoin="round"
                                strokeLinecap="round"
                            ></path>
                        </svg>
                    </svg>
                    Add Todo
                </button>

            </div>

            {todos.length === 0 ? (
                <div className="text-center text-gray-500 mt-10">No todos yet.</div>
            ) : (
                <div className="space-y-5">
                    {todos.map((todo) => (
                        <div
                            key={todo.id}
                            className="bg-white shadow-lg rounded-xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center transition-shadow hover:shadow-2xl"
                        >
                            <div className="flex-1 mb-4 md:mb-0">
                                <h2 className={`text-xl font-semibold ${todo.isCompleted ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                                    {todo.title}
                                </h2>
                                {todo.description && <p className="text-gray-600 mt-1">{todo.description}</p>}
                                {todo.created_at && (
                                    <p className="text-sm text-gray-400 mt-1">
                                        Created: {formatDate(todo.created_at)}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-2">

                                <button
                                    onClick={() => window.location.href = `/protected/todos/edit?id=${todo.id}`}
                                    className={`inline-flex items-center justify-center p-1  bg-yellow-500 text-[14px] hover:bg-yellow-600 
                                               text-white text-sm font-medium rounded-md hover:-translate-y-1 hover:scale-110 
                                               active:scale-95 transition-all duration-200 ${BUTTON_SIZE}`}
                                >
                                    <svg
                                        className="h-4 w-4 mr-1 self-center items-center"
                                        fill="none"
                                        stroke="currentColor"
                                        xmlns="http://www.w3.org/2000/svg"
                                        viewBox="0 0 16 16"
                                    >
                                        <path
                                            d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"
                                            strokeWidth="1"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        ></path>
                                    </svg>
                                    Edit
                                </button>


                                <button
                                    className={`flex justify-center items-center  cursor-pointer rounded-md shadow-2xl text-white font-semibold
                                               bg-gradient-to-r from-[#fb7185] via-[#e11d48] to-[#be123c] text-[14px]
                                               hover:shadow-xl hover:shadow-red-500 hover:scale-105 duration-300 hover:from-[#be123c] hover:to-[#fb7185] ${BUTTON_SIZE}`}
                                    onClick={() => handleDelete(todo.id)}
                                    disabled={!!loadingIds[todo.id]}
                                >
                                    <svg
                                        className="w-6 h-6"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                            strokeLinejoin="round"
                                            strokeLinecap="round"
                                        ></path>
                                    </svg>
                                    Delete
                                </button>

                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={todo.isCompleted || false}
                                        onChange={() => toggleCompleted(todo.id)}
                                        disabled={!!loadingIds[todo.id]}
                                    />
                                    <div
                                        className={`group peer ring-0 bg-rose-400 rounded-full outline-none duration-300
      after:duration-300 w-20 h-10 shadow-md peer-checked:bg-emerald-500
      peer-focus:outline-none
      after:content-['✖️'] after:rounded-full after:absolute after:bg-gray-50
      after:outline-none after:h-8 after:w-8 after:top-1 after:left-1
      after:-rotate-180 after:flex after:justify-center after:items-center
      peer-checked:after:translate-x-10 peer-checked:after:content-['✔️']
      peer-hover:after:scale-95 peer-checked:after:rotate-0`}
                                    ></div>
                                </label>


                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}
