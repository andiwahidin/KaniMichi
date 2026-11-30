import React from 'react';
import { ExamCenterHub } from './ExamCenterHub';

/**
 * JLPT Examination Center (N5–N1 Full Official Packages, Component Drilling, Weakness Analytics)
 * Delegates to the unified ExamCenterHub scoped to Japanese ('ja').
 */
export const MockExamHub: React.FC = () => {
  return <ExamCenterHub language="ja" initialVariantId="jlpt-n5" />;
};
