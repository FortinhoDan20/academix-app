
import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { changePassword } from "../../features/auth/authSlice";

const ChangePassword = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    changingPassword,
    changePasswordError,
  } = useSelector((state) => state.auth);

  const [formValue, setFormValue] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [validationError, setValidationError] = useState("");

  // Gestion des champs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormValue((prev) => ({
      ...prev,
      [name]: value,
    }));

    setValidationError("");
  };

  // Afficher / masquer un mot de passe
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    setValidationError("");

    if (
      !formValue.currentPassword ||
      !formValue.newPassword ||
      !formValue.confirmPassword
    ) {
      setValidationError(
        "Veuillez remplir tous les champs."
      );
      return;
    }

    if (formValue.newPassword !== formValue.confirmPassword) {
      setValidationError(
        "Les nouveaux mots de passe ne correspondent pas."
      );
      return;
    }

    if (formValue.currentPassword === formValue.newPassword) {
      setValidationError(
        "Le nouveau mot de passe doit être différent de l'ancien."
      );
      return;
    }

    try {
      await dispatch(
        changePassword({
          formValue: {
            currentPassword: formValue.currentPassword,
            newPassword: formValue.newPassword,
          },
          navigate,
        })
      ).unwrap();

    } catch (error) {
      // L'erreur est affichée depuis Redux.
    }
  };

  // Champ de mot de passe réutilisable
  const renderPasswordField = (
    label,
    name,
    field,
    placeholder
  ) => (
    <div>
      <label
        htmlFor={name}
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          type={showPasswords[field] ? "text" : "password"}
          name={name}
          value={formValue[name]}
          onChange={handleChange}
          placeholder={placeholder}
          autoComplete="new-password"
          disabled={changingPassword}
          className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 pr-24 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-100"
        />

        <button
          type="button"
          onClick={() => togglePassword(field)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          {showPasswords[field] ? "Masquer" : "Afficher"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-10">

      <div className="w-full max-w-lg">

        {/* HEADER */}
        <div className="text-center mb-8">

          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="30"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <path d="M12 15v3" />
            </svg>
          </div>

          <h1 className="text-2xl font-bold text-gray-900">
            Changement de mot de passe
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Modifiez votre mot de passe pour sécuriser
            votre compte Academix ERP.
          </p>

        </div>

        {/* FORMULAIRE */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

          <form onSubmit={handleSubmit} className="space-y-5">

            {renderPasswordField(
              "Mot de passe actuel",
              "currentPassword",
              "current",
              "Saisissez votre mot de passe actuel"
            )}

            {renderPasswordField(
              "Nouveau mot de passe",
              "newPassword",
              "new",
              "Saisissez votre nouveau mot de passe"
            )}

            {renderPasswordField(
              "Confirmer le nouveau mot de passe",
              "confirmPassword",
              "confirm",
              "Confirmez votre nouveau mot de passe"
            )}

            {/* ERREURS */}
            {(validationError || changePasswordError) && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {validationError || changePasswordError}
              </div>
            )}

            {/* INFORMATION */}
            <div className="rounded-xl bg-blue-50 p-4 text-sm text-blue-800">
              <p className="font-semibold mb-1">
                Important
              </p>

              <p>
                Après le changement de mot de passe,
                vous devrez vous reconnecter à Academix ERP.
              </p>
            </div>

            {/* BOUTON */}
            <button
              type="submit"
              disabled={changingPassword}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {changingPassword ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Modification en cours...
                </>
              ) : (
                "Modifier mon mot de passe"
              )}
            </button>

          </form>

        </div>

        <p className="mt-6 text-center text-xs text-gray-400">
          Academix ERP — Sécurité de votre compte
        </p>

      </div>

    </div>
  );
};

export default ChangePassword;
