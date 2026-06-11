import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { SocketProvider } from "./contexts/SocketContext";

import MainLayout from "./components/layout/MainLayout";
import Landing from "./pages/Landing";
import Connexion from "./pages/auth/Connexion";
import Inscription from "./pages/auth/Inscription";
import Dashboard from "./pages/Dashboard";
import ListeIncidents from "./pages/incidents/ListeIncidents";
import DetailIncident from "./pages/incidents/DetailIncident";
import NouveauSignalement from "./pages/incidents/NouveauSignalement";
import ModifierIncident from "./pages/incidents/ModifierIncident";
import CarteIncidents from "./pages/incidents/CarteIncidents";
import Profil from "./pages/Profil";
import Notifications from "./pages/Notifications";
import NotFound from "./pages/NotFound";
import GestionUtilisateurs from "./pages/admin/GestionUtilisateurs";
import DetailUtilisateur from "./pages/admin/DetailUtilisateur";
import GestionCategories from "./pages/admin/GestionCategories";
import Statistiques from "./pages/admin/Statistiques";
import Rapports from "./pages/admin/Rapports";
import MesMissions from "./pages/agent/MesMissions";

const RouteProtegee = ({ children, roles }) => {
  const { estConnecte, utilisateur, chargement } = useAuth();
  if (chargement)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-500 text-sm">Chargement...</p>
        </div>
      </div>
    );
  if (!estConnecte) return <Navigate to="/connexion" replace />;
  if (roles && !roles.includes(utilisateur?.role))
    return <Navigate to="/dashboard" replace />;
  return children;
};

const AppRoutes = () => {
  const { estConnecte } = useAuth();
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route
        path="/connexion"
        element={estConnecte ? <Navigate to="/dashboard" /> : <Connexion />}
      />
      <Route
        path="/inscription"
        element={estConnecte ? <Navigate to="/dashboard" /> : <Inscription />}
      />

      {/* Protégées */}
      <Route
        path="/"
        element={
          <RouteProtegee>
            <MainLayout />
          </RouteProtegee>
        }
      >
        <Route path="dashboard" element={<Dashboard />} />

        {/* Incidents */}
        <Route path="incidents" element={<ListeIncidents />} />
        <Route path="incidents/:id" element={<DetailIncident />} />
        <Route path="incidents/:id/modifier" element={<ModifierIncident />} />
        <Route path="carte" element={<CarteIncidents />} />
        <Route
          path="signaler"
          element={
            <RouteProtegee roles={["citoyen", "service", "admin"]}>
              <NouveauSignalement />
            </RouteProtegee>
          }
        />

        {/* Profil & Notifications */}
        <Route path="profil" element={<Profil />} />
        <Route path="notifications" element={<Notifications />} />

        {/* Agent */}
        <Route
          path="missions"
          element={
            <RouteProtegee roles={["agent"]}>
              <MesMissions />
            </RouteProtegee>
          }
        />

        {/* Service + Admin */}
        <Route
          path="statistiques"
          element={
            <RouteProtegee roles={["admin", "service"]}>
              <Statistiques />
            </RouteProtegee>
          }
        />
        <Route
          path="rapports"
          element={
            <RouteProtegee roles={["admin", "service"]}>
              <Rapports />
            </RouteProtegee>
          }
        />

        {/* Admin uniquement */}
        <Route
          path="utilisateurs"
          element={
            <RouteProtegee roles={["admin"]}>
              <GestionUtilisateurs />
            </RouteProtegee>
          }
        />
        <Route
          path="utilisateurs/:id"
          element={
            <RouteProtegee roles={["admin"]}>
              <DetailUtilisateur />
            </RouteProtegee>
          }
        />
        <Route
          path="categories"
          element={
            <RouteProtegee roles={["admin"]}>
              <GestionCategories />
            </RouteProtegee>
          }
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <SocketProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#fff",
                color: "#1a202c",
                boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)",
                borderRadius: "12px",
                border: "1px solid #e2e8f0",
              },
              success: { iconTheme: { primary: "#48BB78", secondary: "#fff" } },
              error: { iconTheme: { primary: "#FC8181", secondary: "#fff" } },
            }}
          />
        </SocketProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
