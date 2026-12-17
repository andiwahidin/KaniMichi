import type { ExamVariantId } from '../../types/examPackage';
import type { SupportedLanguageId } from '../../types/language';
import type { SkillTopicDomain, SkillTopicUnit } from '../../types/skillTopic';
import { AR_EXTRA_SKILL_TOPICS } from './arExtraTopics';
import { AR_SKILL_TOPICS } from './arTopics';
import { EN_EXTRA_SKILL_TOPICS } from './enExtraTopics';
import { EN_SKILL_TOPICS } from './enTopics';
import { JA_EXTRA_SKILL_TOPICS } from './jaExtraTopics';
import { JA_SKILL_TOPICS } from './jaTopics';
import { KO_EXTRA_SKILL_TOPICS } from './koExtraTopics';
import { KO_SKILL_TOPICS } from './koTopics';
import { TOPIC_ENRICHMENTS_AR_KO } from './topicEnrichmentsArKo';
import { TOPIC_ENRICHMENTS_JA_EN } from './topicEnrichmentsJaEn';

const ALL_TOPIC_ENRICHMENTS = {
  ...TOPIC_ENRICHMENTS_JA_EN,
  ...TOPIC_ENRICHMENTS_AR_KO,
};

function enrichTopic(topic: SkillTopicUnit): SkillTopicUnit {
  const extra = ALL_TOPIC_ENRICHMENTS[topic.id];
  if (!extra) return topic;
  return {
    ...topic,
    concept: {
      ...topic.concept,
      beginnerFoundation: topic.concept.beginnerFoundation ?? extra.beginnerFoundation,
      masteryLadder: topic.concept.masteryLadder ?? extra.masteryLadder,
    },
    tipsAndTraps: {
      ...topic.tipsAndTraps,
      hotsBreakdown: topic.tipsAndTraps.hotsBreakdown ?? extra.hotsBreakdown,
    },
  };
}

export const ALL_SKILL_TOPICS: SkillTopicUnit[] = [
  ...EN_SKILL_TOPICS,
  ...EN_EXTRA_SKILL_TOPICS,
  ...JA_SKILL_TOPICS,
  ...JA_EXTRA_SKILL_TOPICS,
  ...AR_SKILL_TOPICS,
  ...AR_EXTRA_SKILL_TOPICS,
  ...KO_SKILL_TOPICS,
  ...KO_EXTRA_SKILL_TOPICS,
].map(enrichTopic);

export const SKILL_TOPICS_BY_ID: Record<string, SkillTopicUnit> = Object.fromEntries(
  ALL_SKILL_TOPICS.map((topic) => [topic.id, topic])
);

export function getSkillTopicById(topicId: string | undefined | null): SkillTopicUnit | undefined {
  if (!topicId) return undefined;
  return SKILL_TOPICS_BY_ID[topicId];
}

export function getSkillTopics(
  language: SupportedLanguageId,
  skill?: SkillTopicDomain
): SkillTopicUnit[] {
  return ALL_SKILL_TOPICS.filter(
    (topic) => topic.language === language && (!skill || topic.skill === skill)
  ).sort((a, b) => a.order - b.order);
}

export function getTopicsForVariantAndSkill(
  language: SupportedLanguageId,
  variantId: ExamVariantId,
  skill: SkillTopicDomain
): SkillTopicUnit[] {
  const exact = ALL_SKILL_TOPICS.filter(
    (topic) =>
      topic.language === language &&
      topic.skill === skill &&
      topic.examTags.includes(variantId)
  ).sort((a, b) => a.order - b.order);

  if (exact.length > 0) return exact;
  return getSkillTopics(language, skill);
}

