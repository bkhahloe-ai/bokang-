import { Subject, SubjectID } from "./types";

export const SUBJECTS: Subject[] = [
  {
    id: SubjectID.Math,
    name: 'Mathematics',
    icon: 'fa-calculator',
    color: 'bg-blue-600',
    description: 'Algebra, Calculus, Geometry, and Trigonometry mastery.'
  },
  {
    id: SubjectID.Physics,
    name: 'Physical Sciences',
    icon: 'fa-atom',
    color: 'bg-indigo-600',
    description: 'Physics and Chemistry principles for the modern world.'
  },
  {
    id: SubjectID.LifeSciences,
    name: 'Life Sciences',
    icon: 'fa-dna',
    color: 'bg-emerald-600',
    description: 'Biology, human anatomy, genetics, and environmental studies.'
  },
  {
    id: SubjectID.Accounting,
    name: 'Accounting',
    icon: 'fa-chart-line',
    color: 'bg-slate-600',
    description: 'Financial statements, bookkeeping, and business ethics.'
  },
  {
    id: SubjectID.Geography,
    name: 'Geography',
    icon: 'fa-globe-africa',
    color: 'bg-green-600',
    description: 'Climatology, geomorphology, and map work.'
  },
  {
    id: SubjectID.English,
    name: 'English Home Lang',
    icon: 'fa-book-open',
    color: 'bg-amber-600',
    description: 'Literature analysis, poetry, grammar, and essay writing.'
  }
];

export const MOCK_LESSONS = [
  { id: '1', title: 'Introduction to the Topic', duration: '15 min' },
  { id: '2', title: 'Key Concepts Explained', duration: '22 min' },
  { id: '3', title: 'Advanced Application', duration: '18 min' },
  { id: '4', title: 'Summary and Review', duration: '10 min' },
];
