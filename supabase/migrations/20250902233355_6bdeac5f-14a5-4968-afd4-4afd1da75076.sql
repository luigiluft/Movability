-- Adicionar campos para Client ID e Client Secret na configuração do Tidio
ALTER TABLE tidio_config 
ADD COLUMN client_id text,
ADD COLUMN client_secret text;

-- Remover o campo api_token antigo pois não é mais usado
ALTER TABLE tidio_config 
DROP COLUMN IF EXISTS api_token;