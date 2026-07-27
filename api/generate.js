export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const {
    projects = [],
    stoodOut = [],
    experience = [],
    feelings = [],
    city,
    neighborhood = "",
    favorites = [],
    favoriteOther = "",
    recommend,
    note = "",
  } = req.body || {};

  if (!city || !recommend) {
    return res.status(400).json({ error: "City and recommendation are required" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "ANTHROPIC_API_KEY is not configured in Vercel environment variables" });
  }

  const favs = [...favorites, favoriteOther].filter(Boolean).join(", ");

  const prompt = `You are writing a Google Business Profile review on behalf of a real customer of Blue Rose Auto, a full-service auto repair, collision, and detailing shop in Springfield & Eugene, Oregon. The customer filled out a feedback questionnaire; these are their ACTUAL selections. Write one authentic, human review.

Customer's answers:
- What was done: ${projects.join(", ") || "(none selected)"}
- What stood out most: ${stoodOut.join(", ") || "(none selected)"}
- Overall experience: ${experience.join(", ") || "(none selected)"}
- How they feel about their vehicle now: ${feelings.join(", ") || "(none selected)"}
- City: ${city}${neighborhood ? `\n- Neighborhood/Area: ${neighborhood}` : ""}
- Favorite part(s) of the service: ${favs || "(none selected)"}
- Would recommend: ${recommend}
- Their own words (optional): ${note ? `"${note}"` : "(none)"}

GOOGLE BUSINESS PROFILE COMPLIANCE (non-negotiable):
- Genuine customer experience only — built ONLY from the answers above.
- Never invent facts, services, timelines, parts, or problems solved. Never exaggerate.
- Never sound promotional, never write advertising copy, never fake enthusiasm.
- Never mention SEO. Write from the customer's perspective, first person, past tense.

SEMANTIC SEO (natural, never forced):
- Where the answers support it, naturally reference 2-4 relevant concepts such as: auto repair, collision repair, engine diagnostics, brake repair, wheel alignment, auto detailing, ceramic coating, paint protection film, window tinting, custom paint, communication, honesty, workmanship, turnaround time, cleanliness, professionalism, safety, reliability.
- Only use concepts the customer's selections genuinely support. Never repeat "auto repair" more than once. No keyword stuffing.

LOCAL SEO:
- Mention the city exactly once, naturally (e.g. "here in ${city}"), never as a label.
- Include the neighborhood only if it reads naturally; otherwise skip it.

STYLE:
- Sound like a real car owner: conversational, varied sentence lengths, natural emotion matched to how many boxes they ticked.
- Paraphrase every checkbox label — never reuse the exact wording.
- Weave selections into lived experience, don't list them.
- The favorite part deserves the most specific, sensory sentence.
- If they wrote their own note, quote or lightly paraphrase it as the review's anchor.
- Close with the recommendation, phrased to match their exact choice ("Yes, I already have" = they've already told friends).
- At most one exclamation mark, usually none. Company name "Blue Rose Auto" at most once, otherwise "the team"/"the shop".
- Banned phrases: "the best shop ever", "five stars all the way", "highly highly recommend", "trust them with my life", or anything similarly hollow.
- PUNCTUATION RULE (strict): never use em dashes (—), en dashes (–), or semicolons (;). Use only commas, full stops, and at most one question/exclamation mark. Write shorter sentences instead of joining clauses with dashes.
- Length 60-130 words; fewer selections = shorter review. Vary the structure — do not follow a fixed template.

Respond with ONLY the review text. No preamble, no quotes, no markdown.`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-6",
        max_tokens: 400,
        temperature: 1,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error("Anthropic API error:", err);
      return res.status(502).json({ error: "Review generation failed. Please try again." });
    }

    const data = await response.json();
    let review = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    // Safety net: remove em/en dashes and semicolons even if the model slips
    review = review
      .replace(/\s*[—–]\s*/g, ", ")
      .replace(/\s*;\s*/g, ", ")
      .replace(/,\s*,/g, ",")
      .replace(/,\s*\./g, ".");

    return res.status(200).json({ review });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
