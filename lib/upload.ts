import { createClient } from '@/lib/supabase/client';

// Uploads an image to the public "shop-images" bucket under the user's own folder.
export async function uploadImage(file: File, userId: string): Promise<string> {
  const supabase = createClient();
  const ext = file.name.split('.').pop() || 'jpg';
  const path = `${userId}/${Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('shop-images').upload(path, file);
  if (error) throw error;
  return supabase.storage.from('shop-images').getPublicUrl(path).data.publicUrl;
}
