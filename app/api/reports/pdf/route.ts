import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { html, filename = "reporte.pdf" } = await request.json();

    if (!html || typeof html !== "string") {
      return NextResponse.json({ error: "HTML requerido" }, { status: 400 });
    }

    // Import dinámico para evitar problemas de bundle/build con Puppeteer
    const { default: puppeteer } = await import("puppeteer");

    const browser = await puppeteer.launch({
      headless: true,
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH || undefined,
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });

    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: "load" });
    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      margin: { top: "1.5cm", right: "1cm", bottom: "1cm", left: "1cm" },
    });
    await browser.close();

    return new NextResponse(Buffer.from(pdf), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch (error) {
    console.error("Error generando PDF:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Error al generar PDF" },
      { status: 500 }
    );
  }
}
