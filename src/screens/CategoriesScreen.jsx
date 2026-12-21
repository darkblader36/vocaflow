import React from "react";
import { CATEGORIES, wordsInCategory } from "../data/words";
import CategoryCard from "../components/CategoryCard";

export default function CategoriesScreen({ store, onOpenCategory, onOpenPaywall }) {
  const { cards, isPremium } = store;
  return (
    <div className="px-4 pt-5 pb-4">
      <p className="font-bold text-slate-900 text-lg mb-4">Categorías</p>
      <div className="grid grid-cols-2 gap-3">
        {CATEGORIES.map((cat) => (
          <CategoryCard key={cat.key} cat={cat} words={wordsInCategory(cat.key)} cards={cards} isPremium={isPremium}
            onOpen={(c, locked) => (locked ? onOpenPaywall() : onOpenCategory(c, false))} />
        ))}
      </div>
    </div>
  );
}
