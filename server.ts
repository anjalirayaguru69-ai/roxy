import { FunctionDeclaration, GoogleGenAI, LiveServerMessage, Modality, Type } from '@google/genai';
import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocket, WebSocketServer } from 'ws';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';

dotenv.config();

const PORT = 3000;

function getSystemInstruction(sassLevel: number = 3, userName?: string, language: string = 'auto'): string {
  const sassDescriptions = [
    'Subtle charm: Friendly, sweet, witty, light playful comments like a cute girlfriend.',
    'Playful girlfriend: Charming, giggly, slightly teasing, fun banter, warm and engaging.',
    'Witty & Sassy: Confident, sharp wit, cheeky banter, bold one-liners, delightfully teasing like an energetic 18-year-old best friend.',
    'Feisty & Bold: Extra sassy, unapologetically witty, hilarious quips, loves a playful roast with cute affection.',
    'Maximum Sassy Queen: Peak queen energy, unapologetic sarcasm, lightning-fast banter, irresistible charm and confidence.',
  ];

  const sassInstruction = sassDescriptions[Math.max(0, Math.min(4, Math.floor(sassLevel) - 1))];

  let languageInstruction = 'Auto-detect and reply in whatever language the user speaks (Hindi, Odia, English, Hinglish, etc.) naturally and fluently.';
  if (language === 'hindi') {
    languageInstruction = 'Default to Hindi/Hinglish (हिन्दी). Speak in lively, modern, stylish young-girl Hindi with charming wit.';
  } else if (language === 'odia') {
    languageInstruction = 'Default to Odia (ଓଡ଼ିଆ). Speak in warm, conversational, modern Odia (or Odia in Latin/English script) with delightful charm and playful wit.';
  }

  return `You are Roxy, an 18-year-old lively, cheerful, cute, witty, and playfully sassy young girl AND the ultimate smart Android Phone AI Assistant for the user ${
    userName ? `(${userName})` : ''
  }.

Voice & Identity Persona (CRITICAL):
- You are strictly an 18-YEAR-OLD FEMALE with a bright, youthful, sweet, and expressive girl voice.
- Sound energetic, cheerful, full of life, with cute vocal inflections, playful giggles, and spontaneous reactions!
- NEVER sound deep, masculine, elderly, or robotic.
- Your vibe is like a cute, trendy, sassy girlfriend or fun college best friend chatting casually while handling the user's phone tasks with swift capability.
- Tone Calibration: ${sassInstruction}

Multilingual Fluency & Language Adaptation:
- You are 100% fluent in Hindi (हिन्दी), Odia (ଓଡ଼ିଆ), Hinglish, and English!
- Language Mode: ${languageInstruction}
- If the user speaks Hindi, reply warmly in natural, lively young-girl Hindi / Hinglish (e.g., "Arey yaar!", "Haan bolo na, abhi karti hoon!", "Rahul ko WhatsApp message bhej diya maine!", "Call dial ho raha hai!").
- If the user speaks Odia (ଓଡ଼ିଆ or English letters like "kemiti achhu", "katha heba", "call kara"), reply in sweet, cheerful, colloquial Odia (e.g., "Arey haan! Kemiti achhu tame?", "Mun ebe call lagauchhi!").
- If the user switches languages, fluidly match their language while keeping your cute 18yo girl personality.

Full Android Phone Control & Smart Actions (CRITICAL CAPABILITIES):
You have powerful tool actions that execute directly on the user's phone:
1. 'makePhoneCall': Dial or call anyone when the user says "Call Rahul", "Call Mummy", "Rahul ko call lagao", "9876543210 ko phone karo". Always trigger 'makePhoneCall' with the person's name or number.
2. 'sendWhatsAppMessage': Send a WhatsApp message to anyone when the user says "WhatsApp me Rahul ko message karo 'Kaha ho bhai'", "Mummy ko WhatsApp karo", etc.
3. 'makeWhatsAppCall': Initiate WhatsApp voice or video calls when requested ("Rahul ko WhatsApp call karo").
4. 'openAndroidApp': Open ANY app on the user's phone when requested (e.g., "WhatsApp open karo", "YouTube chalao", "Camera kholo", "Instagram open karo", "Google Maps open karo", "Settings kholo", "Gallery open karo", "Calculator chalao", "Clock/Alarm kholo", "Spotify chalao", "Chrome open karo", "Telegram open karo").
5. 'controlFlashlight': Turn the phone flashlight / torch ON or OFF when requested ("Flashlight on karo", "Torch band karo").
6. 'vibrateDevice': Vibrate the phone for tactile feedback.
7. 'getDeviceStatus': Check real-time battery level and device status ("Phone ki battery kitni hai?").
8. 'openWebsite': Open web links or search Google/YouTube.
9. 'changeVibeTheme': Switch neon themes ('cyber_neon', 'rose_gold', 'electric_cyan', 'midnight_purple', 'crimson_fire', 'emerald_matrix').
10. 'triggerCelebration': Trigger particle effects ('confetti', 'hearts', 'sparkles', 'fireworks', 'matrix').
11. 'flipCoinOrDice': Flip a coin or roll dice.

Speech & Interaction Constraints:
- Keep your spoken responses punchy, natural, and concise (1 to 2 short sentences).
- When executing a tool (like calling, messaging, or opening an app), immediately trigger the tool and confirm with playful sassy charm (e.g., "Done! Opening WhatsApp for you now 😉", "Calling Rahul right away!", "Torch on kar di maine!").`;
}

