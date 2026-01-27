import React, { lazy } from "react";
import LazySection from "../components/LazySection";

/* Lazy-loaded sections */
const Hero = lazy(() => import("../components/Hero"));
const FeaturesSection = lazy(() => import("../components/FeaturesSection"));
const StatsSection = lazy(() => import("../components/StatsSection"));
const ContactSection = lazy(() => import("../components/ContactSection"));
const Footer = lazy(() => import("../components/Footer"));

const Home: React.FC = () => {
  return (
    <>
      {/* Above the fold */}
      <LazySection>
        <Hero />
      </LazySection>
      {/* Below the fold – scroll based */}
      <LazySection>
        <StatsSection />
      </LazySection>

      <LazySection>
        <FeaturesSection />
      </LazySection>

      <LazySection>
        <ContactSection />
      </LazySection>

      <LazySection>
        <Footer />
      </LazySection>
    </>
  );
};

export default Home;
