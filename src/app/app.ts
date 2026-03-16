import { Component, signal, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PostService } from './services/post.service';
import {
  Post, Category, CATEGORIES, CATEGORY_ICONS, BADGES, UserStats
} from './models/post.model';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly postService = inject(PostService);

  /* ─── Constants ─── */
  readonly categories = CATEGORIES;
  readonly categoryIcons = CATEGORY_ICONS;
  readonly badges = BADGES;

  /* ─── UI State ─── */
  readonly activeView = signal<'feed' | 'dashboard'>('feed');
  readonly activeFilter = signal<'All' | Category>('All');
  readonly searchQuery = signal('');
  readonly showCreateModal = signal(false);
  readonly showDetailModal = signal(false);
  readonly showEditModal = signal(false);
  readonly showDeleteConfirm = signal(false);
  readonly selectedPost = signal<Post | null>(null);
  readonly createType = signal<'need-help' | 'can-help'>('need-help');
  readonly mobileMenuOpen = signal(false);

  /* ─── Form Models ─── */
  formTitle = '';
  formDescription = '';
  formCategory: Category = 'Errands';
  formAuthor = '';
  formContact = '';
  formLocation = '';

  editTitle = '';
  editDescription = '';
  editCategory: Category = 'Errands';
  editAuthor = '';
  editContact = '';
  editLocation = '';

  commentAuthor = '';
  commentText = '';

  /* ─── Translation Map ─── */
  private readonly translations: Record<string, Record<string, string>> = {
    heroTitle: { en: 'Bayanihan Board', fil: 'Bayanihan Board' },
    heroSubtitle: {
      en: 'Helping neighbors, strengthening communities. Post what you need or share what you can offer.',
      fil: 'Tulong-tulong para sa mas malakas na komunidad. Mag-post ng kailangan mo o ibahagi ang tulong na kayang ibigay.'
    },
    needHelp: { en: 'I Need Help', fil: 'Kailangan Ko ng Tulong' },
    canHelp: { en: 'I Can Help', fil: 'Makakatulong Ako' },
    home: { en: 'Home', fil: 'Tahanan' },
    dashboard: { en: 'Dashboard', fil: 'Dashboard' },
    searchPlaceholder: { en: 'Search posts...', fil: 'Maghanap ng post...' },
    activeRequests: { en: 'Active Requests', fil: 'Mga Aktibong Kahilingan' },
    helpers: { en: 'Helpers Available', fil: 'Mga Tumutulong' },
    completedTasks: { en: 'Completed Tasks', fil: 'Mga Natapos na Gawain' },
    all: { en: 'All', fil: 'Lahat' },
    Errands: { en: 'Errands', fil: 'Pag-uutos' },
    Tutoring: { en: 'Tutoring', fil: 'Pagtuturo' },
    Repairs: { en: 'Repairs', fil: 'Pag-aayos' },
    Caregiving: { en: 'Caregiving', fil: 'Pag-aalaga' },
    Community: { en: 'Community', fil: 'Komunidad' },
    Other: { en: 'Other', fil: 'Iba Pa' },
    postedBy: { en: 'Posted by', fil: 'Na-post ni' },
    createPost: { en: 'Create Post', fil: 'Gumawa ng Post' },
    editPost: { en: 'Edit Post', fil: 'I-edit ang Post' },
    deletePost: { en: 'Delete Post', fil: 'Burahin ang Post' },
    deleteConfirm: { en: 'Are you sure you want to delete this post?', fil: 'Sigurado ka bang gusto mong burahin ang post na ito?' },
    cancel: { en: 'Cancel', fil: 'Kanselahin' },
    submit: { en: 'Submit', fil: 'Ipasa' },
    save: { en: 'Save Changes', fil: 'I-save' },
    delete: { en: 'Delete', fil: 'Burahin' },
    edit: { en: 'Edit', fil: 'I-edit' },
    markComplete: { en: 'Mark as Completed', fil: 'Markahan bilang Natapos' },
    markActive: { en: 'Mark as Active', fil: 'Markahan bilang Aktibo' },
    completed: { en: 'Completed', fil: 'Natapos' },
    active: { en: 'Active', fil: 'Aktibo' },
    title: { en: 'Title', fil: 'Pamagat' },
    description: { en: 'Description', fil: 'Deskripsyon' },
    category: { en: 'Category', fil: 'Kategorya' },
    author: { en: 'Your Name', fil: 'Pangalan Mo' },
    contact: { en: 'Contact Info', fil: 'Kontak' },
    location: { en: 'Location', fil: 'Lokasyon' },
    comments: { en: 'Comments', fil: 'Mga Komento' },
    addComment: { en: 'Add a comment...', fil: 'Magdagdag ng komento...' },
    yourName: { en: 'Your name', fil: 'Pangalan mo' },
    post: { en: 'Post', fil: 'I-post' },
    noPosts: { en: 'No posts yet', fil: 'Wala pang mga post' },
    noPostsDesc: { en: 'Be the first to create a post and help your community!', fil: 'Maging una sa paggawa ng post at tumulong sa komunidad!' },
    likes: { en: 'likes', fil: 'mga like' },
    totalPosts: { en: 'Total Posts', fil: 'Kabuuang Posts' },
    totalComments: { en: 'Total Comments', fil: 'Kabuuang Komento' },
    totalLikes: { en: 'Total Likes', fil: 'Kabuuang Likes' },
    requestsVsOffers: { en: 'Requests vs Offers', fil: 'Kahilingan vs Alok' },
    postsByCategory: { en: 'Posts by Category', fil: 'Mga Post ayon sa Kategorya' },
    yourBadges: { en: 'Your Badges', fil: 'Mga Badge Mo' },
    yourStats: { en: 'Your Stats', fil: 'Mga Istatistika Mo' },
    postsCreated: { en: 'Posts Created', fil: 'Mga Ginawang Post' },
    commentsGiven: { en: 'Comments Given', fil: 'Mga Komentong Ibinigay' },
    likesGiven: { en: 'Likes Given', fil: 'Mga Likes na Ibinigay' },
    tasksCompleted: { en: 'Tasks Completed', fil: 'Mga Natapos na Gawain' },
    manageAllPosts: { en: 'Manage All Posts', fil: 'Pamahalaan ang Lahat ng Post' },
    status: { en: 'Status', fil: 'Kalagayan' },
    actions: { en: 'Actions', fil: 'Mga Aksyon' },
    footerTagline: { en: 'Strengthening communities through mutual help.', fil: 'Pagpapalakas ng komunidad sa pamamagitan ng tulong-tulong.' },
    footerDesc: {
      en: 'Bayanihan Board is a community-driven platform that connects neighbors to help each other.',
      fil: 'Ang Bayanihan Board ay isang platform ng komunidad na nagtatampok ng mga kapitbahay na nagtutulungan.'
    },
    quickLinks: { en: 'Quick Links', fil: 'Mga Link' },
    about: { en: 'About', fil: 'Tungkol' },
    contactUs: { en: 'Contact', fil: 'Kontak' },
    rights: { en: 'All rights reserved.', fil: 'Lahat ng karapatan ay nakalaan.' },
    selectType: { en: 'What would you like to do?', fil: 'Ano ang gusto mong gawin?' },
    locationPlaceholder: { en: 'e.g. Purok 3, Near Barangay Hall', fil: 'hal. Purok 3, Malapit sa Barangay Hall' },
    contactPlaceholder: { en: 'e.g. 0917-123-4567', fil: 'hal. 0917-123-4567' }
  };

  /* ─── Computed Signals ─── */

  readonly filteredPosts = computed(() => {
    let posts = this.postService.posts();
    const filter = this.activeFilter();
    const query = this.searchQuery().toLowerCase().trim();

    if (filter !== 'All') {
      posts = posts.filter(p => p.category === filter);
    }
    if (query) {
      posts = posts.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.description.toLowerCase().includes(query) ||
        p.author.toLowerCase().includes(query) ||
        p.location.toLowerCase().includes(query)
      );
    }
    return posts;
  });

  readonly analytics = computed(() => this.postService.getAnalytics());
  readonly userStats = computed(() => this.postService.getUserStats());

  readonly earnedBadges = computed(() => {
    const stats = this.userStats();
    return this.badges.filter(badge => {
      switch (badge.type) {
        case 'posts': return stats.postsCreated >= badge.requirement;
        case 'comments': return stats.commentsGiven >= badge.requirement;
        case 'likes': return stats.likesGiven >= badge.requirement;
        case 'completed': return stats.postsCompleted >= badge.requirement;
        default: return false;
      }
    });
  });

  /* ─── Translation Helper ─── */

  t(key: string): string {
    const lang = this.postService.language();
    return this.translations[key]?.[lang] ?? key;
  }

  /* ─── Category Helpers ─── */

  getCategoryIcon(category: string): string {
    return this.categoryIcons[category as Category] ?? 'push_pin';
  }

  /* ─── Date Formatting ─── */

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return this.postService.language() === 'en' ? 'Just now' : 'Kaninangayon';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString(this.postService.language() === 'en' ? 'en-US' : 'fil-PH', {
      month: 'short', day: 'numeric', year: 'numeric'
    });
  }

  truncate(text: string, length: number): string {
    return text.length > length ? text.substring(0, length) + '...' : text;
  }

  /* ─── Modal Controls ─── */

  openCreateModal(type: 'need-help' | 'can-help'): void {
    this.createType.set(type);
    this.resetCreateForm();
    this.showCreateModal.set(true);
    document.body.style.overflow = 'hidden';
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    document.body.style.overflow = '';
  }

  openDetailModal(post: Post): void {
    this.selectedPost.set({ ...post });
    this.commentAuthor = '';
    this.commentText = '';
    this.showDetailModal.set(true);
    document.body.style.overflow = 'hidden';
  }

  closeDetailModal(): void {
    this.showDetailModal.set(false);
    this.selectedPost.set(null);
    document.body.style.overflow = '';
  }

  openEditModal(post: Post): void {
    this.editTitle = post.title;
    this.editDescription = post.description;
    this.editCategory = post.category;
    this.editAuthor = post.author;
    this.editContact = post.contact;
    this.editLocation = post.location;
    this.selectedPost.set(post);
    this.showDetailModal.set(false);
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
    document.body.style.overflow = '';
  }

  openDeleteConfirm(post: Post): void {
    this.selectedPost.set(post);
    this.showDeleteConfirm.set(true);
  }

  closeDeleteConfirm(): void {
    this.showDeleteConfirm.set(false);
  }

  /* ─── CRUD Actions ─── */

  submitPost(): void {
    if (!this.formTitle.trim() || !this.formDescription.trim() || !this.formAuthor.trim()) return;

    this.postService.createPost({
      type: this.createType(),
      title: this.formTitle.trim(),
      description: this.formDescription.trim(),
      category: this.formCategory,
      author: this.formAuthor.trim(),
      contact: this.formContact.trim(),
      location: this.formLocation.trim()
    });

    this.closeCreateModal();
  }

  saveEdit(): void {
    const post = this.selectedPost();
    if (!post || !this.editTitle.trim() || !this.editDescription.trim()) return;

    this.postService.updatePost(post.id, {
      title: this.editTitle.trim(),
      description: this.editDescription.trim(),
      category: this.editCategory,
      author: this.editAuthor.trim(),
      contact: this.editContact.trim(),
      location: this.editLocation.trim()
    });

    this.closeEditModal();
  }

  confirmDelete(): void {
    const post = this.selectedPost();
    if (!post) return;
    this.postService.deletePost(post.id);
    this.closeDeleteConfirm();
    this.closeDetailModal();
  }

  toggleComplete(post: Post): void {
    this.postService.toggleComplete(post.id);
    // Refresh the selected post
    const updated = this.postService.posts().find(p => p.id === post.id);
    if (updated) this.selectedPost.set({ ...updated });
  }

  likePost(post: Post, event: Event): void {
    event.stopPropagation();
    this.postService.likePost(post.id);
    // Refresh selected post if viewing in detail modal
    const updated = this.postService.posts().find(p => p.id === post.id);
    if (updated) this.selectedPost.set({ ...updated });
  }

  submitComment(): void {
    const post = this.selectedPost();
    if (!post || !this.commentText.trim() || !this.commentAuthor.trim()) return;

    this.postService.addComment(post.id, this.commentAuthor.trim(), this.commentText.trim());
    this.commentText = '';

    // Refresh selected post
    const updated = this.postService.posts().find(p => p.id === post.id);
    if (updated) this.selectedPost.set({ ...updated });
  }

  /* ─── Utility ─── */

  private resetCreateForm(): void {
    this.formTitle = '';
    this.formDescription = '';
    this.formCategory = 'Errands';
    this.formAuthor = '';
    this.formContact = '';
    this.formLocation = '';
  }

  getCategoryBarWidth(count: number): string {
    const max = Math.max(...this.analytics().byCategory.map(c => c.count), 1);
    return `${(count / max) * 100}%`;
  }

  getBadgeProgress(badge: typeof BADGES[0]): number {
    const stats = this.userStats();
    let current = 0;
    switch (badge.type) {
      case 'posts': current = stats.postsCreated; break;
      case 'comments': current = stats.commentsGiven; break;
      case 'likes': current = stats.likesGiven; break;
      case 'completed': current = stats.postsCompleted; break;
    }
    return Math.min((current / badge.requirement) * 100, 100);
  }

  toggleMobileMenu(): void {
    this.mobileMenuOpen.update(v => !v);
  }
}
