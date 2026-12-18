import React, { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff, Video, VideoOff, Mic, MicOff, Volume2 } from 'lucide-react';
import Avatar from './Avatar';

const RTC_CONFIG = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export default function CallModal({
  callState,
  currentUser,
  socket,
  onAccept,
  onDecline,
  onEnd,
}) {
  const [seconds, setSeconds] = useState(0);
  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [mediaError, setMediaError] = useState('');
  const [hasRemoteStream, setHasRemoteStream] = useState(false);

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const localStreamRef = useRef(null);
  const pcRef = useRef(null);

  const isVideo = callState?.callType === 'video';

  function cleanupMedia() {
    if (pcRef.current) {
      try {
        pcRef.current.close();
      } catch {}
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    setHasRemoteStream(false);
    setMuted(false);
    setCamOff(false);
    setMediaError('');
  }

  async function ensureLocalStream() {
    if (localStreamRef.current) return localStreamRef.current;
    if (!navigator.mediaDevices?.getUserMedia) {
      setMediaError('Camera/microphone API is unavailable in this browser context.');
      return null;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isVideo,
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      setMediaError('');
      return stream;
    } catch (err) {
      if (isVideo) {
        // Fallback to audio-only if webcam is missing/busy
        try {
          const audioStream = await navigator.mediaDevices.getUserMedia({
            video: false,
            audio: true,
          });
          localStreamRef.current = audioStream;
          setMediaError('Camera not accessible — connected using microphone audio.');
          return audioStream;
        } catch {
          setMediaError('Please allow camera/microphone access in your browser.');
          return null;
        }
      }
      setMediaError('Please allow microphone access in your browser.');
      return null;
    }
  }

  function createPeerConnection(stream) {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection(RTC_CONFIG);

    if (stream) {
      stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    }

    pc.ontrack = (event) => {
      const [remoteStream] = event.streams;
      if (remoteStream && remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
        setHasRemoteStream(true);
      }
    };

    pc.onicecandidate = (event) => {
      if (event.candidate && socket && callState?.peerId) {
        socket.emit('webrtc:ice-candidate', {
          peerId: callState.peerId,
          fromId: currentUser?.id,
          candidate: event.candidate,
        });
      }
    };

    pcRef.current = pc;
    return pc;
  }

  useEffect(() => {
    if (!callState) {
      cleanupMedia();
      return undefined;
    }
    if (callState.status === 'outgoing' || callState.status === 'active') {
      ensureLocalStream();
    }
    return undefined;
  }, [callState?.status, callState?.callType]);

  // Attach local stream whenever localVideoRef mounts
  useEffect(() => {
    if (localVideoRef.current && localStreamRef.current) {
      localVideoRef.current.srcObject = localStreamRef.current;
    }
  });

  // Start WebRTC offer when caller enters active state, and handle signaling messages
  useEffect(() => {
    if (!socket || !callState) return undefined;

    let cancelled = false;

    async function startOfferIfCaller() {
      if (callState.status === 'active' && callState.isCaller) {
        const stream = await ensureLocalStream();
        if (cancelled) return;
        const pc = createPeerConnection(stream);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:offer', {
          peerId: callState.peerId,
          fromId: currentUser?.id,
          sdp: offer,
        });
      }
    }

    startOfferIfCaller();

    const onOffer = async ({ fromId, sdp }) => {
      if (fromId !== callState.peerId) return;
      const stream = await ensureLocalStream();
      const pc = createPeerConnection(stream);
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('webrtc:answer', {
        peerId: callState.peerId,
        fromId: currentUser?.id,
        sdp: answer,
      });
    };

    const onAnswer = async ({ fromId, sdp }) => {
      if (fromId !== callState.peerId || !pcRef.current) return;
      await pcRef.current.setRemoteDescription(new RTCSessionDescription(sdp));
    };

    const onIce = async ({ fromId, candidate }) => {
      if (fromId !== callState.peerId || !pcRef.current || !candidate) return;
      try {
        await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {}
    };

    socket.on('webrtc:offer', onOffer);
    socket.on('webrtc:answer', onAnswer);
    socket.on('webrtc:ice-candidate', onIce);

    return () => {
      cancelled = true;
      socket.off('webrtc:offer', onOffer);
      socket.off('webrtc:answer', onAnswer);
      socket.off('webrtc:ice-candidate', onIce);
    };
  }, [socket, callState?.status, callState?.peerId, callState?.isCaller]);

  useEffect(() => {
    if (callState?.status !== 'active') {
      setSeconds(0);
      return undefined;
    }
    const timer = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [callState?.status]);

  if (!callState) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  function toggleMute() {
    const next = !muted;
    setMuted(next);
    localStreamRef.current?.getAudioTracks().forEach((t) => {
      t.enabled = !next;
    });
  }

  function toggleCamera() {
    const next = !camOff;
    setCamOff(next);
    localStreamRef.current?.getVideoTracks().forEach((t) => {
      t.enabled = !next;
    });
  }

  return (
    <div className="modal-backdrop">
      <div
        className="modal-box"
        style={{
          maxWidth: isVideo ? 560 : 400,
          textAlign: 'center',
          background: 'linear-gradient(145deg, #0f172a, #1e1b4b)',
          color: '#fff',
        }}
      >
        {!isVideo && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
            <Avatar user={{ name: callState.peerName, avatar: callState.peerAvatar }} size={82} online />
          </div>
        )}

        <h3 style={{ margin: '0 0 4px 0', fontSize: 20 }}>{callState.peerName}</h3>
        <p style={{ margin: '0 0 14px 0', fontSize: 13, color: '#94a3b8' }}>
          {callState.status === 'incoming' &&
            `Incoming encrypted ${isVideo ? 'Video' : 'Voice'} Call...`}
          {callState.status === 'outgoing' &&
            `Calling (${isVideo ? 'Video' : 'Voice'})...`}
          {callState.status === 'active' &&
            `Connected (${isVideo ? 'Video' : 'Voice'}) • ${mins}:${secs}`}
        </p>

        {mediaError && (
          <div
            style={{
              background: 'rgba(245, 158, 11, 0.2)',
              color: '#fde68a',
              fontSize: 12,
              padding: '8px 12px',
              borderRadius: 10,
              marginBottom: 12,
            }}
          >
            {mediaError}
          </div>
        )}

        {isVideo && callState.status !== 'incoming' && (
          <div
            style={{
              position: 'relative',
              height: 280,
              borderRadius: 16,
              background: '#020617',
              overflow: 'hidden',
              marginBottom: 18,
              border: '1px solid rgba(255,255,255,0.14)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: hasRemoteStream ? 'block' : 'none',
              }}
            />

            {!hasRemoteStream && (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                <Avatar user={{ name: callState.peerName, avatar: callState.peerAvatar }} size={68} online />
                <span style={{ fontSize: 12.5, color: '#cbd5e1' }}>
                  {callState.status === 'outgoing'
                    ? 'Waiting for peer to answer... Your camera preview is live'
                    : 'Connecting encrypted WebRTC video stream...'}
                </span>
              </div>
            )}

            {/* Local Camera Picture-in-Picture */}
            <video
              ref={localVideoRef}
              autoPlay
              muted
              playsInline
              style={{
                position: 'absolute',
                right: 12,
                bottom: 12,
                width: 132,
                height: 94,
                borderRadius: 10,
                objectFit: 'cover',
                border: '2px solid #38bdf8',
                background: '#0f172a',
                transform: 'scaleX(-1)',
                display: camOff ? 'none' : 'block',
              }}
            />
          </div>
        )}

        {/* Hidden audio element for voice-only remote stream */}
        {!isVideo && <audio ref={remoteVideoRef} autoPlay />}

        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          {callState.status === 'incoming' ? (
            <>
              <button
                className="btn"
                style={{ background: '#10b981', color: '#fff', borderRadius: 999, padding: '12px 22px' }}
                onClick={() => {
                  ensureLocalStream();
                  onAccept();
                }}
              >
                <Phone size={17} /> Accept
              </button>
              <button
                className="btn"
                style={{ background: '#ef4444', color: '#fff', borderRadius: 999, padding: '12px 22px' }}
                onClick={() => {
                  cleanupMedia();
                  onDecline();
                }}
              >
                <PhoneOff size={17} /> Decline
              </button>
            </>
          ) : (
            <>
              <button
                className="btn"
                style={{
                  background: muted ? '#f59e0b' : 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '12px 16px',
                }}
                onClick={toggleMute}
                title={muted ? 'Unmute Mic' : 'Mute Mic'}
              >
                {muted ? <MicOff size={17} /> : <Mic size={17} />}
              </button>
              {isVideo && (
                <button
                  className="btn"
                  style={{
                    background: camOff ? '#f59e0b' : 'rgba(255,255,255,0.14)',
                    color: '#fff',
                    borderRadius: 999,
                    padding: '12px 16px',
                  }}
                  onClick={toggleCamera}
                  title={camOff ? 'Turn Camera On' : 'Turn Camera Off'}
                >
                  {camOff ? <VideoOff size={17} /> : <Video size={17} />}
                </button>
              )}
              <button
                className="btn"
                style={{
                  background: 'rgba(255,255,255,0.14)',
                  color: '#fff',
                  borderRadius: 999,
                  padding: '12px 16px',
                }}
                title="Speaker"
              >
                <Volume2 size={17} />
              </button>
              <button
                className="btn"
                style={{ background: '#ef4444', color: '#fff', borderRadius: 999, padding: '12px 22px' }}
                onClick={() => {
                  cleanupMedia();
                  onEnd();
                }}
              >
                <PhoneOff size={17} /> End Call
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
