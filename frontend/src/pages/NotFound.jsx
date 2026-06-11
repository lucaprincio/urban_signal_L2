import { Link } from "react-router-dom";
import { AlertCircle, Home, ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-900 to-primary-700 flex items-center justify-center p-4">
      <div className="text-center text-white max-w-md">
        <div className="w-24 h-24 bg-white/10 rounded-3xl flex items-center justify-center mx-auto mb-8">
          <AlertCircle size={44} className="text-white/80" />
        </div>
        <h1 className="text-8xl font-bold text-white/20 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-white mb-3">Page introuvable</h2>
        <p className="text-primary-300 mb-8">
          La page que vous recherchez n'existe pas ou a été déplacée.
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.history.back()}
            className="btn border-2 border-white/30 text-white hover:bg-white/10"
          >
            <ArrowLeft size={16} /> Retour
          </button>
          <Link
            to="/dashboard"
            className="btn bg-white text-primary-800 hover:bg-gray-50 font-semibold"
          >
            <Home size={16} /> Accueil
          </Link>
        </div>
      </div>
    </div>
  );
}
