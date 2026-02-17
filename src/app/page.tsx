"use client";

import { useState, useEffect } from "react";
import { Check, Plus, RotateCcw, Trophy } from "lucide-react";

interface Task {
  id: string;
  text: string;
  completed: boolean;
}

interface DayData {
  date: string;
  tasks: Task[];
}

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState("");
  const [history, setHistory] = useState<DayData[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");

  const getToday = () => new Date().toISOString().split("T")[0];

  useEffect(() => {
    const saved = localStorage.getItem("daily3-tasks");
    const savedHistory = localStorage.getItem("daily3-history");
    
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.date === getToday()) {
        setTasks(parsed.tasks);
      } else {
        // New day - archive yesterday
        if (parsed.tasks.length > 0) {
          const newHistory = [...(savedHistory ? JSON.parse(savedHistory) : []), parsed];
          setHistory(newHistory.slice(-7));
          localStorage.setItem("daily3-history", JSON.stringify(newHistory.slice(-7)));
        }
        setTasks([]);
      }
    }
    
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  useEffect(() => {
    if (tasks.length > 0) {
      localStorage.setItem("daily3-tasks", JSON.stringify({ date: getToday(), tasks }));
    }
  }, [tasks]);

  const addTask = () => {
    if (!newTask.trim() || tasks.length >= 3) return;
    const task: Task = {
      id: Date.now().toString(),
      text: newTask,
      completed: false,
    };
    setTasks([...tasks, task]);
    setNewTask("");
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => 
      t.id === id ? { ...t, completed: !t.completed } : t
    ));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const startEdit = (task: Task) => {
    setEditingId(task.id);
    setEditText(task.text);
  };

  const saveEdit = () => {
    if (!editText.trim()) return;
    setTasks(tasks.map(t => 
      t.id === editingId ? { ...t, text: editText } : t
    ));
    setEditingId(null);
    setEditText("");
  };

  const resetDay = () => {
    const newHistory = [...history, { date: getToday(), tasks }];
    setHistory(newHistory.slice(-7));
    localStorage.setItem("daily3-history", JSON.stringify(newHistory.slice(-7)));
    setTasks([]);
    localStorage.removeItem("daily3-tasks");
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const allDone = tasks.length === 3 && completedCount === 3;

  return (
    <main className="min-h-screen p-6 md:p-12">
      <div className="max-w-2xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl font-bold mb-2">Daily 3</h1>
          <p className="text-slate-400">Focus on just 3 things</p>
        </header>

        {allDone && (
          <div className="bg-amber-500/20 border border-amber-500 rounded-xl p-6 mb-8 flex items-center gap-4">
            <Trophy size={32} className="text-amber-400" />
            <div>
              <p className="font-bold text-amber-400">All done!</p>
              <p className="text-sm text-slate-300">You completed all 3 tasks today</p>
            </div>
          </div>
        )}

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Today's Tasks</h2>
            <span className="text-sm text-slate-400">{completedCount}/3</span>
          </div>

          <div className="space-y-3 mb-4">
            {tasks.map((task, index) => (
              <div
                key={task.id}
                className={`flex items-center gap-3 p-4 rounded-lg border ${
                  task.completed
                    ? "bg-emerald-500/10 border-emerald-500/30"
                    : "bg-slate-900 border-slate-700"
                }`}
              >
                <span className="text-slate-500 font-mono text-sm w-6">{index + 1}.</span>
                
                {editingId === task.id ? (
                  <input
                    type="text"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    onBlur={saveEdit}
                    onKeyDown={(e) => e.key === "Enter" && saveEdit()}
                    className="flex-1 bg-transparent border-b border-slate-500 focus:outline-none"
                    autoFocus
                  />
                ) : (
                  <span
                    className={`flex-1 cursor-pointer ${
                      task.completed ? "line-through text-slate-500" : ""
                    }`}
                    onClick={() => startEdit(task)}
                  >
                    {task.text}
                  </span>
                )}
                
                <button
                  onClick={() => toggleTask(task.id)}
                  className={`p-2 rounded-lg transition-colors ${
                    task.completed
                      ? "bg-emerald-500 text-slate-900"
                      : "bg-slate-700 hover:bg-slate-600"
                  }`}
                >
                  <Check size={18} />
                </button>
                
                <button
                  onClick={() => deleteTask(task.id)}
                  className="p-2 hover:bg-red-500/20 text-red-400 rounded-lg"
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          {tasks.length < 3 && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTask()}
                placeholder="Add a task..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={addTask}
                disabled={tasks.length >= 3}
                className="bg-cyan-500 hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed text-slate-900 font-semibold px-6 rounded-lg"
              >
                <Plus size={20} />
              </button>
            </div>
          )}

          {tasks.length > 0 && (
            <button
              onClick={resetDay}
              className="mt-4 text-sm text-slate-500 hover:text-slate-300 flex items-center gap-2"
            >
              <RotateCcw size={14} />
              Start fresh
            </button>
          )}
        </div>

        {history.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Recent Days</h2>
            <div className="space-y-2">
              {history.slice().reverse().map((day) => {
                const done = day.tasks.filter(t => t.completed).length;
                return (
                  <div
                    key={day.date}
                    className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 flex justify-between items-center"
                  >
                    <span className="text-sm text-slate-400">
                      {new Date(day.date).toLocaleDateString("en", {
                        weekday: "short",
                        month: "short",
                        day: "numeric"
                      })}
                    </span>
                    <span className={`text-sm font-medium ${done === 3 ? "text-emerald-400" : "text-slate-500"}`}>
                      {done}/3
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
