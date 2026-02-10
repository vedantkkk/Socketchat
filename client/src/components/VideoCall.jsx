import React, { useEffect, useRef, useState } from 'react';
import { PhoneOff, Mic, MicOff, Video, VideoOff } from 'lucide-react';

const VideoCall = ({ stream, callAccepted, callEnded, userVideo, myVideo, name, endCall }) => {
    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);

    const toggleMic = () => {
        setMicOn(!micOn);
        if (stream) {
            stream.getAudioTracks()[0].enabled = !micOn;
        }
    };

    const toggleCamera = () => {
        setCameraOn(!cameraOn);
        if (stream) {
            stream.getVideoTracks()[0].enabled = !cameraOn;
        }
    };

    return (
        <div className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="relative w-full max-w-4xl bg-slate-800 rounded-2xl overflow-hidden shadow-2xl border border-slate-700">
                {/* Header */}
                <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/50 to-transparent z-10 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                        <span className="text-white font-medium text-sm">Live Call with {name}</span>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 h-[60vh] md:h-[70vh]">
                    {/* Remote Video (Full Size or Split) */}
                    <div className="relative bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
                        {callAccepted && !callEnded && userVideo.current?.srcObject ? (
                            <video playsInline ref={userVideo} autoPlay className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-slate-500 flex flex-col items-center">
                                <div className="w-20 h-20 rounded-full bg-slate-800 animate-pulse mb-4" />
                                <p>Connecting...</p>
                            </div>
                        )}
                        <span className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-white text-xs">{name}</span>
                    </div>

                    {/* Local Video */}
                    <div className="relative bg-slate-900 rounded-xl overflow-hidden flex items-center justify-center">
                        {stream && (
                            <video playsInline muted ref={localVideoRef} autoPlay className="w-full h-full object-cover transform scale-x-[-1]" />
                        )}
                        <span className="absolute bottom-4 left-4 bg-black/50 px-2 py-1 rounded text-white text-xs">You</span>
                    </div>
                </div>

                {/* Controls */}
                <div className="p-6 bg-slate-800 flex justify-center items-center gap-6">
                    <button
                        onClick={toggleMic}
                        className={`p-4 rounded-full transition-all ${micOn ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'}`}
                    >
                        {micOn ? <Mic size={24} /> : <MicOff size={24} />}
                    </button>

                    <button
                        onClick={endCall}
                        className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white shadow-lg transform hover:scale-105 transition-all"
                    >
                        <PhoneOff size={32} />
                    </button>

                    <button
                        onClick={toggleCamera}
                        className={`p-4 rounded-full transition-all ${cameraOn ? 'bg-slate-700 hover:bg-slate-600 text-white' : 'bg-red-500/20 text-red-500 hover:bg-red-500/30'}`}
                    >
                        {cameraOn ? <Video size={24} /> : <VideoOff size={24} />}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VideoCall;
