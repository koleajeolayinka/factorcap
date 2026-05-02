import Link from 'next/link';

export default function WelcomePage() {
  return (
    <main className="w-full max-w-4xl flex flex-col items-center gap-margin mx-auto my-auto p-gutter pt-20">
      <header className="text-center mb-6">
        <h1 className="font-display-lg text-display-lg text-on-surface mb-2 tracking-tight">Welcome to Fact or Cap</h1>
        <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto">
          Select your game mode to begin testing your knowledge.
        </p>
      </header>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter w-full">
        <Link 
          href="/single"
          className="group flex flex-col items-center justify-center p-8 bg-surface-container-lowest rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] border border-outline-variant hover:border-primary transition-all duration-300 ease-in-out text-center relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="h-20 w-20 rounded-full bg-surface-container flex items-center justify-center mb-6 group-hover:bg-primary-container transition-colors duration-300">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant group-hover:text-on-primary-container transition-colors">psychology</span>
          </div>
          <h2 className="font-title-lg text-title-lg text-on-surface mb-1 group-hover:text-primary transition-colors">Single Player Training</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Hone your skills and climb the solo leaderboard.</p>
        </Link>
        
        <Link 
          href="/multi/host"
          className="group flex flex-col items-center justify-center p-8 bg-surface-container-lowest rounded-xl shadow-[0_4px_16px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.1)] border border-outline-variant hover:border-primary transition-all duration-300 ease-in-out text-center relative overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          <div className="h-20 w-20 rounded-full bg-surface-container flex items-center justify-center mb-6 group-hover:bg-primary-container transition-colors duration-300">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant group-hover:text-on-primary-container transition-colors">groups</span>
          </div>
          <h2 className="font-title-lg text-title-lg text-on-surface mb-1 group-hover:text-primary transition-colors">Multiplayer Arena</h2>
          <p className="font-body-md text-body-md text-on-surface-variant">Challenge friends and verify claims in real-time.</p>
        </Link>
      </div>
    </main>
  );
}
