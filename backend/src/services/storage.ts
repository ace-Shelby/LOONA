import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_SECRET_KEY must be set');
    }

    supabase = createClient(supabaseUrl, supabaseKey);
  }

  return supabase;
}

export async function uploadLogo(
  buffer: Buffer,
  filename: string
): Promise<string> {
  const client = getSupabaseClient();
  const bucketName = 'logos';

  try {
    const { data, error } = await client.storage
      .from(bucketName)
      .upload(filename, buffer, {
        contentType: 'image/png',
        upsert: true,
      });

    if (error) {
      throw new Error(`Failed to upload logo: ${error.message}`);
    }

    // Get public URL
    const { data: publicUrlData } = client.storage
      .from(bucketName)
      .getPublicUrl(data.path);

    return publicUrlData.publicUrl;
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Storage upload failed: ${error.message}`);
    }
    throw new Error('Storage upload failed: Unknown error');
  }
}

export async function deleteLogo(path: string): Promise<void> {
  const client = getSupabaseClient();
  const bucketName = 'logos';

  try {
    const { error } = await client.storage
      .from(bucketName)
      .remove([path]);

    if (error) {
      throw new Error(`Failed to delete logo: ${error.message}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      throw new Error(`Storage deletion failed: ${error.message}`);
    }
    throw new Error('Storage deletion failed: Unknown error');
  }
}