export function getSkillDomainLabel(
  language: SupportedLanguageId,
  skill: SkillTopicDomain
): { title: string; subtitle: string; shortLabel: string } {
  if (language === 'ja') {
    switch (skill) {
      case 'reading':
        return {
          title: 'Dokkai · Membaca JLPT',
          subtitle: 'Kuasai materi strategi, bedah contoh soal, tips, lalu kerjakan latihan per tipe soal Dokkai.',
          shortLabel: 'Reading (Dokkai)',
        };
      case 'listening':
        return {
          title: 'Choukai · Menyimak JLPT',
          subtitle: 'Pelajari pola dialog, jebakan revisi, dan catatan kunci sebelum mengerjakan latihan audio neural.',
          shortLabel: 'Listening (Choukai)',
        };
      case 'grammar':
        return {
          title: 'Bunpou · Tata Bahasa JLPT',
          subtitle: 'Pahami nuansa pola kalimat dan teknik menyusun bintang (★) sebelum masuk latihan soal.',
          shortLabel: 'Grammar (Bunpou)',
        };
      case 'vocab':
        return {
          title: 'Moji & Goi · Kanji & Kosakata JLPT',
          subtitle: 'Pelajari sistem radikal, on’yomi/kun’yomi, dan kolokasi kata sebelum menguji ketepatan.',
          shortLabel: 'Kosakata & Kanji',
        };
      case 'studio':
        return {
          title: 'Sakubun & Kaiwa · Menulis & Berbicara Jepang',
          subtitle: 'Kuasai kerangka paragraf formal dan respons lisan sopan sebelum praktik produksi.',
          shortLabel: 'Writing & Speaking',
        };
    }
  }

  if (language === 'ar') {
    switch (skill) {
      case 'reading':
        return {
          title: 'Fahm al-Maqru’ · Membaca TOAFL',
          subtitle: 'Pelajari teknik membaca teks gundul, ide pokok, dan rujukan dhamir sebelum masuk latihan soal.',
          shortLabel: 'Reading (Qira’ah)',
        };
      case 'listening':
        return {
          title: 'Fahm al-Masmu’ · Menyimak TOAFL',
          subtitle: 'Kuasai pola dialog pendek dan ceramah Fusha beserta penanda sebab-akibat sebelum latihan audio.',
          shortLabel: 'Listening (Istima’)',
        };
      case 'grammar':
        return {
          title: 'Tarakib wa Ta’birat · Nahwu & Sharaf TOAFL',
          subtitle: 'Pahami kaidah Nawasikh, I’rab, Idhafah, dan Adad-Ma’dud secara sistematis sebelum latihan.',
          shortLabel: 'Grammar (Tarakib)',
        };
      case 'vocab':
        return {
          title: 'Mufradat & Wazan · Kosakata Arab Akademik',
          subtitle: 'Kuasai akar kata tsulatsi, pola wazan, dan sinonim/antonim Fusha sebelum latihan kontekstual.',
          shortLabel: 'Kosakata (Mufradat)',
        };
      case 'studio':
        return {
          title: 'Insya’ & Kalam · Menulis & Berbicara Fusha',
          subtitle: 'Pelajari kerangka esai akademik dan rawabith Fusha sebelum praktik produksi penuh.',
          shortLabel: 'Insya’ & Kalam',
        };
    }
  }

  if (language === 'ko') {
    switch (skill) {
      case 'reading':
        return {
          title: 'Ilgi (읽기) · Membaca TOPIK I & II',
          subtitle: 'Kuasai strategi gagasan utama, pengumuman, urutan kalimat, dan teks akademik Korea sebelum latihan.',
          shortLabel: 'Reading (읽기)',
        };
      case 'listening':
        return {
          title: 'Deutgi (듣기) · Menyimak TOPIK I & II',
          subtitle: 'Pelajari pola revisi jadwal, tindakan lanjutan, dan hukum pelafalan 연음화 sebelum latihan audio ko-KR.',
          shortLabel: 'Listening (듣기)',
        };
      case 'grammar':
        return {
          title: 'Munbeop (문법) · Tata Bahasa TOPIK I & II',
          subtitle: 'Bedah perbedaan halus partikel, penghubung sebab-akibat, dan gaya tulis formal sebelum masuk kuis.',
          shortLabel: 'Grammar (문법)',
        };
      case 'vocab':
        return {
          title: 'Eohwi (어휘) · Kosakata & Akar Hanja TOPIK',
          subtitle: 'Kuasai akar kata Hanja, kolokasi wajib, dan pasangan antonim sebelum menguji ketepatan kontekstual.',
          shortLabel: 'Kosakata (어휘)',
        };
      case 'studio':
        return {
          title: 'Sseugi (쓰기) & Malhagi · Menulis Esai TOPIK II',
          subtitle: 'Pelajari template No. 51–54 dan aturan 한다체 sebelum praktik menulis esai berpenilaian AI.',
          shortLabel: 'Writing (쓰기)',
        };
    }
  }

  // English default
  switch (skill) {
    case 'reading':
      return {
        title: 'Reading · TOEFL / IELTS / TOEIC',
        subtitle: 'Pahami konsep tiap tipe soal Reading, bedah contoh langkah demi langkah, lalu kuasai latihannya.',
        shortLabel: 'Reading',
      };
    case 'listening':
      return {
        title: 'Listening · TOEFL / IELTS / TOEIC',
        subtitle: 'Kuasai teknik menangkap inti dialog, distraktor perubahan keputusan, dan peta kuliah sebelum latihan audio.',
        shortLabel: 'Listening',
      };
    case 'grammar':
      return {
        title: 'Structure & Grammar · TOEFL / TOEIC',
        subtitle: 'Bedah pola Subject-Verb, Clause Reduction, dan Error Recognition sebelum mengerjakan latihan terarah.',
        shortLabel: 'Grammar & Structure',
      };
    case 'vocab':
      return {
        title: 'Academic Vocabulary & Context Clues',
        subtitle: 'Pelajari cara menebak makna kata sulit lewat konteks, prefiks, dan kolokasi akademik sebelum latihan.',
        shortLabel: 'Vocabulary',
      };
    case 'studio':
      return {
        title: 'Writing & Speaking Studio · TOEFL / IELTS',
        subtitle: 'Pelajari kerangka argumen, rubrik penguji, dan contoh model beranotasi sebelum praktik latihan.',
        shortLabel: 'Writing & Speaking',
      };
  }
}
