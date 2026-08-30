import { arrayBufferToBase64, downsampleBuffer, floatTo16BitPCM } from './pcmUtils';

export class AudioRecorder {
  private audioCtx: AudioContext | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private processorNode: ScriptProcessorNode | null = null;
  private analyserNode: AnalyserNode | null = null;
  private isRecording: boolean = false;
  private isMuted: boolean = false;

  public onAudioChunk?: (base64Chunk: string) => void;
  public onVolumeChange?: (volume: number) => void;

  constructor() {}

  public async start(deviceId?: string) {
    if (this.isRecording) return;

    const constraints: MediaStreamConstraints = {
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        ...(deviceId ? { deviceId: { exact: deviceId } } : {}),
      },
      video: false,
    };

    this.mediaStream = await navigator.mediaDevices.getUserMedia(constraints);

    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    // We can use native sample rate (often 44.1kHz or 48kHz or 16kHz) and downsample precisely to 16kHz
    this.audioCtx = new AudioCtxClass();

    if (this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }

    this.sourceNode = this.audioCtx.createMediaStreamSource(this.mediaStream);
    this.analyserNode = this.audioCtx.createAnalyser();
    this.analyserNode.fftSize = 256;
    this.analyserNode.smoothingTimeConstant = 0.7;

    // Buffer size 4096 gives ~85ms at 48kHz, suitable for real-time Live streaming
    this.processorNode = this.audioCtx.createScriptProcessor(4096, 1, 1);

    this.sourceNode.connect(this.analyserNode);
    this.analyserNode.connect(this.processorNode);
    // Connect to destination via silent gain to ensure ScriptProcessor fires in all browsers
    const silentGain = this.audioCtx.createGain();
    silentGain.gain.value = 0;
    this.processorNode.connect(silentGain);
    silentGain.connect(this.audioCtx.destination);

    const currentSampleRate = this.audioCtx.sampleRate;

    this.processorNode.onaudioprocess = (e: AudioProcessingEvent) => {
      if (!this.isRecording || this.isMuted) return;

      const inputChannelData = e.inputBuffer.getChannelData(0);

      // Downsample to 16000 Hz if needed
      const downsampledData = downsampleBuffer(inputChannelData, currentSampleRate, 16000);
      const pcm16Buffer = floatTo16BitPCM(downsampledData);
      const base64Data = arrayBufferToBase64(pcm16Buffer);

      if (this.onAudioChunk) {
        this.onAudioChunk(base64Data);
      }
    };

    this.isRecording = true;
  }

  public getAnalyserData(): { frequencyData: Uint8Array; timeData: Uint8Array; volume: number } {
    if (!this.analyserNode || !this.isRecording) {
      return {
        frequencyData: new Uint8Array(0),
        timeData: new Uint8Array(0),
        volume: 0,
      };
    }

    const frequencyData = new Uint8Array(this.analyserNode.frequencyBinCount);
    const timeData = new Uint8Array(this.analyserNode.frequencyBinCount);
    this.analyserNode.getByteFrequencyData(frequencyData);
    this.analyserNode.getByteTimeDomainData(timeData);

    let sum = 0;
    for (let i = 0; i < frequencyData.length; i++) {
      sum += frequencyData[i];
    }
    const volume = this.isMuted ? 0 : frequencyData.length > 0 ? (sum / frequencyData.length) / 255 : 0;

    return { frequencyData, timeData, volume };
  }

  public setMute(muted: boolean) {
    this.isMuted = muted;
    if (this.mediaStream) {
      this.mediaStream.getAudioTracks().forEach((t) => {
        t.enabled = !muted;
      });
    }
  }

  public getIsMuted(): boolean {
    return this.isMuted;
  }

  public getIsRecording(): boolean {
    return this.isRecording;
  }

  public stop() {
    this.isRecording = false;

    if (this.processorNode) {
      this.processorNode.disconnect();
      this.processorNode.onaudioprocess = null;
      this.processorNode = null;
    }

    if (this.sourceNode) {
      this.sourceNode.disconnect();
      this.sourceNode = null;
    }

    if (this.analyserNode) {
      this.analyserNode.disconnect();
      this.analyserNode = null;
    }

    if (this.mediaStream) {
      this.mediaStream.getTracks().forEach((track) => track.stop());
      this.mediaStream = null;
    }

    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}
