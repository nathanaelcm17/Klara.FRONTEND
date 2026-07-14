import { CategoryPill } from '@klara/ui';
import type { CatalogCategory } from '@klara/api-client';

interface CategoryTabsProps {
  categories: CatalogCategory[];
  activeId: string | null;
  onSelect: (categoryId: string | null) => void;
}

export function CategoryTabs({ categories, activeId, onSelect }: CategoryTabsProps) {
  return (
    <div className="flex flex-wrap gap-2">
      <CategoryPill label="Todos" active={activeId === null} onClick={() => onSelect(null)} />
      {categories.map(cat => (
        <CategoryPill
          key={cat.categoryId}
          label={cat.name}
          icon={cat.icon}
          active={activeId === cat.categoryId}
          onClick={() => onSelect(cat.categoryId)}
        />
      ))}
    </div>
  );
}
