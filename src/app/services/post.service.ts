import { Injectable, signal } from '@angular/core';
import { Post, PostComment, Category, CATEGORIES, UserStats } from '../models/post.model';

@Injectable({ providedIn: 'root' })
export class PostService {
  private readonly POSTS_KEY = 'bayanihan_posts';
  private readonly THEME_KEY = 'bayanihan_theme';
  private readonly LANG_KEY = 'bayanihan_lang';
  private readonly STATS_KEY = 'bayanihan_user_stats';

  readonly posts = signal<Post[]>([]);
  readonly theme = signal<'light' | 'dark'>('light');
  readonly language = signal<'en' | 'fil'>('en');

  constructor() {
    this.loadPosts();
    this.loadTheme();
    this.loadLanguage();
  }

  /* ─── Data Loading ─── */

  private loadPosts(): void {
    const stored = localStorage.getItem(this.POSTS_KEY);
    if (stored) {
      this.posts.set(JSON.parse(stored));
    } else {
      this.posts.set(this.getSamplePosts());
      this.savePosts();
    }
  }

  private savePosts(): void {
    localStorage.setItem(this.POSTS_KEY, JSON.stringify(this.posts()));
  }

  /* ─── Theme ─── */

  private loadTheme(): void {
    const stored = localStorage.getItem(this.THEME_KEY);
    if (stored === 'dark' || stored === 'light') {
      this.theme.set(stored);
    }
    this.applyTheme();
  }

  toggleTheme(): void {
    this.theme.update(t => t === 'light' ? 'dark' : 'light');
    localStorage.setItem(this.THEME_KEY, this.theme());
    this.applyTheme();
  }

