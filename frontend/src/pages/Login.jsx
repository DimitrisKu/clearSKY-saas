export default function Login() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <h1 className="text-2xl font-bold mb-4">Σύνδεση</h1>
      <input type="text" placeholder="Username" className="border p-2 mb-2 w-full max-w-sm" />
      <input type="password" placeholder="Password" className="border p-2 mb-4 w-full max-w-sm" />
      <button className="bg-blue-600 text-white px-4 py-2 rounded">Σύνδεση</button>
    </div>
  );
}
