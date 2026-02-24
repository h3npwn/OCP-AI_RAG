import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const RAG_API_URL =
  process.env.RAG_API_URL?.replace(/\/$/, "") || "http://localhost:8000";

type FastApiResponse = {
  response?: string;
  intent?: string;
  sources?: string[];
  metadata?: Record<string, unknown>;
  [key: string]: unknown;
};

export async function POST(request: Request) {
  try {
    // Check authentication
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    const { query, history } = await request.json();

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { error: "Missing prompt." },
        { status: 400 }
      );
    }

    const upstreamResponse = await fetch(`${RAG_API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query,
        history,
        include_sources: true,
      }),
    });

    if (!upstreamResponse.ok) {
      const errorText = await upstreamResponse.text();
      return NextResponse.json(
        { error: "Upstream error", details: errorText },
        { status: upstreamResponse.status }
      );
    }

    const data = (await upstreamResponse.json()) as FastApiResponse;
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to contact RAG service", details: `${error}` },
      { status: 500 }
    );
  }
}