  private applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.theme());
  }

  /* ─── Language ─── */

  private loadLanguage(): void {
    const stored = localStorage.getItem(this.LANG_KEY);
    if (stored === 'en' || stored === 'fil') {
      this.language.set(stored);
    }
  }

  toggleLanguage(): void {
    this.language.update(l => l === 'en' ? 'fil' : 'en');
    localStorage.setItem(this.LANG_KEY, this.language());
  }

  /* ─── CRUD Operations ─── */

  createPost(postData: {
    type: 'need-help' | 'can-help';
    title: string;
    description: string;
    category: Category;
    author: string;
    contact: string;
    location: string;
  }): void {
    const newPost: Post = {
      ...postData,
      id: this.generateId(),
      createdAt: new Date().toISOString(),
      status: 'active',
      likes: 0,
      comments: []
    };
    this.posts.update(posts => [newPost, ...posts]);
    this.savePosts();
    this.incrementStat('postsCreated');
  }

  updatePost(id: string, updates: Partial<Post>): void {
    this.posts.update(posts =>
      posts.map(p => p.id === id ? { ...p, ...updates } : p)
    );
    this.savePosts();
  }

  deletePost(id: string): void {
    this.posts.update(posts => posts.filter(p => p.id !== id));
    this.savePosts();
  }

  toggleComplete(id: string): void {
    const post = this.posts().find(p => p.id === id);
    if (!post) return;
    const newStatus: 'active' | 'completed' = post.status === 'active' ? 'completed' : 'active';
    this.posts.update(posts =>
      posts.map(p => p.id === id ? { ...p, status: newStatus } : p)
    );
    this.savePosts();
    if (newStatus === 'completed') {
      this.incrementStat('postsCompleted');
    }
  }

  /* ─── Engagement ─── */

  likePost(id: string): void {
    this.posts.update(posts =>
      posts.map(p => p.id === id ? { ...p, likes: p.likes + 1 } : p)
    );
    this.savePosts();
    this.incrementStat('likesGiven');
  }

  addComment(postId: string, author: string, text: string): void {
    const comment: PostComment = {
      id: this.generateId(),
      author,
      text,
      createdAt: new Date().toISOString()
    };
    this.posts.update(posts =>
      posts.map(p => p.id === postId
        ? { ...p, comments: [...p.comments, comment] }
        : p
      )
    );
    this.savePosts();
    this.incrementStat('commentsGiven');
  }

  /* ─── User Stats & Gamification ─── */

  getUserStats(): UserStats {
    const stored = localStorage.getItem(this.STATS_KEY);
    return stored
      ? JSON.parse(stored)
      : { postsCreated: 0, commentsGiven: 0, likesGiven: 0, postsCompleted: 0 };
  }

  private incrementStat(key: keyof UserStats): void {
    const stats = this.getUserStats();
    stats[key]++;
    localStorage.setItem(this.STATS_KEY, JSON.stringify(stats));
  }

  /* ─── Analytics ─── */

  getAnalytics() {
    const posts = this.posts();
    return {
      totalPosts: posts.length,
      activePosts: posts.filter(p => p.status === 'active').length,
      completedPosts: posts.filter(p => p.status === 'completed').length,
      totalComments: posts.reduce((sum, p) => sum + p.comments.length, 0),
      totalLikes: posts.reduce((sum, p) => sum + p.likes, 0),
      needHelp: posts.filter(p => p.type === 'need-help').length,
      canHelp: posts.filter(p => p.type === 'can-help').length,
      byCategory: CATEGORIES.map(cat => ({
        category: cat,
        count: posts.filter(p => p.category === cat).length
      }))
    };
  }

  /* ─── Utilities ─── */

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substring(2);
  }

  private getSamplePosts(): Post[] {
    return [
      {
        id: this.generateId(),
        type: 'need-help',
        title: 'Need someone to tutor my child in Math',
        description: 'Looking for a patient tutor who can help my Grade 5 child with fractions and basic algebra. Preferably someone available on weekday afternoons. We live near the barangay hall. Any help would be greatly appreciated by our family.',
        category: 'Tutoring',
        author: 'Maria Santos',
        contact: '0917-123-4567',
        location: 'Barangay Hall Area',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        status: 'active',
        likes: 5,
        comments: [
          {
            id: this.generateId(),
            author: 'Juan Dela Cruz',
            text: 'I can help! I used to be a math teacher. Send me a message.',
            createdAt: new Date(Date.now() - 86400000).toISOString()
          }
        ]
      },
      {
        id: this.generateId(),
        type: 'can-help',
        title: 'Free plumbing repair assistance',
        description: 'I am a retired plumber and I would like to offer my services to anyone in the barangay who needs help with basic plumbing repairs. Leaky faucets, clogged drains, pipe replacements - I can help with those! Just reach out and we can schedule a visit.',
        category: 'Repairs',
        author: 'Pedro Reyes',
        contact: '0918-765-4321',
        location: 'Purok 3',
        createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
        status: 'active',
        likes: 12,
        comments: [
          {
            id: this.generateId(),
            author: 'Ana Gomez',
            text: 'Salamat po! Our kitchen faucet has been leaking for weeks.',
            createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
          },
          {
            id: this.generateId(),
            author: 'Rico Bautista',
            text: 'This is what bayanihan is all about! God bless you, Mang Pedro.',
            createdAt: new Date(Date.now() - 86400000).toISOString()
          }
        ]
      },
      {
        id: this.generateId(),
        type: 'need-help',
        title: 'Groceries for Lola Nena',
        description: 'Our neighbor Lola Nena is 82 years old and cannot go to the market by herself. She needs someone to buy her groceries every Saturday morning. She will provide the money and list. Anyone willing to help on weekends?',
        category: 'Errands',
        author: 'Belen Cruz',
        contact: '0919-456-7890',
        location: 'Purok 7',
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        status: 'active',
        likes: 8,
        comments: []
      },
      {
        id: this.generateId(),
        type: 'can-help',
        title: 'Weekend babysitting available',
        description: 'Hello! I am a college student studying early childhood education and I am offering free babysitting services on weekends. I have experience taking care of children ages 2 to 8. I can also help them with homework and activities.',
        category: 'Caregiving',
        author: 'Joy Mendoza',
        contact: '0920-111-2222',
        location: 'Near Elementary School',
        createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
        status: 'active',
        likes: 15,
        comments: [
          {
            id: this.generateId(),
            author: 'Linda Torres',
            text: 'This would be a huge help for working parents like me! Interested!',
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
          }
        ]
      },
      {
        id: this.generateId(),
        type: 'need-help',
        title: 'Volunteers for barangay clean-up drive',
        description: 'We are organizing a clean-up drive this coming Sunday from 6 AM to 10 AM. We need volunteers to help clean the creek area and the basketball court. Trash bags and gloves will be provided. Let us keep our barangay clean and beautiful!',
        category: 'Community',
        author: 'Kap. Roberto Lim',
        contact: '0921-333-4444',
        location: 'Barangay Basketball Court',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        status: 'completed',
        likes: 22,
        comments: [
          {
            id: this.generateId(),
            author: 'Mark Villanueva',
            text: 'Count me in, Kap! I will bring my own broom.',
            createdAt: new Date(Date.now() - 86400000 * 4).toISOString()
          },
          {
            id: this.generateId(),
            author: 'Sarah Lopez',
            text: 'I will bring snacks for the volunteers!',
            createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
          }
        ]
      },
      {
        id: this.generateId(),
        type: 'can-help',
        title: 'Free haircuts for kids this weekend',
        description: 'I am a licensed barber and I want to give back to the community by offering free haircuts for kids aged 3 to 12 this Saturday. First come, first served. Bring your kids to my shop near the sari-sari store in Purok 2.',
        category: 'Community',
        author: 'Danny Aquino',
        contact: '0922-555-6666',
        location: 'Purok 2, Near Sari-Sari Store',
        createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
        status: 'active',
        likes: 18,
        comments: []
      }
    ];
  }
}
