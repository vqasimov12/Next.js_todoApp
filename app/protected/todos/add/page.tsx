'use client'

import { createClient } from '@/lib/supabase/client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function AddTodoPage() {
    const [formData, setFormData] = useState({ title: '', description: '' })
    const supabase = createClient()
    const router = useRouter()

    const saveTodos = async () => {
        try {
            const { data, error } = await supabase.from('todos').insert([formData])
            if (error) throw error
            alert('Todo added successfully!')
            router.push('/protected/todos') // Navigate back to todos list
        } catch (error) {
            console.error('Error saving todo:', error)
            alert('Could not add todo')
        }
    }

    return (
        <div className="p-4 max-w-md mx-auto">
            <h1 className="text-2xl font-bold mb-4">Add Todo</h1>
            <form
                onSubmit={(e) => {
                    e.preventDefault()
                    saveTodos()
                }}
                className="flex flex-col gap-4"
            >
                <input
                    type="text"
                    placeholder="Title"
                    className="border p-2 rounded"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                />
                <textarea
                    placeholder="Description"
                    className="border p-2 rounded"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
                <button type="submit" className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded">
                    Add Todo
                </button>
            </form>
        </div>
    )
}
