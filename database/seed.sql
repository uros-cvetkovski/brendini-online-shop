/* =====================================================================
   Brendini — starting data (run after schema.sql)
   10 categories, 15 colours, 10 products, 35 product colours with photos and stock per size.
   ===================================================================== */

SET NOCOUNT ON;

-- Categories (in menu order)
INSERT INTO dbo.categories (slug, name_sr, name_en, group_key, size_type, garment, sort_order) VALUES
    (N't-shirts', N'Majice', N'T-Shirts', N'tops', N'tops', N'tshirt', 1),
    (N'polo', N'Polo majice', N'Polo Shirts', N'tops', N'tops', N'polo', 2),
    (N'shirts', N'Košulje', N'Shirts', N'tops', N'tops', N'shirt', 3),
    (N'turtlenecks', N'Rolke', N'Turtlenecks', N'tops', N'tops', N'turtleneck', 4),
    (N'quarter-zips', N'Quarter-zip', N'Quarter-Zips', N'tops', N'tops', N'quarterzip', 5),
    (N'sweaters', N'Džemperi', N'Sweaters', N'tops', N'tops', N'sweater', 6),
    (N'hoodies', N'Duksevi', N'Hoodies', N'tops', N'tops', N'sweater', 7),
    (N'trousers', N'Pantalone', N'Trousers', N'bottoms', N'bottoms', N'trousers', 8),
    (N'jeans', N'Farmerke', N'Jeans', N'bottoms', N'bottoms', N'jeans', 9),
    (N'belts', N'Kaiševi', N'Belts', N'accessories', N'belts', N'belt', 10);

-- Colours (in palette order)
INSERT INTO dbo.colors (color_key, name_sr, name_en, hex, sort_order) VALUES
    (N'white', N'Bela', N'White', '#f4f2ee', 1),
    (N'stone', N'Kamen', N'Stone', '#d6d1c4', 2),
    (N'beige', N'Bež', N'Beige', '#cdb898', 3),
    (N'chocolate', N'Čokoladna', N'Chocolate', '#4a2f24', 4),
    (N'red', N'Crvena', N'Red', '#9b2433', 5),
    (N'burgundy', N'Bordo', N'Burgundy', '#5e1f2b', 6),
    (N'olive', N'Maslinasta', N'Olive', '#5b5e3f', 7),
    (N'green', N'Tamnozelena', N'Forest Green', '#2e4a3c', 8),
    (N'indigo', N'Indigo', N'Indigo', '#2c3a5a', 9),
    (N'washed', N'Isprana plava', N'Washed Blue', '#8aa5bf', 10),
    (N'washedblack', N'Isprana crna', N'Washed Black', '#3d3d40', 11),
    (N'navy', N'Teget', N'Navy', '#1f2a44', 12),
    (N'grey', N'Siva', N'Grey', '#8f8e8b', 13),
    (N'charcoal', N'Antracit', N'Charcoal', '#3b3b3d', 14),
    (N'black', N'Crna', N'Black', '#1c1c1c', 15);

-- Products
INSERT INTO dbo.products (slug, category_id, name_sr, name_en, description_sr, description_en, price_rsd, is_featured, is_new, sort_order)
SELECT N'essential-cotton-tee', id, N'Pamučna majica Essential', N'Essential Cotton T-Shirt',
       N'Majica od češljanog pamuka, srednje debljine, ravnog kroja sa okruglim izrezom.',
       N'Combed cotton T-shirt, mid-weight, regular fit with a crew neck.',
       3490, 1, 0, 1
FROM dbo.categories WHERE slug = N't-shirts'
UNION ALL
SELECT N'pique-polo', id, N'Piqué polo majica', N'Piqué Polo Shirt',
       N'Klasična polo majica od pamučnog piqué materijala sa dva dugmeta.',
       N'Classic cotton piqué polo with a two-button placket.',
       5490, 1, 0, 2
