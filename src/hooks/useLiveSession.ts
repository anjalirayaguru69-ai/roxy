import { useCallback, useEffect, useRef, useState } from 'react';
import { AudioRecorder } from '../audio/AudioRecorder';
import { AudioStreamer } from '../audio/AudioStreamer';
import {
  CelebrationData,
  ClientToServerMessage,
  PersonaConfig,
  ServerToClientMessage,
  SessionState,
  ToolCallItem,
  VibeTheme,
} from '../types';
import {
  ANDROID_APPS,
  findContact,
  getDeviceBatteryInfo,
  getSavedContacts,
  sanitizePhoneNumber,
  toggleFlashlight,
  triggerVibration,
} from '../utils/phoneController';

const DEFAULT_PERSONA: PersonaConfig = {
  name: 'Roxy',
  voice: 'Aoede', // 18-year-old lively female voice
  sassLevel: 3,
  vibe: 'cyber_neon',
  autoExecuteTools: true,
  language: 'auto',
};

export function useLiveSession() {
  const [sessionState, setSessionState] = useState<SessionState>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [personaConfig, setPersonaConfig] = useState<PersonaConfig>(() => {
    try {
      const saved = localStorage.getItem('sassy_voice_persona');
      const savedKey = localStorage.getItem('gemini_user_api_key') || '';
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.voice !== 'Aoede' && parsed.voice !== 'Kore') {
          parsed.voice = 'Aoede';
        }
        return { ...DEFAULT_PERSONA, ...parsed, apiKey: savedKey || parsed.apiKey };
      }
      if (savedKey) {
        return { ...DEFAULT_PERSONA, apiKey: savedKey };
      }
    } catch (e) {
      // fallback
    }
    return DEFAULT_PERSONA;
  });

  const [toolCalls, setToolCalls] = useState<ToolCallItem[]>([]);
  const [activeCelebration, setActiveCelebration] = useState<CelebrationData | null>(null);
  const [inputVolume, setInputVolume] = useState<number>(0);
  const [outputVolume, setOutputVolume] = useState<number>(0);

  const wsRef = useRef<WebSocket | null>(null);
  const recorderRef = useRef<AudioRecorder | null>(null);
  const streamerRef = useRef<AudioStreamer | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const personaRef = useRef<PersonaConfig>(personaConfig);

  useEffect(() => {
    personaRef.current = personaConfig;
    localStorage.setItem('sassy_voice_persona', JSON.stringify(personaConfig));
    if (personaConfig.apiKey) {
      localStorage.setItem('gemini_user_api_key', personaConfig.apiKey);
    }
  }, [personaConfig]);

  // Visualizer volume polling loop
  const updateVolumes = useCallback(() => {
    if (recorderRef.current && recorderRef.current.getIsRecording()) {
      const { volume } = recorderRef.current.getAnalyserData();
      setInputVolume(volume);
    } else {
      setInputVolume(0);
    }

    if (streamerRef.current && streamerRef.current.getIsPlaying()) {
      const { volume } = streamerRef.current.getAnalyserData();
      setOutputVolume(volume);
    } else {
      setOutputVolume(0);
    }

    animFrameRef.current = requestAnimationFrame(updateVolumes);
  }, []);

  useEffect(() => {
    animFrameRef.current = requestAnimationFrame(updateVolumes);
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, [updateVolumes]);

  const sendWsMessage = useCallback((msg: ClientToServerMessage) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(msg));
    }
  }, []);

  // Handle Android Phone & Model tool execution
  const executeToolCall = useCallback(
    async (toolCall: { functionCalls: Array<{ id: string; name: string; args: Record<string, any> }> }) => {
      const functionResponses: Array<{ id: string; name: string; response: { output: any } }> = [];

      for (const fc of toolCall.functionCalls) {
        const item: ToolCallItem = {
          id: fc.id || Math.random().toString(),
          name: fc.name,
          args: fc.args || {},
          timestamp: Date.now(),
          status: 'pending',
        };

        setToolCalls((prev) => [item, ...prev.slice(0, 9)]);
        let result: any = { success: true };

        try {
          // 1. MAKE PHONE CALL
          if (fc.name === 'makePhoneCall') {
            const { contactOrNumber } = fc.args;
            let targetPhone = '';
            let contactName = contactOrNumber;

            const matchedContact = findContact(contactOrNumber);
            if (matchedContact) {
              targetPhone = matchedContact.phone;
              contactName = matchedContact.name;
            } else {
              targetPhone = sanitizePhoneNumber(contactOrNumber);
            }

            triggerVibration([100, 50, 100]);

            // Open phone dialer
            if (targetPhone) {
              const telUri = `tel:${targetPhone}`;
              window.location.href = telUri;
              result = {
                status: 'dialing',
                contactName,
                phone: targetPhone,
                message: `Dialing ${contactName} (${targetPhone}) on phone dialer.`,
              };
            } else {
              window.location.href = 'tel:';
              result = {
                status: 'opened_dialer',
                message: 'Opening phone dialer screen.',
              };
            }
          }

          // 2. SEND WHATSAPP MESSAGE
          else if (fc.name === 'sendWhatsAppMessage') {
            const { recipient, message } = fc.args;
            const matched = findContact(recipient);
            let phoneNum = matched ? matched.phone : sanitizePhoneNumber(recipient);
            const cleanPhone = phoneNum.replace(/[^\d]/g, '');

            triggerVibration([80, 40, 80]);

            let whatsappUrl = '';
            if (cleanPhone && cleanPhone.length >= 10) {
              whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message || '')}`;
            } else {
              whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`[To ${recipient}] ${message || ''}`)}`;
            }

            // Launch WhatsApp
            window.open(whatsappUrl, '_blank');
            result = {
              status: 'whatsapp_opened',
              recipient: matched ? matched.name : recipient,
              phone: cleanPhone || 'unknown',
              messageSent: message,
            };
          }

          // 3. MAKE WHATSAPP CALL
          else if (fc.name === 'makeWhatsAppCall') {
            const { recipient, callType = 'voice' } = fc.args;
            const matched = findContact(recipient);
            let phoneNum = matched ? matched.phone : sanitizePhoneNumber(recipient);
            const cleanPhone = phoneNum.replace(/[^\d]/g, '');

            triggerVibration([120, 60, 120]);

            // Open contact in WhatsApp
            const targetUrl = cleanPhone
              ? `https://wa.me/${cleanPhone}`
              : `whatsapp://`;
            window.open(targetUrl, '_blank');

            result = {
              status: 'whatsapp_call_initiated',
              recipient: matched ? matched.name : recipient,
              callType,
            };
          }

          // 4. OPEN ANDROID APP
          else if (fc.name === 'openAndroidApp') {
            const { appName, actionOrQuery } = fc.args;
            const cleanApp = (appName || '').toLowerCase().trim();
            const appConfig = ANDROID_APPS[cleanApp];

            triggerVibration(100);

            if (appConfig) {
              const url = appConfig.fallbackUrl(actionOrQuery);
              window.open(url, '_blank');
              result = {
                status: 'app_launched',
                app: appConfig.name,
                package: appConfig.packageId,
              };
            } else {
              // Generic app search or Google search
              const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(appName + ' ' + (actionOrQuery || ''))}`;
              window.open(searchUrl, '_blank');
              result = {
                status: 'app_searched',
                app: appName,
                url: searchUrl,
              };
            }
          }

          // 5. CONTROL FLASHLIGHT / TORCH
          else if (fc.name === 'controlFlashlight') {
            const { action } = fc.args;
            const turnOn = action === 'on';
            const torchResult = await toggleFlashlight(turnOn);
            triggerVibration(50);
            result = torchResult;
          }

          // 6. VIBRATE DEVICE
          else if (fc.name === 'vibrateDevice') {
            const { durationMs = 200 } = fc.args;
            const success = triggerVibration(durationMs);
            result = { status: success ? 'vibrated' : 'unsupported', durationMs };
          }

          // 7. GET DEVICE STATUS
          else if (fc.name === 'getDeviceStatus') {
            const status = await getDeviceBatteryInfo();
            result = status;
          }

          // 8. OPEN WEBSITE
          else if (fc.name === 'openWebsite') {
            const { url, label } = fc.args;
            if (url) {
              const safeUrl = url.startsWith('http') ? url : `https://${url}`;
              window.open(safeUrl, '_blank', 'noopener,noreferrer');
              result = {
                status: 'opened',
                url: safeUrl,
                label: label || 'Website opened!',
              };
            }
          }

          // 9. CHANGE VIBE THEME
          else if (fc.name === 'changeVibeTheme') {
            const { theme, reaction } = fc.args;
            const validThemes: VibeTheme[] = [
              'cyber_neon',
              'rose_gold',
              'electric_cyan',
              'midnight_purple',
              'crimson_fire',
              'emerald_matrix',
            ];
            if (theme && validThemes.includes(theme as VibeTheme)) {
              setPersonaConfig((prev) => ({ ...prev, vibe: theme as VibeTheme }));
              result = {
                status: 'applied',
                newTheme: theme,
                note: reaction || 'Aura updated!',
              };
            }
          }

          // 10. TRIGGER CELEBRATION
          else if (fc.name === 'triggerCelebration') {
            const { effect, message } = fc.args;
            const validEffects = ['confetti', 'hearts', 'sparkles', 'fireworks', 'matrix'] as const;
            const selectedEffect = validEffects.includes(effect) ? effect : 'confetti';
            setActiveCelebration({
              effect: selectedEffect,
              message: message || '✨ Sassy vibe triggered!',
              timestamp: Date.now(),
            });
            result = {
              status: 'celebrated',
              effect: selectedEffect,
            };
          }

          // 11. FLIP COIN OR DICE
          else if (fc.name === 'flipCoinOrDice') {
            const { action, sides = 6 } = fc.args;
            if (action === 'coin') {
              const flip = Math.random() < 0.5 ? 'Heads' : 'Tails';
              result = { action: 'coin_flip', result: flip };
            } else {
              const roll = Math.floor(Math.random() * Number(sides)) + 1;
              result = { action: 'dice_roll', sides: Number(sides), result: roll };
            }
          }

          item.status = 'executed';
          item.result = result;
        } catch (err: any) {
          item.status = 'failed';
          item.result = { error: err.message || 'Execution error' };
          result = { error: err.message || 'Failed to execute tool' };
        }

        functionResponses.push({
          id: fc.id,
          name: fc.name,
          response: { output: result },
        });
      }

      // Send toolResponse back to Gemini Live
      sendWsMessage({
        type: 'toolResponse',
        toolResponse: { functionResponses },
      });
    },
    [sendWsMessage]
  );

  const startSession = useCallback(
    async (deviceId?: string) => {
      try {
        setErrorMessage(null);
        setSessionState('connecting');

        // Initialize Audio Streamer (24kHz)
        if (!streamerRef.current) {
          streamerRef.current = new AudioStreamer(24000);
        }
        await streamerRef.current.init();

        streamerRef.current.onPlaybackStart = () => {
          setSessionState('speaking');
        };

        streamerRef.current.onPlaybackEnd = () => {
          setSessionState('listening');
        };

        // Connect WebSocket to /live
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/live`;
        const ws = new WebSocket(wsUrl);
        wsRef.current = ws;

        ws.onopen = () => {
          console.log('[Client] Connected to backend WebSocket');
          const storedKey = localStorage.getItem('gemini_user_api_key') || personaRef.current.apiKey;

          // Send session configuration
          sendWsMessage({
            type: 'init',
            config: {
              voice: personaRef.current.voice || 'Aoede',
              sassLevel: personaRef.current.sassLevel,
              language: personaRef.current.language || 'auto',
              apiKey: storedKey,
            },
          });
        };

        ws.onmessage = async (event) => {
          try {
            const data: ServerToClientMessage = JSON.parse(event.data);

            if (data.type === 'connected') {
              console.log('[Client] Gemini Live Session connected');
              // Start microphone recording (16kHz)
              if (!recorderRef.current) {
                recorderRef.current = new AudioRecorder();
              }

              recorderRef.current.onAudioChunk = (base64Chunk: string) => {
                sendWsMessage({
                  type: 'audio',
                  audio: base64Chunk,
                });
              };

              await recorderRef.current.start(deviceId);
              setSessionState('listening');
            } else if (data.type === 'audio' && data.audio) {
              if (streamerRef.current) {
                await streamerRef.current.addPCM16Chunk(data.audio);
              }
            } else if (data.type === 'interrupted') {
              console.log('[Client] Audio Interrupted by user speaking');
              if (streamerRef.current) {
                streamerRef.current.stopAll();
              }
              setSessionState('listening');
            } else if (data.type === 'turnComplete') {
              // Turn ended
            } else if (data.type === 'toolCall' && data.toolCall) {
              await executeToolCall(data.toolCall);
            } else if (data.type === 'error') {
              console.error('[Client] Server error:', data.error);
              setErrorMessage(data.error || 'Connection error');
              setSessionState('error');
            }
          } catch (e) {
            console.error('[Client] Error parsing message:', e);
          }
        };

        ws.onerror = (err) => {
          console.error('[Client] WebSocket error:', err);
          setErrorMessage('Could not establish connection to live server.');
          setSessionState('error');
        };

        ws.onclose = () => {
          console.log('[Client] WebSocket closed');
          if (recorderRef.current) {
            recorderRef.current.stop();
          }
          if (streamerRef.current) {
            streamerRef.current.stopAll();
          }
          setSessionState((curr) => (curr === 'error' ? 'error' : 'idle'));
        };
      } catch (err: any) {
        console.error('[Client] Failed to start live session:', err);
        setErrorMessage(err.message || 'Microphone access denied or error starting session');
        setSessionState('error');
      }
    },
    [sendWsMessage, executeToolCall]
  );

  const stopSession = useCallback(() => {
    if (recorderRef.current) {
      recorderRef.current.stop();
    }
    if (streamerRef.current) {
      streamerRef.current.stopAll();
    }
    if (wsRef.current) {
      sendWsMessage({ type: 'close' });
      wsRef.current.close();
      wsRef.current = null;
    }
    setSessionState('idle');
  }, [sendWsMessage]);

  const toggleMute = useCallback(() => {
    if (recorderRef.current) {
      const nextMute = !isMuted;
      recorderRef.current.setMute(nextMute);
      setIsMuted(nextMute);
    }
  }, [isMuted]);

  const interrupt = useCallback(() => {
    if (streamerRef.current) {
      streamerRef.current.stopAll();
    }
    setSessionState('listening');
  }, []);

  const clearCelebration = useCallback(() => {
    setActiveCelebration(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recorderRef.current) {
        recorderRef.current.stop();
      }
      if (streamerRef.current) {
        streamerRef.current.close();
      }
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, []);

  return {
    sessionState,
    errorMessage,
    isMuted,
    personaConfig,
    setPersonaConfig,
    toolCalls,
    activeCelebration,
    clearCelebration,
    inputVolume,
    outputVolume,
    startSession,
    stopSession,
    toggleMute,
    interrupt,
    streamer: streamerRef.current,
    recorder: recorderRef.current,
  };
}
