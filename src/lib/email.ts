import { Resend } from "resend";

interface EmailPayload {
  theme: string;
  top3Takeaways: string[];
  developerNotes: string;
  items: {
    title: string;
    url: string;
    summary: string;
    source: string;
    merchantImpact: string;
    useCases: string;
  }[];
}

export async function sendWeeklySummary(payload: EmailPayload) {
  const resend = new Resend(process.env.RESEND_API_KEY);
  const { theme, top3Takeaways, developerNotes, items } = payload;

  const html = `
    <h1>Weekly Shopify Technical Update</h1>
    <p><strong>Theme:</strong> ${theme}</p>
    
    <div style="background: #f4f4f4; padding: 15px; border-radius: 8px;">
      <h2>Key Takeaways</h2>
      <ul>
        ${top3Takeaways.map((t) => `<li>${t}</li>`).join("")}
      </ul>
    </div>

    <p><strong>Developer Notes:</strong> ${developerNotes}</p>
    
    <hr />
    ${items
      .map(
        (item) => `
      <div style="margin-bottom: 25px;">
        <h3><a href="${item.url}">${item.title}</a></h3>
        <p><em>Source: ${item.source}</em></p>
        <p><strong>Technical Detail:</strong> ${item.summary}</p>
        <p><strong>Merchant Impact:</strong> ${item.merchantImpact}</p>
        <p><strong>Shopify Use-Cases:</strong> <em>${item.useCases}</em></p>
      </div>
    `
      )
      .join("")}
    <hr />
    <p>Sent by Shopify News Aggregator</p>
  `;

  try {
    const data = await resend.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: process.env.EMAIL_TO!,
      subject: "Your Weekly Shopify News Update",
      html: html,
    });

    return { success: true, data };
  } catch (error) {
    console.error("Failed to send email:", error);
    return { success: false, error };
  }
}
