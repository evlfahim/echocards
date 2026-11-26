import type { RoundPack } from '../engine'
import { SAMPLE_PACK } from './samplePack'

export const CAREER_PACK: RoundPack = {
  id: 'career-decisions',
  name: 'Career Decisions',
  description: 'Past career choices to replay and keep.',
  decisions: [
    {
      id: 'accept-promotion',
      title: 'Accept the promotion',
      context: 'You were offered a promotion with more responsibility but a longer commute.',
      correctOptionId: 'accept',
      options: [
        { id: 'accept', label: 'Accept it', keep: true },
        { id: 'decline', label: 'Decline it', keep: false },
        { id: 'negotiate', label: 'Negotiate the terms', keep: false },
        { id: 'wait', label: 'Wait and see', keep: false },
      ],
      tags: ['career'],
    },
    {
      id: 'switch-companies',
      title: 'Switch companies',
      context: 'A competitor offered a role with a higher salary and a new team.',
      correctOptionId: 'switch',
      options: [
        { id: 'switch', label: 'Switch', keep: true },
        { id: 'stay', label: 'Stay put', keep: false },
        { id: 'ask-raise', label: 'Ask for a raise first', keep: false },
      ],
      tags: ['career'],
    },
    {
      id: 'freelance',
      title: 'Go freelance',
      context: 'A steady client base was forming but the income was unpredictable.',
      correctOptionId: 'freelance',
      options: [
        { id: 'freelance', label: 'Go freelance', keep: true },
        { id: 'stay-employed', label: 'Stay employed', keep: false },
        { id: 'side-hustle', label: 'Keep a side hustle', keep: false },
        { id: 'wait-out', label: 'Wait it out', keep: false },
        { id: 'quit', label: 'Quit everything', keep: false },
      ],
      tags: ['career'],
    },
  ],
}

export const BUILT_IN_PACKS: RoundPack[] = [SAMPLE_PACK, CAREER_PACK]
