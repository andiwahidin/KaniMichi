import React from 'react';
import { ExamCenterHub } from './ExamCenterHub';

interface MultiExamSimulatorHubProps {
  lang: 'en' | 'ar';
}

/**
 * English (TOEFL ITP, TOEFL iBT, IELTS, TOEIC) & Arabic (TOAFL) Examination Center.
 * Delegates to the unified ExamCenterHub with full official packages, Pause/Resume,
 * focused component drilling, and weakness diagnostics.
 */
export const MultiExamSimulatorHub: React.FC<MultiExamSimulatorHubProps> = ({ lang }) => {
  return (
    <ExamCenterHub
      language={lang}
      initialVariantId={lang === 'ar' ? 'toafl' : 'toefl-itp'}
    />
  );
};
