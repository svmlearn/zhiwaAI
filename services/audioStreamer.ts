// AudioStreamer using Native Web Speech API (No Backend Required)

export class AudioStreamer {
  private recognition: any = null;
  private isRecordingInternal: boolean = false;
  private onTranscriptCallback: ((text: string, isFinal: boolean) => void) | null = null;
  private silenceTimer: any = null;

  constructor() {
    // Check for browser support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true; // Keep listening even after user pauses
      this.recognition.interimResults = true; // Return real-time temporary results
      this.recognition.lang = 'zh-CN'; // Set language to Chinese

      this.recognition.onresult = (event: any) => {
        let interimTranscript = '';
        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }

        if (this.onTranscriptCallback) {
          if (finalTranscript) {
             this.onTranscriptCallback(finalTranscript, true);
          }
          if (interimTranscript) {
             this.onTranscriptCallback(interimTranscript, false);
          }
        }
      };

      this.recognition.onerror = (event: any) => {
        console.error('Speech recognition error', event.error);
        if (event.error === 'not-allowed') {
            alert("请允许浏览器访问麦克风。");
        }
      };

      this.recognition.onend = () => {
        // Auto-restart if we are still supposed to be recording
        // (SpeechRecognition often stops automatically after silence)
        if (this.isRecordingInternal) {
           try {
             this.recognition.start();
           } catch (e) {
             // Ignore error if already started
           }
        }
      };
    } else {
      console.error("Browser does not support Speech Recognition API");
    }
  }

  public setTranscriptCallback(callback: (text: string, isFinal: boolean) => void) {
    this.onTranscriptCallback = callback;
  }

  // Simplified interface to match previous usage
  public setConnectionChangeCallback(callback: (connected: boolean) => void) {
     // Web Speech API is always "connected" if supported
     const isSupported = !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
     callback(isSupported);
  }

  public async startRecording() {
    if (!this.recognition) {
        alert("您的浏览器不支持语音识别，请使用 Chrome 或 Edge 浏览器。");
        throw new Error("Speech API not supported");
    }

    try {
      this.isRecordingInternal = true;
      this.recognition.start();
    } catch (error) {
      console.error('Error starting recognition:', error);
      // If already started, ignore
    }
  }

  public stopRecording() {
    this.isRecordingInternal = false;
    if (this.recognition) {
      this.recognition.stop();
    }
  }

  public disconnect() {
    this.stopRecording();
  }
}
