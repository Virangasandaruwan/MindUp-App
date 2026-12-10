export interface InterestOption {
  label: string;
  icon: string;
}

export const INTEREST_OPTIONS: InterestOption[] = [
  { label: 'Thinking', icon: '🧠' },
  { label: 'Creativity', icon: '🎨' },
  { label: 'Memory', icon: '💭' },
  { label: 'Relaxation', icon: '🌿' },
  { label: 'Logic', icon: '🧩' },
  { label: 'Human Values', icon: '🤝' },
];

export const DEFAULT_INTERESTS = ['Thinking', 'Creativity', 'Memory', 'Relaxation'];

export function getInterestIcon(label: string): string {
  return INTEREST_OPTIONS.find((option) => option.label === label)?.icon ?? '✨';
}
