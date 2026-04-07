import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const matiere = searchParams.get("matiere");
  const pseudo = searchParams.get("pseudo");

  if (pseudo && matiere) {
    try {
      const existing = await prisma.score.findFirst({
        where: { pseudo: pseudo.trim(), matiere },
        select: { points: true, total: true },
      });
      return NextResponse.json({ existing: existing || null });
    } catch {
      return NextResponse.json({ error: "Erreur serveur" }, { status: 500 });
    }
  }

  try {
    const scores = await prisma.score.findMany({
      where: matiere ? { matiere } : undefined,
      orderBy: [{ points: "desc" }, { createdAt: "asc" }],
      take: 20,
      select: { id: true, pseudo: true, matiere: true, points: true, total: true, createdAt: true },
    });
    return NextResponse.json({ scores });
  } catch (error) {
    console.error("Erreur récupération scores:", error);
    return NextResponse.json({ error: "Erreur lors de la récupération des scores" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { pseudo, matiere, points, total, password, overwrite } = body;

    if (!pseudo || !matiere || points === undefined || !total || !password) {
      return NextResponse.json({ error: "Données manquantes" }, { status: 400 });
    }

    const cleanPseudo = pseudo.trim().substring(0, 20);

    const existingAny = await prisma.score.findFirst({ where: { pseudo: cleanPseudo } });

    if (existingAny) {
      const passwordOk = await bcrypt.compare(password, existingAny.password);
      if (!passwordOk) return NextResponse.json({ error: "Mot de passe incorrect pour ce pseudo" }, { status: 401 });
    }

    const existingScore = await prisma.score.findFirst({ where: { pseudo: cleanPseudo, matiere } });
    const hashedPassword = existingAny ? existingAny.password : await bcrypt.hash(password, 10);

    if (existingScore && !overwrite) {
      return NextResponse.json({ conflict: true, existing: { points: existingScore.points, total: existingScore.total } }, { status: 409 });
    }

    if (existingScore && overwrite) {
      const updated = await prisma.score.update({
        where: { id: existingScore.id },
        data: { points, total, createdAt: new Date() },
        select: { id: true, pseudo: true, matiere: true, points: true, total: true, createdAt: true },
      });
      return NextResponse.json({ score: updated }, { status: 200 });
    }

    const score = await prisma.score.create({
      data: { pseudo: cleanPseudo, matiere, points, total, password: hashedPassword },
      select: { id: true, pseudo: true, matiere: true, points: true, total: true, createdAt: true },
    });
    return NextResponse.json({ score }, { status: 201 });
  } catch (error) {
    console.error("Erreur sauvegarde score:", error);
    return NextResponse.json({ error: "Erreur lors de la sauvegarde du score" }, { status: 500 });
  }
}
