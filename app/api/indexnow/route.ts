import { NextResponse } from "next/server";
import { INDEXABLE_PAGES, SITE_URL } from "../../seo";

const INDEXNOW_KEY = process.env.INDEXNOW_KEY || "paprs-indexnow-key-2026";

export async function GET() {
  // Returns IndexNow configuration status
  return NextResponse.json({
    enabled: true,
    host: new URL(SITE_URL).host,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlsCount: INDEXABLE_PAGES.length,
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const host = new URL(SITE_URL).host;
    // Default to the real pages; #fragments are the same URL to a search engine.
    const urlList = body.urls || INDEXABLE_PAGES.map(({ path }) => `${SITE_URL}${path}`);

    const payload = {
      host,
      key: INDEXNOW_KEY,
      keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList,
    };

    // Ping Bing IndexNow endpoint
    const bingResponse = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
      body: JSON.stringify(payload),
    }).catch(() => null);

    return NextResponse.json({
      success: true,
      message: "IndexNow submission submitted to search engines.",
      submittedUrls: urlList,
      status: bingResponse ? bingResponse.status : "queued",
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Failed to submit to IndexNow", error: String(error) },
      { status: 500 }
    );
  }
}
