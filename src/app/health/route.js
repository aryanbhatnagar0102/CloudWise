import { NextResponse } from "next/server";
import { APP_INFO } from "@/config/cloudConfig";

// Ensure this route is always evaluated dynamically on each request
export const dynamic = "force-dynamic";

function getShortCommitSha() {
  const rawSha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT_SHA ||
    process.env.RENDER_GIT_COMMIT ||
    "";

  const trimmed = rawSha.trim();
  if (!trimmed) {
    return "local-dev";
  }

  return trimmed.slice(0, 7);
}

export async function GET() {
  return NextResponse.json(
    {
      roll_no: APP_INFO.rollNo,
      problem: APP_INFO.problem,
      commit: getShortCommitSha(),
    },
    { status: 200 }
  );
}
