import React from 'react';
import { Loader2, Mic, User, UserRound, Volume2 } from 'lucide-react';
import type { SpeakerRole } from '../types/listening';
import {
  formatAudioSourceLabel,
  type DialogueAudioSource,
} from '../utils/hybridDialoguePlayer';

export interface ActiveSpeakerStageProps {
  /** Distinct speaker roles appearing in the dialogue (or full list of line roles) */
  roles: SpeakerRole[];
  /** Currently speaking role, or null when idle */
  activeRole: SpeakerRole | null;
  /** True while neural audio is being fetched/synthesized */
  isLoading?: boolean;
  /** True while audio is actively playing */
  isPlaying?: boolean;
  /** Honest source label resolved by hybridDialoguePlayer */
  audioSource?: DialogueAudioSource | null;
  /** Optional fallback explanation shown transparently when browser fallback triggers */
  fallbackReason?: string | null;
  /** Optional accent or speed descriptor shown inline with middle dot separator */
  metaDetail?: string | null;
}

const ROLE_LABELS: Record<SpeakerRole, string> = {
  narrator: 'Narator',
  female: 'Pembicara Wanita',
  male: 'Pembicara Pria',
  female2: 'Wanita 2',
  male2: 'Pria 2',
};

export const ActiveSpeakerStage: React.FC<ActiveSpeakerStageProps> = ({
  roles,
  activeRole,
  isLoading = false,
  isPlaying = false,
  audioSource = null,
  fallbackReason = null,
  metaDetail = null,
}) => {
  const uniqueRoles = Array.from(new Set(roles));
  if (uniqueRoles.length === 0) return null;

  const isMultiSpeaker = uniqueRoles.filter((r) => r !== 'narrator').length >= 2 || uniqueRoles.length >= 2;

  return (
    <div className="space-y-2.5 min-w-0">
      {/* Dual-coded active speaker roster: icons + surface contrast + explicit text status */}
      <div className="flex flex-wrap items-center gap-2">
        {uniqueRoles.map((role) => {
          const isActive = isPlaying && activeRole === role;
          const isFemale = role === 'female' || role === 'female2';
          const isNarrator = role === 'narrator';

          return (
            <div
              key={role}
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs transition-colors min-h-[36px] ${
                isActive
                  ? isFemale
                    ? 'border-rose-400 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100 font-semibold'
                    : isNarrator
                    ? 'border-slate-500 dark:border-slate-400 bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-semibold'
                    : 'border-sky-500 dark:border-sky-400 bg-sky-50 dark:bg-sky-950/40 text-sky-900 dark:text-sky-100 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 text-slate-600 dark:text-slate-400'
              }`}
            >
              {isNarrator ? (
                <Mic className="w-3.5 h-3.5 shrink-0" />
              ) : isFemale ? (
                <UserRound className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <User className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="whitespace-nowrap">{ROLE_LABELS[role]}</span>
              {isActive && (
                <span className="inline-flex items-center gap-1 text-[11px] font-medium opacity-90 whitespace-nowrap">
                  <Volume2 className="w-3 h-3 shrink-0" />
                  Sedang berbicara
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* Clean unboxed metadata row with middle-dot separators */}
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
        {isLoading ? (
          <span className="inline-flex items-center gap-1.5 text-sky-700 dark:text-sky-300 font-medium">
            <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
            Menyiapkan suara {isMultiSpeaker ? 'multi-pembicara' : 'neural'}...
          </span>
        ) : (
          <span
            className={
              audioSource === 'gdrive-gemini' || audioSource === 'device-cache'
                ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                : audioSource === 'browser-fallback'
                ? 'text-amber-700 dark:text-amber-400 font-medium'
                : audioSource === 'neural-error'
                ? 'text-rose-700 dark:text-rose-400 font-medium'
                : undefined
            }
          >
            {formatAudioSourceLabel(audioSource)}
          </span>
        )}
        {metaDetail && (
          <>
            <span aria-hidden="true">·</span>
            <span>{metaDetail}</span>
          </>
        )}
      </div>

      {fallbackReason && audioSource === 'browser-fallback' && (
        <p className="text-[11px] text-amber-700 dark:text-amber-300 leading-relaxed">
          {fallbackReason}
        </p>
      )}

      {fallbackReason && audioSource === 'neural-error' && (
        <p className="text-[11px] text-rose-700 dark:text-rose-300 leading-relaxed">
          {fallbackReason}
        </p>
      )}
    </div>
  );
};
