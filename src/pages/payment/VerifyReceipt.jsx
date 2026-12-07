
import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import moment from "moment";
import "moment/locale/fr";
import { useDispatch, useSelector } from "react-redux";

import {
  verifyPublicReceipt,
  clearPublicReceipt,
} from "../../features/payment/paymentSlice";

moment.locale("fr");

const VerifyReceipt = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  /* ============================================= */
  /* PUBLIC RECEIPT STATE */
  /* ============================================= */

  const {
    publicReceiptLoading,
    publicReceiptDetails,
    publicReceiptError,
  } = useSelector((state) => state.payment);

  const detailsRecu = publicReceiptDetails;

  /* ============================================= */
  /* LOAD PUBLIC RECEIPT */
  /* ============================================= */

  useEffect(() => {
    dispatch(clearPublicReceipt());

    if (id) {
      dispatch(verifyPublicReceipt(id));
    }

    return () => {
      dispatch(clearPublicReceipt());
    };
  }, [dispatch, id]);

  /* ============================================= */
  /* HELPERS */
  /* ============================================= */

  const getMonthName = (month) => {
    const months = [
      "",
      "Janvier",
      "Février",
      "Mars",
      "Avril",
      "Mai",
      "Juin",
      "Juillet",
      "Août",
      "Septembre",
      "Octobre",
      "Novembre",
      "Décembre",
    ];

    return months[Number(month)] || "-";
  };

  const getFeeType = (feeType) => {
    switch (feeType) {
      case "REGISTRATION":
        return "Frais d'inscription";

      case "TUITION":
        return "Frais scolaires";

      default:
        return "Non renseigné";
    }
  };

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

  const formatAmount = (amount) => {
    return Number(amount || 0).toLocaleString("fr-FR");
  };

  /* ============================================= */
  /* LOADING */
  /* ============================================= */

  if (publicReceiptLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-white">
        <div className="text-center">
          <div className="w-14 h-14 border-4 border-blue-300 border-t-blue-600 rounded-full animate-spin mx-auto"></div>

          <p className="mt-4 text-gray-600">
            Vérification du reçu...
          </p>
        </div>
      </div>
    );
  }

  /* ============================================= */
  /* INVALID RECEIPT */
  /* ============================================= */

  if (publicReceiptError || !detailsRecu) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-red-50 p-6">
        <div className="bg-white p-6 rounded-2xl shadow text-center max-w-sm">
          <div className="text-4xl">❌</div>

          <h2 className="text-red-600 font-bold text-xl mt-3">
            Reçu invalide
          </h2>

          <p className="text-gray-600 mt-2">
            {publicReceiptError ||
              "Ce reçu n'existe pas ou n'a pas pu être vérifié."}
          </p>

          <button
            onClick={() => navigate(-1)}
            className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-xl hover:bg-blue-700 transition"
          >
            Retour
          </button>
        </div>
      </div>
    );
  }

  /* ============================================= */
  /* PAYMENT DATA */
  /* ============================================= */

  const student = detailsRecu.registerId?.studentId;
  const classGroup = detailsRecu.registerId?.classGroupId;
  const school = detailsRecu.schoolId;

  const studentName = [
    student?.nom,
    student?.postnom,
    student?.prenom,
  ]
    .filter(Boolean)
    .join(" ");

  const cycle = classGroup?.cycleId?.name;
  const section = classGroup?.sectionId?.name;
  const option = classGroup?.optionId?.name;
  const classroom = classGroup?.classroomId?.name;

  const paymentDate =
    detailsRecu.date || detailsRecu.createdAt;

  /* ============================================= */
  /* VERIFIED RECEIPT */
  /* ============================================= */

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50 flex items-center justify-center p-4">

      {/* RECEIPT CARD */}
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-gray-100">

        {/* HEADER */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-900 p-6 text-center text-white">
          <h1 className="text-lg font-bold uppercase tracking-wide">
            {school?.schoolName || "ÉTABLISSEMENT SCOLAIRE"}
          </h1>

          {school?.schoolCode && (
            <p className="text-xs opacity-90 mt-1">
              Code : {school.schoolCode}
            </p>
          )}

          <p className="text-xs opacity-90 mt-2">
            Vérification officielle du reçu
          </p>
        </div>

        {/* VERIFICATION STATUS */}
        <div className="text-center mt-5">
          <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full font-bold text-sm shadow-sm">
            <span>✔</span>
            <span>Paiement vérifié</span>
          </div>
        </div>

        {/* STUDENT INFORMATION */}
        <div className="mt-5 mx-5 rounded-2xl border border-gray-100 bg-gray-50 p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-gray-200 flex items-center justify-center text-sm">
              👤
            </div>

            <h3 className="font-bold text-gray-800 tracking-wide">
              ÉLÈVE
            </h3>
          </div>

          <div className="space-y-3 text-sm">

            <div className="flex justify-between gap-3 border-b border-gray-200 pb-2">
              <span className="text-gray-500">Nom</span>

              <span className="font-medium text-right">
                {studentName || "Non renseigné"}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-b border-gray-200 pb-2">
              <span className="text-gray-500">Matricule</span>

              <span className="font-medium text-right">
                {student?.matricule || "-"}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-b border-gray-200 pb-2">
              <span className="text-gray-500">Cycle</span>

              <span className="font-medium text-right">
                {cycle || "-"}
              </span>
            </div>

            {section && (
              <div className="flex justify-between gap-3 border-b border-gray-200 pb-2">
                <span className="text-gray-500">Section</span>

                <span className="font-medium text-right">
                  {section}
                </span>
              </div>
            )}

            {option && (
              <div className="flex justify-between gap-3 border-b border-gray-200 pb-2">
                <span className="text-gray-500">Option</span>

                <span className="font-medium text-right">
                  {option}
                </span>
              </div>
            )}

            <div className="flex justify-between gap-3">
              <span className="text-gray-500">Salle / Classe</span>

              <span className="font-medium text-right">
                {classroom || "-"}
              </span>
            </div>

          </div>
        </div>

        {/* PAYMENT INFORMATION */}
        <div className="mx-5 mt-5 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 shadow-sm">

          <div className="mb-4 flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-700 text-sm">
              💳
            </div>

            <h3 className="font-bold text-blue-900 tracking-wide">
              PAIEMENT
            </h3>
          </div>

          <div className="space-y-3 text-sm">

            {/* RECEIPT NUMBER */}
            <div className="flex justify-between gap-3 border-b border-blue-100 pb-2">
              <span className="text-gray-600">N° reçu</span>

              <span className="font-mono font-bold text-blue-900">
                {detailsRecu.paymentNumber || "-"}
              </span>
            </div>

            {/* FEE TYPE */}
            <div className="flex justify-between gap-3 border-b border-blue-100 pb-2">
              <span className="text-gray-600">Motif</span>

              <span className="font-medium text-right">
                {getFeeType(detailsRecu.feeType)}
              </span>
            </div>

            {/* PAYMENT MODE */}
            <div className="flex justify-between gap-3 border-b border-blue-100 pb-2">
              <span className="text-gray-600">
                Mode de paiement
              </span>

              <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-700">
                {getPaymentMode(detailsRecu.paymentMode)}
              </span>
            </div>

            {/* MONTH */}
            {detailsRecu.paymentMode === "MONTHLY" && (
              <div className="flex justify-between gap-3 border-b border-blue-100 pb-2">
                <span className="text-gray-600">
                  Mois concerné
                </span>

                <span className="font-semibold text-gray-800">
                  {getMonthName(detailsRecu.month)}
                </span>
              </div>
            )}

            {/* INSTALLMENT */}
            {detailsRecu.paymentMode === "INSTALLMENT" && (
              <div className="flex justify-between gap-3 border-b border-blue-100 pb-2">
                <span className="text-gray-600">
                  Tranche payée
                </span>

                <span className="font-semibold text-gray-800">
                  {detailsRecu.tranche || "-"}
                </span>
              </div>
            )}

            {/* AMOUNT */}
            <div className="flex justify-between items-center gap-3 border-b border-blue-100 pb-2">
              <span className="text-gray-600">
                Montant payé
              </span>

              <span className="text-lg font-bold text-green-700">
                {formatAmount(detailsRecu.amountPaid)} FC
              </span>
            </div>

            {/* PAYMENT DATE */}
            <div className="flex justify-between gap-3">
              <span className="text-gray-600">
                Date de paiement
              </span>

              <span className="font-medium text-gray-800 text-right">
                {paymentDate
                  ? moment(paymentDate).format("DD/MM/YYYY HH:mm")
                  : "-"}
              </span>
            </div>

          </div>
        </div>

        {/* FOOTER */}
        <div className="text-center text-xs text-gray-500 py-5 px-4 border-t mt-5 bg-gray-50">
          <p className="font-medium text-gray-700">
            ✔ Document vérifié dans Academix ERP
          </p>

          <p className="mt-1">
            ACADEMIX ERP SCHOOL
          </p>

          <p className="mt-2 text-gray-400">
            Référence : {detailsRecu._id}
          </p>
        </div>

      </div>
    </div>
  );
};

export default VerifyReceipt;
