import Link from 'next/link';

export default function CompactHeader({ title = "Host Setup" }: { title?: string }) {
  return (
    <header className="h-16 px-gutter flex items-center justify-between border-b border-surface-container-high bg-surface-container-lowest sticky top-0 z-50">
      <Link href="/" aria-label="Go back" className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-container-low transition-colors text-on-surface">
        <span className="material-symbols-outlined">arrow_back</span>
      </Link>
      <span className="font-title-lg text-title-lg text-on-surface font-semibold">{title}</span>
      <div className="w-10"></div> {/* Spacer to center title */}
    </header>
  );
}