FROM dbo.categories WHERE slug = N'polo'
UNION ALL
SELECT N'oxford-shirt', id, N'Oksford košulja', N'Oxford Shirt',
       N'Košulja od oksford pamuka sa button-down kragnom.',
       N'Cotton Oxford shirt with a button-down collar.',
       6990, 1, 0, 3
FROM dbo.categories WHERE slug = N'shirts'
UNION ALL
SELECT N'chino-trousers', id, N'Čino pantalone', N'Chino Trousers',
       N'Pamučne čino pantalone sa malo elastina, suženog kroja.',
       N'Cotton chinos with a touch of stretch, tapered fit.',
       7990, 1, 0, 4
FROM dbo.categories WHERE slug = N'trousers'
UNION ALL
SELECT N'slim-jeans', id, N'Slim farmerke', N'Slim Jeans',
       N'Farmerke sa pet džepova od kvalitetnog denima, uskog kroja.',
       N'Five-pocket jeans in quality denim with a slim fit.',
       8990, 0, 1, 5
FROM dbo.categories WHERE slug = N'jeans'
UNION ALL
SELECT N'cotton-turtleneck', id, N'Pamučna rolka', N'Cotton Turtleneck',
       N'Rolka od gustog, mekanog pamuka, malo opuštenijeg kroja.',
       N'Turtleneck in dense, soft cotton with a relaxed fit.',
       6490, 1, 1, 6
FROM dbo.categories WHERE slug = N'turtlenecks'
UNION ALL
SELECT N'merino-quarter-zip', id, N'Merino quarter-zip', N'Merino Quarter-Zip',
       N'Rebrasto pleteni džemper od merino vune sa kraćim rajsferšlusom.',
       N'Rib-knit merino wool sweater with a quarter-length zip.',
       10990, 1, 1, 7
FROM dbo.categories WHERE slug = N'quarter-zips'
UNION ALL
SELECT N'cotton-crewneck', id, N'Pamučni džemper', N'Cotton Crewneck',
       N'Džemper od mekanog pamuka sa okruglim izrezom i rebrastim završecima.',
       N'Soft cotton crewneck sweater with ribbed trims.',
       7490, 1, 0, 8
FROM dbo.categories WHERE slug = N'sweaters'
UNION ALL
SELECT N'cotton-hoodie', id, N'Duks sa kapuljačom', N'Cotton Hoodie',
       N'Duks od teškog pamuka sa kapuljačom i kengur džepom.',
       N'Heavyweight cotton hoodie with a kangaroo pocket.',
       7990, 1, 1, 9
FROM dbo.categories WHERE slug = N'hoodies'
UNION ALL
SELECT N'leather-belt', id, N'Kožni kaiš', N'Leather Belt',
       N'Kaiš od prirodne kože sa mesinganom kopčom, širina 3,5 cm.',
       N'Full-grain leather belt with a brass buckle, 3.5 cm wide.',
       4990, 0, 0, 10
FROM dbo.categories WHERE slug = N'belts';

-- Colours of each product (first = default colour)
INSERT INTO dbo.product_colors (product_id, color_id, sort_order)
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'white'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'navy'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'olive'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'pique-polo' AND c.color_key = N'navy'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'pique-polo' AND c.color_key = N'white'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'pique-polo' AND c.color_key = N'burgundy'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'pique-polo' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'oxford-shirt' AND c.color_key = N'white'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'oxford-shirt' AND c.color_key = N'navy'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'oxford-shirt' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'oxford-shirt' AND c.color_key = N'red'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'chino-trousers' AND c.color_key = N'stone'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'chino-trousers' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'chino-trousers' AND c.color_key = N'grey'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'slim-jeans' AND c.color_key = N'indigo'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'slim-jeans' AND c.color_key = N'washed'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'slim-jeans' AND c.color_key = N'washedblack'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'grey'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'white'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'navy'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'grey'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'burgundy'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'beige'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'green'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'charcoal'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'grey'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'navy'
UNION ALL
SELECT p.id, c.id, 3 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'olive'
UNION ALL
SELECT p.id, c.id, 4 FROM dbo.products p, dbo.colors c WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'black'
UNION ALL
SELECT p.id, c.id, 1 FROM dbo.products p, dbo.colors c WHERE p.slug = N'leather-belt' AND c.color_key = N'chocolate'
UNION ALL
SELECT p.id, c.id, 2 FROM dbo.products p, dbo.colors c WHERE p.slug = N'leather-belt' AND c.color_key = N'black';

