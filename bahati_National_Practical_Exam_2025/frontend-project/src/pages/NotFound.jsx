import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="min-h-screen bg-surface-50 flex items-center justify-center px-4">
    <div className="text-center">
      <h1 className="text-6xl font-bold text-surface-300 mb-4">404</h1>
      <h2 className="text-xl font-semibold text-surface-900 mb-2">Page Not Found</h2>
      <p className="text-surface-500 mb-6">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary">Go to Dashboard</Link>
    </div>
  </div>
);

export default NotFound;
