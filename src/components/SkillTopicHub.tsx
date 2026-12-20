import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Lock,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  getSkillDomainLabel,
  getSkillTopicById,
  getSkillTopics,
} from '../data/skillTopics';
import type { ExamVariantId } from '../types/examPackage';
import type { SupportedLanguageId } from '../types/language';
import type { SkillTopicDomain, TopicLessonStageId } from '../types/skillTopic';
import { SkillTopicClassroom } from './SkillTopicClassroom';

interface SkillTopicHubProps {
  language: SupportedLanguageId;
  skill: SkillTopicDomain;
  archiveLabel?: string;
  archiveContent: React.ReactNode;
}

const VARIANT_LABELS: Partial<Record<ExamVariantId, string>> = {
  'toefl-itp': 'TOEFL ITP',
  'toefl-ibt': 'TOEFL iBT',
  ielts: 'IELTS',
  toeic: 'TOEIC',
  'jlpt-n5': 'JLPT N5',
  'jlpt-n4': 'JLPT N4',
  'jlpt-n3': 'JLPT N3',
  'jlpt-n2': 'JLPT N2',
  'jlpt-n1': 'JLPT N1',
  toafl: 'TOAFL',
  'topik-1': 'TOPIK I',
  'topik-2': 'TOPIK II',
};

