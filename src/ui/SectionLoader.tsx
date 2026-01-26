import React from "react";

const SectionLoader: React.FC = () => {
  return (
    <div className="py-20 flex justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-400 border-t-transparent" />
    </div>
  );
};

export default SectionLoader;
