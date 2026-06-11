import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import toast from "react-hot-toast";
import { Bell } from "lucide-react";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { utilisateur, estConnecte } = useAuth();
  const socketRef = useRef(null);
  const [connecte, setConnecte] = useState(false);

  useEffect(() => {
    if (!estConnecte) return;

    const token = localStorage.getItem("token");
    const socket = io(
      process.env.REACT_APP_SOCKET_URL || "http://localhost:5000",
      {
        auth: { token },
        transports: ["websocket", "polling"],
      },
    );

    socket.on("connect", () => {
      setConnecte(true);
      console.log("🔌 Socket connecté");
    });

    socket.on("disconnect", () => {
      setConnecte(false);
    });

    // Écouter les nouvelles notifications
    socket.on("nouvelle_notification", (notif) => {
      toast.custom(
        (t) => (
          <div
            className={`${t.visible ? "animate-fade-in" : "opacity-0"} 
          flex items-center gap-3 bg-white shadow-lg rounded-xl p-4 border border-blue-100 max-w-sm`}
          >
            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
              <Bell size={16} className="text-primary-600" />
            </div>
            <div>
              <p className="font-medium text-sm text-gray-800">{notif.titre}</p>
              <p className="text-xs text-gray-500">{notif.message}</p>
            </div>
          </div>
        ),
        { duration: 4000 },
      );
    });

    socket.on("nouvel_incident", () => {
      if (["admin", "service"].includes(utilisateur?.role)) {
        toast("Nouveau signalement reçu", { icon: "📍", duration: 3000 });
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [estConnecte, utilisateur]);

  return (
    <SocketContext.Provider value={{ socket: socketRef.current, connecte }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
