export interface User {
  id: number;
  username: string;
  email: string;
  bio?: string;
  location?: string;
  image_url?: string;
  reputation_score: number;
  role: 'user' | 'admin';
  is_suspended: boolean;
}

export interface SkillOffer {
  id: number;
  documentId: string;
  title: string;
  description: string;
  category: string;
  location?: string;
  status: 'pending' | 'approved' | 'rejected';
  is_reported: boolean;
  created_at: string;
  user: User;
}

export interface SkillRequest {
  id: number;
  documentId: string;
  title: string;
  description: string;
  category: string;
  created_at: string;
  user: User;
}

export interface Session {
  id: number;
  documentId: string;
  requester: User;
  provider: User;
  skill_offer: SkillOffer;
  proposed_date: string;
  session_status: 'proposed' | 'confirmed' | 'completed' | 'cancelled' | 'reviewed';
  created_at: string;
}

export interface Review {
  id: number;
  session: Session;
  reviewer: User;
  reviewed_user: User;
  rating: number;
  comment?: string;
  created_at: string;
}

export interface Message {
  id: number;
  sender: User;
  receiver: User;
  content: string;
  is_read: boolean;
  timestamp: string;
}

export interface Notification {
  id: number;
  user: User;
  type:
    | 'session_proposed'
    | 'session_accepted'
    | 'session_rejected'
    | 'session_cancelled'
    | 'session_reminder'
    | 'review_prompt'
    | 'skill_approved'
    | 'skill_rejected'
    | 'new_skill_offer'
    | 'new_message';
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuthResponse {
  jwt: string;
  user: User;
}

export interface StrapiError {
  error: {
    status: number;
    name: string;
    message: string;
  };
}
