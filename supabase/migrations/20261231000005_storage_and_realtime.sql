-- =============================================================================
-- Migration 005: Private Storage Buckets, Tenant-Scoped Storage RLS & Realtime
-- All buckets are PRIVATE (`public = false`). Signed URLs only.
-- Required path shape: {organisation_id}/{factory_id}/{resource_id}/{filename}
-- =============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'texnexa-raw-videos',
    'texnexa-raw-videos',
    false,
    2147483648, -- 2 GiB
    ARRAY['video/mp4', 'video/quicktime', 'video/webm', 'video/x-matroska']
  ),
  (
    'texnexa-inspection-images',
    'texnexa-inspection-images',
    false,
    52428800, -- 50 MiB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/tiff']
  ),
  (
    'texnexa-derived-frames',
    'texnexa-derived-frames',
    false,
    20971520, -- 20 MiB
    ARRAY['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'texnexa-evidence',
    'texnexa-evidence',
    false,
    52428800, -- 50 MiB
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
  ),
  (
    'texnexa-reports',
    'texnexa-reports',
    false,
    104857600, -- 100 MiB
    ARRAY['application/pdf', 'text/csv', 'application/json']
  )
ON CONFLICT (id) DO NOTHING;

-- Read policy across private TexNexa buckets (tenant-prefixed UUID path check)
CREATE POLICY texnexa_storage_select ON storage.objects
  FOR SELECT TO authenticated
  USING (
    bucket_id IN (
      'texnexa-raw-videos',
      'texnexa-inspection-images',
      'texnexa-derived-frames',
      'texnexa-evidence',
      'texnexa-reports'
    )
    AND private.can_access_storage_path(name)
  );

-- Upload policy ONLY for raw user-submitted media (derived frames/reports written by service_role)
CREATE POLICY texnexa_storage_insert_user_media ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('texnexa-raw-videos', 'texnexa-inspection-images')
    AND private.can_access_storage_path(name)
  );

-- Enroll operational tables into Supabase Realtime (status & notifications only)
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.alerts;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.processing_jobs;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
    ALTER PUBLICATION supabase_realtime ADD TABLE public.machine_events;
  END IF;
END;
$$;
