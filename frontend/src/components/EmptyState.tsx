import '../styles/App.css';

interface EmptyStateProps {
  title?: string;
  message?: string;
  icon?: string;
}

const messages = [
  { title: "Brewing Something Special ☕", message: "Our team is crafting amazing content. Check back soon!" },
  { title: "Under Construction 🏗️", message: "This section is being built with love and code. Stay tuned!" },
  { title: "Coming Soon 🚀", message: "Great things take time. We're preparing something extraordinary." },
  { title: "Watch This Space 👀", message: "Like a git commit waiting to be pushed, content is on its way." },
  { title: "Loading Awesomeness ✨", message: "Our developers are compiling greatness. No errors detected!" },
];

export default function EmptyState({ title, message, icon }: EmptyStateProps) {
  const random = messages[Math.floor(Math.random() * messages.length)];

  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon || "📦"}</div>
      <h3 className="empty-state-title">{title || random.title}</h3>
      <p className="empty-state-message">{message || random.message}</p>
      <div className="empty-state-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  );
}