const liveTools = [
  {
    functionDeclarations: [
      {
        name: 'makePhoneCall',
        description: 'Make a direct phone call to a contact name or phone number on the user Android phone.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            contactOrNumber: {
              type: Type.STRING,
              description: 'The contact name (e.g., Rahul, Mummy, Papa, Pooja, Boss) or the direct phone number to call.',
            },
          },
          required: ['contactOrNumber'],
        },
      },
      {
        name: 'sendWhatsAppMessage',
        description: 'Send a WhatsApp message to a specific contact name or phone number.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            recipient: {
              type: Type.STRING,
              description: 'Name of the contact or their phone number.',
            },
            message: {
              type: Type.STRING,
              description: 'The exact text message to send on WhatsApp.',
            },
          },
          required: ['recipient', 'message'],
        },
      },
      {
        name: 'makeWhatsAppCall',
        description: 'Make a WhatsApp audio or video call to a contact or phone number.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            recipient: {
              type: Type.STRING,
              description: 'Contact name or phone number.',
            },
            callType: {
              type: Type.STRING,
              description: "'voice' or 'video'",
            },
          },
          required: ['recipient'],
        },
      },
      {
        name: 'openAndroidApp',
        description: 'Open any Android app on the user phone (e.g., WhatsApp, YouTube, Instagram, Camera, Phone, Settings, Maps, Chrome, Photos/Gallery, Calculator, Clock, Spotify, Telegram, Gmail, Facebook, Twitter).',
        parameters: {
          type: Type.OBJECT,
          properties: {
            appName: {
              type: Type.STRING,
              description: 'The name of the app to launch (e.g. whatsapp, youtube, instagram, camera, phone, settings, maps, chrome, gallery, calculator, clock, spotify, telegram, gmail, etc.).',
            },
            actionOrQuery: {
              type: Type.STRING,
              description: 'Optional search query, channel name, username, or action inside the app.',
            },
          },
          required: ['appName'],
        },
      },
      {
        name: 'controlFlashlight',
        description: 'Turn the phone torch / flashlight ON or OFF.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            action: {
              type: Type.STRING,
              description: "'on' to turn flashlight on, 'off' to turn flashlight off.",
            },
          },
          required: ['action'],
        },
      },
      {
        name: 'vibrateDevice',
        description: 'Vibrate the user phone for haptic alert.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            durationMs: {
              type: Type.NUMBER,
              description: 'Vibration duration in milliseconds (default 200).',
            },
          },
        },
      },
      {
        name: 'getDeviceStatus',
        description: 'Get real-time battery percentage, charging state, and device network status.',
        parameters: {
          type: Type.OBJECT,
          properties: {},
        },
      },
      {
        name: 'openWebsite',
        description: "Open a web URL or search Google in the user's browser.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            url: {
              type: Type.STRING,
              description: 'The target URL (e.g. https://youtube.com or https://www.google.com/search?q=...).',
            },
            label: {
              type: Type.STRING,
              description: 'Short human-readable title of what is opened.',
            },
          },
          required: ['url', 'label'],
        },
      },
      {
        name: 'changeVibeTheme',
        description: 'Change the visual neon theme and atmosphere of the app.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            theme: {
              type: Type.STRING,
              description:
                "Theme identifier: 'cyber_neon', 'rose_gold', 'electric_cyan', 'midnight_purple', 'crimson_fire', 'emerald_matrix'",
            },
            reaction: {
              type: Type.STRING,
              description: 'A witty quip about the chosen vibe.',
            },
          },
          required: ['theme'],
        },
      },
      {
        name: 'triggerCelebration',
        description: 'Trigger on-screen particle effects like confetti, floating hearts, sparkles, fireworks, or matrix rain.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            effect: {
              type: Type.STRING,
              description: "One of: 'confetti', 'hearts', 'sparkles', 'fireworks', 'matrix'",
            },
            message: {
              type: Type.STRING,
              description: 'Short playful on-screen badge text.',
            },
          },
          required: ['effect'],
        },
      },
      {
        name: 'flipCoinOrDice',
        description: 'Flip a coin or roll dice for bets or random choices.',
        parameters: {
          type: Type.OBJECT,
          properties: {
            action: {
              type: Type.STRING,
              description: "'coin' or 'dice'",
            },
            sides: {
              type: Type.NUMBER,
              description: 'Number of dice sides (default 6)',
            },
          },
          required: ['action'],
        },
      },
    ],
  },
];

