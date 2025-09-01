-- Clean up duplicate promotional banner data from site_content table
-- Now that we use the promotional_banners table as the single source of truth

DELETE FROM site_content 
WHERE section = 'promotional_banner' 
   OR key LIKE 'banner_%' 
   OR key LIKE '%promotional_banner%';

-- Enable real-time updates for promotional_banners table
ALTER TABLE promotional_banners REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE promotional_banners;