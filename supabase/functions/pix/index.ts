import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const asaasApiKey = Deno.env.get("ASAAS_API_KEY") ?? "";
const asaasBaseUrl = (
  Deno.env.get("ASAAS_BASE_URL") ?? "https://api-sandbox.asaas.com/v3"
).replace(/\/+$/, "");

const db = createClient(supabaseUrl, serviceRoleKey);

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function asaasRequest(path: string, body?: unknown) {
  const res = await fetch(`${asaasBaseUrl}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      access_token: asaasApiKey,
      "Content-Type": "application/json",
      "User-Agent": "super-blox-pix",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json: Record<string, unknown> = {};
  try {
    json = text ? JSON.parse(text) : {};
  } catch {
    json = { raw: text };
  }

  if (!res.ok) {
    throw new Error(`Asaas ${res.status}: ${JSON.stringify(json)}`);
  }

  return json;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "method_not_allowed" }, 405);
  }

  try {
    if (!asaasApiKey) {
      return jsonResponse({ error: "missing_asaas_api_key" }, 500);
    }

    const { order_id, cpf, email, nome } = await req.json();
    const cpfLimpo = String(cpf ?? "").replace(/\D/g, "");

    if (!order_id || (cpfLimpo.length !== 11 && cpfLimpo.length !== 14)) {
      return jsonResponse({ error: "invalid_input" }, 400);
    }

    const { data: pedido, error: pedidoError } = await db
      .from("sb_pedidos")
      .select("id, usuario_id, valor_total, status, expira_em")
      .eq("id", order_id)
      .eq("status", "pendente")
      .maybeSingle();

    if (pedidoError || !pedido) {
      return jsonResponse({ error: "pedido_invalido" }, 404);
    }

    if (pedido.expira_em && new Date(pedido.expira_em).getTime() <= Date.now()) {
      return jsonResponse({ error: "pedido_expirado" }, 400);
    }

    const { data: cobrancaExistente } = await db
      .from("sb_cobrancas")
      .select("gateway_id")
      .eq("pedido_id", pedido.id)
      .limit(1)
      .maybeSingle();

    let paymentId = cobrancaExistente?.gateway_id ?? "";

    if (!paymentId) {
      const customer = (await asaasRequest("/customers", {
        name: String(nome || email || "Cliente Super Blox"),
        email: String(email || "cliente@superblox.local"),
        cpfCnpj: cpfLimpo,
      })) as { id: string };

      const dueDate = new Date().toLocaleDateString("en-CA", {
        timeZone: "America/Sao_Paulo",
      });

      const payment = (await asaasRequest("/payments", {
        customer: customer.id,
        billingType: "PIX",
        value: Number(pedido.valor_total),
        dueDate,
        externalReference: String(pedido.id),
        description: `Pedido ${pedido.id} - Super Blox`,
      })) as { id: string };

      paymentId = payment.id;

      await db.from("sb_cobrancas").insert({
        pedido_id: pedido.id,
        gateway_id: paymentId,
        status: "pendente",
      });
    }

    const qrData = (await asaasRequest(
      `/payments/${encodeURIComponent(paymentId)}/pixQrCode`,
    )) as Record<string, unknown>;

    return jsonResponse({
      payment_id: paymentId,
      pix: qrData,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return jsonResponse({ error: "pix_error", detail: message }, 500);
  }
});
