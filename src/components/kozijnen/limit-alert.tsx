export function LimitAlert({
  messages,
  id,
  actions = [],
}: {
  messages: string[];
  id?: string;
  actions?: { label: string; onClick: () => void }[];
}) {
  const text = messages.map((message) => message.trim()).filter(Boolean);
  if (!text.length) return null;
  return (
    <div
      id={id}
      role="alert"
      className="mt-3 flex items-start gap-3 border-2 border-kg-navy px-3 py-3 text-kg-navy"
      style={{ background: "linear-gradient(135deg, #ffe45c, #f5b800)" }}
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 size-6 shrink-0" aria-hidden="true">
        <path d="M12 3.2 22 20.2H2L12 3.2Z" fill="none" stroke="#1B2838" strokeWidth="2" strokeLinejoin="miter" />
        <path d="M12 9.2v5.2" fill="none" stroke="#1B2838" strokeWidth="2" />
        <circle cx="12" cy="17.2" r="1.1" fill="#1B2838" />
      </svg>
      <div className="min-w-0 text-[15px] leading-snug font-medium">
        {text.map((message) => (
          <p key={message}>{message}</p>
        ))}
        {actions.length ? (
          <div className="mt-2 flex flex-col items-start gap-1">
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={action.onClick}
                className="min-h-11 text-left font-bold underline underline-offset-[3px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-kg-navy"
              >
                {action.label}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
