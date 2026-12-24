export type NotificationMode = 'Upi' | 'Bank' | 'Crypto';

export interface PushNotification {
  id: string;
  notification: string;
  scrren: string;
  mode: NotificationMode;
  read: boolean;
  createdAt: string;
  updatedAt: string;
  type: 'Credit' | 'Debit';
}

export interface NotificationsResponse {
  success: boolean;
  message: string;
  notifications: PushNotification[];
  pagination: {
    currentPage: number;
    limit: number;
    totalItems: number;
    totalPage: number;
  };
}

export interface UnreadNotificationsResponse {
  success: boolean;
  message: string;
  notifications: PushNotification[];
}

export interface ReadAllResponse {
  success: boolean;
  message: string;
}
