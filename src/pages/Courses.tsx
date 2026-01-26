import React, { lazy, Suspense } from "react";
import SectionLoader from "../ui/SectionLoader";

const CoursesSection = lazy(
  () => import("../components/CoursesSection")
);
const Footer = lazy(
  () => import("../components/Footer")
);

const Courses: React.FC = () => {
  return (
    <main className="select-none mt-0">
      <Suspense fallback={<SectionLoader />}>
        <CoursesSection />
        <Footer />
      </Suspense>
    </main>
  );
};

export default Courses;
