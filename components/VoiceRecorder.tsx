import React, { useState, useRef, useCallback } from 'react';
import { Mic, Square, Trash2, RefreshCcw } from 'lucide-react';
import AudioVisualizer from './AudioVisualizer';
import { AudioState } from '../types';

interface VoiceRecorderProps {
  onRecordingComplete: (audio: AudioState) => void;
  onReset: () => void;
}

const VoiceRecorder: React.FC<VoiceRecorderProps> = ({ onRecordingComplete, onReset }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      setStream(audioStream);
      
      const mediaRecorder = new MediaRecorder(audioStream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' }); // Typically chrome records webm
        const url = URL.createObjectURL(blob);
        setRecordedUrl(url);
        onRecordingComplete({ blob, url, duration: 0 }); // Duration calculation is complex without reading metadata, skipping for MVP
        
        // Stop all tracks to release microphone
        audioStream.getTracks().forEach(track => track.stop());
        setStream(null);
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Error accessing microphone:", err);
      alert("Could not access microphone. Please ensure permissions are granted.");
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleReset = () => {
    setRecordedUrl(null);
    onReset();
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setIsRecording(false);
  };

  return (
    <div className="flex flex-col space-y-4 w-full">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-white">1. Record Reference Voice</h2>
        {recordedUrl && (
          <button 
            onClick={handleReset} 
            className="text-gray-400 hover:text-red-400 flex items-center text-sm transition-colors"
          >
            <RefreshCcw size={14} className="mr-1" /> Reset
          </button>
        )}
      </div>

      <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700 backdrop-blur-sm">
        {!recordedUrl ? (
          <div className="flex flex-col items-center justify-center space-y-6">
             <AudioVisualizer stream={stream} isRecording={isRecording} />
             
             <div className="flex items-center space-x-4">
               {!isRecording ? (
                 <button
                   onClick={startRecording}
                   className="flex items-center justify-center w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/20 transition-all transform hover:scale-105"
                 >
                   <Mic className="text-white" size={32} />
                 </button>
               ) : (
                 <button
                   onClick={stopRecording}
                   className="flex items-center justify-center w-16 h-16 rounded-full bg-gray-700 hover:bg-gray-600 border-2 border-red-500 animate-pulse-slow transition-all"
                 >
                   <Square className="text-red-500 fill-current" size={24} />
                 </button>
               )}
             </div>
             
             <p className="text-gray-400 text-sm">
               {isRecording ? "Recording... Speak clearly for about 10-30 seconds." : "Click microphone to start recording"}
             </p>
          </div>
        ) : (
          <div className="flex flex-col items-center space-y-4">
             <div className="w-full bg-gray-900 rounded-lg p-4 border border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-mono text-primary-DEFAULT uppercase tracking-wider">Reference Audio</span>
                </div>
                <audio controls src={recordedUrl} className="w-full h-8" />
             </div>
             <p className="text-green-400 text-sm flex items-center">
               <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
               Voice captured successfully
             </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VoiceRecorder;
