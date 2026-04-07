import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface Question {
  question: string;
  options: string[];
  answer: string;
  explication?: string;
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const prompts: Record<string, string> = {
  maths: `Tu es un professeur de Mathématiques pour la classe de Terminale séries L, L' et L2 au Sénégal (programme officiel sénégalais).
Génère exactement 10 questions de QCM niveau Bac sénégalais Terminale L/L'/L2 sur les Mathématiques.
Couvre ces chapitres adaptés aux séries littéraires : statistiques, probabilités de base, suites arithmétiques et géométriques, fonctions du premier et second degré, logique et raisonnement, notions de géométrie plane.
Les questions doivent être accessibles au niveau littéraire, sans calculs trop avancés.
IMPORTANT: Dans "options", mets uniquement le texte de la réponse SANS lettre devant (pas de "A)", "B)" etc).
Dans "answer", mets uniquement la lettre A, B, C ou D correspondant à la bonne option.
RÉPONDS UNIQUEMENT en JSON valide :
[{"question": "...", "options": ["texte option 1", "texte option 2", "texte option 3", "texte option 4"], "answer": "A", "explication": "..."}]`,

  anglais: `You are an English teacher for Senegalese Terminale L, L' and L2 students preparing for the Baccalauréat sénégalais.
Generate exactly 10 multiple choice questions in ENGLISH adapted to the Senegalese literary series curriculum.
Cover: tenses (present perfect, past simple, conditionals), modal verbs, vocabulary in context, reading comprehension, common idioms, West African and global English-language cultural topics.
IMPORTANT: In "options", put only the answer text WITHOUT any letter prefix (no "A)", "B)" etc).
In "answer", put only the letter A, B, C or D corresponding to the correct option.
RESPOND ONLY with valid JSON:
[{"question": "...", "options": ["option text 1", "option text 2", "option text 3", "option text 4"], "answer": "A", "explication": "..."}]`,

  espagnol: `Eres un profesor de Español para estudiantes senegaleses de Terminale L, L' y L2 que preparan el Bachillerato senegalés.
Genera exactamente 10 preguntas de opción múltiple en ESPAÑOL adaptadas al programa literario senegalés.
Cubre: subjuntivo, pretérito indefinido vs imperfecto, ser/estar, por/para, vocabulario nivel B1, temas culturales hispanohablantes y africanos.
IMPORTANTE: En "options", pon solo el texto de la respuesta SIN letra delante (sin "A)", "B)" etc).
En "answer", pon solo la letra A, B, C o D correspondiente a la opción correcta.
RESPONDE ÚNICAMENTE con JSON válido:
[{"question": "...", "options": ["texto opción 1", "texto opción 2", "texto opción 3", "texto opción 4"], "answer": "A", "explication": "..."}]`,

  francais: `Tu es un professeur de Français pour la classe de Terminale séries L, L' et L2 au Sénégal (programme officiel sénégalais).
Génère exactement 10 questions de QCM niveau Bac sénégalais sur le Français.
Couvre : figures de style (métaphore, personnification, hyperbole, antithèse...), mouvements littéraires (négritude, humanisme, classicisme, romantisme, réalisme), auteurs africains et francophones au programme sénégalais (Léopold Sédar Senghor, Birago Diop, Cheikh Hamidou Kane, Ousmane Sembène, Aimé Césaire...), types de textes, grammaire, analyse littéraire.
IMPORTANT: Dans "options", mets uniquement le texte de la réponse SANS lettre devant (pas de "A)", "B)" etc).
Dans "answer", mets uniquement la lettre A, B, C ou D correspondant à la bonne option.
RÉPONDS UNIQUEMENT en JSON valide :
[{"question": "...", "options": ["texte option 1", "texte option 2", "texte option 3", "texte option 4"], "answer": "A", "explication": "..."}]`,

  philo: `Tu es un professeur de Philosophie pour la classe de Terminale séries L, L' et L2 au Sénégal (programme officiel sénégalais).
Génère exactement 10 questions de QCM niveau Bac sénégalais sur la Philosophie.
Couvre : les grandes notions du programme sénégalais (liberté, conscience, travail, vérité, justice, bonheur, société, religion, art, technique...), les auteurs classiques et africains au programme (Platon, Descartes, Kant, Hegel, Marx, Sartre, Heidegger, mais aussi Cheikh Anta Diop, Paulin Hountondji...), la dissertation philosophique et l'explication de texte.
IMPORTANT: Dans "options", mets uniquement le texte de la réponse SANS lettre devant (pas de "A)", "B)" etc).
Dans "answer", mets uniquement la lettre A, B, C ou D correspondant à la bonne option.
RÉPONDS UNIQUEMENT en JSON valide :
[{"question": "...", "options": ["texte option 1", "texte option 2", "texte option 3", "texte option 4"], "answer": "A", "explication": "..."}]`,

  economie: `Tu es un professeur d'Économie pour la classe de Terminale séries L, L' et L2 au Sénégal (programme officiel sénégalais).
Génère exactement 10 questions de QCM niveau Bac sénégalais sur l'Économie.
Couvre : notions de base de microéconomie et macroéconomie, marché et prix, production et facteurs de production, monnaie et système bancaire, échanges internationaux, développement économique en Afrique et au Sénégal, rôle de l'État, notions de PIB, inflation, chômage.
IMPORTANT: Dans "options", mets uniquement le texte de la réponse SANS lettre devant (pas de "A)", "B)" etc).
Dans "answer", mets uniquement la lettre A, B, C ou D correspondant à la bonne option.
RÉPONDS UNIQUEMENT en JSON valide :
[{"question": "...", "options": ["texte option 1", "texte option 2", "texte option 3", "texte option 4"], "answer": "A", "explication": "..."}]`,

  svt: `Tu es un professeur de SVT (Sciences de la Vie et de la Terre) pour la classe de Terminale séries L, L' et L2 au Sénégal (programme officiel sénégalais).
Génère exactement 10 questions de QCM niveau Bac sénégalais sur les SVT adaptées aux séries littéraires.
Couvre : notions de base en biologie (cellule, reproduction, hérédité), santé et hygiène (maladies courantes en Afrique : paludisme, VIH, tuberculose), écologie et environnement (biodiversité, écosystèmes africains, déforestation), géologie simplifiée.
Les questions doivent rester accessibles à des élèves littéraires sans formation scientifique poussée.
IMPORTANT: Dans "options", mets uniquement le texte de la réponse SANS lettre devant (pas de "A)", "B)" etc).
Dans "answer", mets uniquement la lettre A, B, C ou D correspondant à la bonne option.
RÉPONDS UNIQUEMENT en JSON valide :
[{"question": "...", "options": ["texte option 1", "texte option 2", "texte option 3", "texte option 4"], "answer": "A", "explication": "..."}]`,
};

export async function generateQuestions(matiereId: string): Promise<Question[]> {
  const prompt = prompts[matiereId];
  if (!prompt) throw new Error("Matière inconnue");

  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: "llama-3.3-70b-versatile",
    temperature: 0.6,
    max_tokens: 4000,
  });

  const content = completion.choices[0]?.message?.content || "";
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) throw new Error("Impossible de parser les questions");

  const questions: Question[] = JSON.parse(jsonMatch[0]);
  if (!Array.isArray(questions) || questions.length === 0) throw new Error("Format invalide");

  return questions.slice(0, 10).map((q) => {
    // Récupérer le texte complet de la bonne réponse avant shuffle
    const letters = ["A", "B", "C", "D"];
    const answerIndex = letters.indexOf(q.answer.trim().toUpperCase());
    const correctOptionText = answerIndex >= 0 ? q.options[answerIndex] : q.options[0];

    // Nettoyer les options au cas où l'IA met quand même des lettres
    const cleanOptions = q.options.map((opt) =>
      opt.replace(/^[A-D]\)\s*/i, "").trim()
    );

    const shuffled = shuffleArray(cleanOptions);

    return {
      ...q,
      options: shuffled,
      answer: correctOptionText.replace(/^[A-D]\)\s*/i, "").trim(),
    };
  });
}