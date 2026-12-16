import React from 'react';
import { LucideLock } from 'lucide-react';
import useFeatures from '../../hooks/useFeatures';

/** Shows the page only when the super admin turned this module on for the client. */
const FeatureGate = ({ feature, children }) => {
  const { features, loading } = useFeatures();
  if (loading) return null;
  if (features[feature]) return children;
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EFE7DC] text-[#7D766C]">
        <LucideLock size={22} />
      </span>
      <h2 className="text-lg font-semibold text-[#2E241D]">This module is not active</h2>
      <p className="mt-1 max-w-sm text-sm text-[#7D766C]">Please contact Clothlyn support to turn it on for your company.</p>
    </div>
  );
};

export default FeatureGate;
