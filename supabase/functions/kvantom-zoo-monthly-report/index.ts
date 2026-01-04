import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.53.0";
import { Resend } from "npm:resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface Transaction {
  id: string;
  amount: number;
  currency: string;
  status: string;
  tier: string | null;
  created_at: string;
}

const formatCurrency = (amount: number, currency: string = "HUF"): string => {
  return new Intl.NumberFormat("hu-HU", {
    style: "currency",
    currency: currency,
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (date: Date): string => {
  return date.toLocaleDateString("hu-HU", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

const formatDateTime = (date: Date): string => {
  return date.toLocaleString("hu-HU", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const generateHtmlReport = (
  transactions: Transaction[],
  monthStart: Date,
  monthEnd: Date
): string => {
  const totalIncome = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);
  const balance = totalIncome - totalExpense;

  const monthName = monthStart.toLocaleDateString("hu-HU", {
    year: "numeric",
    month: "long",
  });

  // Generate daily chart data
  const daysInMonth = monthEnd.getDate();
  const chartData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const dailyTx = transactions.filter((tx) => {
      const d = new Date(tx.created_at);
      return d.getDate() === day;
    });
    const income = dailyTx
      .filter((t) => t.amount > 0)
      .reduce((s, t) => s + t.amount, 0);
    const expense = dailyTx
      .filter((t) => t.amount < 0)
      .reduce((s, t) => s + Math.abs(t.amount), 0);
    return { day, income, expense };
  });

  const maxValue = Math.max(
    ...chartData.map((c) => Math.max(c.income, c.expense, 1))
  );

  return `
<!DOCTYPE html>
<html lang="hu">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kvantom-Zoo Finance - Havi Riport</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #0a0a0a 0%, #1a0a2e 100%);
      color: #fff;
      padding: 40px;
      min-height: 100vh;
    }
    .container { max-width: 900px; margin: 0 auto; }
    .header {
      text-align: center;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 2px solid #a855f7;
    }
    .logo {
      font-size: 28px;
      margin-bottom: 10px;
    }
    .header h1 {
      color: #a855f7;
      font-size: 32px;
      margin-bottom: 8px;
    }
    .header p {
      color: #888;
      font-size: 14px;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 20px;
      margin-bottom: 40px;
    }
    .stat-card {
      background: rgba(26, 26, 26, 0.8);
      border: 1px solid #333;
      border-radius: 16px;
      padding: 24px;
      text-align: center;
      transition: transform 0.2s;
    }
    .stat-card.income { border-color: #22c55e; }
    .stat-card.expense { border-color: #ef4444; }
    .stat-card.balance { border-color: #a855f7; }
    .stat-label {
      color: #888;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .stat-value {
      font-size: 28px;
      font-weight: bold;
    }
    .stat-value.green { color: #22c55e; }
    .stat-value.red { color: #ef4444; }
    .stat-value.purple { color: #a855f7; }
    
    .chart-section {
      background: rgba(26, 26, 26, 0.8);
      border: 1px solid #333;
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 40px;
    }
    .chart-title {
      color: #a855f7;
      font-size: 18px;
      margin-bottom: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .chart-container {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      height: 200px;
      padding: 10px 0;
      border-bottom: 1px solid #333;
    }
    .chart-bar-group {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .chart-bars {
      display: flex;
      gap: 2px;
      align-items: flex-end;
      height: 180px;
    }
    .chart-bar {
      width: 8px;
      border-radius: 4px 4px 0 0;
      min-height: 2px;
    }
    .chart-bar.income { background: linear-gradient(to top, #16a34a, #22c55e); }
    .chart-bar.expense { background: linear-gradient(to top, #dc2626, #ef4444); }
    .chart-label {
      font-size: 10px;
      color: #666;
    }
    .chart-legend {
      display: flex;
      justify-content: center;
      gap: 24px;
      margin-top: 16px;
    }
    .legend-item {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      color: #888;
    }
    .legend-dot {
      width: 12px;
      height: 12px;
      border-radius: 50%;
    }
    .legend-dot.income { background: #22c55e; }
    .legend-dot.expense { background: #ef4444; }
    
    .section-title {
      color: #a855f7;
      font-size: 18px;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: rgba(26, 26, 26, 0.8);
      border-radius: 16px;
      overflow: hidden;
    }
    th, td {
      padding: 16px;
      text-align: left;
      border-bottom: 1px solid #333;
    }
    th {
      background: rgba(37, 37, 37, 0.8);
      color: #a855f7;
      font-weight: 600;
      font-size: 14px;
    }
    tr:last-child td { border-bottom: none; }
    tr:hover { background: rgba(168, 85, 247, 0.05); }
    .amount-positive { color: #22c55e; font-weight: 600; }
    .amount-negative { color: #ef4444; font-weight: 600; }
    .status-badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
    }
    .status-completed {
      background: rgba(34, 197, 94, 0.2);
      color: #22c55e;
    }
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #333;
      color: #666;
      font-size: 12px;
    }
    .footer p { margin: 4px 0; }
    .checksum {
      font-family: monospace;
      color: #555;
      font-size: 10px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="logo">⚡ Kvantom-Zoo Finance</div>
      <h1>Havi Pénzügyi Riport</h1>
      <p>${monthName} • Generálva: ${formatDateTime(new Date())}</p>
    </div>

    <div class="stats-grid">
      <div class="stat-card income">
        <div class="stat-label">💰 Havi bevétel</div>
        <div class="stat-value green">+${formatCurrency(totalIncome)}</div>
      </div>
      <div class="stat-card expense">
        <div class="stat-label">💸 Havi kiadás</div>
        <div class="stat-value red">-${formatCurrency(totalExpense)}</div>
      </div>
      <div class="stat-card balance">
        <div class="stat-label">📊 Egyenleg</div>
        <div class="stat-value purple">${formatCurrency(balance)}</div>
      </div>
    </div>

    <div class="chart-section">
      <div class="chart-title">📈 Napi bontás</div>
      <div class="chart-container">
        ${chartData
          .map(
            (d) => `
          <div class="chart-bar-group">
            <div class="chart-bars">
              <div class="chart-bar income" style="height: ${
                (d.income / maxValue) * 180
              }px"></div>
              <div class="chart-bar expense" style="height: ${
                (d.expense / maxValue) * 180
              }px"></div>
            </div>
            <div class="chart-label">${d.day}</div>
          </div>
        `
          )
          .join("")}
      </div>
      <div class="chart-legend">
        <div class="legend-item">
          <div class="legend-dot income"></div>
          Bevétel
        </div>
        <div class="legend-item">
          <div class="legend-dot expense"></div>
          Kiadás
        </div>
      </div>
    </div>

    <div class="section-title">📋 Tranzakciók (${transactions.length} db)</div>
    <table>
      <thead>
        <tr>
          <th>Dátum</th>
          <th>Leírás</th>
          <th>Összeg</th>
          <th>Státusz</th>
        </tr>
      </thead>
      <tbody>
        ${
          transactions.length > 0
            ? transactions
                .map(
                  (tx) => `
          <tr>
            <td>${formatDateTime(new Date(tx.created_at))}</td>
            <td>${tx.tier || "Tranzakció"}</td>
            <td class="${tx.amount >= 0 ? "amount-positive" : "amount-negative"}">
              ${tx.amount >= 0 ? "+" : ""}${formatCurrency(tx.amount, tx.currency)}
            </td>
            <td><span class="status-badge status-completed">${tx.status}</span></td>
          </tr>
        `
                )
                .join("")
            : `<tr><td colspan="4" style="text-align: center; color: #888;">Nincs tranzakció ebben a hónapban</td></tr>`
        }
      </tbody>
    </table>

    <div class="footer">
      <p>⚡ Kvantom-Zoo Finance v1.0 • Belső pénzügyi rendszer</p>
      <p>Ez a riport automatikusan generálódott. Bizalmas információkat tartalmaz.</p>
      <p class="checksum">Report ID: KZ-${Date.now().toString(36).toUpperCase()}</p>
    </div>
  </div>
</body>
</html>
  `;
};

// Generate PDF from HTML using a simple base64 Data URI approach
// Note: For production, consider using a PDF generation service
const generatePdfContent = (htmlReport: string): string => {
  // Create a base64-encoded HTML content that can be opened as PDF-like document
  const encoder = new TextEncoder();
  const htmlBytes = encoder.encode(htmlReport);
  const base64Html = btoa(String.fromCharCode(...htmlBytes));
  return base64Html;
};

// Calculate report checksum for verification
const calculateChecksum = (content: string): string => {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    const char = content.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
};

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log("🚀 Kvantom-Zoo Monthly Report generation started");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const slackWebhookUrl = Deno.env.get("SLACK_WEBHOOK_URL");

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Parse request body for custom options
    let targetEmail = "admin@kvantom-zoo.io";
    let sendEmail = true;
    let archiveToStorage = true;

    try {
      const body = await req.json();
      if (body.email) targetEmail = body.email;
      if (body.sendEmail === false) sendEmail = false;
      if (body.archiveToStorage === false) archiveToStorage = false;
    } catch {
      // No body or invalid JSON, use defaults
    }

    // Calculate previous month range
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59);

    console.log(`📅 Generating report for: ${monthStart.toISOString()} - ${monthEnd.toISOString()}`);

    // Fetch transactions for the previous month
    const { data: transactions, error: txError } = await supabase
      .from("payments")
      .select("*")
      .gte("created_at", monthStart.toISOString())
      .lte("created_at", monthEnd.toISOString())
      .order("created_at", { ascending: false });

    if (txError) {
      console.error("❌ Error fetching transactions:", txError);
      throw new Error(`Failed to fetch transactions: ${txError.message}`);
    }

    console.log(`📊 Found ${transactions?.length || 0} transactions`);

    // Generate HTML report
    const htmlReport = generateHtmlReport(
      transactions || [],
      monthStart,
      monthEnd
    );

    // Calculate checksum for verification
    const reportChecksum = calculateChecksum(htmlReport);
    console.log(`🔐 Report checksum: ${reportChecksum}`);

    const yearMonth = `${monthStart.getFullYear()}-${String(monthStart.getMonth() + 1).padStart(2, "0")}`;
    const htmlFileName = `kvantom-zoo-report-${yearMonth}.html`;
    const pdfFileName = `kvantom-zoo-report-${yearMonth}.pdf`;
    
    let storageUrl = "#";
    let storedToStorage = false;

    // Archive to Supabase Storage
    if (archiveToStorage) {
      try {
        // Check if bucket exists, if not create it
        const { data: buckets } = await supabase.storage.listBuckets();
        const reportsBucketExists = buckets?.some(b => b.name === 'reports');
        
        if (!reportsBucketExists) {
          console.log("📁 Creating 'reports' storage bucket...");
          const { error: createBucketError } = await supabase.storage.createBucket('reports', {
            public: false,
            fileSizeLimit: 10485760, // 10MB
          });
          if (createBucketError) {
            console.warn("⚠️ Could not create bucket:", createBucketError.message);
          }
        }

        // Upload HTML report
        const htmlBlob = new Blob([htmlReport], { type: 'text/html' });
        const htmlPath = `monthly/${yearMonth}/${htmlFileName}`;
        
        const { error: uploadError } = await supabase.storage
          .from('reports')
          .upload(htmlPath, htmlBlob, {
            contentType: 'text/html',
            upsert: true,
          });

        if (uploadError) {
          console.warn("⚠️ HTML upload error:", uploadError.message);
        } else {
          console.log(`✅ HTML archived to: ${htmlPath}`);
          storedToStorage = true;
          
          // Get signed URL for download (valid for 7 days)
          const { data: signedUrlData } = await supabase.storage
            .from('reports')
            .createSignedUrl(htmlPath, 604800); // 7 days
          
          if (signedUrlData?.signedUrl) {
            storageUrl = signedUrlData.signedUrl;
          }
        }

      } catch (storageError: any) {
        console.warn("⚠️ Storage archiving failed:", storageError.message);
      }
    }

    // Store report metadata in export_history
    const exportId = `kz_report_${Date.now()}`;
    const { error: historyError } = await supabase.from("export_history").insert({
      export_id: exportId,
      export_type: "monthly_report",
      file_name: htmlFileName,
      file_path: `/reports/monthly/${yearMonth}/${htmlFileName}`,
      file_size_bytes: new TextEncoder().encode(htmlReport).length,
      download_url: storageUrl,
      user_id: "00000000-0000-0000-0000-000000000000", // System user
      status: "completed",
    });

    if (historyError) {
      console.warn("⚠️ Could not save to export history:", historyError.message);
    }

    // Send email if configured
    let emailSent = false;
    if (sendEmail && resendApiKey) {
      const resend = new Resend(resendApiKey);

      const monthName = monthStart.toLocaleDateString("hu-HU", {
        year: "numeric",
        month: "long",
      });

      const totalIncome = (transactions || [])
        .filter((t) => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);
      const totalExpense = (transactions || [])
        .filter((t) => t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0);
      const balance = totalIncome - totalExpense;

      const emailHtml = `
        <div style="font-family: 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #0a0a0a; color: #fff; padding: 30px; border-radius: 16px;">
          <div style="text-align: center; border-bottom: 2px solid #a855f7; padding-bottom: 20px; margin-bottom: 20px;">
            <h1 style="color: #a855f7; margin: 0;">⚡ Kvantom-Zoo Finance</h1>
            <p style="color: #888; margin-top: 8px;">Havi Pénzügyi Riport - ${monthName}</p>
          </div>
          
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin-bottom: 25px;">
            <div style="background: rgba(34, 197, 94, 0.1); border: 1px solid #22c55e; border-radius: 12px; padding: 15px; text-align: center;">
              <div style="color: #888; font-size: 12px;">Bevétel</div>
              <div style="color: #22c55e; font-size: 18px; font-weight: bold;">+${formatCurrency(totalIncome)}</div>
            </div>
            <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid #ef4444; border-radius: 12px; padding: 15px; text-align: center;">
              <div style="color: #888; font-size: 12px;">Kiadás</div>
              <div style="color: #ef4444; font-size: 18px; font-weight: bold;">-${formatCurrency(totalExpense)}</div>
            </div>
            <div style="background: rgba(168, 85, 247, 0.1); border: 1px solid #a855f7; border-radius: 12px; padding: 15px; text-align: center;">
              <div style="color: #888; font-size: 12px;">Egyenleg</div>
              <div style="color: #a855f7; font-size: 18px; font-weight: bold;">${formatCurrency(balance)}</div>
            </div>
          </div>

          <p style="color: #888; font-size: 14px; text-align: center;">
            📎 A részletes riport HTML mellékletként csatolva.
          </p>
          
          ${storedToStorage ? `
          <p style="color: #666; font-size: 12px; text-align: center; margin-top: 15px;">
            📁 A riport archiválva lett a Supabase Storage-be.
          </p>
          ` : ''}

          <div style="text-align: center; margin-top: 25px; padding-top: 20px; border-top: 1px solid #333; color: #666; font-size: 12px;">
            <p>Kvantom-Zoo Finance v1.0 • Automatikus riport</p>
            <p>Generálva: ${formatDateTime(new Date())}</p>
            <p style="font-family: monospace; color: #555; font-size: 10px;">Checksum: ${reportChecksum}</p>
          </div>
        </div>
      `;

      try {
        const emailResponse = await resend.emails.send({
          from: "Kvantom-Zoo Finance <onboarding@resend.dev>",
          to: [targetEmail],
          subject: `📊 Kvantom-Zoo - Havi Riport (${monthName})`,
          html: emailHtml,
          attachments: [
            {
              filename: htmlFileName,
              content: Buffer.from(htmlReport).toString("base64"),
            },
          ],
        });

        console.log("✅ Email sent successfully:", emailResponse);
        emailSent = true;
      } catch (emailError: any) {
        console.error("❌ Email sending failed:", emailError);
        
        // Send error notification to Slack if configured
        if (slackWebhookUrl) {
          try {
            await fetch(slackWebhookUrl, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                text: `❌ Kvantom-Zoo havi riport email küldési hiba: ${emailError.message}`,
                blocks: [
                  {
                    type: "section",
                    text: {
                      type: "mrkdwn",
                      text: `*❌ Kvantom-Zoo Finance - Email hiba*\n\nA havi riport (${monthName}) email küldése sikertelen.\n\n*Hiba:* \`${emailError.message}\`\n*Cél email:* ${targetEmail}`,
                    },
                  },
                ],
              }),
            });
            console.log("📢 Slack notification sent");
          } catch (slackError) {
            console.error("❌ Slack notification failed:", slackError);
          }
        }
      }
    } else {
      console.log("ℹ️ Email sending skipped (no RESEND_API_KEY or sendEmail=false)");
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Monthly report generated successfully",
        reportMonth: yearMonth,
        transactionCount: transactions?.length || 0,
        emailSent,
        storedToStorage,
        storageUrl: storedToStorage ? storageUrl : null,
        checksum: reportChecksum,
        exportId,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error: any) {
    console.error("❌ Report generation error:", error);

    // Send critical error notification to Slack if configured
    const slackWebhookUrl = Deno.env.get("SLACK_WEBHOOK_URL");
    if (slackWebhookUrl) {
      try {
        await fetch(slackWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: `🚨 Kvantom-Zoo havi riport generálási KRITIKUS HIBA: ${error.message}`,
            blocks: [
              {
                type: "section",
                text: {
                  type: "mrkdwn",
                  text: `*🚨 KRITIKUS HIBA - Kvantom-Zoo Finance*\n\nA havi riport generálása sikertelen.\n\n*Hiba:* \`${error.message}\`\n*Időpont:* ${new Date().toISOString()}`,
                },
              },
            ],
          }),
        });
      } catch {
        // Ignore Slack errors in error handler
      }
    }

    return new Response(
      JSON.stringify({
        success: false,
        error: error.message,
      }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
};

serve(handler);
