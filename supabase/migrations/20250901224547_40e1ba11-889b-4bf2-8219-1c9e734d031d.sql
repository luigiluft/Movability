-- Insert admin profile for luigi@luft.com.br
INSERT INTO public.profiles (user_id, email, role, full_name)
VALUES (
  '789f61a6-6362-464d-b59d-5519b8515cdc',
  'luigi@luft.com.br', 
  'admin',
  'Luigi Admin'
) 
ON CONFLICT (user_id) DO UPDATE SET
  role = 'admin',
  email = 'luigi@luft.com.br',
  full_name = 'Luigi Admin';