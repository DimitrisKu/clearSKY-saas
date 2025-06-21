import React from 'react';
import { useLocation } from 'react-router-dom';

export default function AppBar({ role }) {
  const location = useLocation();

  return (
    <header className="bg-blue-200 text-blue-900 px-8 py-4 flex justify-between items-center shadow-md">
      <div className="flex items-center space-x-3">
        <img
          src="/logo.png" // Optional logo path
          alt="clearSKY"
          className="h-8 w-8"
        />
        <h1 className="text-2xl font-bold tracking-wide">clearSKY</h1>
      </div>

      <div className="text-right text-sm">
        <div className="font-medium">
          {role ? `Logged in as ${role}` : "Login"}
        </div>
        {role && (
          <div className="text-gray-700 text-xs">
            Path: <span className="italic">{location.pathname}</span>
          </div>
        )}
      </div>
    </header>
  );
}
