import handleCORS from "./utils/cors.js";
import dotenv from "dotenv";

dotenv.config();
export default async function handler(req, res) {
  if (handleCORS(req, res)) return;

  try {
    const BOT_TOKEN = process.env.BOT_TOKEN;
    const CLIENT_ID = process.env.CLIENT_ID;
    const BOT_ID = process.env.BOT_ID;
    const STREAMER_ID = process.env.STREAMER_CHANNEL_ID; // Temporary, will obtain with JWT token later.

    if (!BOT_TOKEN || !CLIENT_ID || !BOT_ID || !STREAMER_ID) {
      return res.status(500).json({ error: "Server configuration error." });
    }

    const { item, username } = req.body;
    if (!item || !username) {
      return res.status(400).json({
        error: "Missing required parameters.",
        details: "Item and Username are required."
      });
    }

    const message = `☕ @${username} just ordered ${item}!`;
    console.log('Sending message:', message);
    console.log('To channel:', STREAMER_ID);

    const response = await fetch(`https://api.twitch.tv/helix/chat/messages`, {
      method: "POST",
      headers: {
        "Client-ID": CLIENT_ID,
        'Authorization': `Bearer ${BOT_TOKEN}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        "broadcaster_id": STREAMER_ID,
        "sender_id": BOT_ID,
        "message": message
      })
    })

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Twitch API error:', errorText);
      return res.status(500).json({
        error: 'Failed to send message to Twitch chat.',
        details: errorText,
        status: response.status
      });
    }

    const result = await response.json();
    return res.status(200).json({
      success: true,
      message: 'Order sent to chat!',
      data: result
    });
  }
  catch (error) {
    console.error("Server error:", error);
    return res.status(500).json({
      error: "Internal server error.",
      details: error
    });
  }
}