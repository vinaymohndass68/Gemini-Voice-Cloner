import React, { useState } from 'react';
import VoiceRecorder from './components/VoiceRecorder';
import { AudioState, GenerationState } from './types';
import { generateClonedVoice } from './services/geminiService';
import { Send, Download, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [referenceAudio, setReferenceAudio] = useState<AudioState | null>(null);
  const [inputText, setInputText] = useState<string>('');
  const [generationState, setGenerationState] = useState<GenerationState>({
    isGenerating: false,
    error: null,
    resultAudioUrl: null,
  });

  const handleRecordingComplete = (audio: AudioState) => {
    setReferenceAudio(audio);
  };

  const handleResetRecording = () => {
    setReferenceAudio(null);
    // Clear generated result if reference changes
    setGenerationState(prev => ({ ...prev, resultAudioUrl: null, error: null }));
  };

  const handleGenerate = async () => {
    if (!referenceAudio?.blob || !inputText.trim()) return;

    setGenerationState({ isGenerating: true, error: null, resultAudioUrl: null });

    try {
      const url = await generateClonedVoice(referenceAudio.blob, inputText);
      setGenerationState({
        isGenerating: false,
        error: null,
        resultAudioUrl: url,
      });
    } catch (err: any) {
      setGenerationState({
        isGenerating: false,
        error: err.message || "Something went wrong during generation.",
        resultAudioUrl: null,
      });
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 font-sans selection:bg-primary-DEFAULT selection:text-white">
      <div className="max-w-3xl w-full space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center p-3 bg-gray-900 rounded-2xl border border-gray-800 shadow-2xl mb-4">
             <Sparkles className="text-primary-DEFAULT mr-2" />
             <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400">
               Gemini Voice Cloner
             </h1>
          </div>
          <p className="text-gray-400 max-w-xl mx-auto">
            Clone your voice using Google's Gemini Multimodal AI. Record a sample, type some text, and hear yourself speak it.
          </p>
        </div>

        {/* Card */}
        <div className="bg-gray-900/60 backdrop-blur-xl border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-10">
          
          {/* Step 1: Recorder */}
          <VoiceRecorder 
            onRecordingComplete={handleRecordingComplete} 
            onReset={handleResetRecording} 
          />

          {/* Step 2: Text Input */}
          <div className={`transition-opacity duration-500 ${referenceAudio ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
            <h2 className="text-xl font-semibold text-white mb-4">2. Enter Text to Synthesize</h2>
            <div className="relative">
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Type anything you want your cloned voice to say here..."
                className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl p-4 h-32 focus:ring-2 focus:ring-primary-DEFAULT focus:border-transparent outline-none resize-none transition-shadow"
                disabled={!referenceAudio}
              />
              <div className="absolute bottom-3 right-3 text-xs text-gray-500">
                {inputText.length} characters
              </div>
            </div>
          </div>

          {/* Step 3: Action & Result */}
          <div className={`transition-opacity duration-500 ${referenceAudio ? 'opacity-100' : 'opacity-40 pointer-events-none'}`}>
             <div className="flex flex-col items-center">
                <button
                  onClick={handleGenerate}
                  disabled={!inputText.trim() || generationState.isGenerating}
                  className={`
                    group relative flex items-center justify-center px-8 py-4 text-lg font-medium rounded-full text-white transition-all duration-200
                    ${!inputText.trim() || generationState.isGenerating 
                      ? 'bg-gray-800 cursor-not-allowed text-gray-500' 
                      : 'bg-primary-DEFAULT hover:bg-primary-hover shadow-lg shadow-primary-DEFAULT/30 hover:shadow-primary-DEFAULT/50 hover:-translate-y-0.5'
                    }
                  `}
                >
                  {generationState.isGenerating ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={20} />
                      Synthesizing...
                    </>
                  ) : (
                    <>
                      <Send className="mr-2 group-hover:translate-x-1 transition-transform" size={20} />
                      Generate Audio
                    </>
                  )}
                </button>

                {generationState.error && (
                  <div className="mt-6 p-4 bg-red-900/20 border border-red-800/50 rounded-lg flex items-center text-red-300 max-w-lg w-full">
                    <AlertCircle className="shrink-0 mr-3" size={20} />
                    <span className="text-sm">{generationState.error}</span>
                  </div>
                )}
             </div>

             {/* Result Area */}
             {generationState.resultAudioUrl && (
               <div className="mt-10 pt-10 border-t border-gray-800 animate-in fade-in slide-in-from-bottom-4 duration-700">
                  <h3 className="text-center text-xl font-semibold text-white mb-6">Generated Result</h3>
                  <div className="bg-gray-800 rounded-xl p-6 border border-gray-700 flex flex-col sm:flex-row items-center gap-4">
                    <div className="flex-1 w-full">
                       <audio 
                        controls 
                        src={generationState.resultAudioUrl} 
                        className="w-full h-10 rounded-lg" 
                        autoPlay
                       />
                    </div>
                    <a 
                      href={generationState.resultAudioUrl} 
                      download="gemini-voice-clone.wav"
                      className="flex items-center justify-center px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm font-medium w-full sm:w-auto"
                    >
                      <Download size={16} className="mr-2" />
                      Download
                    </a>
                  </div>
               </div>
             )}
          </div>
        </div>
        
        <div className="text-center text-gray-600 text-sm">
           <p>Powered by Google Gemini Multimodal API</p>
        </div>
      </div>
    </div>
  );
};

export default App;
