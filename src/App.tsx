
import React, { useEffect, useState } from 'react';
import TaskForm from './components/TaskForm';
import TaskList from './components/TaskList';
import { isTask, Task } from './interfaces/Task';

const App: React.FC = () => {

  // Citirea sarcinilor salvate in localStorage
  const getTasksFromLocalStorage = (): Task[] => {
    const storedTasks = localStorage.getItem('tasks');

    if (storedTasks) {
      try {
        const parsedTasks = JSON.parse(storedTasks);

        if (
          Array.isArray(parsedTasks) &&
          parsedTasks.every(task => isTask(task))
        ) {
          return parsedTasks;
        }
      } catch (error) {
        console.error(
          'Error parsing tasks from local storage:',
          error
        );
      }
    }

    return [];
  };

  // Starea aplicatiei
  const [tasks, setTasks] = useState<Task[]>(
    getTasksFromLocalStorage
  );

  const [filter, setFilter] = useState<string>('All');
  const [sortOrder, setSortOrder] = useState<string>('asc');

  // Salvarea automata a sarcinilor in localStorage
  useEffect(() => {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Adaugarea unei sarcini
  const handleAddTask = (newTask: Task) => {
    setTasks(prevTasks => [...prevTasks, newTask]);
  };

  // Marcarea unei sarcini ca finalizata sau nefinalizata
  const handleToggleComplete = (id: string) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    );
  };

  // Stergerea unei singure sarcini dupa ID
  const handleDeleteTasks = (id: string) => {
    setTasks(prevTasks =>
      prevTasks.filter(task => task.id !== id)
    );
  };

  // Editarea unei sarcini existente
  const handleEditTask = (updatedTask: Task) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === updatedTask.id
          ? updatedTask
          : task
      )
    );
  };

  // Filtrarea sarcinilor dupa categorie
  const filteredTasks = tasks.filter(task =>
    filter === 'All' || task.label === filter
  );

  // Sortarea sarcinilor dupa importanta
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    if (sortOrder === 'asc') {
      return a.importance.localeCompare(b.importance);
    } else {
      return b.importance.localeCompare(a.importance);
    }
  });

  return (
    <div className="app min-h-screen bg-slate-50">

      {/* Antetul aplicatiei */}
      <header className="bg-indigo-600 py-6 mb-6 shadow-sm">
        <h1 className="text-center text-2xl font-bold text-white tracking-wide">
          Daybreak Tasks
        </h1>

        <p className="text-center text-indigo-100 text-sm mt-1">
          Plan your day, one task at a time
        </p>
      </header>

      {/* Continutul principal */}
      <main className="px-4 pb-10">

        {/* Formular pentru adaugarea sarcinilor */}
        <TaskForm onAddTask={handleAddTask} />

        {/* Filtrare si sortare */}
        <div className="filter-sort mb-6 flex justify-center gap-3">

          <select
            onChange={(e) => setFilter(e.target.value)}
            value={filter}
            className="p-2 border border-slate-300 rounded-md bg-white"
          >
            <option value="All">All categories</option>
            <option value="Work">Work</option>
            <option value="Social">Social</option>
            <option value="Home">Home</option>
            <option value="Hobby">Hobby</option>
          </select>

          <select
            onChange={(e) => setSortOrder(e.target.value)}
            value={sortOrder}
            className="p-2 border border-slate-300 rounded-md bg-white"
          >
            <option value="asc">
              Priority: Low to High
            </option>
            <option value="desc">
              Priority: High to Low
            </option>
          </select>

        </div>

        {/* Lista sarcinilor */}
        <TaskList
          tasks={sortedTasks}
          onToggleComplete={handleToggleComplete}
          onDeleteTask={handleDeleteTasks}
          onEditTask={handleEditTask}
        />

      </main>
    </div>
  );
};

export default App;
