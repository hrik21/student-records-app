import React, { useState, useEffect } from 'react';
import Papa from 'papaparse';
import './App.css';

function App() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [subjects, setSubjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetch('/sample.csv')
      .then(response => response.text())
      .then(csvText => {
        Papa.parse(csvText, {
          header: true,
          skipEmptyLines: true,
          complete: (result) => {
            setStudents(result.data);
            
            // Extract unique subjects
            const uniqueSubjects = [...new Set(result.data.map(s => s.Major))];
            setSubjects(uniqueSubjects);
            
            setLoading(false);
          }
        });
      })
      .catch(error => {
        console.error('Error loading CSV:', error);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return <div className="loading">Loading student records...</div>;
  }

  // Filter students based on selected subject and search term
  const filteredStudents = students
    .filter(student => selectedSubject === 'All' || student.Major === selectedSubject)
    .filter(student => 
      (student.Name ?? '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.Major ?? '').toLowerCase().includes(searchTerm.toLowerCase())
    );

  return (
    <div className="App">
      <header className="header">
        <h1>Student Records</h1>
        <p>Total Students: {students.length}</p>
      </header>

      <div className="filter-section">
        <input
          type="text"
          placeholder="Search by name or major..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <label htmlFor="subject-filter">Filter by Subject:</label>
        <select 
          id="subject-filter"
          value={selectedSubject} 
          onChange={(e) => setSelectedSubject(e.target.value)}
        >
          <option value="All">All Subjects</option>
          {subjects.map((subject, index) => (
            <option key={index} value={subject}>{subject}</option>
          ))}
        </select>
        <span className="result-count">
          Showing {filteredStudents.length} of {students.length} students
        </span>
      </div>
      
      <div className="table-container">
        <table className="student-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Age</th>
              <th>Grade</th>
              <th>Major</th>
              <th>GPA</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.map((student, index) => (
              <tr key={index}>
                <td>{student.ID}</td>
                <td>{student.Name}</td>
                <td>{student.Age}</td>
                <td>{student.Grade}</td>
                <td>{student.Major}</td>
                <td>{student.GPA}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;