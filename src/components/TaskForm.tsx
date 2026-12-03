
import React, { useState } from 'react';
import { Importance, Label, Task } from '../interfaces/Task';

interface TaskFormProps {
    onAddTask: (task: Task) => void;
}

const TaskForm: React.FC<TaskFormProps> = ({ onAddTask }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [importance, setImportance] =
        useState<Importance>('Medium');
    const [label, setLabel] = useState<Label>('Work');

    const capitalize = (text: string) => {
        return text.charAt(0).toUpperCase() + text.slice(1);
    };

    const handleSubmit = (event: React.FormEvent) => {
        event.preventDefault();

        const trimmedTitle = title.trim();

        // Nu permitem crearea sarcinilor fara titlu
        if (!trimmedTitle) {
            return;
        }

        const newTask: Task = {
            id: Math.random().toString(36).substring(2, 11),
            title: capitalize(trimmedTitle),
            description,
            importance,
            label,
            completed: false
        };

        onAddTask(newTask);

        setTitle('');
        setDescription('');
        setImportance('Medium');
        setLabel('Work');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="max-w-5xl mx-auto p-4 bg-white border border-slate-200 rounded-lg shadow-sm"
        >
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What do you need to do?"
                className="block w-full mb-3 p-2 border rounded-md"
            />

            <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add a note (optional)"
                className="block w-full mb-3 p-2 border rounded-md"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <div>
                    <label className="block mb-1">
                        Importance
                    </label>

                    <select
                        value={importance}
                        onChange={(e) =>
                            setImportance(e.target.value as Importance)
                        }
                        className="block w-full p-2 border rounded-md"
                    >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                    </select>
                </div>

                <div>
                    <label className="block mb-1">
                        Category
                    </label>

                    <select
                        value={label}
                        onChange={(e) =>
                            setLabel(e.target.value as Label)
                        }
                        className="block w-full p-2 border rounded-md"
                    >
                        <option value="Work">Work</option>
                        <option value="Social">Social</option>
                        <option value="Home">Home</option>
                        <option value="Hobby">Hobby</option>
                    </select>
                </div>
            </div>

            <button
                type="submit"
                className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-md"
            >
                Create Task
            </button>
        </form>
    );
};

export default TaskForm;