-- Photos: one per product colour (frontend/public/images/products)
INSERT INTO dbo.product_images (product_color_id, url, sort_order)
SELECT pc.id, N'/images/products/' + p.slug + N'-' + c.color_key + N'.webp', 1
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id;

-- Sizes and stock for every product colour
INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 7, 1), (N'M', 1, 2), (N'L', 4, 3), (N'XL', 7, 4), (N'XXL', 1, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'white';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 3, 1), (N'M', 6, 2), (N'L', 0, 3), (N'XL', 3, 4), (N'XXL', 6, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 8, 1), (N'M', 2, 2), (N'L', 5, 3), (N'XL', 8, 4), (N'XXL', 2, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'navy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 4, 1), (N'M', 7, 2), (N'L', 1, 3), (N'XL', 4, 4), (N'XXL', 7, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'essential-cotton-tee' AND c.color_key = N'olive';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 5, 1), (N'M', 8, 2), (N'L', 2, 3), (N'XL', 5, 4), (N'XXL', 8, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'pique-polo' AND c.color_key = N'navy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 1, 1), (N'M', 4, 2), (N'L', 7, 3), (N'XL', 1, 4), (N'XXL', 4, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'pique-polo' AND c.color_key = N'white';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 6, 1), (N'M', 0, 2), (N'L', 3, 3), (N'XL', 6, 4), (N'XXL', 0, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'pique-polo' AND c.color_key = N'burgundy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 2, 1), (N'M', 5, 2), (N'L', 8, 3), (N'XL', 2, 4), (N'XXL', 5, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'pique-polo' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 3, 1), (N'M', 6, 2), (N'L', 0, 3), (N'XL', 3, 4), (N'XXL', 6, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'oxford-shirt' AND c.color_key = N'white';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 8, 1), (N'M', 2, 2), (N'L', 5, 3), (N'XL', 8, 4), (N'XXL', 2, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'oxford-shirt' AND c.color_key = N'navy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 4, 1), (N'M', 7, 2), (N'L', 1, 3), (N'XL', 4, 4), (N'XXL', 7, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'oxford-shirt' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 0, 1), (N'M', 3, 2), (N'L', 6, 3), (N'XL', 0, 4), (N'XXL', 3, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'oxford-shirt' AND c.color_key = N'red';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 1, 1), (N'31', 4, 2), (N'32', 7, 3), (N'33', 1, 4), (N'34', 4, 5), (N'36', 7, 6), (N'38', 1, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'chino-trousers' AND c.color_key = N'stone';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 6, 1), (N'31', 0, 2), (N'32', 3, 3), (N'33', 6, 4), (N'34', 0, 5), (N'36', 3, 6), (N'38', 6, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'chino-trousers' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 2, 1), (N'31', 5, 2), (N'32', 8, 3), (N'33', 2, 4), (N'34', 5, 5), (N'36', 8, 6), (N'38', 2, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'chino-trousers' AND c.color_key = N'grey';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 8, 1), (N'31', 2, 2), (N'32', 5, 3), (N'33', 8, 4), (N'34', 2, 5), (N'36', 5, 6), (N'38', 8, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'slim-jeans' AND c.color_key = N'indigo';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 4, 1), (N'31', 7, 2), (N'32', 1, 3), (N'33', 4, 4), (N'34', 7, 5), (N'36', 1, 6), (N'38', 4, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'slim-jeans' AND c.color_key = N'washed';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'30', 0, 1), (N'31', 3, 2), (N'32', 6, 3), (N'33', 0, 4), (N'34', 3, 5), (N'36', 6, 6), (N'38', 0, 7)) AS v(size, stock, sort_order)
WHERE p.slug = N'slim-jeans' AND c.color_key = N'washedblack';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 6, 1), (N'M', 0, 2), (N'L', 3, 3), (N'XL', 6, 4), (N'XXL', 0, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 2, 1), (N'M', 5, 2), (N'L', 8, 3), (N'XL', 2, 4), (N'XXL', 5, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'grey';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 7, 1), (N'M', 1, 2), (N'L', 4, 3), (N'XL', 7, 4), (N'XXL', 1, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-turtleneck' AND c.color_key = N'white';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 4, 1), (N'M', 7, 2), (N'L', 1, 3), (N'XL', 4, 4), (N'XXL', 7, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'navy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 0, 1), (N'M', 3, 2), (N'L', 6, 3), (N'XL', 0, 4), (N'XXL', 3, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'grey';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 5, 1), (N'M', 8, 2), (N'L', 2, 3), (N'XL', 5, 4), (N'XXL', 8, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 1, 1), (N'M', 4, 2), (N'L', 7, 3), (N'XL', 1, 4), (N'XXL', 4, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'merino-quarter-zip' AND c.color_key = N'burgundy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 2, 1), (N'M', 5, 2), (N'L', 8, 3), (N'XL', 2, 4), (N'XXL', 5, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'beige';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 7, 1), (N'M', 1, 2), (N'L', 4, 3), (N'XL', 7, 4), (N'XXL', 1, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'green';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 3, 1), (N'M', 6, 2), (N'L', 0, 3), (N'XL', 3, 4), (N'XXL', 6, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'charcoal';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 8, 1), (N'M', 2, 2), (N'L', 5, 3), (N'XL', 8, 4), (N'XXL', 2, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-crewneck' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 0, 1), (N'M', 3, 2), (N'L', 6, 3), (N'XL', 0, 4), (N'XXL', 3, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'grey';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 5, 1), (N'M', 8, 2), (N'L', 2, 3), (N'XL', 5, 4), (N'XXL', 8, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'navy';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 1, 1), (N'M', 4, 2), (N'L', 7, 3), (N'XL', 1, 4), (N'XXL', 4, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'olive';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'S', 6, 1), (N'M', 0, 2), (N'L', 3, 3), (N'XL', 6, 4), (N'XXL', 0, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'cotton-hoodie' AND c.color_key = N'black';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'85', 7, 1), (N'90', 1, 2), (N'95', 4, 3), (N'100', 7, 4), (N'105', 1, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'leather-belt' AND c.color_key = N'chocolate';

INSERT INTO dbo.product_variants (product_color_id, size, stock, sort_order)
SELECT pc.id, v.size, v.stock, v.sort_order
FROM dbo.product_colors pc
JOIN dbo.products p ON p.id = pc.product_id
JOIN dbo.colors c ON c.id = pc.color_id
CROSS JOIN (VALUES (N'85', 3, 1), (N'90', 6, 2), (N'95', 0, 3), (N'100', 3, 4), (N'105', 6, 5)) AS v(size, stock, sort_order)
WHERE p.slug = N'leather-belt' AND c.color_key = N'black';

-- Check
SELECT
    (SELECT COUNT(*) FROM dbo.categories)       AS categories,
    (SELECT COUNT(*) FROM dbo.colors)           AS colors,
    (SELECT COUNT(*) FROM dbo.products)         AS products,
    (SELECT COUNT(*) FROM dbo.product_colors)   AS product_colors,
    (SELECT COUNT(*) FROM dbo.product_images)   AS product_images,
    (SELECT COUNT(*) FROM dbo.product_variants) AS product_variants;
