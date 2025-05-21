import React, { useState } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const handleLogin = async () => {
    try {
      console.log(username, password);
      await api.post('/login', { username, password });
      navigate('/dashboard'); // Redirect μετά το login
    } catch (err) {
      setError('Λάθος στοιχεία ή αποτυχία σύνδεσης');
    }
  };

  return (
    <div className="flex flex-col items-center p-4">
      <input
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        className="border p-2 my-2"
        placeholder="Username"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 my-2"
        placeholder="Password"
      />
      <button onClick={handleLogin} className="bg-blue-500 text-white px-4 py-2 rounded">
        Σύνδεση
      </button>
      {error && <p className="text-red-500">{error}</p>}
    </div>
  );
}