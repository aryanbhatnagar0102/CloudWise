import { NextResponse } from "next/server";
import { DatabaseConfigError } from "@/lib/db";
import { runEstimate } from "@/lib/estimate";
import { createScenario, listScenarios } from "@/lib/scenariosRepo";
import { validateWorkloadInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const scenarios = await listScenarios(50);
    return NextResponse.json({ scenarios }, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("GET /api/scenarios failed:", err);
    return NextResponse.json(
      { error: "Failed to load saved scenarios from database." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  // Support either { name, input: { ... } } or flat workload JSON with optional name
  const candidateInput =
    body && typeof body.input === "object" ? body.input : body;
  const validation = validateWorkloadInput(candidateInput);

  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const name =
    typeof body?.name === "string" && body.name.trim()
      ? body.name.trim().slice(0, 80)
      : `Scenario (${validation.value.users} users)`;

  // Always recompute estimate server-side so stored numbers match the rate card
  const result = runEstimate(validation.value);

  try {
    const saved = await createScenario({
      name,
      input: validation.value,
      result,
    });

    return NextResponse.json(
      {
        ...saved,
        sharePath: `/scenario/${saved.id}`,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error("POST /api/scenarios failed:", err);
    return NextResponse.json(
      { error: "Failed to save scenario to database." },
      { status: 500 }
    );
  }
}
