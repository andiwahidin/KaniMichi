import React from 'react';
import type { NonJaLanguageId } from '../types/language';
import { ExamCenterHub } from './ExamCenterHub';

interface MultiExamSimulatorHubProps {
  lang: NonJaLanguageId;
}

/**
 * English (TOEFL ITP, TOEFL iBT, IELTS, TOEIC), Arabic (TOAFL) & Korean (TOPIK I/II) Examination Center.
 * Delegates to the unified ExamCenterHub with full official packages, Pause/Resume,
 * focused component drilling, and weakness diagnostics.
 */
export const MultiExamSimulatorHub: React.FC<MultiExamSimulatorHubProps> = ({ lang }) => {
  return (
    <ExamCenterHub
      language={lang}
      initialVariantId={lang === 'ar' ? 'toafl' : lang === 'ko' ? 'topik-1' : 'toefl-itp'}
    />
  );
};
