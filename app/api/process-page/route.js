import OpenAI from "openai";

export const runtime = "nodejs";
export const maxDuration = 60;

function client() {
  if (!process.env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY ontbreekt.");
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function POST(request) {
  try {
    const { imageDataUrl, style = "warme prentenboekillustratie" } = await request.json();

    if (!imageDataUrl?.startsWith("data:image/")) {
      return Response.json({ error: "Geen geldige afbeelding ontvangen." }, { status: 400 });
    }

    const openai = client();

    const vision = await openai.responses.create({
      model: "gpt-5.6",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text:
                "Lees uitsluitend de zichtbare lopende tekst op deze boekpagina zo nauwkeurig mogelijk over. " +
                "Behoud alinea's. Laat paginanummers, kopteksten en losse decoratieve tekst weg wanneer die niet bij het verhaal horen. " +
                "Geef alleen de overgenomen tekst terug, zonder uitleg."
            },
            {
              type: "input_image",
              image_url: imageDataUrl,
              detail: "high"
            }
          ]
        }
      ]
    });

    const text = (vision.output_text || "").trim();
    if (!text) {
      return Response.json({ error: "Ik kon geen leesbare tekst op deze pagina vinden." }, { status: 422 });
    }

    const promptResult = await openai.responses.create({
      model: "gpt-5.6",
      input:
        "Maak één compacte prompt voor een kindvriendelijke illustratie die inhoudelijk past bij onderstaande boektekst. " +
        "Beeld alleen de belangrijkste scène af, zonder geschreven tekst in de afbeelding. " +
        "Vermijd enge, gewelddadige of volwassen details; maak de scène geschikt voor kinderen. " +
        `Illustratiestijl: ${style}. ` +
        "Geef alleen de afbeeldingsprompt terug.\n\nBOEKTEKST:\n" + text
    });

    const illustrationPrompt = (promptResult.output_text || "").trim();

    const generated = await openai.images.generate({
      model: "gpt-image-2",
      prompt:
        "Kinderboekillustratie. " +
        illustrationPrompt +
        " Geen letters, woorden, onderschriften, watermerken of logo's. Heldere compositie, vriendelijk en sfeervol.",
      size: "1024x1024",
      quality: "low"
    });

    const b64 = generated.data?.[0]?.b64_json;
    if (!b64) {
      return Response.json({ error: "De illustratie kon niet worden gemaakt." }, { status: 502 });
    }

    return Response.json({
      text,
      illustration: `data:image/png;base64,${b64}`
    });
  } catch (error) {
    console.error(error);
    const message =
      error?.message?.includes("OPENAI_API_KEY")
        ? "De OpenAI API-key is nog niet ingesteld."
        : "Er ging iets mis bij het verwerken van de pagina.";
    return Response.json({ error: message }, { status: 500 });
  }
}
