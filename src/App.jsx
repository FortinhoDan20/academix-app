import React, { useEffect } from "react";
import { ToastContainer } from "react-toastify";
import { Routes, Route, useLocation, Navigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import "./css/style.css";
import "./charts/ChartjsConfig";

/* ================= LAYOUT ================= */
import MainLayout from "./layout.js/MainLayout";

/* ================= AUTH ================= */
import Login from "./pages/auth/Login";
import ActivateAccount from "./pages/auth/ActivateAccount";
import ChangePassword from "./pages/auth/ChangePassword";

/* ================= DASHBOARDS ================= */
import Dashboard from "./pages/Dashoard1";
import AdminDashboard from "./pages/dashboards/AdminDashboard";
import PromoterDashboard from "./pages/dashboards/PromoterDashboard";

/* ================= USERS ================= */
import Utilisateur from "./pages/utilisateur/Utilisateur";
import AddUser from "./pages/utilisateur/AddUser";
import DetailsInfos from "./pages/utilisateur/DetailsInfos";
import EditUser from "./pages/utilisateur/EditUser";

/* ================= PROFILE ================= */
import Profile from "./pages/utilisateur/Profile";
import ProfileStudent from "./pages/student/ProfileStudent";

/* ================= SCHOOL ================= */
import School from "./pages/school/School";
import AddSchool from "./pages/school/AddSchool";
import EditSchool from "./pages/school/EditSchool";
import DetailsSchool from "./pages/school/DetailsSchool";

/* ================= CYCLE ================= */
import Cycle from "./pages/cycle/Cycle";

/* ================= SECTION ================= */
import Section from "./pages/section/Section";

/* ================= OPTION ================= */
import Option from "./pages/option/Option";

/* ================= CLASSROOM ================= */
import Classrroom from "./pages/classroom/Classrroom";
import ClassGroup from "./pages/classroom/ClassGroup";

/* ================= FEES ================= */
import Fees from "./pages/fees/Fees";

/* ================= PAYMENT ================= */
import NewPaid from "./pages/payment/NewPaid";
import ListPaid from "./pages/payment/ListPaid";
import Caisse from "./pages/payment/Caisse";
import ListNoFeePaid from "./pages/payment/ListNoFeePaid";
import Receipt from "./pages/payment/Receipt";
import VerifyReceipt from "./pages/payment/VerifyReceipt";
import ListCurrentPaid from "./pages/payment/ListCurrentPaid";

/* ================= STUDENT ================= */
import NewStudent from "./pages/student/NewStudent";
import ListInscrit from "./pages/student/ListInscrit";
import StudentDetails from "./pages/student/StudentDetails";
import StudentDossier from "./pages/student/StudentDossier";
import Students from "./pages/student/Students";

/* ================= RAPPORT ================= */
import RapportGlobal from "./pages/rapport/RapportGlobal";
import RapportCaisse from "./pages/rapport/RapportCaisse";
import RapportEntreprise from "./pages/rapport/rapportEntrepise";
import PaymentReport from "./pages/rapportPDF/PaymentReport";

/* ================= STATISTIQUES ================= */
import StatistiqueGlobal from "./pages/rapport/StatistiqueGlobal";
import StatistiqueEntreprise from "./pages/rapport/StatistiqueEntreprise";
import StatistiqueFinanciere from "./pages/rapport/StatistiqueFinanciere";

/* ================= PROTECTION ================= */
import ProtectedRoute from "./pages/protected/ProtectedRoute";
import { setUser } from "./features/auth/authSlice";
import Settings from "./components/Settings";
import SuperAdminDashbord from "./pages/dashboards/SuperAdminDashbord";

function App() {
  const location = useLocation();
  const dispatch = useDispatch();

  /* ================= AUTH USER ================= */
  const authUser = useSelector((state) => state.auth?.user);
  const user = authUser?.user || authUser || {};
  const role = String(user?.role || "").toUpperCase();

  /* ================= SCROLL TOP ================= */
  useEffect(() => {
    document.documentElement.style.scrollBehavior = "auto";
    window.scrollTo({ top: 0 });
    document.documentElement.style.scrollBehavior = "";
  }, [location.pathname]);

  /* ================= RESTORE USER ================= */
  useEffect(() => {
    const storedProfile = localStorage.getItem("profile");

    if (!storedProfile || storedProfile === "undefined") return;

    try {
      const parsed = JSON.parse(storedProfile);

      if (parsed?.token) {
        dispatch(setUser(parsed));
      } else {
        localStorage.removeItem("profile");
      }
    } catch (error) {
      localStorage.removeItem("profile");
    }
  }, [dispatch]);

  return (
    <>
      <ToastContainer />

      <Routes>
        {/* ================= LOGIN ================= */}
        <Route path="/login" element={<Login />} />

        {/* ================= PROTECTED ROUTES ================= */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          {/* ================= DASHBOARD ================= */}
          <Route
            index
            element={
              role === "SUPER_ADMIN" ? (
                <SuperAdminDashbord />
              ) : role === "ADMIN" ? (
                <AdminDashboard />
              ) : role === "PROMOTER" ? (
                <PromoterDashboard />
              ) : (
                <Dashboard />
              )
            }
          />

          {/* ================= MY PROFILE ================= */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/change-password" element={<ChangePassword />} />

          {/* ================= USERS ================= */}
          <Route path="/users" element={<Utilisateur />} />
          <Route path="/add-new-user" element={<AddUser />} />
          <Route path="/users/view/:id" element={<DetailsInfos />} />
          <Route path="/edit-user" element={<EditUser />} />

          {/* ================= SCHOOL ================= */}
          <Route path="/list-school" element={<School />} />
          <Route path="/add-new-school" element={<AddSchool />} />
          <Route path="/edit-school" element={<EditSchool />} />
          <Route path="/details-school" element={<DetailsSchool />} />

          {/* ================= CYCLE ================= */}
          <Route path="/cycle-list" element={<Cycle />} />

          {/* ================= SECTION ================= */}
          <Route path="/section-list" element={<Section />} />

          {/* ================= OPTION ================= */}
          <Route path="/option-list" element={<Option />} />

          {/* ================= CLASSROOM ================= */}
          <Route path="/classroom-list" element={<Classrroom />} />
          <Route path="/classroom-group" element={<ClassGroup />} />

          {/* ================= FEES ================= */}
          <Route path="/fees-list" element={<Fees />} />

          {/* ================= PAYMENT ================= */}
          <Route path="/add-new-paid" element={<NewPaid />} />
          <Route path="/list-paid" element={<ListPaid />} />
          <Route path="/list-current-paid" element={<ListCurrentPaid />} />
          <Route path="/caisse" element={<Caisse />} />
          <Route path="/register-nofeepaid" element={<ListNoFeePaid />} />
          <Route path="/receipt/:id" element={<Receipt />} />

          {/* ================= STUDENT ================= */}
          <Route path="/list-inscrit" element={<ListInscrit />} />
          <Route path="/details-student/:id" element={<StudentDetails />} />
          <Route path="/profile-student" element={<ProfileStudent />} />
          <Route path="/student-dossier/:id" element={<StudentDossier />} />
          <Route path="/students" element={<Students />} />

          {/* ================= RAPPORT ================= */}
          <Route path="/rapport-global" element={<RapportGlobal />} />
          <Route path="/rapport-caisse" element={<RapportCaisse />} />
          <Route path="/rapport-entreprise" element={<RapportEntreprise />} />
          <Route path="/paiements/rapport" element={<PaymentReport />} />

          {/* ================= STATISTIQUES ================= */}
          <Route
            path="/statistique-global"
            element={
              role === "PROMOTER" ? (
                <PromoterDashboard />
              ) : (
                <Navigate to="/" replace />
              )
            }
          />

          <Route
            path="/statistique-academix"
            element={<StatistiqueEntreprise />}
          />

          <Route
            path="/statistique-financiere"
            element={<StatistiqueFinanciere />}
          />
        </Route>

        {/* ================= PUBLIC RECEIPT VERIFICATION ================= */}
        <Route path="/verify-receipt/:id" element={<VerifyReceipt />} />

        {/* ================= ACCOUNT ACTIVATION ================= */}
        <Route path="/activate-account" element={<ActivateAccount />} />

        {/* ================= REDIRECT ================= */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </>
  );
}

export default App;
