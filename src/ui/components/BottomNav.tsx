export type Tab = 'home' | 'chats' | 'show';

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Casa' },
  { id: 'chats', label: 'Chat' },
  { id: 'show', label: 'Show' },
];

interface BottomNavProps {
  active: Tab;
  unread: number;
  onGo: (tab: Tab) => void;
}

export function BottomNav({ active, unread, onGo }: BottomNavProps) {
  return (
    <nav className="sticky bottom-0 z-10 flex h-18 shrink-0 bg-night pb-[env(safe-area-inset-bottom)] text-bg">
      {TABS.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => onGo(id)}
          aria-current={active === id ? 'page' : undefined}
          className={`flex flex-1 items-center justify-center gap-2 font-display text-3xl ${
            active === id ? 'text-spot' : ''
          }`}
        >
          {label}
          {id === 'chats' && unread > 0 && (
            <span className="rounded-full bg-primary px-2 font-body text-sm font-extrabold text-ink">
              {unread}
              <span className="sr-only"> por atender</span>
            </span>
          )}
        </button>
      ))}
    </nav>
  );
}
