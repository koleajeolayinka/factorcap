"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Header from '../../components/Header';

interface Question {
  statement: string;
  isFact: boolean;
}

export default function SinglePlayPage() {
  const router = useRouter();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [username, setUsername] = useState('Player');
  const [topic, setTopic] = useState('general knowledge');
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [localAnswer, setLocalAnswer] = useState<boolean | null>(null);
  const [status, setStatus] = useState<'playing' | 'results'>('playing');
  const [personalFact, setPersonalFact] = useState<string | null>(null);
  const [loadingFact, setLoadingFact] = useState(false);

  // Load state on mount
  useEffect(() => {
    const storedQuestions = sessionStorage.getItem('factorcap_single_questions');
    const storedUser = sessionStorage.getItem('factorcap_single_user');
    const storedTopic = sessionStorage.getItem('factorcap_single_topic');
    
    if (!storedQuestions) {
      router.push('/single');
      return;
    }

    setTimeout(() => {
      setQuestions(JSON.parse(storedQuestions));
      if (storedUser) setUsername(storedUser);
      if (storedTopic) setTopic(storedTopic);
    }, 0);
  }, [router]);

  const goToNext = () => {
    if (currentIndex === questions.length - 1) {
      setStatus('results');
      setLoadingFact(true);
      fetch('/api/generate-fact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, correctCount, totalCount: questions.length, topic })
      })
        .then(res => res.json())
        .then(data => setPersonalFact(data.fact || 'Great game!'))
        .catch(() => setPersonalFact('Great game!'))
        .finally(() => setLoadingFact(false));
    } else {
      setCurrentIndex(prev => prev + 1);
      setLocalAnswer(null);
      setTimeLeft(15);
    }
  };

  // Timer logic
  useEffect(() => {
    if (status !== 'playing' || questions.length === 0) return;

    if (timeLeft > 0 && localAnswer === null) {
      const timerId = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timerId);
    } else if (timeLeft === 0 && localAnswer === null) {
      // Time is up with no answer, move to next
      setTimeout(() => goToNext(), 0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, status, questions.length, localAnswer, currentIndex, username, correctCount, topic]);


  const handleAnswer = (answer: boolean) => {
    if (localAnswer !== null || timeLeft <= 0) return;
    
    setLocalAnswer(answer);
    
    const isCorrect = answer === questions[currentIndex].isFact;
    if (isCorrect) {
      setScore(prev => prev + Math.floor(timeLeft * 100));
      setCorrectCount(prev => prev + 1);
    }

    // Move to next question immediately after a short feedback flash
    setTimeout(() => {
      goToNext();
    }, 800);
  };

  if (questions.length === 0) return null;

  if (status === 'results') {
    return (
      <main className="w-full max-w-2xl mx-auto flex flex-col gap-8 mt-20 px-4">
        <Header />
        <h1 className="text-4xl font-headline-lg text-center text-on-surface">Final Score</h1>
        <div className="bg-surface-container-lowest rounded-2xl border border-surface-variant overflow-hidden p-8 flex flex-col items-center gap-4">
          <div className="w-20 h-20 bg-primary-container text-on-primary-container rounded-full flex items-center justify-center font-headline-lg">
            {username.charAt(0).toUpperCase()}
          </div>
          <h2 className="text-2xl font-bold">{username}</h2>
          <div className="text-6xl font-mono text-primary my-4">{score}</div>
          <p className="text-on-surface-variant text-center text-lg">
            You got <span className="font-bold text-primary">{correctCount}</span> out of <span className="font-bold">{questions.length}</span> correct!
          </p>
          
          {/* Personalized AI Fact */}
          <div className="w-full mt-4 p-4 bg-primary-container/30 rounded-xl border border-primary-container">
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

          <button 
            onClick={() => router.push('/single')}
            className="mt-6 px-8 py-3 bg-primary text-on-primary rounded-xl font-label-lg shadow-sm"
          >
            Play Again
          </button>
        </div>
      </main>
    );
  }

  const curQ = questions[currentIndex];

  return (
    <>
      <Header />
      <main className="w-full max-w-4xl mx-auto flex flex-col gap-8 h-full mt-10 px-4">
        <div className="flex justify-between items-center bg-surface-container-low p-4 rounded-xl border border-surface-variant">
          <div className="text-on-surface font-label-lg">Question {currentIndex + 1} / {questions.length}</div>
          <div className="text-primary font-headline-sm font-mono">{timeLeft}s</div>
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
          <button 
            onClick={() => handleAnswer(true)} 
            disabled={localAnswer !== null || timeLeft === 0} 
            className={`py-6 rounded-xl font-headline-sm flex justify-center items-center gap-2 transition-all ${localAnswer === true ? 'bg-primary text-on-primary ring-4 ring-primary/20' : 'bg-surface-variant hover:bg-primary/90 hover:text-white disabled:opacity-50'}`}
          >
            FACT
          </button>
          <button 
            onClick={() => handleAnswer(false)} 
            disabled={localAnswer !== null || timeLeft === 0} 
            className={`py-6 rounded-xl font-headline-sm flex justify-center items-center gap-2 transition-all ${localAnswer === false ? 'bg-error text-error-container ring-4 ring-error/20' : 'bg-surface-variant hover:bg-error/90 hover:text-white disabled:opacity-50'}`}
          >
            CAP
          </button>
        </div>
      </main>
    </>
  );
}
