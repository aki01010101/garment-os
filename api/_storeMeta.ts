import { createClient } from '@supabase/supabase-js';

export interface ResolvedStoreMeta {
  userId?: string;
  storeParam?: string;
  brandName: string;
  tagline: string;
  logoUrl?: string;
  themeColor: string;
  backgroundColor: string;
}

const DEFAULT_META: ResolvedStoreMeta = {
  brandName: 'Store Club',
  tagline: 'View your loyalty card, submit requirements, and shop updates.',
  themeColor: '#0f172a',
  backgroundColor: '#0f172a',
};

function getServerSupabase() {
  const url = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL;
  const key = process.env.VITE_SUPABASE_ANON_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function resolveStoreMeta(storeParam?: string): Promise<ResolvedStoreMeta> {
  const supabase = getServerSupabase();
  if (!supabase) return { ...DEFAULT_META, storeParam };

  try {
    let uid: string | undefined = storeParam?.trim() || undefined;
    const isUuid = (val?: string) =>
      Boolean(val && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val));

    if (uid && !isUuid(uid)) {
      const cleanSlug = uid.toLowerCase();
      const { data: slugMatch } = await supabase
        .from('store_portal_configs')
        .select('user_id')
        .eq('store_slug', cleanSlug)
        .limit(1);
      if (slugMatch?.[0]?.user_id) {
        uid = slugMatch[0].user_id;
      } else {
        const { data: slugSettings } = await supabase
          .from('app_settings')
          .select('user_id, value')
          .like('key', 'user_%_store_portal_config');
        const matched = (slugSettings || []).find(
          (r: any) =>
            r.value?.storeSlug?.toLowerCase() === cleanSlug ||
            r.value?.brandName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') === cleanSlug
        );
        uid = matched?.user_id || undefined;
      }
    }

    if (!uid) {
      const { data: latestPortal } = await supabase
        .from('app_settings')
        .select('user_id, value')
        .like('key', 'user_%_store_portal_config')
        .order('updated_at', { ascending: false })
        .limit(1);
      if (latestPortal?.[0]?.user_id) {
        uid = latestPortal[0].user_id;
      }
    }

    if (!uid) return { ...DEFAULT_META, storeParam };

    const [{ data: compRows }, { data: portalRows }, { data: settingRows }] = await Promise.all([
      supabase.from('companies').select('*').eq('user_id', uid),
      supabase.from('store_portal_configs').select('*').eq('user_id', uid).limit(1),
      supabase
        .from('app_settings')
        .select('value')
        .eq('key', `user_${uid}_store_portal_config`)
        .limit(1),
    ]);

    const primaryComp =
      compRows && compRows.length > 0
        ? compRows.find((c: any) => c.is_default) || compRows[0]
        : null;
    const portalRow = portalRows?.[0];
    const portalJson = settingRows?.[0]?.value || {};

    const brandName = (
      portalRow?.brand_name ||
      portalJson?.brandName ||
      primaryComp?.name ||
      DEFAULT_META.brandName
    ).trim();

    const tagline = (
      portalRow?.tagline ||
      portalJson?.tagline ||
      primaryComp?.tagline ||
      DEFAULT_META.tagline
    ).trim();

    const logoUrl =
      portalRow?.logo_url || portalJson?.logoUrl || primaryComp?.logo_url || undefined;

    const theme = portalRow?.theme || portalJson?.theme || {};
    const themeColor = theme?.accentColor || primaryComp?.accent_color || '#0f172a';
    const backgroundColor = theme?.bgColor1 || themeColor;

    return {
      userId: uid,
      storeParam: storeParam || uid,
      brandName,
      tagline,
      logoUrl,
      themeColor,
      backgroundColor,
    };
  } catch {
    return { ...DEFAULT_META, storeParam };
  }
}