export const SkillTopicHub: React.FC<SkillTopicHubProps> = ({
  language,
  skill,
  archiveLabel = 'Arsip Latihan Bebas',
  archiveContent,
}) => {
  const {
    state,
    skillTopicLaunchIntent,
    clearSkillTopicLaunchIntent,
    vocabSessionLaunchIntent,
  } = useApp();

  const topics = useMemo(() => getSkillTopics(language, skill), [language, skill]);
  const domainMeta = useMemo(
    () => getSkillDomainLabel(language, skill),
    [language, skill]
  );

  const [hubMode, setHubMode] = useState<'topics' | 'archive'>('topics');
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [launchStage, setLaunchStage] = useState<TopicLessonStageId | undefined>(undefined);
  const [examFilter, setExamFilter] = useState<ExamVariantId | 'all'>('all');

  // Auto-open SRS Kosakata tab when launched from Program Harian Vocab Block
  useEffect(() => {
    if (skill === 'vocab' && vocabSessionLaunchIntent?.lang === language) {
      setSelectedTopicId(null);
      setHubMode('archive');
    }
  }, [skill, language, vocabSessionLaunchIntent]);

  // Consume deep-link launch intent from Program Harian or other pages
  useEffect(() => {
    if (!skillTopicLaunchIntent) return;
    if (
      skillTopicLaunchIntent.language === language &&
      skillTopicLaunchIntent.skill === skill
    ) {
      if (skillTopicLaunchIntent.topicId) {
        const matched = getSkillTopicById(skillTopicLaunchIntent.topicId);
        if (matched && matched.language === language && matched.skill === skill) {
          setHubMode('topics');
          setSelectedTopicId(matched.id);
          setLaunchStage(skillTopicLaunchIntent.initialStage);
        }
      } else {
        setHubMode('topics');
        setSelectedTopicId(null);
      }
      clearSkillTopicLaunchIntent();
    }
  }, [skillTopicLaunchIntent, language, skill, clearSkillTopicLaunchIntent]);

  // Reset selected topic when switching language or skill
  useEffect(() => {
    if (
      selectedTopicId &&
      !topics.some((t) => t.id === selectedTopicId)
    ) {
      setSelectedTopicId(null);
      setLaunchStage(undefined);
    }
    setExamFilter('all');
  }, [language, skill, topics, selectedTopicId]);

  const availableExamFilters = useMemo(() => {
    const set = new Set<ExamVariantId>();
    for (const t of topics) {
      for (const tag of t.examTags) set.add(tag);
    }
    return Array.from(set);
  }, [topics]);

  const filteredTopics = useMemo(() => {
    if (examFilter === 'all') return topics;
    return topics.filter((t) => t.examTags.includes(examFilter));
  }, [topics, examFilter]);

  const masteredCount = useMemo(
    () =>
      topics.filter((t) => Boolean(state.topicMasteryProgress?.[t.id]?.masteredAt))
        .length,
    [topics, state.topicMasteryProgress]
  );

  const lessonDoneCount = useMemo(
    () =>
      topics.filter((t) =>
        Boolean(state.topicMasteryProgress?.[t.id]?.lessonCompletedAt)
      ).length,
    [topics, state.topicMasteryProgress]
  );

  const activeTopic = useMemo(
    () => (selectedTopicId ? topics.find((t) => t.id === selectedTopicId) ?? null : null),
    [selectedTopicId, topics]
  );

  const nextTopic = useMemo(() => {
    if (!activeTopic) return null;
    const idx = topics.findIndex((t) => t.id === activeTopic.id);
    if (idx < 0 || idx >= topics.length - 1) return null;
    return topics[idx + 1];
  }, [activeTopic, topics]);

  // If a topic is opened, show the dedicated 4-stage Guided Classroom
  if (hubMode === 'topics' && activeTopic) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8">
        <SkillTopicClassroom
          topic={activeTopic}
          initialStage={launchStage}
          nextTopic={nextTopic}
          onBackToMap={() => {
            setSelectedTopicId(null);
            setLaunchStage(undefined);
          }}
          onSelectTopic={(id, stage) => {
            setSelectedTopicId(id);
            setLaunchStage(stage);
          }}
          onOpenArchive={() => {
            setSelectedTopicId(null);
            setHubMode('archive');
          }}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6">
      {/* Top Mode Switcher & Skill Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              <GraduationCap className="h-4 w-4" />
              <span>Kurikulum Terpandu · Materi → Contoh & Bedah → Tips → Latihan</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
              {domainMeta.title}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {domainMeta.subtitle}
            </p>
          </div>

          {/* Primary segmented mode switch */}
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100/80 dark:bg-slate-800/70 p-1 self-start lg:self-center">
            <button
              type="button"
              onClick={() => setHubMode('topics')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                hubMode === 'topics'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>Belajar per Topik</span>
            </button>
            <button
              type="button"
              onClick={() => setHubMode('archive')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                hubMode === 'archive'
                  ? 'bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Archive className="h-3.5 w-3.5" />
              <span>{archiveLabel}</span>
            </button>
          </div>
        </div>

        {/* Overall Topic Mastery Progress Strip (when in topics mode) */}
        {hubMode === 'topics' && topics.length > 0 && (
          <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
              <span className="font-bold text-slate-900 dark:text-white">
                {masteredCount} / {topics.length} Topik Tuntas
              </span>
              <span>·</span>
              <span>{lessonDoneCount} Materi Terbuka Latihannya</span>
              <span>·</span>
              <span>Alur Wajib: Selesaikan Materi dulu baru Latihan terbuka</span>
            </div>
            <div className="w-full sm:w-52 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                style={{
                  width: `${Math.round((masteredCount / Math.max(1, topics.length)) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* MODE A: GUIDED TOPIC MAP */}
      {hubMode === 'topics' ? (
        <div className="space-y-4">
          {/* Exam Variant Filter Strip (only when multiple exam variants apply) */}
          {availableExamFilters.length > 1 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExamFilter('all')}
                className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  examFilter === 'all'
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                }`}
              >
                Semua Ujian ({topics.length})
              </button>
              {availableExamFilters.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setExamFilter(variant)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    examFilter === variant
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:border-indigo-400'
                  }`}
                >
                  {VARIANT_LABELS[variant] ?? variant}
                </button>
              ))}
            </div>
          )}

          {/* Topic Cards Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredTopics.map((topic) => {
              const prog = state.topicMasteryProgress?.[topic.id];
              const lessonDone = Boolean(prog?.lessonCompletedAt);
              const mastered = Boolean(prog?.masteredAt);
              const bestPct = prog?.bestPracticePct;

              return (
                <div
                  key={topic.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-indigo-300 dark:hover:border-indigo-700 transition-colors"
                >
                  <div className="space-y-3">
                    {/* Clean typographic metadata row */}
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-1.5 text-slate-500 dark:text-slate-400 tabular-nums">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          {topic.code}
                        </span>
                        {topic.subSkillLabel && (
                          <>
                            <span>·</span>
                            <span className="font-semibold text-slate-700 dark:text-slate-200">
                              {topic.subSkillLabel}
                            </span>
                          </>
                        )}
                        <span>·</span>
                        <span>{topic.estimatedMinutes} mnt</span>
                        <span>·</span>
                        <span>{topic.practice.questions.length} soal latihan</span>
                      </div>

                      {/* Dual-coded status indicator */}
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold tabular-nums ${
                          mastered
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : lessonDone
                            ? 'text-indigo-700 dark:text-indigo-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {mastered ? (
                          <>
                            <Award className="h-3.5 w-3.5" />
                            <span>Tuntas · {bestPct}%</span>
                          </>
                        ) : lessonDone ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Siap Latihan</span>
                          </>
                        ) : (
                          <>
                            <Lock className="h-3.5 w-3.5" />
                            <span>Mulai Materi</span>
                          </>
                        )}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white leading-snug">
                        {topic.title}
                      </h2>
                      <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {topic.subtitle}
                      </p>
                    </div>

                    {/* 4-stage mini checklist strip */}
                    <div className="grid grid-cols-4 gap-1.5 pt-1">
                      {[
                        { label: '1. Materi', done: lessonDone || Boolean(prog?.visitedStages.includes('example')) },
                        { label: '2. Contoh', done: lessonDone || Boolean(prog?.visitedStages.includes('tips')) },
                        { label: '3. Tips & Cek', done: lessonDone },
                        { label: '4. Latihan', done: mastered, locked: !lessonDone },
                      ].map((step, sIdx) => (
                        <div
                          key={sIdx}
                          className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold text-center truncate ${
                            step.done
                              ? 'border-emerald-200 dark:border-emerald-800/70 bg-emerald-50/70 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400'
                              : step.locked
                              ? 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-400 dark:text-slate-500'
                              : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {step.label}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Footer Action */}
                  <div className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {topic.examTags
                        .map((tag) => VARIANT_LABELS[tag] ?? tag)
                        .slice(0, 3)
                        .join(' · ')}
                    </span>

                    <div className="flex items-center gap-2">
                      {lessonDone && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedTopicId(topic.id);
                            setLaunchStage('practice');
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50/60 dark:bg-indigo-950/30 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-950/60 whitespace-nowrap"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          <span>{mastered ? 'Ulang Latihan' : 'Buka Latihan'}</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedTopicId(topic.id);
                          setLaunchStage('concept');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                      >
                        <span>{lessonDone ? 'Ulas Materi' : 'Mulai Materi'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        /* MODE B: CLASSIC FREE-PRACTICE ARCHIVE (ZERO CONTENT LOSS) */
        <div>{archiveContent}</div>
      )}
    </div>
  );
};
