import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gray-50 dark:bg-gray-950 font-['Inter'] text-xs font-normal text-gray-500 dark:text-gray-400 full-width border-t mt-auto border-gray-200 dark:border-gray-800 flat no shadows flex flex-col md:flex-row justify-between items-center px-8 py-12 w-full">
      <div className="mb-4 md:mb-0">
        © 2026 Fact or Cap. Powered by Gemini AI.
      </div>
      <nav className="flex gap-6">
        <Link href="/privacy-policy" className="text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors">Privacy Policy</Link>
        <Link href="/terms-of-service" className="text-gray-500 hover:text-emerald-600 dark:text-gray-400 dark:hover:text-emerald-400 transition-colors">Terms of Service</Link>
      </nav>
    </footer>
  );
}
