
import React, { useState } from 'react';
import TaskForm from '../components/TaskForm';
import TaskList from '../components/TaskList';
import { Task } from '../interfaces/Task';

const TaskManager: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);

    const addTask = (newTask: Task) => {
        setTasks(prevTasks => [...prevTasks, newTask]);
    };

    const completeTask = (id: string) => {
        setTasks(prevTasks =>
            prevTasks.map(task =>
                task.id === id
                    ? { ...task, completed: !task.completed }
                    : task
            )
        );
    };

    const deleteTask = (id: string) => {
        setTasks(prevTasks =>
            prevTasks.filter(task => task.id !== id)
        );
    };

    const editTask = (taskToEdit: Task) => {
        setTasks(prevTasks =>
            prevTasks.map(task =>
                task.id === taskToEdit.id
                    ? taskToEdit
                    : task
            )
        );
    };

    return (
        <div className="p-4">
            <h1 className="text-2xl font-bold mb-4">
                Daybreak Tasks
            </h1>

            <TaskForm onAddTask={addTask} />

            <div className="my-4" />

            <TaskList
                tasks={tasks}
                onToggleComplete={completeTask}
                onEditTask={editTask}
                onDeleteTask={deleteTask}
            />
        </div>
    );
};

export default TaskManager;
