import React, { lazy, Suspense } from "react";
import SectionLoader from "../ui/SectionLoader";

const VerifyCertificate = lazy(
  () => import("../components/VerifyCertificate")
);
const Footer = lazy(
  () => import("../components/Footer")
);

const Certificate: React.FC = () => {
  return (
    <main className="select-none mt-0">
      <Suspense fallback={<SectionLoader />}>
        <VerifyCertificate />
        <Footer />
      </Suspense>
    </main>
  );
};

export default Certificate;
