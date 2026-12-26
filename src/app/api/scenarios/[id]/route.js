import { NextResponse } from "next/server";
import { DatabaseConfigError } from "@/lib/db";
import { getScenarioById } from "@/lib/scenariosRepo";

export const dynamic = "force-dynamic";

export async function GET(_request, { params }) {
  const id = params?.id;

  if (!id || !/^[a-zA-Z0-9_-]{3,32}$/.test(id)) {
    return NextResponse.json(
      { error: "Invalid scenario ID format." },
      { status: 400 }
    );
  }

  try {
    const scenario = await getScenarioById(id);
    if (!scenario) {
      return NextResponse.json(
        { error: "Scenario not found." },
        { status: 404 }
      );
    }

    return NextResponse.json(scenario, { status: 200 });
  } catch (err) {
    if (err instanceof DatabaseConfigError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    console.error(`GET /api/scenarios/${id} failed:`, err);
    return NextResponse.json(
      { error: "Failed to fetch scenario from database." },
      { status: 500 }
    );
  }
}
