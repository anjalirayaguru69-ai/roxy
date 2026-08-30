import { base64ToFloat32Array } from './pcmUtils';

export class AudioStreamer {
  private audioCtx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private gainNode: GainNode | null = null;
  private nextStartTime: number = 0;
  private activeSources: Set<AudioBufferSourceNode> = new Set();
  private isPlaying: boolean = false;
  private sampleRate: number = 24000;
  private endTimeout: any = null;

  public onPlaybackStart?: () => void;
  public onPlaybackEnd?: () => void;

  constructor(sampleRate: number = 24000) {
    this.sampleRate = sampleRate;
  }

  public async init() {
    if (!this.audioCtx || this.audioCtx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass({ sampleRate: this.sampleRate });
      this.analyser = this.audioCtx.createAnalyser();
      this.analyser.fftSize = 256;
      this.analyser.smoothingTimeConstant = 0.8;

      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = 1.0;

      this.gainNode.connect(this.analyser);
      this.analyser.connect(this.audioCtx.destination);
    }

    if (this.audioCtx.state === 'suspended') {
      await this.audioCtx.resume();
    }
  }

  public async addPCM16Chunk(base64Data: string) {
    await this.init();
    if (!this.audioCtx || !this.gainNode) return;

    const float32Samples = base64ToFloat32Array(base64Data);
    if (float32Samples.length === 0) return;

    const audioBuffer = this.audioCtx.createBuffer(
      1,
      float32Samples.length,
      this.sampleRate
    );
    audioBuffer.copyToChannel(float32Samples, 0);

    const source = this.audioCtx.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(this.gainNode);

    const currentTime = this.audioCtx.currentTime;
    if (this.nextStartTime < currentTime) {
      this.nextStartTime = currentTime + 0.02; // small lead-in buffer to prevent crackle
    }

    const startTime = this.nextStartTime;
    source.start(startTime);
    this.nextStartTime += audioBuffer.duration;

    this.activeSources.add(source);

    if (!this.isPlaying) {
      this.isPlaying = true;
      this.onPlaybackStart?.();
    }

    if (this.endTimeout) {
      clearTimeout(this.endTimeout);
    }

    const durationRemainingMs = (this.nextStartTime - currentTime) * 1000 + 80;
    this.endTimeout = setTimeout(() => {
      if (this.audioCtx && this.audioCtx.currentTime >= this.nextStartTime - 0.05) {
        this.isPlaying = false;
        this.onPlaybackEnd?.();
      }
    }, durationRemainingMs);

    source.onended = () => {
      this.activeSources.delete(source);
      source.disconnect();
      if (this.activeSources.size === 0 && (!this.audioCtx || this.audioCtx.currentTime >= this.nextStartTime - 0.05)) {
        this.isPlaying = false;
        this.onPlaybackEnd?.();
      }
    };
  }

  public stopAll() {
    if (this.endTimeout) {
      clearTimeout(this.endTimeout);
      this.endTimeout = null;
    }

    this.activeSources.forEach((src) => {
      try {
        src.stop();
        src.disconnect();
      } catch (e) {
        // Source might have already stopped
      }
    });
    this.activeSources.clear();

    if (this.audioCtx) {
      this.nextStartTime = this.audioCtx.currentTime;
    } else {
      this.nextStartTime = 0;
    }

    if (this.isPlaying) {
      this.isPlaying = false;
      this.onPlaybackEnd?.();
    }
  }

  public setVolume(volume: number) {
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), this.audioCtx.currentTime);
    }
  }

  public getAnalyserData(): { frequencyData: Uint8Array; timeData: Uint8Array; volume: number } {
    if (!this.analyser) {
      return {
        frequencyData: new Uint8Array(0),
        timeData: new Uint8Array(0),
        volume: 0,
      };
    }

    const frequencyData = new Uint8Array(this.analyser.frequencyBinCount);
    const timeData = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(frequencyData);
    this.analyser.getByteTimeDomainData(timeData);

    let sum = 0;
    for (let i = 0; i < frequencyData.length; i++) {
      sum += frequencyData[i];
    }
    const volume = frequencyData.length > 0 ? (sum / frequencyData.length) / 255 : 0;

    return { frequencyData, timeData, volume };
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public close() {
    this.stopAll();
    if (this.audioCtx && this.audioCtx.state !== 'closed') {
      this.audioCtx.close();
      this.audioCtx = null;
    }
  }
}
