import { Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import Courses from "../pages/Courses";
import NotFound from "../pages/NotFound";
import ScrollToTop from "../ui/ScrollToTop";
import Certificate from "../pages/Certificate";

const AppRouter: React.FC = () => {
    return (
        <>
            <ScrollToTop />
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/courses" element={<Courses />} />
                <Route path="/verify-certificate" element={<Certificate/>} />
                <Route path="*" element={<NotFound />} />
            </Routes>
        </>
    );
};

export default AppRouter;
