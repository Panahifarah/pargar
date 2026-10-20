-- Add contributors setting key. Seed one verified entry (sole git author).
-- Admins can update via the site settings panel.
INSERT INTO app_settings (key, value) VALUES (
  'contributors',
  '[{"name":"Amir Husayn Panahifar","role":"بنیان‌گذار و توسعه‌دهنده","bio":"","url":"","avatar":"","contributions":["code"]}]'
) ON CONFLICT (key) DO NOTHING;
