
import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import Transition from "../utils/Transition";
import UserAvatar from "../images/user-avatar-32.png";

import {
  logoutUser,
  setLogout,
} from "../features/auth/authSlice";

function DropdownProfile({ align }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const trigger = useRef(null);
  const dropdown = useRef(null);

  const { user } = useSelector((state) => state.auth);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  /* ================================================= */
  /* FERMER LE MENU EN CLIQUANT À L'EXTÉRIEUR */
  /* ================================================= */

  useEffect(() => {
    const clickHandler = ({ target }) => {
      if (!dropdown.current || !trigger.current) return;

      if (
        !dropdownOpen ||
        dropdown.current.contains(target) ||
        trigger.current.contains(target)
      ) {
        return;
      }

      setDropdownOpen(false);
    };

    document.addEventListener("click", clickHandler);

    return () => {
      document.removeEventListener("click", clickHandler);
    };
  }, [dropdownOpen]);

  /* ================================================= */
  /* FERMER AVEC LA TOUCHE ÉCHAP */
  /* ================================================= */

  useEffect(() => {
    const keyHandler = (event) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    document.addEventListener("keydown", keyHandler);

    return () => {
      document.removeEventListener("keydown", keyHandler);
    };
  }, []);

  /* ================================================= */
  /* DÉCONNEXION */
  /* ================================================= */

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await dispatch(logoutUser()).unwrap();
    } catch (error) {
      console.error("Erreur de déconnexion :", error);
    } finally {
      // Fermer la session locale même si le serveur est inaccessible
      dispatch(setLogout());

      setDropdownOpen(false);
      setLoggingOut(false);

      navigate("/login", { replace: true });
    }
  };

  /* ================================================= */
  /* UTILISATEUR CONNECTÉ */
  /* ================================================= */

  const currentUser = user?.user || user;

  /* ================================================= */
  /* RENDER */
  /* ================================================= */

  return (
    <div className="relative inline-flex">

      {/* BOUTON PROFIL */}
      <button
        ref={trigger}
        type="button"
        className="inline-flex justify-center items-center group"
        aria-haspopup="true"
        aria-expanded={dropdownOpen}
        onClick={() => setDropdownOpen((prev) => !prev)}
      >
        <img
          className="w-8 h-8 rounded-full"
          src={UserAvatar}
          width="32"
          height="32"
          alt="User"
        />

        <div className="flex items-center truncate">
          <span className="truncate ml-2 text-sm font-medium text-gray-600 dark:text-gray-100 group-hover:text-gray-800 dark:group-hover:text-white">
            {currentUser?.name || "Utilisateur"}
          </span>

          <svg
            className="w-3 h-3 shrink-0 ml-1 fill-current text-gray-400 dark:text-gray-500"
            viewBox="0 0 12 12"
            aria-hidden="true"
          >
            <path d="M5.9 11.4L.5 6l1.4-1.4 4 4 4-4L11.3 6z" />
          </svg>
        </div>
      </button>

      {/* MENU PROFIL */}
      <Transition
        className={`origin-top-right z-10 absolute top-full min-w-44 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700/60 py-1.5 rounded-lg shadow-lg overflow-hidden mt-1 ${
          align === "right" ? "right-0" : "left-0"
        }`}
        show={dropdownOpen}
        enter="transition ease-out duration-200 transform"
        enterStart="opacity-0 -translate-y-2"
        enterEnd="opacity-100 translate-y-0"
        leave="transition ease-out duration-200"
        leaveStart="opacity-100"
        leaveEnd="opacity-0"
      >
        <div ref={dropdown}>

          {/* INFORMATIONS UTILISATEUR */}
          <div className="pt-0.5 pb-2 px-3 mb-1 border-b border-gray-200 dark:border-gray-700/60">

            <div className="font-medium text-gray-800 dark:text-gray-100">
              {currentUser?.name || "Utilisateur"}
            </div>

            <div className="text-xs text-gray-500 dark:text-gray-400 italic">
              {currentUser?.role || ""}
            </div>

          </div>

          <ul>

            {/* PARAMÈTRES DU COMPTE */}
            <li>
              <Link
                className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-2 px-3"
                to="/settings"
                onClick={() => setDropdownOpen(false)}
              >
                Paramètres du compte
              </Link>
            </li>

            {/* CHANGEMENT MOT DE PASSE */}
            <li>
              <Link
                className="font-medium text-sm text-violet-500 hover:text-violet-600 dark:hover:text-violet-400 flex items-center py-2 px-3"
                to="/change-password"
                onClick={() => setDropdownOpen(false)}
              >
                Changer mon mot de passe
              </Link>
            </li>

            {/* DÉCONNEXION */}
            <li>
              <button
                type="button"
                disabled={loggingOut}
                onClick={handleLogout}
                className="w-full text-left font-medium text-sm text-red-500 hover:text-red-600 flex items-center py-2 px-3 disabled:opacity-50"
              >
                {loggingOut
                  ? "Déconnexion en cours..."
                  : "Se déconnecter"}
              </button>
            </li>

          </ul>
        </div>
      </Transition>
    </div>
  );
}

export default DropdownProfile;
