
import { useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  newRegisterPaid,
  newPaid,
} from "../../features/payment/paymentSlice";

import {
  X,
  CreditCard,
  CheckCircle2,
  CalendarDays,
  Wallet,
  Loader2,
} from "lucide-react";

const PaymentModal = ({ open, onClose, student }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [amountPaid, setAmountPaid] = useState("");
  const [month, setMonth] = useState("");
  const [paymentMode, setPaymentMode] = useState("MONTHLY");
  const [tranche, setTranche] = useState("");
  const [loading, setLoading] = useState(false);

  const months = [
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

  // Si les frais d'inscription sont déjà payés,
  // le paiement concerne les frais scolaires.
  const isTuitionPayment = student?.registrationFeePaid === true;

  const expectedAmount = Number(
    isTuitionPayment
      ? student?.reste
      : student?.fraisInscription
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!student?._id) {
      toast.error("Aucune inscription sélectionnée.");
      return;
    }

    const amount = Number(amountPaid);

    if (!amountPaid || !Number.isFinite(amount) || amount <= 0) {
      toast.error("Veuillez entrer un montant valide.");
      return;
    }

    if (!Number.isFinite(expectedAmount) || expectedAmount <= 0) {
      toast.error("Aucun montant restant à payer.");
      return;
    }

    // Validation des frais d'inscription
    if (!isTuitionPayment && amount !== expectedAmount) {
      toast.error(
        "Les frais d'inscription doivent être payés intégralement."
      );
      return;
    }

    // Validation du montant des frais scolaires
    if (isTuitionPayment && amount > expectedAmount) {
      toast.error("Le montant versé dépasse le reste à payer.");
      return;
    }

    if (isTuitionPayment && paymentMode === "MONTHLY" && !month) {
      toast.error("Veuillez sélectionner le mois de paiement.");
      return;
    }

    if (isTuitionPayment && paymentMode === "INSTALLMENT" && !tranche) {
      toast.error("Veuillez sélectionner la tranche de paiement.");
      return;
    }

    // Construction des données selon le type de paiement
    const FormData = {
      registerId: student._id,
      amountPaid: amount,

      feeType: isTuitionPayment ? "TUITION" : "REGISTRATION",

      paymentMode: isTuitionPayment ? paymentMode : "CASH",

      month:
        isTuitionPayment && paymentMode === "MONTHLY"
          ? Number(month)
          : null,

      tranche:
        isTuitionPayment && paymentMode === "INSTALLMENT"
          ? tranche
          : null,
    };

    console.log("PAYMENT DATA :", FormData);

    try {
      setLoading(true);

      if (isTuitionPayment) {
        await dispatch(
          newPaid({ FormData, navigate, toast })
        ).unwrap();
      } else {
        await dispatch(
          newRegisterPaid({ FormData, navigate, toast })
        ).unwrap();
      }

      // Réinitialisation du formulaire
      setAmountPaid("");
      setMonth("");
      setPaymentMode("MONTHLY");
      setTranche("");

      onClose();
    } catch (error) {
      console.error("ERREUR ENCAISSEMENT :", error);

      toast.error(
        typeof error === "string"
          ? error
          : error?.message || "Échec de l'enregistrement du paiement."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl p-6 relative max-h-[95vh] overflow-y-auto">

        {/* HEADER */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-sky-100">
              <CreditCard className="text-sky-700" />
            </div>

            <div>
              <h2 className="font-bold text-xl">Encaissement</h2>

              <p className="text-sm text-gray-500">
                {isTuitionPayment
                  ? "Paiement des frais scolaires"
                  : "Paiement des frais d'inscription"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="text-gray-500 hover:text-red-500 disabled:opacity-50"
          >
            <X />
          </button>
        </div>

        {/* FORM */}
        <form className="space-y-4" onSubmit={handleSubmit}>

          {/* INFORMATIONS ÉLÈVE */}
          <div className="grid md:grid-cols-2 gap-4">

            <div>
              <label className="block mb-1 text-sm font-medium">
                Matricule
              </label>

              <input
                value={student?.studentId?.matricule || ""}
                readOnly
                className="w-full border rounded-xl p-3 bg-gray-100"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium">
                Groupe pédagogique
              </label>

              <input
                value={student?.classGroupId?.name || ""}
                readOnly
                className="w-full border rounded-xl p-3 bg-gray-100"
              />
            </div>

          </div>

          {/* NOM ÉLÈVE */}
          <div>
            <label className="block mb-1 text-sm font-medium">
              Élève
            </label>

            <input
              value={[
                student?.studentId?.nom,
                student?.studentId?.postnom,
                student?.studentId?.prenom,
              ]
                .filter(Boolean)
                .join(" ")}
              readOnly
              className="w-full border rounded-xl p-3 bg-gray-100"
            />
          </div>

          {/* ID INSCRIPTION */}
          <input
            type="hidden"
            value={student?._id || ""}
            readOnly
          />

          {/* MONTANTS */}
          <div className="grid md:grid-cols-2 gap-4">

            <div>
              <label className="block mb-1 text-sm font-medium">
                Montant restant à payer $
              </label>

              <input
                value={Number.isFinite(expectedAmount) ? expectedAmount : ""}
                readOnly
                className="w-full border rounded-xl p-3 bg-gray-100"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium">
                Montant versé $
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="0"
                value={amountPaid}
                onChange={(e) => setAmountPaid(e.target.value)}
                className="w-full border rounded-xl p-3"
                disabled={loading}
              />
            </div>

          </div>

          {/* MODE DE PAIEMENT : FRAIS SCOLAIRES */}
          {isTuitionPayment && (
            <div className="space-y-3">

              <label className="block text-sm font-semibold text-gray-700">
                Mode de paiement
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                {/* PAIEMENT MENSUEL */}
                <label
                  className={`relative flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200
                    ${
                      paymentMode === "MONTHLY"
                        ? "border-sky-600 bg-sky-50 shadow-md"
                        : "border-gray-200 hover:border-sky-300 hover:bg-gray-50"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    value="MONTHLY"
                    checked={paymentMode === "MONTHLY"}
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                      setTranche("");
                    }}
                    className="hidden"
                    disabled={loading}
                  />

                  <div
                    className={`p-3 rounded-xl ${
                      paymentMode === "MONTHLY"
                        ? "bg-sky-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <CalendarDays size={24} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      Paiement mensuel
                    </h3>

                    <p className="text-sm text-gray-500">
                      Régler les frais mois par mois.
                    </p>
                  </div>

                  {paymentMode === "MONTHLY" && (
                    <div className="w-5 h-5 rounded-full bg-sky-600 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-white rounded-full" />
                    </div>
                  )}
                </label>

                {/* PAIEMENT PAR TRANCHE */}
                <label
                  className={`relative flex items-center gap-4 p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200
                    ${
                      paymentMode === "INSTALLMENT"
                        ? "border-emerald-600 bg-emerald-50 shadow-md"
                        : "border-gray-200 hover:border-emerald-300 hover:bg-gray-50"
                    }`}
                >
                  <input
                    type="radio"
                    name="paymentMode"
                    value="INSTALLMENT"
                    checked={paymentMode === "INSTALLMENT"}
                    onChange={(e) => {
                      setPaymentMode(e.target.value);
                      setMonth("");
                    }}
                    className="hidden"
                    disabled={loading}
                  />

                  <div
                    className={`p-3 rounded-xl ${
                      paymentMode === "INSTALLMENT"
                        ? "bg-emerald-600 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    <Wallet size={24} />
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">
                      Paiement par tranche
                    </h3>

                    <p className="text-sm text-gray-500">
                      Régler les frais en plusieurs tranches.
                    </p>
                  </div>

                  {paymentMode === "INSTALLMENT" && (
                    <div className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center">
                      <div className="w-2.5 h-2.5 bg-white rounded-full" />
                    </div>
                  )}
                </label>

              </div>
            </div>
          )}

          {/* SÉLECTION DU MOIS */}
          {isTuitionPayment && paymentMode === "MONTHLY" && (
            <div>
              <label className="block mb-1 text-sm font-medium">
                Mois de paiement
              </label>

              <select
                className="w-full border rounded-xl p-3"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                disabled={loading}
              >
                <option value="">Choisir le mois</option>

                {months.map((m, i) => (
                  <option key={i} value={i + 1}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* SÉLECTION DE LA TRANCHE */}
          {isTuitionPayment && paymentMode === "INSTALLMENT" && (
            <div>
              <label className="block mb-1 text-sm font-medium">
                Tranche de paiement
              </label>

              <select
                className="w-full border rounded-xl p-3"
                value={tranche}
                onChange={(e) => setTranche(e.target.value)}
                disabled={loading}
              >
                <option value="">Choisir la tranche</option>
                <option value="1ère tranche">1ère tranche</option>
                <option value="2ème tranche">2ème tranche</option>
                <option value="3ème tranche">3ème tranche</option>
              </select>
            </div>
          )}

          {/* MOTIF */}
          <div>
            <label className="block mb-1 text-sm font-medium">
              Motif de paiement
            </label>

            <input
              value={
                isTuitionPayment
                  ? "Frais scolaires"
                  : "Frais d'inscription"
              }
              readOnly
              className="w-full border rounded-xl p-3 bg-gray-100"
            />
          </div>

          {/* ACTIONS */}
          <div className="flex items-center justify-end gap-4 pt-8 border-t border-gray-200">

            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-6 py-3 font-medium text-gray-700 shadow-sm transition-all duration-200 hover:bg-gray-100 hover:border-gray-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <X size={18} />
              Annuler
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-green-600 px-7 py-3 font-semibold text-white shadow-lg transition-all duration-200 hover:from-emerald-700 hover:to-green-700 hover:shadow-xl active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Validation...
                </>
              ) : (
                <>
                  <CheckCircle2 size={18} />
                  Valider le paiement
                </>
              )}
            </button>

          </div>
        </form>
      </div>
    </div>
  );
};

export default PaymentModal;
