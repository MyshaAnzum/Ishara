import {
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate
} from "react-router-dom";

// Module 1
import Recognize from "./pages/Recognize.jsx";
import Reverse from "./pages/Reverse.jsx";
import Collect from "./pages/Collect.jsx";
import Dataset from "./pages/Dataset.jsx";

// Module 2
import Lessons from "./pages/Lessons.jsx";
import Practice from "./pages/Practice.jsx";
import Progress from "./pages/Progress.jsx";
import Emergency from "./pages/Emergency.jsx";
import Contribute from "./pages/Contribute.jsx";
import Review from "./pages/Review.jsx";

// Module 3
import Login from "./pages/Login.jsx";
import QuizPlayer from "./pages/QuizPlayer.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import QuizManage from "./pages/QuizManage.jsx";

// Login Protection
const Protected = ({ children }) =>
  localStorage.getItem("token")
    ? children
    : <Navigate to="/login" replace />;

// Admin and Teacher Protection
const AdminTeacherProtected = ({ children }) => {
  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  if (!localStorage.getItem("token")) {
    return <Navigate to="/login" replace />;
  }

  if (!["ADMIN", "TEACHER"].includes(user?.role)) {
    return <Navigate to="/quiz" replace />;
  }

  return children;
};

export default function App() {
  const cls = ({ isActive }) =>
    isActive ? "nav-link active" : "nav-link";

  const navigate = useNavigate();

  useLocation();

  const token = localStorage.getItem("token");

  const user = JSON.parse(
    localStorage.getItem("user") || "null"
  );

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    navigate("/login");
  };

  return (
    <>
      <header className="nav">

        <div className="brand">
          ইশারা · Ishara
        </div>

        <nav>

          {/* Module 1 */}
          <NavLink to="/recognize" className={cls}>
            সাইন → লেখা
          </NavLink>

          <NavLink to="/reverse" className={cls}>
            লেখা → সাইন
          </NavLink>

          {/* Module 2 */}
          <NavLink to="/lessons" className={cls}>
            পাঠ
          </NavLink>

          <NavLink to="/practice" className={cls}>
            অনুশীলন
          </NavLink>

          <NavLink to="/progress" className={cls}>
            অগ্রগতি
          </NavLink>

          <NavLink to="/emergency" className={cls}>
            জরুরি
          </NavLink>

          <NavLink to="/contribute" className={cls}>
            অবদান
          </NavLink>

          <NavLink to="/collect" className={cls}>
            ডেটা সংগ্রহ
          </NavLink>

          <NavLink to="/dataset" className={cls}>
            Dataset Dashboard
          </NavLink>

          <NavLink to="/review" className={cls}>
            Review
          </NavLink>

          {/* Module 3 */}
          <NavLink to="/quiz" className={cls}>
            কুইজ
          </NavLink>

          <NavLink to="/leaderboard" className={cls}>
            লিডারবোর্ড
          </NavLink>

          {["ADMIN", "TEACHER"].includes(user?.role) && (
            <NavLink to="/quiz-manage" className={cls}>
              Quiz Management
            </NavLink>
          )}

          {token ? (
            <button
              className="nav-link"
              onClick={logout}
            >
              লগআউট
              {user?.name ? ` (${user.name})` : ""}
            </button>
          ) : (
            <NavLink to="/login" className={cls}>
              লগইন
            </NavLink>
          )}

        </nav>
      </header>

      <Routes>

        <Route
          path="/"
          element={<Navigate to="/recognize" replace />}
        />

        {/* Module 1 */}
        <Route
          path="/recognize"
          element={<Recognize />}
        />

        <Route
          path="/reverse"
          element={<Reverse />}
        />

        <Route
          path="/collect"
          element={<Collect />}
        />

        <Route
          path="/dataset"
          element={<Dataset />}
        />

        {/* Module 2 */}
        <Route path="/lessons" element={<Lessons />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/emergency" element={<Emergency />} />
        <Route path="/contribute" element={<Contribute />} />
        <Route path="/review" element={<Review />} />

        {/* Module 3 */}
        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/quiz"
          element={
            <Protected>
              <QuizPlayer adaptive />
            </Protected>
          }
        />

        <Route
          path="/quiz/:id"
          element={
            <Protected>
              <QuizPlayer />
            </Protected>
          }
        />

        <Route
          path="/leaderboard"
          element={
            <Protected>
              <Leaderboard />
            </Protected>
          }
        />

        <Route
          path="/quiz-manage"
          element={
            <AdminTeacherProtected>
              <QuizManage />
            </AdminTeacherProtected>
          }
        />

        {/* Invalid URL */}
        <Route
          path="*"
          element={<Navigate to="/recognize" replace />}
        />

      </Routes>
    </>
  );
}