import type { RoundPack } from '../engine'

export const SAMPLE_PACK: RoundPack = {
  id: 'sample-decisions',
  name: 'Everyday Decisions',
  description: 'A small built-in pack of past decisions to replay.',
  decisions: [
    {
      id: 'job-offer',
      title: 'Keep the job offer',
      context: 'You were offered a new role with a bigger paycheck but less stability.',
      correctOptionId: 'keep-offer',
      options: [
        { id: 'keep-offer', label: 'Keep the offer', keep: true },
        { id: 'stay-put', label: 'Stay where you are', keep: false },
        { id: 'negotiate', label: 'Negotiate first', keep: false },
        { id: 'decline', label: 'Decline it', keep: false },
      ],
      tags: ['career'],
    },
    {
      id: 'move-city',
      title: 'Move to the new city',
      context: 'A friend invited you to move across the country for a fresh start.',
      correctOptionId: 'move',
      options: [
        { id: 'move', label: 'Move there', keep: true },
        { id: 'stay', label: 'Stay put', keep: false },
        { id: 'visit-first', label: 'Visit first', keep: false },
      ],
      tags: ['life'],
    },
    {
      id: 'start-project',
      title: 'Start the side project',
      context: 'You had a weekend free and a half-formed idea for a side project.',
      correctOptionId: 'start',
      options: [
        { id: 'start', label: 'Start it', keep: true },
        { id: 'wait', label: 'Wait for more ideas', keep: false },
        { id: 'share', label: 'Share it publicly first', keep: false },
        { id: 'drop', label: 'Drop the idea', keep: false },
        { id: 'hire', label: 'Hire someone to build it', keep: false },
      ],
      tags: ['work'],
    },
    {
      id: 'break-up',
      title: 'End the relationship',
      context: 'A long relationship had quietly stopped feeling like home.',
      correctOptionId: 'end',
      options: [
        { id: 'end', label: 'End it', keep: true },
        { id: 'stay', label: 'Stay and fight', keep: false },
        { id: 'talk-it-out', label: 'Talk it out', keep: false },
      ],
      tags: ['relationships'],
    },
  ],
}
