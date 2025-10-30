import { addFavorite, getFavorites, isFavorite, removeFavorite } from '../lib/db';
import { Product } from '../types/ppls';

export class FavoritesRepository {
  async toggle(epaRegNo: string): Promise<boolean> {
    const fav = await isFavorite(epaRegNo);
    if (fav) {
      await removeFavorite(epaRegNo);
      return false;
    }
    await addFavorite(epaRegNo);
    return true;
  }

  async list(): Promise<Product[]> {
    return await getFavorites();
  }

  async checkIsFavorite(epaRegNo: string): Promise<boolean> {
    return await isFavorite(epaRegNo);
  }
}

