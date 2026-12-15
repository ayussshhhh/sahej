// Curated content and place category catalog for manual capture and filtering.
export const CATEGORY_GROUPS = [
  { label: 'Content', options: ['Albums', 'Articles', 'Beauty', 'Books', 'Events', 'Films', 'Games', 'Other', 'Places', 'Products', 'Recipes', 'Software', 'Tech', 'Tips', 'Travel', 'Tutorials', 'TV shows', 'Workouts'] },
  { label: 'Places', options: ['Accommodation', 'Art galleries', 'Bars', 'Beaches', 'Business', 'Cafés', 'Culture', 'Drinks', 'Education', 'Entertainment', 'Food', 'Government', 'Health', 'Hiking trails', 'Hotels', 'Landmarks & monuments', 'Markets', 'Nature', 'Nightlife', 'Nightlife & clubs', 'Parks & gardens', 'Restaurants', 'Services', 'Shopping', 'Sports & fitness', 'Sports venues', 'Transport', 'Viewpoints', 'Wellness', 'Wellness & spas'] },
] as const;
export const CATEGORIES: readonly string[] = CATEGORY_GROUPS.flatMap(group => [...group.options]);
