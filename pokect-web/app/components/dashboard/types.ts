export type ActivityStatus = 'Succès' | 'Alerte';

export type ActivityItem = {
  id: string;
  icon: 'stock' | 'product' | 'alert' | 'category' | 'invoice';
  date: string;
  userInitials: string;
  userName: string;
  actionTitle: string;
  actionDescription: string;
  detail: string;
  status: ActivityStatus;
};
