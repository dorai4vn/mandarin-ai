import { HANZI_HISTORY } from '../data';

/** SHA-256 recorded by the M3.5 山 pilot (src/hanzi/data.ts) — used only to cross-check staged bytes. */
const by = (t: string): string => {
  for (const s of HANZI_HISTORY['山']!.stages)
    if ('evidence' in s && s.evidence.sourceTitle === `File:山-${t}.svg`) return s.evidence.sha256;
  throw new Error(`no pilot stage ${t}`);
};
export const PILOT_SHAN_SHA256 = { oracle: by('oracle'), bronze: by('bronze'), seal: by('seal') };
