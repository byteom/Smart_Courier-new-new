import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../../components/common/Button';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center p-6">
      <div className="text-center">
        <div className="mb-4 text-[120px] font-extrabold text-neutral-100 font-space leading-none select-none">404</div>
        <h1 className="mb-2 text-2xl font-bold text-neutral-900 font-space">Page not found</h1>
        <p className="mb-8 text-neutral-500">The page you're looking for doesn't exist or has been moved.</p>
        <Link to="/"><Button variant="secondary"><ArrowLeft size={16} className="mr-2" />Back to Home</Button></Link>
      </div>
    </div>
  );
}