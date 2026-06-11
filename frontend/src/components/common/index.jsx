// ─── Spinner.jsx ─────────────────────────────────────────────────────────────
export function Spinner({ size = "md", className = "" }) {
  const sizes = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };
  return (
    <div
      className={`${sizes[size]} border-primary-500 border-t-transparent rounded-full animate-spin ${className}`}
    />
  );
}

export function SpinnerPage() {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <Spinner size="lg" />
      <p className="text-gray-400 text-sm">Chargement...</p>
    </div>
  );
}

// ─── Badge.jsx ────────────────────────────────────────────────────────────────
export function BadgeStatut({ statut }) {
  const MAP = {
    en_attente: { cls: "badge-waiting", label: "En attente" },
    en_cours: { cls: "badge-progress", label: "En cours" },
    resolu: { cls: "badge-resolved", label: "Résolu" },
    rejete: { cls: "badge-rejected", label: "Rejeté" },
  };
  const s = MAP[statut] || {
    cls: "badge bg-gray-100 text-gray-600",
    label: statut,
  };
  return <span className={s.cls}>{s.label}</span>;
}

export function BadgeRole({ role }) {
  const MAP = {
    citoyen: "bg-blue-100 text-blue-700",
    agent: "bg-orange-100 text-orange-700",
    service: "bg-purple-100 text-purple-700",
    admin: "bg-red-100 text-red-700",
  };
  const LABELS = {
    citoyen: "Citoyen",
    agent: "Agent",
    service: "Service",
    admin: "Admin",
  };
  return (
    <span className={`badge ${MAP[role] || "bg-gray-100 text-gray-600"}`}>
      {LABELS[role] || role}
    </span>
  );
}

// ─── EmptyState.jsx ───────────────────────────────────────────────────────────
export function EmptyState({ icon: Icon, titre, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-4">
        <Icon size={28} className="text-gray-400" />
      </div>
      <h3 className="font-semibold text-gray-700 mb-1">{titre}</h3>
      {description && (
        <p className="text-sm text-gray-400 max-w-xs">{description}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// ─── ConfirmModal.jsx ─────────────────────────────────────────────────────────
import { X, AlertTriangle } from "lucide-react";

export function ConfirmModal({
  titre,
  message,
  onConfirm,
  onCancel,
  danger = true,
}) {
  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm animate-slide-up">
        <div className="p-6">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4
            ${danger ? "bg-red-100" : "bg-amber-100"}`}
          >
            <AlertTriangle
              size={22}
              className={danger ? "text-red-600" : "text-amber-600"}
            />
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">{titre}</h3>
          <p className="text-sm text-gray-500">{message}</p>
        </div>
        <div className="flex gap-3 px-6 pb-6">
          <button onClick={onCancel} className="btn-secondary flex-1">
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className={`flex-1 justify-center ${danger ? "btn-danger" : "btn-primary"}`}
          >
            Confirmer
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── PageHeader.jsx ───────────────────────────────────────────────────────────
export function PageHeader({ titre, description, actions }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{titre}</h1>
        {description && (
          <p className="text-gray-500 text-sm mt-1">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>
      )}
    </div>
  );
}
