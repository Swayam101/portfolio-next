"use client";

import { useEffect } from "react";
import { trackViewItem } from "./track";

export function useTrackViewItem(
  itemId: string,
  itemName: string,
  itemCategory: "project" | "blog_post",
  itemListName?: string
) {
  useEffect(() => {
    if (itemId && itemName) trackViewItem(itemId, itemName, itemCategory, itemListName);
  }, [itemId, itemName, itemCategory, itemListName]);
}
