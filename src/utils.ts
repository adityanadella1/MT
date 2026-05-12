export const formatCurrency = (amount: number, currency: string) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatDate = (dateStr: string) => {
  const date = new Date(dateStr);
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  }).format(date);
};

export const COLORS = ['#113426', '#2D6B58', '#E6AA84', '#8CB09A', '#D8FFDE', '#EADAC1', '#1C2321'];

export const CATEGORY_MAP: Record<string, string[]> = {
  Food: ['snacks', 'eating out', 'restaurant', 'café', 'coffee', 'lunch', 'dinner', 'breakfast', 'food delivery', 'swiggy', 'zomato', 'street food', 'biryani', 'pizza', 'groceries', 'tea', 'juice', 'burger'],
  Transportation: ['cab', 'ola', 'uber', 'auto', 'bus', 'metro', 'train', 'flight', 'fuel', 'petrol', 'diesel', 'parking', 'toll', 'bike ride', 'rapido', 'commute', 'travel tickets'],
  Housing: ['rent', 'electricity bill', 'water bill', 'wifi', 'internet bill', 'household', 'cleaning', 'gas cylinder', 'maintenance', 'plumber', 'furniture'],
  Entertainment: ['movie', 'cinema', 'netflix', 'spotify', 'gaming', 'game', 'date', 'outing', 'pub', 'bar', 'bowling', 'amusement park', 'concert', 'event', 'show', 'subscription'],
  Shopping: ['clothes', 'shoes', 'shirt', 'dress', 'amazon', 'flipkart', 'meesho', 'online order', 'accessories', 'bag', 'watch', 'electronics', 'gadgets', 'headphones'],
  Holiday: ['trip', 'vacation', 'travel', 'hotel', 'resort', 'staycation', 'beach', 'hill station', 'goa', 'tour', 'sightseeing', 'airbnb']
};

export const categorizeExpense = (input: string): string => {
  const lowerInput = input.toLowerCase();
  
  for (const [category, keywords] of Object.entries(CATEGORY_MAP)) {
    if (keywords.some(keyword => lowerInput.includes(keyword.toLowerCase()))) {
      return category;
    }
  }
  
  return "";
};
