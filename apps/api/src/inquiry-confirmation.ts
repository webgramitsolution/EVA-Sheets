type Inquiry = { name: string; reference: string };

const brand = "EVA Rubber Sheet Solutions";
const website = "https://evasheet.webgramitsolution.com";
const escapeHtml = (text: string) => text.replace(/[&<>"']/g, character =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" } as Record<string, string>)[character] ?? character
);

export function inquiryConfirmation({name, reference}: Inquiry) {
  const introduction = "Thank you for reaching out to EVA Rubber Sheet Solutions. We've received your inquiry. Our team will review it and get back to you shortly.";
  const followUp = "If you have more details to share, simply reply to this email and keep your reference handy.";
  return {
    subject: "We received your inquiry | " + reference,
    text: [
      "Hello " + name + ",", introduction, "Inquiry reference: " + reference,
      followUp, "Warm regards,\n" + brand, website,
    ].join("\n\n"),
    html: `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Inquiry received</title></head>
<body style="margin:0;background:#f9f9f9;color:#13243a;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f9f9f9"><tr><td align="center" style="padding:32px 16px;">
<!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:600px;border:1px solid #e1e8ef;border-radius:16px;">
<tr><td style="padding:26px 28px 20px;border-bottom:1px solid #e9eef4;">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td aria-hidden="true" bgcolor="#0879e8" style="width:8px;height:28px;">&nbsp;</td>
<td width="3">&nbsp;</td><td aria-hidden="true" bgcolor="#08a99d" style="width:8px;height:28px;">&nbsp;</td>
<td style="padding-left:10px;font-size:22px;line-height:1.12;font-weight:bold;color:#13243a;">EVA Rubber<br><span style="font-size:9px;letter-spacing:2px;color:#53677d;">SHEET SOLUTIONS</span></td>
</tr></table>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 18px;font-size:26px;line-height:1.2;color:#13243a;">Thank you for your inquiry</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6;">Hello ${escapeHtml(name)},</p>
<p style="margin:0 0 22px;font-size:15px;line-height:1.6;">${introduction}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#edf6ff" style="border-radius:8px;">
<tr><td style="padding:15px 16px;color:#174d86;font-size:13px;line-height:1.5;">Inquiry reference<br><strong style="font-size:17px;">${escapeHtml(reference)}</strong></td></tr>
</table>
<p style="margin:22px 0 16px;font-size:15px;line-height:1.6;">${followUp}</p>
<p style="margin:0;font-size:15px;line-height:1.55;">Warm regards,<br><strong>${brand}</strong></p>
</td></tr>
<tr><td style="padding:18px 28px;border-top:1px solid #e9eef4;font-size:13px;"><a href="${website}" style="color:#075ee8;text-decoration:underline;">Visit EVA Rubber Sheet Solutions</a></td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`,
  };
}
