import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [tasks, setTasks] = useState([])
  const [newTask, setNewTask] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const API_URL = 'http://localhost:5000/api/tasks'

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await axios.get(API_URL)
      setTasks(response.data)
    } catch (error) {
      console.error('Erreur lors de la récupération des tâches:', error)
      setError('Erreur lors du chargement des tâches')
    } finally {
      setLoading(false)
    }
  }

  const handleAddTask = async () => {
    if (!newTask.trim()) {
      setError('Veuillez entrer une tâche')
      return
    }

    setError('')
    try {
      const response = await axios.post(API_URL, { title: newTask })
      setTasks([response.data, ...tasks])
      setNewTask('')
    } catch (error) {
      console.error('Erreur lors de l\'ajout de la tâche:', error)
      setError('Erreur lors de l\'ajout de la tâche')
    }
  }

  const handleToggleTask = async (taskId) => {
    try {
      const response = await axios.put(`${API_URL}/${taskId}`)
      setTasks(tasks.map(task => 
        task._id === taskId ? response.data : task
      ))
    } catch (error) {
      console.error('Erreur lors de la mise à jour de la tâche:', error)
      setError('Erreur lors de la mise à jour de la tâche')
    }
  }

  const handleDeleteTask = async (taskId) => {
    try {
      await axios.delete(`${API_URL}/${taskId}`)
      setTasks(tasks.filter(task => task._id !== taskId))
    } catch (error) {
      console.error('Erreur lors de la suppression de la tâche:', error)
      setError('Erreur lors de la suppression de la tâche')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleAddTask()
    }
  }

  return (
    <div className="app">
      <div className="container">
        <h1>Ma Liste de Tâches</h1>
        
        <div className="add-task">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Ajouter une nouvelle tâche..."
            className="task-input"
          />
          <button onClick={handleAddTask} className="add-button">
            Ajouter
          </button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="tasks-container">
          {loading ? (
            <div className="loading">Chargement des tâches...</div>
          ) : tasks.length === 0 ? (
            <div className="no-tasks">Aucune tâche à afficher</div>
          ) : (
            <ul className="tasks-list">
              {tasks.map((task) => (
                <li key={task._id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <span 
                    className="task-text"
                    onClick={() => handleToggleTask(task._id)}
                  >
                    {task.title}
                  </span>
                  <div className="task-actions">
                    <button 
                      onClick={() => handleToggleTask(task._id)}
                      className={`toggle-button ${task.completed ? 'completed' : ''}`}
                    >
                      {task.completed ? '✓' : '○'}
                    </button>
                    <button 
                      onClick={() => handleDeleteTask(task._id)}
                      className="delete-button"
                    >
                      ×
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {tasks.length > 0 && (
          <div className="stats">
            Total: {tasks.length} | 
            Terminées: {tasks.filter(task => task.completed).length} | 
            Restantes: {tasks.filter(task => !task.completed).length}
          </div>
        )}
      </div>
    </div>
  )
}

export default App