import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogApi } from '@klara/api-client';
import type { CatalogItem } from '@klara/api-client';
import { Skeleton } from '@klara/ui';
import { queryKeys } from '../../lib/queryKeys';
import { usePosStore } from '../../stores/pos.store';
import { CategoryTabs } from './CategoryTabs';
import { CatalogItemCard } from './CatalogItem';

export function CatalogGrid() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const addLine = usePosStore(s => s.addLine);

  const { data: categories } = useQuery({
    queryKey: ['catalog', 'categories'],
    queryFn: () => catalogApi.getCategories(),
  });

  const { data: items, isLoading } = useQuery({
    queryKey: activeCategory ? queryKeys.catalog.byCategory(activeCategory) : queryKeys.catalog.all(),
    queryFn: () => catalogApi.getItems(activeCategory ?? undefined),
  });

  function handleAdd(item: CatalogItem) {
    addLine(item);
  }

  return (
    <div className="flex flex-col gap-4 h-full">
      <CategoryTabs categories={categories ?? []} activeId={activeCategory} onSelect={setActiveCategory} />
      <div className="grid grid-cols-3 gap-3 overflow-y-auto pr-1">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-28" />)
          : items?.map(item => <CatalogItemCard key={item.itemId} item={item} onAdd={handleAdd} />)}
      </div>
    </div>
  );
}
