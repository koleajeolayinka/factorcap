"use client";
import Link from 'next/link';

import { use, useEffect, useState, useRef } from 'react';
import { doc, onSnapshot, collection, updateDoc, increment, serverTimestamp, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, signInAnonymously, User } from 'firebase/auth';
import { db, auth } from '../../../lib/firebase';
import { RoomState, Player, startGame, joinRoom } from '../../../utils/gameApi';

export default function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const roomId = id.toUpperCase();
  const [user, setUser] = useState<User | null>(null);
  const [room, setRoom] = useState<RoomState | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [localAnswer, setLocalAnswer] = useState<boolean | null>(null);
  const [personalFact, setPersonalFact] = useState<string | null>(null);
  const [loadingFact, setLoadingFact] = useState(false);
  const [timeoutHandled, setTimeoutHandled] = useState(false);
  const [copied, setCopied] = useState(false);
  const [needsName, setNeedsName] = useState(false);
  const [nameInput, setNameInput] = useState('');
  const [joining, setJoining] = useState(false);
  const advancingRef = useRef(false);

  const isHost = user?.uid === room?.hostId;

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        try {
          await signInAnonymously(auth);
        } catch (err) {
          console.error("Sign in error:", err);
        }
        return;
      }

      if (roomId) {
        const playerDoc = await getDoc(doc(db, 'rooms', roomId, 'players', currentUser.uid));
        if (!playerDoc.exists()) {
          const storedName = sessionStorage.getItem('factorcap_player_name');
          if (storedName) {
            try {
              await joinRoom(roomId, storedName);
              setNeedsName(false);
            } catch (e) {
              console.error("Auto-join error:", e);
            }
          } else {
            setNeedsName(true);
          }
        } else {
          setNeedsName(false);
        }
      }
    });

    const roomRef = doc(db, 'rooms', roomId);
    const unsubRoom = onSnapshot(roomRef, (snapshot) => {
      if (snapshot.exists()) {
        setRoom({ id: snapshot.id, ...snapshot.data() } as RoomState);
      }
    });

    const playersRef = collection(db, 'rooms', roomId, 'players');
    const unsubPlayers = onSnapshot(playersRef, (snapshot) => {
      const pList = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Player));
      setPlayers(pList);
    });

    return () => {
      unsubAuth();
      unsubRoom();
      unsubPlayers();
    };
  }, [roomId]);

  const handleQuestionTimeout = async () => {
    if (!room || !isHost || advancingRef.current) return;
    advancingRef.current = true;

    const currentIdx = room.currentQuestionIndex;
    const isLastQuestion = currentIdx === room.questions.length - 1;
    
    setTimeout(async () => {
      try {
        const roomRef = doc(db, 'rooms', roomId);
        if (isLastQuestion) {
          await updateDoc(roomRef, { status: 'results' });
        } else {
          const nextIndex = currentIdx + 1;
          // Then advance to next question with absolute index (not increment)
          await updateDoc(roomRef, {
            currentQuestionIndex: nextIndex,
            countdownEnd: room.settings.timerDuration === 0 ? null : new Date(Date.now() + ((room.settings.timerDuration ?? 15) + 1) * 1000)
          });
        }
      } finally {
        advancingRef.current = false;
      }
    }, 800);
  };

  // Timer Logic
  useEffect(() => {
    if (room?.status !== 'playing' || !room?.countdownEnd) return;

    const interval = setInterval(() => {
      const now = Date.now();
      const end = room.countdownEnd.toMillis ? room.countdownEnd.toMillis() : room.countdownEnd;
      const diff = Math.max(0, Math.floor((end - now) / 1000));
      setTimeLeft(diff);

      if (diff === 0 && isHost && !timeoutHandled) {
        setTimeoutHandled(true);
        handleQuestionTimeout();
      }
    }, 500);

    return () => clearInterval(interval);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.status, room?.countdownEnd, isHost]);

  // Reset local answer and timeout flag
  useEffect(() => {
    setTimeout(() => {
      setLocalAnswer(null);
      setTimeoutHandled(false);
    }, 0);
    advancingRef.current = false;
    
    if (user && roomId) {
      updateDoc(doc(db, 'rooms', roomId, 'players', user.uid), {
        currentAnswer: null,
        isCorrect: null
      }).catch(e => console.error("Failed to clear player state", e));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.currentQuestionIndex]);

  // Auto-advance if all players have answered (especially needed for Relaxed Mode)
  useEffect(() => {
    if (!isHost || room?.status !== 'playing' || advancingRef.current) return;
    
    if (players.length > 0 && players.every(p => p.currentAnswer !== null && p.currentAnswer !== undefined)) {
      handleQuestionTimeout();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [players, room?.status, isHost]);

  const handleStartGame = async () => {
    if (!isHost) return;
    await startGame(roomId);

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: room.settings.topic, questionCount: room.settings.questionCount || 10 })
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate questions');
      }
      
      const questions = await response.json();
      
      if (!Array.isArray(questions)) {
        throw new Error('Invalid questions format received');
      }

      await updateDoc(doc(db, 'rooms', roomId), {
        status: 'playing',
        questions,
        currentQuestionIndex: 0,
        countdownEnd: room.settings.timerDuration === 0 ? null : new Date(Date.now() + (room.settings.timerDuration ?? 15) * 1000)
      });
    } catch (err) {
      console.error("Failed to start:", err);
      await updateDoc(doc(db, 'rooms', roomId), { status: 'waiting' });
    }
  };



  const handleAnswer = async (answer: boolean) => {
    if (!auth.currentUser || localAnswer !== null) return;
    if (room?.settings.timerDuration !== 0 && timeLeft <= 0) return;
    
    setLocalAnswer(answer);

    const question = room?.questions[room.currentQuestionIndex];
    if (!question) return;

    const isCorrect = answer === question.isFact;
    const points = isCorrect ? (room.settings.timerDuration === 0 ? 1000 : Math.floor(timeLeft * 100)) : 0;

    const updateData: Record<string, unknown> = {
      currentAnswer: answer,
      score: increment(points),
      lastAnswerTime: serverTimestamp(),
      isCorrect
    };
    if (isCorrect) {
      updateData.correctCount = increment(1);
    }
    await updateDoc(doc(db, 'rooms', roomId, 'players', auth.currentUser.uid), updateData);
  };

  const handleJoinWithName = async () => {
    const name = nameInput.trim();
    if (!name || joining) return;
    setJoining(true);
    try {
      sessionStorage.setItem('factorcap_player_name', name);
      await joinRoom(roomId, name);
      setNeedsName(false);
    } catch (e) {
      console.error("Join error:", e);
    } finally {
      setJoining(false);
    }
  };

  if (needsName) {
    return (
      <main className="w-full max-w-[440px] bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant p-8 flex flex-col gap-6 mx-auto mt-20">
        <h1 className="font-headline-md text-headline-md text-on-surface text-center">Join Game</h1>
        <p className="font-body-md text-on-surface-variant text-center">Enter your name to join room <span className="font-bold">{roomId}</span></p>
        <div className="flex flex-col gap-3">
          <input
            type="text"
            placeholder="Your display name"
            maxLength={20}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleJoinWithName()}
            className="w-full bg-surface-container-lowest border border-outline rounded-lg px-4 py-3 font-body-lg text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
            autoFocus
          />
          <button
            onClick={handleJoinWithName}
            disabled={!nameInput.trim() || joining}
            className="w-full bg-primary text-on-primary py-3 rounded-lg font-label-lg transition-all active:scale-[0.98] disabled:opacity-50"
          >
            {joining ? 'Joining...' : 'Join Room'}
          </button>
        </div>
      </main>
    );
  }

  if (!room) return <div className="p-8 text-center mt-20">Loading...</div>;

  if (room.status === 'loading') {
    return (
      <main className="flex-grow flex flex-col items-center justify-center p-6 mt-16 w-full max-w-max_container mx-auto">
        <div className="w-full max-w-md flex flex-col items-center text-center space-y-8 bg-surface-container-lowest p-12 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05)] border border-surface-variant">
           <div className="w-24 h-24 rounded-full bg-primary-container flex items-center justify-center mb-4 animate-pulse">
             <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>model_training</span>
           </div>
           <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight">Gemini is generating facts...</h1>
           <p className="font-body-lg text-body-lg text-on-surface-variant">Tailoring the challenge. Prepare to analyze.</p>
        </div>
      </main>
    );
  }

  if (room.status === 'playing') {
    const curQ = room.questions?.[room.currentQuestionIndex];
    if (!curQ || !curQ.statement) {
      return <div className="p-8 text-center mt-20">Loading next question...</div>;
    }
    return (
      <main className="w-full max-w-4xl mx-auto flex flex-col gap-8 h-full mt-10 px-4">
         <div className="flex justify-between items-center bg-surface-container-low p-4 rounded-xl border border-surface-variant">
           <div className="text-on-surface font-label-lg">Question {room.currentQuestionIndex + 1} / {room.questions.length}</div>
           {room.settings?.timerDuration !== 0 && (
             <div className="text-primary font-headline-sm font-mono">{timeLeft}s</div>
           )}
         </div>
         {/* Player status bar */}
         <div className="flex gap-3 flex-wrap">
           {players.map(p => (
             <div key={p.id} className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm border ${p.currentAnswer !== null && p.currentAnswer !== undefined ? 'bg-primary-container border-primary-container text-on-primary-container' : 'bg-surface-variant border-surface-variant text-on-surface-variant'}`}>
               <span className="font-bold">{p.name}</span>
               {p.currentAnswer !== null && p.currentAnswer !== undefined ? (
                 <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
               ) : (
                 <span className="material-symbols-outlined text-[16px] animate-pulse">hourglass_top</span>
               )}
             </div>
           ))}
         </div>
         <div className="flex-1 bg-surface-container-lowest rounded-2xl border border-surface-variant flex flex-col items-center justify-center p-12 text-center shadow-sm min-h-[300px]">
           <h2 className="text-3xl font-medium text-on-surface">&quot;{curQ?.statement}&quot;</h2>
           {localAnswer !== null && (
             <div className={`mt-8 px-6 py-2 rounded-full font-bold ${localAnswer === curQ.isFact ? 'bg-primary-container text-on-primary-container' : 'bg-error-container text-on-error-container'}`}>
               {localAnswer === curQ.isFact ? 'Correct!' : `Incorrect! That was a ${curQ.isFact ? 'Fact' : 'Cap'}.`}
             </div>
           )}
         </div>
         <div className="grid grid-cols-2 gap-4">
           <button onClick={() => handleAnswer(true)} disabled={localAnswer !== null || (room.settings?.timerDuration !== 0 && timeLeft === 0)} className={`py-6 rounded-xl font-headline-sm flex justify-center items-center gap-2 transition-all ${localAnswer === true ? 'bg-primary text-on-primary ring-4 ring-primary/20' : 'bg-surface-variant hover:bg-primary/90 hover:text-white disabled:opacity-50'}`}>FACT</button>
           <button onClick={() => handleAnswer(false)} disabled={localAnswer !== null || (room.settings?.timerDuration !== 0 && timeLeft === 0)} className={`py-6 rounded-xl font-headline-sm flex justify-center items-center gap-2 transition-all ${localAnswer === false ? 'bg-error text-error-container ring-4 ring-error/20' : 'bg-surface-variant hover:bg-error/90 hover:text-white disabled:opacity-50'}`}>CAP</button>
         </div>
      </main>
    );
  }

  if (room.status === 'results') {
    // Generate personalized fact for current player
    if (!personalFact && !loadingFact && auth.currentUser) {
      const currentPlayer = players.find(p => p.id === auth.currentUser?.uid);
      if (currentPlayer) {
        setLoadingFact(true);
        fetch('/api/generate-fact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: currentPlayer.name,
            correctCount: currentPlayer.correctCount || 0,
            totalCount: room.questions?.length || 0,
            topic: room.settings?.topic || 'general knowledge'
          })
        })
          .then(res => res.json())
          .then(data => setPersonalFact(data.fact || 'Great game!'))
          .catch(() => setPersonalFact('Great game!'))
          .finally(() => setLoadingFact(false));
      }
    }

    return (
      <main className="w-full max-w-2xl mx-auto flex flex-col gap-8 mt-20 px-4">
        <h1 className="text-4xl font-headline-lg text-center text-on-surface">Final Results</h1>
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden">
          {players.sort((a,b) => b.score - a.score).map((p, i) => (
             <div key={p.id} className="flex justify-between items-center p-6 border-b border-surface-variant last:border-0">
               <div className="flex items-center gap-4">
                 <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex justify-center items-center font-bold">{i+1}</div>
                 <div className="flex flex-col">
                   <span className="font-body-lg font-bold">{p.name}</span>
                   <span className="text-sm text-on-surface-variant">{p.correctCount || 0} / {room.questions?.length || 0} correct</span>
                 </div>
               </div>
               <span className="font-headline-sm font-mono text-primary">{p.score}</span>
             </div>
          ))}
        </div>

        {/* Personalized AI Fact */}
        <div className="w-full p-4 bg-primary-container/30 rounded-xl border border-primary-container">
          <div className="flex items-center gap-2 mb-2">
            <span className="material-symbols-outlined text-primary text-xl" style={{ fontVariationSettings: "'FILL' 1" }}>auto_awesome</span>
            <span className="font-label-lg text-primary">AI Fact About You</span>
          </div>
          {loadingFact ? (
            <p className="text-on-surface-variant italic animate-pulse">Generating a fact about you...</p>
          ) : (
            <p className="text-on-surface">{personalFact}</p>
          )}
        </div>
        
        <div className="flex justify-center mt-6">
          <Link href="/" className="px-6 py-3 bg-surface-variant hover:bg-surface-variant/80 text-on-surface rounded-full transition-colors flex items-center gap-2 font-label-lg">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            Back to Home
          </Link>
        </div>
      </main>
    );
  }

  // Waiting Room
  return (
    <main className="w-full max-w-[440px] bg-surface-container-lowest rounded-xl shadow-sm border border-surface-variant p-8 flex flex-col gap-8 mx-auto my-auto mt-20">
      <header className="flex items-center justify-between">
        <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight">Waiting Room</h1>
        <div className="bg-primary-container text-on-primary-container px-3 py-1.5 rounded-full flex items-center gap-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>vpn_key</span>
          <span className="font-label-md text-label-md font-bold uppercase tracking-wider">ROOM: {roomId}</span>
        </div>
      </header>
      
      {/* Invite Section */}
      <section className="flex flex-col gap-3">
        <h2 className="font-label-lg text-on-surface">Invite Players</h2>
        <p className="font-body-sm text-on-surface-variant">Share this link or room code so friends can join:</p>
        <div className="flex gap-2">
          <div className="flex-1 bg-surface-variant px-3 py-2.5 rounded-lg font-mono text-sm text-on-surface-variant truncate">
            {typeof window !== 'undefined' ? window.location.href : `/multi/room/${roomId}`}
          </div>
          <button
            onClick={() => {
              const url = window.location.href;
              navigator.clipboard.writeText(url).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
              });
            }}
            className="px-4 py-2.5 bg-primary text-on-primary rounded-lg font-label-md flex items-center gap-1.5 transition-all active:scale-[0.97] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]">{copied ? 'check' : 'content_copy'}</span>
            {copied ? 'Copied!' : 'Copy'}
          </button>
        </div>
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <button
            onClick={() => {
              navigator.share({
                title: 'Join my Fact or Cap game!',
                text: `Join my Fact or Cap room! Room code: ${roomId}`,
                url: window.location.href
              }).catch(() => {});
            }}
            className="w-full py-3 bg-tertiary-container text-on-tertiary-container rounded-lg font-label-md flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
          >
            <span className="material-symbols-outlined text-[18px]">share</span>
            Share Invite
          </button>
        )}
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-label-lg text-on-surface">Players Joined ({players.length})</h2>
        <ul className="flex flex-col">
          {players.map((player) => (
            <li key={player.id} className="flex items-center justify-between py-3 border-b border-surface-variant last:border-0">
              <span className="font-body-md text-on-surface">{player.name} {player.id === room.hostId && '(Host)'}</span>
            </li>
          ))}
        </ul>
      </section>
      
      {isHost ? (
        <div className="pt-2">
          <button 
            onClick={handleStartGame}
            disabled={players.length === 0}
            className="w-full bg-primary hover:bg-on-primary-fixed-variant text-on-primary py-4 px-6 rounded-lg font-label-lg text-label-lg flex items-center justify-center gap-2 transition-all shadow-sm active:scale-[0.98] disabled:opacity-50"
          >
            Generate AI Questions &amp; Start
          </button>
        </div>
      ) : (
        <div className="pt-2 text-center text-on-surface-variant text-sm">
          Waiting for host to start...
        </div>
      )}
    </main>
  );
}