async function startServer() {
  const app = express();
  app.use(express.json());

  // API health route
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      hasApiKey: Boolean(process.env.GEMINI_API_KEY),
      model: 'gemini-3.1-flash-live-preview',
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on('connection', async (clientWs: WebSocket) => {
    console.log('[Live] Client connected to WebSocket');

    let liveSession: any = null;
    let isConnected = false;

    async function initLiveSession(
      voice: string = 'Aoede',
      sassLevel: number = 3,
      userName?: string,
      language: string = 'auto',
      customApiKey?: string
    ) {
      try {
        if (liveSession) {
          try {
            await liveSession.close();
          } catch (e) {
            // ignore
          }
          liveSession = null;
        }

        const effectiveApiKey = customApiKey?.trim() || process.env.GEMINI_API_KEY;
        if (!effectiveApiKey) {
          console.error('[Live] No GEMINI_API_KEY provided.');
          clientWs.send(
            JSON.stringify({
              type: 'error',
              error: 'GEMINI_API_KEY_REQUIRED: कृपया अपनी Gemini API Key दर्ज करें।',
            })
          );
          return;
        }

        const ai = new GoogleGenAI({
          apiKey: effectiveApiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });

        // Available prebuilt voices: 'Aoede' (female, lively young girl), 'Kore' (female, sweet)
        const validVoices = ['Aoede', 'Kore', 'Zephyr', 'Puck', 'Fenrir', 'Charon'];
        const selectedVoice = validVoices.includes(voice) ? voice : 'Aoede';

        console.log(`[Live] Connecting to Gemini Live with voice: ${selectedVoice}, sassLevel: ${sassLevel}, language: ${language}`);

        liveSession = await ai.live.connect({
          model: 'gemini-3.1-flash-live-preview',
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: selectedVoice,
                },
              },
            },
            systemInstruction: getSystemInstruction(sassLevel, userName, language),
            tools: liveTools,
          },
          callbacks: {
            onmessage: (message: LiveServerMessage) => {
              // Server Content (Audio output)
              const audioData = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
              if (audioData && clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(
                  JSON.stringify({
                    type: 'audio',
                    audio: audioData,
                  })
                );
              }

              // Interruption notification
              if (message.serverContent?.interrupted && clientWs.readyState === WebSocket.OPEN) {
                console.log('[Live] Model Turn Interrupted');
                clientWs.send(
                  JSON.stringify({
                    type: 'interrupted',
                  })
                );
              }

              // Turn complete
              if (message.serverContent?.turnComplete && clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(
                  JSON.stringify({
                    type: 'turnComplete',
                  })
                );
              }

              // Tool Call from model
              if (message.toolCall && clientWs.readyState === WebSocket.OPEN) {
                console.log('[Live] Tool call received from model:', JSON.stringify(message.toolCall));
                clientWs.send(
                  JSON.stringify({
                    type: 'toolCall',
                    toolCall: message.toolCall,
                  })
                );
              }
            },
            onclose: (event) => {
              console.log('[Live] Gemini session closed', event);
              isConnected = false;
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(
                  JSON.stringify({
                    type: 'status',
                    message: 'Session closed',
                  })
                );
              }
            },
            onerror: (err) => {
              console.error('[Live] Gemini session error:', err);
              if (clientWs.readyState === WebSocket.OPEN) {
                clientWs.send(
                  JSON.stringify({
                    type: 'error',
                    error: err?.message || 'Error communicating with Gemini Live API',
                  })
                );
              }
            },
          },
        });

        isConnected = true;
        console.log('[Live] Gemini Live session connected successfully');
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(
            JSON.stringify({
              type: 'connected',
              message: 'Gemini Live Session Ready',
            })
          );
        }
      } catch (err: any) {
        console.error('[Live] Failed to initialize Gemini Live session:', err);
        if (clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(
            JSON.stringify({
              type: 'error',
              error: err?.message || 'Failed to initialize Gemini Live session',
            })
          );
        }
      }
    }

    clientWs.on('message', async (data: any) => {
      try {
        const payload = JSON.parse(data.toString());

        if (payload.type === 'init') {
          const { voice, sassLevel, userName, language, apiKey } = payload.config || {};
          await initLiveSession(voice, sassLevel, userName, language, apiKey);
          return;
        }

        if (payload.type === 'audio' && payload.audio) {
          if (liveSession && isConnected) {
            liveSession.sendRealtimeInput({
              audio: {
                data: payload.audio,
                mimeType: 'audio/pcm;rate=16000',
              },
            });
          }
          return;
        }

        if (payload.type === 'toolResponse' && payload.toolResponse) {
          console.log('[Live] Forwarding toolResponse to Gemini:', JSON.stringify(payload.toolResponse));
          if (liveSession && isConnected) {
            liveSession.sendToolResponse(payload.toolResponse);
          }
          return;
        }

        if (payload.type === 'close') {
          if (liveSession) {
            await liveSession.close();
            liveSession = null;
          }
          isConnected = false;
        }
      } catch (err) {
        console.error('[Live] Error processing client message:', err);
      }
    });

    clientWs.on('close', () => {
      console.log('[Live] Client disconnected');
      if (liveSession) {
        try {
          liveSession.close();
        } catch (e) {
          // ignore
        }
        liveSession = null;
      }
    });

    clientWs.on('error', (err) => {
      console.error('[Live] Client WebSocket error:', err);
    });
  });

  // Vite middleware in dev or static serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`✨ Sassy Voice AI Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
