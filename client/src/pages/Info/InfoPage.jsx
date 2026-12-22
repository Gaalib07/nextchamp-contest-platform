import React from "react";

// Shared layout for the text pages linked from the footer
const InfoPage = ({ title, intro, updated, children }) => {
  return (
    <section className="min-h-screen bg-gray-950 pt-32 pb-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-black text-white">{title}</h1>
        {intro && (
          <p className="mt-5 text-lg text-gray-400 leading-relaxed">{intro}</p>
        )}
        {updated && (
          <p className="mt-3 text-sm text-gray-500">Last updated: {updated}</p>
        )}
        <div className="mt-12 space-y-10">{children}</div>
      </div>
    </section>
  );
};

export const InfoSection = ({ title, children }) => {
  return (
    <div>
      <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
      <div className="text-gray-300 leading-relaxed space-y-3 [&_a]:text-purple-400 [&_a]:underline [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_ul]:space-y-2 [&_ol]:space-y-2">
        {children}
      </div>
    </div>
  );
};

export default InfoPage;
