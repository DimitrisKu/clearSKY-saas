interface User {
  username: string;
  role: string;
  id?: string;
}

const Dashboard = () => {
  const user: User = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="max-w-2xl mx-auto mt-8">
      <h1 className="text-3xl font-bold mb-4">Welcome, {user.username}!</h1>

      <div className="bg-white shadow rounded p-6 mb-6">
        <h2 className="text-xl font-semibold mb-2">Your Info</h2>
        <p><strong>Username:</strong> {user.username}</p>
        <p><strong>Role:</strong> {user.role}</p>
        {user.role === "student" && (
          <p><strong>ID:</strong> {user.id}</p>
        )}
      </div>

      <div className="bg-white shadow rounded p-6">
        <h2 className="text-xl font-semibold mb-2">About the App</h2>
        <p>
          This platform allows users to manage grades, reviews, and user-related data 
          through a microservices architecture. It’s built with React, Node.js, and Docker.
        </p>
      </div>
    </div>
  );
};

export default Dashboard;
