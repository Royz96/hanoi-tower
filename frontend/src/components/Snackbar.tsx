import { Notification } from '../hooks/useNotification';
import './Snackbar.css';

interface SnackbarProps {
  notifications: Notification[];
  onRemove: (id: string) => void;
}

export function Snackbar({ notifications, onRemove }: SnackbarProps) {
  return (
    <div className="snackbar-container">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`snackbar snackbar-${notification.type}`}
          onClick={() => onRemove(notification.id)}
        >
          {notification.message}
        </div>
      ))}
    </div>
  );
}
