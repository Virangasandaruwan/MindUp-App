import type { GoalTemplate } from '@/types';

/** Goals shown on the Growth tab. Completion is tracked per day in Firestore. */
export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    id: 'challenge-mind',
    title: 'Challenge your mind',
    subtitle: 'Try one logical thinking activity',
    category: 'Thinking',
    icon: '🧩',
  },
  {
    id: 'explore-creativity',
    title: 'Explore your creativity',
    subtitle: 'Spend a little time creating something',
    category: 'Creativity',
    icon: '🎨',
  },
  {
    id: 'mind-break',
    title: 'Give your mind a break',
    subtitle: 'Take a peaceful mindful moment',
    category: 'Relaxation',
    icon: '🌿',
  },
  {
    id: 'do-kindness',
    title: 'Do something kind',
    subtitle: 'Make someone’s day a little brighter',
    category: 'Human Values',
    icon: '💜',
  },
];
