// The records ARE the categories (see categories.js). Kept as an alias so the menu and ribbon read naturally.
import { CATEGORIES } from './categories.js'
export const RECORDS = CATEGORIES.map((c) => ({ ...c, stat: { sat: 'SAT', jupeb: '16', 'utme-300': '300+', 'cgpa-5': '5.0', 'first-class': '1st', awards: '★' }[c.slug] }))
