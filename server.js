const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

// === CONFIG ===
const VERIFY_TOKEN = "movvi_token"; // você pode mudar
const WHATSAPP_TOKEN = "EAASygrB4q0IBQIA4PkgvlZCirOeynTd8xmlJhIomte5egZCVsf4yZAH8qZBgW4H1e3tRTIdNfzoCKVa8CUpSySZCkg166zwW3tc3ZCrY3SdwnBqRCVa5C0dkpy2ySBfwIXWxyRd7IfsV09wVIqJNQWwo2xZBMk18JlE79Mpxxa60G4QLyC9UBkAKiXmOIQLhPGkqjZA750fqbR7jW89gDBfVRuiFZCsDCg32CoKQCM5HaJBaMe4MjmpkeiSoJ6UZBH5n7A0fQjtKKzoeJ1wAMtFuJp"; // seu token
const PHONE_NUMBER_ID = "803499252857026"; // seu número Cloud API

// === WEBHOOK GET (Validação do Facebook) ===
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    console.log("Webhook verificado!");
    res.status(200).send(challenge);
  } else {
    res.sendStatus(403);
  }
});

// === WEBHOOK POST (Recebimento de mensagens) ===
app.post("/webhook", async (req, res) => {
  const data = req.body;

  if (data?.entry?.[0]?.changes?.[0]?.value?.messages?.[0]) {
    const message = data.entry[0].changes[0].value.messages[0];
    const from = message.from; // número do usuário
    const text = message.text?.body || "";

    console.log("Mensagem recebida:", text);

    // Responde automaticamente
    await sendMessage(from, "Olá! Sou o Movvi. Como posso ajudar?");
  }

  res.sendStatus(200);
});

// === Função enviar mensagem ===
async function sendMessage(to, msg) {
  try {
    await axios.post(
      `https://graph.facebook.com/v22.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to: to,
        text: { body: msg }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
  } catch (e) {
    console.error("Erro ao enviar mensagem:", e.response?.data || e);
  }
}

// === INICIA O SERVIDOR ===
app.listen(10000, () => {
  console.log("🚀 Servidor rodando na porta 10000");
});
