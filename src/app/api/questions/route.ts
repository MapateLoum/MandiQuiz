import { NextRequest, NextResponse } from "next/server";
import { generateQuestions } from "@/lib/groq";
import { getMatiere } from "@/lib/matieres";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const matiereId = searchParams.get("matiere");

  if (!matiereId) return NextResponse.json({ error: "Paramètre 'matiere' manquant" }, { status: 400 });

  const matiere = getMatiere(matiereId);
  if (!matiere) return NextResponse.json({ error: "Matière invalide" }, { status: 400 });

  try {
    const questions = await generateQuestions(matiereId);
    return NextResponse.json({ questions, matiere });
  } catch (error) {
    console.error("Erreur génération questions:", error);
    return NextResponse.json({ error: "Erreur lors de la génération des questions" }, { status: 500 });
  }
}
