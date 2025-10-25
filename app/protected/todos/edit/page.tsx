'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useSearchParams, useRouter } from 'next/navigation'

export default function EditTodoPage() {
    const supabase = createClient()
    const searchParams = useSearchParams()
    const router = useRouter()
    const todoId = searchParams.get('id')
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        isCompleted: false,
    })

    useEffect(() => {
        if (!todoId) return
        ;(async () => {
            const { data, error } = await supabase
                .from('todos')
                .select('*')
                .eq('id', todoId)
                .single()
            if (error) console.error(error)
            if (data)
                setFormData({
                    title: data.title,
                    description: data.description ?? '',
                    isCompleted: data.isCompleted ?? false,
                })
        })()
    }, [todoId])

    const handleUpdate = async () => {
        if (!todoId) return
        try {
            const { error } = await supabase
                .from('todos')
                .update(formData)
                .eq('id', todoId)
            if (error) throw error
            alert('Todo updated successfully!')
            router.push('/protected/todos')
        } catch (error) {
            console.error('Failed to update todo', error)
            alert('Could not update todo')
        }
    }

    if (!todoId) return <div className="p-4">No todo selected.</div>

    return (
        <div className="p-4 max-w-md mx-auto">
            <h1 className="text-2xl font-bold mb-4">Edit Todo</h1>
            <div className="flex flex-col gap-4">
                <input
                    type="text"
                    placeholder="Title"
                    className="border p-2 rounded"
                    value={formData.title}
                    onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                    }
                />
                <textarea
                    placeholder="Description"
                    className="border p-2 rounded"
                    value={formData.description}
                    onChange={(e) =>
                        setFormData({ ...formData, description: e.target.value })
                    }
                />

                <label className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={formData.isCompleted}
                        onChange={(e) =>
                            setFormData({ ...formData, isCompleted: e.target.checked })
                        }
                        className="w-5 h-5"
                    />
                    <span>{formData.isCompleted ? 'Completed' : 'Incomplete'}</span>
                </label>

                <div className="flex gap-2">
                    <button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white p-2 rounded"
                        onClick={handleUpdate}
                    >
                        Update Todo
                    </button>
                    <button
                        className="bg-gray-300 hover:bg-gray-400 text-black p-2 rounded"
                        onClick={() => router.push('/protected/todos')}
                    >
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    )
}
