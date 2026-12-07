import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getRegisterRecu } from "../../features/payment/paymentSlice";

const Receipt = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { id } = useParams();

  // Récupération des données depuis Redux
  const { loading, paymentDetails, error } = useSelector(
    (state) => state.payment,
  );

  const detailsRecu = paymentDetails;

  useEffect(() => {
    if (id) {
      dispatch(getRegisterRecu(id));
    }
  }, [dispatch, id]);

  // Formatage du montant
  const formatAmount = (amount) => Number(amount || 0).toLocaleString("fr-FR");

  // Formatage de la date
  const formatDate = (date) => {
    if (!date) return "Non renseignée";

    return new Date(date).toLocaleDateString("fr-FR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Type de frais
  const getFeeType = (feeType) => {
    switch (feeType) {
      case "REGISTRATION":
        return "Frais d'inscription";
      case "TUITION":
        return "Frais scolaires";
      default:
        return feeType || "Non renseigné";
    }
  };

  // Mode de paiement
  const getPaymentMode = (mode) => {
    switch (mode) {
      case "CASH":
        return "Paiement comptant";
      case "MONTHLY":
        return "Paiement mensuel";
      case "INSTALLMENT":
        return "Paiement par tranche";
      default:
        return "Non renseigné";
    }
  };

  // Impression du reçu et retour automatique
  const handlePrint = () => {
    const returnPath =
      detailsRecu.feeType === "REGISTRATION"
        ? "/register-nofeepaid"
        : "/caisse";

    const handleAfterPrint = () => {
      window.removeEventListener("afterprint", handleAfterPrint);
      navigate(returnPath);
    };

    window.addEventListener("afterprint", handleAfterPrint, {
      once: true,
    });

    window.print();
  };

  // État de chargement
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-lg font-semibold">Chargement du reçu...</p>
      </div>
    );
  }

  // Gestion des erreurs
  if (error) {
    return (
      <div className="p-6 text-center text-red-600">
        <p>Erreur lors du chargement du reçu.</p>
        <p>{error}</p>
      </div>
    );
  }

  // Vérification de l'existence du paiement
  if (!detailsRecu) {
    return (
      <div className="p-6 text-center">
        <p className="font-semibold">Aucun reçu trouvé.</p>
      </div>
    );
  }

  // URL de vérification du reçu
  const qrValue = `https://academix-app-673b.onrender.com/verify-receipt/${detailsRecu._id}`;

  // Informations de l'élève
  const student = detailsRecu.registerId?.studentId;
  const classGroup = detailsRecu.registerId?.classGroupId;
  const school = detailsRecu.schoolId;

  const studentName = [student?.nom, student?.postnom, student?.prenom]
    .filter(Boolean)
    .join(" ");

  // Informations de la classe
  const classDetails = [
    classGroup?.name,
    classGroup?.cycleId?.name,
    classGroup?.sectionId?.name,
    classGroup?.optionId?.name,
    classGroup?.classroomId?.name,
  ]
    .filter(Boolean)
    .join(" - ");

  const receiptDate = detailsRecu.date || detailsRecu.createdAt;

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-2xl">
        {/* Actions */}
        <div className="mb-4 flex items-center justify-between print:hidden">
          <button
            onClick={() => {
              if (detailsRecu.feeType === "REGISTRATION") {
                navigate("/register-nofeepaid");
              } else {
                navigate("/caisse");
              }
            }}
            className="rounded bg-gray-600 px-5 py-2 font-semibold text-white hover:bg-gray-700"
          >
            ← Retour
          </button>

          <button
            onClick={handlePrint}
            className="rounded bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
          >
            Imprimer le reçu
          </button>
        </div>

        {/* Reçu */}
        <div
          id="payment-receipt"
          className="mx-auto w-full max-w-[80mm] bg-white p-4 text-sm text-black shadow-lg print:max-w-none print:shadow-none"
        >
          {/* En-tête */}
          <div className="border-b border-dashed border-black pb-3 text-center">
            <h1 className="text-lg font-bold uppercase">
              {school?.schoolName || "ÉTABLISSEMENT SCOLAIRE"}
            </h1>

            {school?.schoolCode && (
              <p className="text-xs">Code : {school.schoolCode}</p>
            )}

            <h2 className="mt-3 text-base font-bold uppercase">
              REÇU DE PAIEMENT
            </h2>
          </div>

          {/* Informations du reçu */}
          <div className="space-y-1 border-b border-dashed border-black py-3">
            <p>
              <strong>N° reçu :</strong>{" "}
              {detailsRecu.paymentNumber || "Non renseigné"}
            </p>

            <p>
              <strong>Date :</strong> {formatDate(receiptDate)}
            </p>

            <p>
              <strong>Année scolaire :</strong>{" "}
              {detailsRecu.yearId?.year || "Non renseignée"}
            </p>

            <p>
              <strong>Caissier :</strong>{" "}
              {detailsRecu.cashierId?.username ||
                detailsRecu.cashierId?.name ||
                "Non renseigné"}
            </p>
          </div>

          {/* Informations de l'élève */}
          <div className="space-y-1 border-b border-dashed border-black py-3">
            <h3 className="mb-2 font-bold uppercase">
              Informations de l'élève
            </h3>

            <p>
              <strong>Nom :</strong> {studentName || "Non renseigné"}
            </p>

            <p>
              <strong>Matricule :</strong>{" "}
              {student?.matricule || "Non renseigné"}
            </p>

            <p>
              <strong>Sexe :</strong> {student?.sexe || "Non renseigné"}
            </p>

            <p>
              <strong>Classe :</strong> {classDetails || "Non renseignée"}
            </p>
          </div>

          {/* Détails du paiement */}
          <div className="space-y-2 border-b border-dashed border-black py-3">
            <h3 className="font-bold uppercase">Détails du paiement</h3>

            <p>
              <strong>Type de frais :</strong> {getFeeType(detailsRecu.feeType)}
            </p>

            <p>
              <strong>Mode de paiement :</strong>{" "}
              {getPaymentMode(detailsRecu.paymentMode)}
            </p>

            {detailsRecu.paymentMode === "MONTHLY" && detailsRecu.month && (
              <p>
                <strong>Mois :</strong> {detailsRecu.month}
              </p>
            )}

            {detailsRecu.paymentMode === "INSTALLMENT" &&
              detailsRecu.tranche && (
                <p>
                  <strong>Tranche :</strong> {detailsRecu.tranche}
                </p>
              )}

            <div className="flex items-center justify-between border-t border-black pt-3 text-base">
              <strong>MONTANT PAYÉ :</strong>

              <strong>{formatAmount(detailsRecu.amountPaid)} $</strong>
            </div>
          </div>

          {/* QR Code de vérification */}
          <div className="flex flex-col items-center py-4">
            <QRCodeSVG value={qrValue} size={110} level="M" />

            <p className="mt-2 text-center text-xs">
              Scannez pour vérifier l'authenticité du reçu.
            </p>
          </div>

          {/* Pied du reçu */}
          <div className="border-t border-dashed border-black pt-3 text-center">
            <p className="font-semibold">Merci pour votre paiement !</p>

            <p className="mt-1 text-xs">
              Conservez ce reçu comme preuve de paiement.
            </p>
          </div>
        </div>
      </div>

      {/* Impression thermique 80 mm */}
      <style>
        {`
          @media print {
            @page {
              size: 80mm auto;
              margin: 3mm;
            }

            body {
              background: white !important;
            }

            body * {
              visibility: hidden;
            }

            #payment-receipt,
            #payment-receipt * {
              visibility: visible;
            }

            #payment-receipt {
              position: absolute;
              left: 0;
              top: 0;
              width: 74mm;
              max-width: 74mm;
              margin: 0;
              padding: 2mm;
              box-shadow: none;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Receipt;
