const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Connexion à MongoDB (sans les options dépréciées)
mongoose.connect('mongodb://localhost:27017/todolist')
.then(() => console.log('MongoDB connecté'))
.catch((err) => console.error('Erreur de connexion à MongoDB:', err));

// Modèle de tâche
const taskSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true 
    },
    completed: { 
        type: Boolean, 
        default: false 
    },
}, {
    timestamps: true
});

const Task = mongoose.model('Task', taskSchema);

// Routes

// Récupérer toutes les tâches
app.get('/api/tasks', async (req, res) => {
    try {
        const tasks = await Task.find().sort({ createdAt: -1 });
        res.json(tasks);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la récupération des tâches',
            error: error.message
        });
    }
});

// Ajouter une nouvelle tâche
app.post('/api/tasks', async (req, res) => {
    try {
        const { title } = req.body;
        
        if (!title) {
            return res.status(400).json({
                message: 'Le titre de la tâche est requis'
            });
        }

        const newTask = new Task({
            title: title
        });

        const savedTask = await newTask.save();
        res.status(201).json(savedTask);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de l\'ajout de la tâche',
            error: error.message
        });
    }
});

// Marquer une tâche comme terminée/non terminée
app.put('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findById(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                message: 'Tâche non trouvée'
            });
        }

        task.completed = !task.completed;
        const updatedTask = await task.save();
        
        res.json(updatedTask);
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la mise à jour de la tâche',
            error: error.message
        });
    }
});

// Supprimer une tâche
app.delete('/api/tasks/:id', async (req, res) => {
    try {
        const task = await Task.findByIdAndDelete(req.params.id);
        
        if (!task) {
            return res.status(404).json({
                message: 'Tâche non trouvée'
            });
        }

        res.json({
            message: 'Tâche supprimée avec succès'
        });
    } catch (error) {
        res.status(500).json({
            message: 'Erreur lors de la suppression de la tâche',
            error: error.message
        });
    }
});

// Démarrer le serveur
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});