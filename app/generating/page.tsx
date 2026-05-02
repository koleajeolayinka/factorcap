"use client";

import { Suspense, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '../components/Header';
import Footer from '../components/Footer';

function GeneratingContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateQuestions = async () => {
      try {
        const topic = searchParams.get('topic') || 'general knowledge';
        const username = searchParams.get('username') || 'Player';
        
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic, questionCount: 10 })
        });

        if (!response.ok) {
          throw new Error('Failed to generate questions');
        }

        const questions = await response.json();
        
        if (!Array.isArray(questions)) {
          throw new Error('Invalid questions format received');
        }

        // Store questions and settings in sessionStorage for the gameplay page
        sessionStorage.setItem('factorcap_single_questions', JSON.stringify(questions));
        sessionStorage.setItem('factorcap_single_user', username);
        sessionStorage.setItem('factorcap_single_topic', topic);

        // Redirect to gameplay
        router.push('/single/play');
      } catch (err) {
        console.error("Generation failed:", err);
        setError("Failed to generate questions. Please try again.");
      }
    };

    generateQuestions();
  }, [searchParams, router]);

  return (
    <>
      <Header />
      {/* Main Content Canvas - Focused Loading State */}
      <main className="flex-grow flex flex-col items-center justify-center p-6 mt-16 md:mt-20 w-full max-w-max_container mx-auto">
        <style dangerouslySetInnerHTML={{__html: `
          .loading-pulse {
              animation: pulse-op 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
          }
          @keyframes pulse-op {
              0%, 100% { opacity: 1; }
              50% { opacity: .5; }
          }
          .custom-progress-bar {
              width: 100%;
              height: 4px;
              background-color: var(--color-surface-variant);
              border-radius: 9999px;
              overflow: hidden;
              position: relative;
          }
          .custom-progress-bar::after {
              content: '';
              position: absolute;
              top: 0;
              left: 0;
              height: 100%;
              width: 30%;
              background-color: var(--color-primary);
              border-radius: 9999px;
              animation: progress 2s ease-in-out infinite alternate;
          }
          @keyframes progress {
              0% { left: 0%; width: 30%; }
              100% { left: 70%; width: 30%; }
          }
        `}} />
        <div className="w-full max-w-md flex flex-col items-center text-center space-y-8 bg-surface-container-lowest p-12 rounded-xl shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] border border-surface-variant relative overflow-hidden">
          {/* Subtle background decorative element */}
          <div className="absolute top-0 right-0 -mr-16 -mt-16 w-32 h-32 bg-primary-container opacity-20 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-32 h-32 bg-tertiary-container opacity-20 rounded-full blur-2xl pointer-events-none"></div>
          
          {/* Icon / Graphic */}
          <div className="w-24 h-24 rounded-full bg-primary-container flex items-center justify-center mb-4 loading-pulse relative">
            <div className="absolute inset-0 bg-primary opacity-10 rounded-full animate-ping"></div>
            <span className="material-symbols-outlined text-primary text-5xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              {error ? 'error' : 'model_training'}
            </span>
          </div>
          
          {/* Text Content */}
          <div className="space-y-4 w-full">
            <h1 className="font-headline-md text-headline-md text-on-surface tracking-tight">
              {error ? 'Generation Error' : 'Gemini is generating facts...'}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xs mx-auto">
              {error ? error : 'Tailoring the challenge to your chosen category. Prepare to analyze.'}
            </p>
          </div>
          
          {/* Loading Indicator */}
          {!error && (
            <div className="w-full max-w-xs mx-auto pt-4">
              <div className="custom-progress-bar"></div>
              <p className="font-label-md text-label-md text-outline mt-3 uppercase tracking-widest text-center">
                 Analyzing Data Sources
              </p>
            </div>
          )}
          {error && (
            <div className="pt-4">
              <button onClick={() => router.back()} className="px-6 py-2 bg-primary text-on-primary rounded-lg font-label-lg">
                Go Back
              </button>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

export default function GeneratingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <GeneratingContent />
    </Suspense>
  );
}
