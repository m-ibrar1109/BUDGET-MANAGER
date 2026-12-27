import type { Category } from '../types'

export const categories: Category[] = [
  {
    id: 'food',
    name: 'Food & Dining',
    color: '#f97316',
    icon: 'UtensilsCrossed',
    keywords: [
      'restaurant', 'lunch', 'dinner', 'breakfast', 'brunch', 'cafe', 'coffee', 'cafe',
      'food', 'meal', 'dining', 'kfc', 'mcdonalds', 'burger', 'pizza', 'sushi', 'taco',
      'thai', 'indian', 'chinese', 'bakery', 'cake', 'donut', 'pastry', 'dessert', 'candy',
      'snack', 'groceries', 'grocery', 'supermarket', 'market', 'ingredients', 'basket',
      'delivery', 'uber eats', 'zomato', 'foodpanda', 'takeout', 'take-away', 'cook',
      'kitchen', 'water', 'juice', 'smoothie', 'ice cream', 'icecream', 'sweets',
      'street food', 'canteen', 'hostel mess', 'lunchbox', 'packed lunch',
    ],
  },
  {
    id: 'transport',
    name: 'Transport',
    color: '#3b82f6',
    icon: 'Bus',
    keywords: [
      'uber', 'ola', 'inDrive', 'careem', 'rent a car', 'rentacar', 'taxi', 'bus',
      'metro', 'rapid', 'train', 'railway', 'ticket', 'fuel', 'petrol', 'gas', 'diesel',
      'parking', 'toll', 'highway', 'fare', 'ride', 'ride hailing', 'bike', 'motorbike',
      'autorickshaw', 'rickshaw', 'cycle', 'bicycle', 'scooter', 'ev charging', 'charging',
      'transit', 'commute', 'airport', 'flight', 'airline', 'travel', 'trip', 'cab',
      'cng', 'rikshaw', 'freight', 'shipping',
    ],
  },
  {
    id: 'bills',
    name: 'Bills & Utilities',
    color: '#eab308',
    icon: 'Receipt',
    keywords: [
      'electricity', 'electric bill', 'electric', 'water bill', 'water', 'gas bill',
      'internet', 'wifi', 'broadband', 'mobile', 'phone', 'prepaid', 'recharge',
      'mobile recharge', 'data', 'tv', 'cable', 'subscription', 'subscriptions',
      'rent', 'rent payment', 'house rent', 'flat rent', 'mortgage', 'utilities',
      'utility', 'bill', 'bills', 'fees', 'fee', 'tax', 'income tax', 'salary tax',
      'insurance', 'medical insurance', 'loan', 'emi', 'interest', 'bank charges',
      'maintenance', 'society charges', 'security deposit', 'electricity meter',
      'utilities bill', 'cng bill', 'gas cylinder', 'gas cylinder', 'refill',
    ],
  },
  {
    id: 'shopping',
    name: 'Shopping',
    color: '#ec4899',
    icon: 'ShoppingBag',
    keywords: [
      'shopping', 'shop', 'store', 'store purchase', 'purchase', 'buy', 'buying',
      'amazon', 'flipkart', 'daraz', 'etsy', 'aliexpress', 'mercado', 'target',
      'clothes', 'clothing', 'fashion', 'shoe', 'shoes', 'footwear', 'bag', 'bags',
      'accessories', 'jewelry', 'jewellery', 'electronics', 'gadget', 'gadgets',
      'laptop', 'phone', 'mobile phone', 'headphones', 'charger', 'cable', 'furniture',
      'furnish', 'home decor', 'decor', 'home', 'book', 'books', 'stationery',
      'stationery', 'school supplies', 'cosmetics', 'makeup', 'perfume', 'gift',
      'gifts', 'sale', 'clearance', 'outfit', 'dress', 'shirt', 'pant', 'jeans',
      'watch', 'watch', 'battery', 'replacement', 'replacement part',
    ],
  },
  {
    id: 'education',
    name: 'Education',
    color: '#8b5cf6',
    icon: 'GraduationCap',
    keywords: [
      'tuition', 'tuition fee', 'school fee', 'college fee', 'university', 'semester',
      'exam', 'exams', 'test fee', 'books', 'textbook', 'textbooks', 'course', 'courses',
      'class', 'classes', 'lesson', 'tutor', 'tutoring', 'assignment', 'project',
      'certificate', 'certification', 'training', 'online course', 'udemy', 'coursera',
      'studio', 'stationery', 'pen', 'notebook', 'notes', 'library', 'printing',
      'photocopy', 'lab', 'science lab', 'field trip', 'trip to', 'conference',
      'seminar', 'workshop', 'registration', 'admission', 'scholarship', 'uniform',
      'uniform', 'bag', 'geometry box', 'calculator',
    ],
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    color: '#a855f7',
    icon: 'Film',
    keywords: [
      'movie', 'movies', 'cinema', 'theater', 'theatre', 'theatrical', 'game', 'games',
      'gaming', 'console', 'playstation', 'xbox', 'nintendo', 'steam', 'music',
      'spotify', 'apple music', 'soundcloud', 'concert', 'festival', 'party', 'parties',
      'ticket', 'tickets', 'event', 'events', 'fun', 'funzone', 'arcade', 'bowling',
      'gym', 'membership', 'zumba', 'yoga', 'sports', 'cricket', 'football', 'match',
      'subscription', 'streaming', 'netflix', 'hotstar', 'prime', 'disney', 'hbo',
      'app', 'app subscription', 'game pass', 'credits', 'tokens', 'lottery', 'scratch',
      'beauty', 'salon', 'haircut', 'spa', 'massage',
    ],
  },
  {
    id: 'health',
    name: 'Health',
    color: '#ef4444',
    icon: 'HeartPulse',
    keywords: [
      'hospital', 'clinic', 'doctor', 'medical', 'medicine', 'medicines', 'pharmacy',
      'drug', 'dental', 'dentist', 'therapy', 'therapy session', 'vision', 'glasses',
      'contact lens', 'health', 'healthcare', 'checkup', 'check-up', 'vaccine',
      'vaccination', 'lab test', 'blood test', 'x ray', 'xray', 'mri', 'physio',
      'physiotherapy', 'injury', 'first aid', 'bandage', 'vitamin', 'supplement',
      'supplements', 'fitness', 'workout', 'gym membership', 'ambulance', 'meditation',
      'sleep', 'hearing', 'optician', 'prescription', 'insulin',
    ],
  },
  {
    id: 'freelance',
    name: 'Freelance / Salary',
    color: '#14b8a6',
    icon: 'Landmark',
    keywords: [
      'salary', 'payroll', 'wages', 'wage', 'pay', 'payout', 'freelance', 'client',
      'invoice', 'invoices', 'payment received', 'project payment', 'contract',
      'contract payment', 'hourly', 'revenue', 'earnings', 'deposit received',
      'refund received', 'bonus', 'commission', 'tips', 'grant', 'stipend', 'allowance',
      'interest earned', 'dividend', 'royalty', 'consulting', 'consultancy',
      'side gig', 'side hustle', 'upwork', 'fiverr', 'freelance income', 'payout',
    ],
  },
  {
    id: 'other',
    name: 'Other',
    color: '#94a3b8',
    icon: 'MoreHorizontal',
    keywords: [
      'other', 'misc', 'miscellany', 'miscellaneous', 'miscellaneous expense',
      'general', 'unknown', 'unclassified', 'sundry', 'unexpected', 'emergency',
      'surprise', 'stuff', 'thing', 'items',
    ],
  },
]

export const categoryMap: Record<string, Category> = Object.fromEntries(
  categories.map((c) => [c.id, c]),
)

export const defaultBudgets = [
  { id: 'budget-food', category: 'food', limit: 18000 },
  { id: 'budget-transport', category: 'transport', limit: 9000 },
  { id: 'budget-bills', category: 'bills', limit: 15000 },
  { id: 'budget-shopping', category: 'shopping', limit: 10000 },
  { id: 'budget-education', category: 'education', limit: 8000 },
  { id: 'budget-entertainment', category: 'entertainment', limit: 6000 },
  { id: 'budget-health', category: 'health', limit: 6000 },
  { id: 'budget-overall', category: null, limit: 60000 },
]

export const currencySymbols: Record<string, string> = {
  PKR: 'Rs',
  USD: '$',
  EUR: '€',
  GBP: '£',
}

export const currencyCodes = ['PKR', 'USD', 'EUR', 'GBP'] as const
