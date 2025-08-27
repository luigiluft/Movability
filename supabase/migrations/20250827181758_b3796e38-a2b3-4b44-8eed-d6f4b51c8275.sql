-- Step 1: Migrate product_collections from old categories to new ones
-- Move Componentes (old) to Componentes (new)
UPDATE product_collections 
SET category_id = '5f956f8e-e22a-4327-b52c-03804af83f0c'
WHERE category_id = '97421e4b-c92c-401e-a71d-85e049018daa';

-- Move SEMINOVAS (old) to SEMINOVAS (new)
UPDATE product_collections 
SET category_id = '814a4ca4-fd26-4223-81c6-ccff2e5369df'
WHERE category_id = 'a80cd760-bd38-44c5-bc24-99421c8346ed';

-- Step 2: Remove old duplicated categories
DELETE FROM categories WHERE id = '97421e4b-c92c-401e-a71d-85e049018daa'; -- Old Componentes
DELETE FROM categories WHERE id = 'a80cd760-bd38-44c5-bc24-99421c8346ed'; -- Old SEMINOVAS