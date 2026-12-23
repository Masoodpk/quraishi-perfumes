import 'server-only';
import { toShop, type Shop } from './shop';
import { requireOwner } from './supabase/server';

/** The live shop as the owner sees it: straight from the database, hidden perfumes included. */
export async function getOwnerShop(): Promise<Shop> {
  const { db } = await requireOwner();
  const { data, error } = await db.rpc('shop_data');
  if (error) throw new Error(`The shop could not be loaded: ${error.message}`);
  return toShop(data);
}
