-- Adicionar campo variants ao produto (JSONB array)
-- Estrutura: [{"color":"Preto","hex":"#111111","stock":10}, ...]
ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS variants JSONB DEFAULT '[]'::jsonb;
