import { NextResponse } from "next/server";
import { validateWorkloadInput } from "@/lib/validation";
import { runEstimate } from "@/lib/estimate";

export const dynamic = "force-dynamic";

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

  const validation = validateWorkloadInput(body);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }

  const estimate = runEstimate(validation.value);

  return NextResponse.json(
    {
      input: validation.value,
      costs: estimate.costs,
      recommendation: estimate.recommendation,
      elasticity: estimate.elasticity,
    },
    { status: 200 }
  );
}
