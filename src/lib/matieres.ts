export interface Matiere {
  id: string;
  name: string;
  emoji: string;
  description: string;
  color: string;
  langue?: string; // pour les matières en langue étrangère
}

export const matieres: Matiere[] = [
  {
    id: "maths",
    name: "Mathématiques",
    emoji: "📐",
    description: "Analyse, algèbre, probabilités",
    color: "#3B82F6",
  },
  {
    id: "anglais",
    name: "Anglais",
    emoji: "🇬🇧",
    description: "Grammar, tenses, vocabulary",
    color: "#0EA5E9",
    langue: "en",
  },
  {
    id: "espagnol",
    name: "Espagnol",
    emoji: "🇪🇸",
    description: "Gramática, vocabulario, cultura",
    color: "#DC2626",
    langue: "es",
  },
  {
    id: "francais",
    name: "Français",
    emoji: "📖",
    description: "Littérature, grammaire, stylistique",
    color: "#8B5CF6",
  },
  {
    id: "philo",
    name: "Philosophie",
    emoji: "🤔",
    description: "Auteurs, notions, dissertation",
    color: "#64748B",
  },
  {
    id: "economie",
    name: "Économie",
    emoji: "📊",
    description: "Micro, macro, sciences sociales",
    color: "#16A34A",
  },
  {
    id: "svt",
    name: "SVT",
    emoji: "🧬",
    description: "Génétique, évolution, écologie",
    color: "#10B981",
  },
];

export function getMatiere(id: string): Matiere | undefined {
  return matieres.find((m) => m.id === id);
}
