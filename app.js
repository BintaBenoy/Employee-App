// Add these lines at the very top of your app.js file
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config(); // Assuming you'll use a .env file for the URI

const app = express();


// Middleware setup
app.use(express.json()); // To parse JSON payloads from requests
app.use(cors()); // To allow cross-origin requests
// Also parse URL-encoded bodies (forms) in case the frontend submits form data
app.use(express.urlencoded({ extended: true }));

// Lightweight request logger to help debug submit/edit/delete actions from the frontend
app.use((req, res, next) => {
    console.log(new Date().toISOString(), req.method, req.originalUrl);
    if (['POST', 'PUT', 'DELETE'].includes(req.method)) {
        console.log('  Body:', req.body);
    }
    next();
});
// Task1: initiate app and run server at 3000

const path=require('path');
app.use(express.static(path.join(__dirname+'/dist/FrontEnd')));
// Task2: create mongoDB connection
// Use MONGODB_URI from environment if provided; otherwise fall back to a local MongoDB URI.
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/employeeDB';

mongoose.connect(MONGODB_URI)
    .then(() => console.log(`MongoDB connected to: ${MONGODB_URI}`))
    .catch(err => console.error('MongoDB connection error:', err));
// --- Mongoose Schema and Model Definition ---

// Define the Employee Schema
const employeeSchema = new mongoose.Schema({
    name: { type: String, required: true },
    location: { type: String, required: true },
    position: { type: String, required: true },
    salary: { type: Number, required: true }
});

// Create the Mongoose Model
const Employee = mongoose.model('Employee', employeeSchema);
//Task 2 : write api with error handling and appropriate api mentioned in the TODO below







//TODO: get data from db  using api '/api/employeelist'
app.get('/api/employeelist', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving employees', error: error.message });
    }
});



//TODO: get single data from db  using api '/api/employeelist/:id'
app.get('/api/employeelist/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        res.status(200).json(employee);
    } catch (error) {
        // This handles errors like invalid MongoDB ID format
        res.status(500).json({ message: 'Error retrieving single employee', error: error.message });
    }
});




//TODO: send data from db using api '/api/employeelist'
//Request body format:{name:'',location:'',position:'',salary:''}
app.post('/api/employeelist', async (req, res) => {
    try {
        const newEmployee = new Employee(req.body);
        const savedEmployee = await newEmployee.save();
        res.status(201).json(savedEmployee); // 201 Created
    } catch (error) {
        // 400 Bad Request for validation errors (e.g., missing required fields)
        res.status(400).json({ message: 'Error adding new employee', error: error.message });
    }
});





//TODO: delete a employee data from db by using api '/api/employeelist/:id'
app.delete('/api/employeelist/:id', async (req, res) => {
    try {
        const result = await Employee.findByIdAndDelete(req.params.id);
        if (!result) {
            return res.status(404).json({ message: 'Employee not found for deletion' });
        }
        res.status(200).json({ message: 'Employee successfully deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting employee', error: error.message });
    }
});




//TODO: Update  a employee data from db by using api '/api/employeelist'
//Request body format:{name:'',location:'',position:'',salary:''}
app.put('/api/employeelist', async (req, res) => {
    try {
        // Assuming the request body includes the MongoDB ID as _id for the update
        const { _id, name, location, position, salary } = req.body;
        
        const updatedEmployee = await Employee.findByIdAndUpdate(
            _id,
            { name, location, position, salary },
            { new: true, runValidators: true } // {new: true} returns the updated document
        );

        if (!updatedEmployee) {
            return res.status(404).json({ message: 'Employee not found for update' });
        }
        res.status(200).json(updatedEmployee);
    } catch (error) {
        // This often handles validation errors for the update data
        res.status(400).json({ message: 'Error updating employee', error: error.message });
    }
});

// Duplicate routes without the `/api` prefix for compatibility with the built frontend
app.get('/employeelist', async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving employees', error: error.message });
    }
});

app.get('/employeelist/:id', async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);
        if (!employee) return res.status(404).json({ message: 'Employee not found' });
        res.status(200).json(employee);
    } catch (error) {
        res.status(500).json({ message: 'Error retrieving single employee', error: error.message });
    }
});

app.post('/employeelist', async (req, res) => {
    try {
        const newEmployee = new Employee(req.body);
        const savedEmployee = await newEmployee.save();
        res.status(201).json(savedEmployee);
    } catch (error) {
        res.status(400).json({ message: 'Error adding new employee', error: error.message });
    }
});

app.delete('/employeelist/:id', async (req, res) => {
    try {
        const result = await Employee.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ message: 'Employee not found for deletion' });
        res.status(200).json({ message: 'Employee successfully deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Error deleting employee', error: error.message });
    }
});

app.put('/employeelist', async (req, res) => {
    try {
        const { _id, name, location, position, salary } = req.body;
        const updatedEmployee = await Employee.findByIdAndUpdate(
            _id,
            { name, location, position, salary },
            { new: true, runValidators: true }
        );
        if (!updatedEmployee) return res.status(404).json({ message: 'Employee not found for update' });
        res.status(200).json(updatedEmployee);
    } catch (error) {
        res.status(400).json({ message: 'Error updating employee', error: error.message });
    }
});

//! dont delete this code. it connects the front end file.
// Use '*' (not '/*') to avoid path-to-regexp parameter parsing errors in newer versions
// Use a RegExp route to serve the frontend for any GET request not handled by the API.
app.get(/.*/, function (req, res) { 
    // Serve the frontend index for any non-API route.
    // Use a proper wildcard and path.join arguments to avoid path-to-regexp errors.
    res.sendFile(path.join(__dirname, 'dist', 'FrontEnd', 'index.html'));
});
// Start the server (Task 1 completion)
// Ensure PORT is defined
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Open your app at http://localhost:${PORT}`);
});


