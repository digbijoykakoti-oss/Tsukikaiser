export interface EducationItem {
  period: string;
  level: string;
  school: string;
  status: string;
}

export const SKILLS: string[] = [
  'HTML',
  'CSS',
  'JavaScript',
  'Creativity',
  'Problem Solving',
  'Communication',
];

export const EDUCATION: EducationItem[] = [
  {
    period: 'PREVIOUS EDUCATION',
    level: 'School Education',
    school: 'Kristo Jyoti Higher Secondary School',
    status: 'Completed',
  },
  {
    period: '2026 - PRESENT',
    level: 'Higher Secondary',
    school: 'CNB Senior Secondary School',
    status: 'Class 11 - Science',
  },
];
