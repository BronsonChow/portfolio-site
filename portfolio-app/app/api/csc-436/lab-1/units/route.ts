const SPREADSHEET_ID = "1WMIVNClOw7a2aftjfZl0al2rAorJvz1El-ihGO9mogE";
const RANGE = encodeURIComponent("Datasheets_models!A1:M");

export async function GET() {
  const apiKey = process.env.generalGoogleSheet;

  if (!apiKey) {
    return Response.json({ error: "generalGoogleSheet environment variable is not set" }, { status: 500 });
  }

  try {
    const response = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${SPREADSHEET_ID}/values/${RANGE}?key=${apiKey}`,
    );
    const data = await response.json();
    return Response.json(data, { status: response.status });
  } catch (error) {
    return Response.json(
      { error: "Failed to fetch data", details: error instanceof Error ? error.message : String(error) },
      { status: 500 },
    );
  }
}
