import Link from 'next/link';

export default function Header() {
  return (
    <header className="bg-white dark:bg-gray-900 font-['Inter'] antialiased text-sm font-medium tracking-tight docked full-width top-0 border-b z-50 border-gray-200 dark:border-gray-800 shadow-sm dark:shadow-none sticky">
      <div className="flex justify-between items-center px-6 py-4 max-w-7xl mx-auto">
        <div className="flex items-center gap-8">
          <Link href="/" className="text-xl font-black tracking-tighter text-emerald-600 dark:text-emerald-400">
            Fact or Cap
          </Link>
          <nav className="hidden md:flex gap-6">
            <Link href="/" className="text-emerald-600 dark:text-emerald-400 border-b-2 border-emerald-600 pb-4 flex flex-col hover:bg-gray-50 dark:hover:bg-gray-800 transition-all duration-200">
              Lobby
            </Link>
            <Link href="/leaderboard" className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 pb-4">
              Leaderboard
            </Link>
            <Link href="/how-to-play" className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 pb-4">
              How to Play
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-4 text-emerald-600 dark:text-emerald-400">
          <Link href="/settings" aria-label="settings" className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-full transition-all duration-200 active:scale-95 flex items-center justify-center">
            <span className="material-symbols-outlined" data-icon="settings">settings</span>
          </Link>
          <Link href="/account" aria-label="account_circle" className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-full transition-all duration-200 active:scale-95 flex items-center justify-center">
            <span className="material-symbols-outlined" data-icon="account_circle">account_circle</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
