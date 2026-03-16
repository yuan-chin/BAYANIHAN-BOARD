export interface Post {
  id: string;
  type: 'need-help' | 'can-help';
  title: string;
  description: string;
  category: Category;
  author: string;
  contact: string;
  location: string;
  createdAt: string;
  status: 'active' | 'completed';
  likes: number;
  comments: PostComment[];
}

export interface PostComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface UserStats {
  postsCreated: number;
  commentsGiven: number;
  likesGiven: number;
  postsCompleted: number;
}

export interface Badge {
  name: string;
  nameEn: string;
  icon: string;
  description: string;
  descriptionEn: string;
  requirement: number;
  type: 'posts' | 'comments' | 'likes' | 'completed';
}

export type Category = 'Errands' | 'Tutoring' | 'Repairs' | 'Caregiving' | 'Community' | 'Other';

export const CATEGORIES: Category[] = ['Errands', 'Tutoring', 'Repairs', 'Caregiving', 'Community', 'Other'];

export const CATEGORY_ICONS: Record<Category, string> = {
  'Errands': 'shopping_cart',
  'Tutoring': 'school',
  'Repairs': 'build',
  'Caregiving': 'favorite',
  'Community': 'groups',
  'Other': 'push_pin'
};

export const BADGES: Badge[] = [
  {
    name: 'Bagong Bayani',
    nameEn: 'New Hero',
    icon: 'military_tech',
    description: 'Gumawa ng unang post',
    descriptionEn: 'Created your first post',
    requirement: 1,
    type: 'posts'
  },
  {
    name: 'Tulong-Tulong',
    nameEn: 'Helper',
    icon: 'handshake',
    description: 'Gumawa ng 5 posts',
    descriptionEn: 'Created 5 posts',
    requirement: 5,
    type: 'posts'
  },
  {
    name: 'Malasakit',
    nameEn: 'Compassionate',
    icon: 'chat',
    description: 'Nagbigay ng 10 comments',
    descriptionEn: 'Left 10 comments',
    requirement: 10,
    type: 'comments'
  },
  {
    name: 'Bayanihan Star',
    nameEn: 'Bayanihan Star',
    icon: 'star',
    description: 'Nakatapos ng 5 tasks',
    descriptionEn: 'Completed 5 tasks',
    requirement: 5,
    type: 'completed'
  },
  {
    name: 'Puso ng Bayan',
    nameEn: 'Heart of the Town',
    icon: 'favorite',
    description: 'Nagbigay ng 20 likes',
    descriptionEn: 'Gave 20 likes',
    requirement: 20,
    type: 'likes'
  }
];
