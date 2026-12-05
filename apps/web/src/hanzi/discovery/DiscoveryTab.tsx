'use client';
import { useState } from 'react';
import { CHAPTER_01 } from './chapter01';
import { CHAPTER_02 } from './chapter02';
import { CHAPTER_03 } from './chapter03';
import { DiscoveryPreview, type DiscoveryChapter } from './DiscoveryPreview';

const CHAPTERS: Record<string, DiscoveryChapter> = {
  '01': CHAPTER_01,
  '02': CHAPTER_02,
  '03': CHAPTER_03,
};

/** Learner presentation of Hanzi Discovery inside the HSK "Lịch sử Hán tự" tab (chapter nav stays in-tab). */
export default function DiscoveryTab() {
  const [num, setNum] = useState('01');
  return <DiscoveryPreview key={num} chapter={CHAPTERS[num]!} num={num} onChapter={setNum} />;
}
