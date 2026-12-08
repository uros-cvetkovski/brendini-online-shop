/* =====================================================================
   Brendini — database schema (Azure SQL / SQL Server)

   Run ONCE in the Azure Portal Query editor (paste everything and click Run), then run seed.sql.
   Running it again drops all tables and starts from scratch (all data is lost).

   Product -> several colours -> each colour has its own images and sizes (with stock).
   ===================================================================== */

DROP VIEW IF EXISTS dbo.v_inventory;
DROP TABLE IF EXISTS dbo.order_items;
DROP TABLE IF EXISTS dbo.orders;
DROP TABLE IF EXISTS dbo.product_variants;
DROP TABLE IF EXISTS dbo.product_images;
DROP TABLE IF EXISTS dbo.product_colors;
DROP TABLE IF EXISTS dbo.products;
DROP TABLE IF EXISTS dbo.colors;
DROP TABLE IF EXISTS dbo.categories;

CREATE TABLE dbo.categories (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    slug        NVARCHAR(60)  NOT NULL UNIQUE,          -- used in the URL: /shop/t-shirts
    name_sr     NVARCHAR(100) NOT NULL,
    name_en     NVARCHAR(100) NOT NULL,
    group_key   NVARCHAR(20)  NOT NULL                  -- menu group
                CHECK (group_key IN (N'tops', N'bottoms', N'accessories')),
    size_type   NVARCHAR(20)  NOT NULL                  -- tops: S–XXL, bottoms: 30–38, belts: 85–105
                CHECK (size_type IN (N'tops', N'bottoms', N'belts')),
    garment     NVARCHAR(20)  NOT NULL DEFAULT N'tshirt', -- illustration shown when there is no photo
    sort_order  INT           NOT NULL DEFAULT 0
);

CREATE TABLE dbo.colors (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    color_key   NVARCHAR(30)  NOT NULL UNIQUE,          -- used in the URL: ?color=navy
    name_sr     NVARCHAR(60)  NOT NULL,
    name_en     NVARCHAR(60)  NOT NULL,
    hex         CHAR(7)       NOT NULL,                 -- #1f2a44
    sort_order  INT           NOT NULL DEFAULT 0        -- order in the colour palette
);

CREATE TABLE dbo.products (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    slug            NVARCHAR(80)   NOT NULL UNIQUE,     -- used in the URL: /product/oxford-shirt
    category_id     INT            NOT NULL REFERENCES dbo.categories(id),
    name_sr         NVARCHAR(150)  NOT NULL,
    name_en         NVARCHAR(150)  NOT NULL,
    description_sr  NVARCHAR(1000) NOT NULL DEFAULT N'',
    description_en  NVARCHAR(1000) NOT NULL DEFAULT N'',
    price_rsd       INT            NOT NULL CHECK (price_rsd > 0),
    is_featured     BIT            NOT NULL DEFAULT 0,  -- shown on the home page
    is_new          BIT            NOT NULL DEFAULT 0,  -- "New in"
    is_active       BIT            NOT NULL DEFAULT 1,  -- 0 = hidden from the shop
    sort_order      INT            NOT NULL DEFAULT 0,
    created_at      DATETIME2      NOT NULL DEFAULT SYSUTCDATETIME()
);

CREATE TABLE dbo.product_colors (
    id          INT IDENTITY(1,1) PRIMARY KEY,
    product_id  INT NOT NULL REFERENCES dbo.products(id) ON DELETE CASCADE,
    color_id    INT NOT NULL REFERENCES dbo.colors(id),
    sort_order  INT NOT NULL DEFAULT 0,                 -- first colour is the default one
    CONSTRAINT uq_product_color UNIQUE (product_id, color_id)
);

CREATE TABLE dbo.product_images (
    id                INT IDENTITY(1,1) PRIMARY KEY,
    product_color_id  INT           NOT NULL REFERENCES dbo.product_colors(id) ON DELETE CASCADE,
    url               NVARCHAR(500) NOT NULL,           -- /images/products/... (later: Blob Storage URL)
    sort_order        INT           NOT NULL DEFAULT 0
);

CREATE TABLE dbo.product_variants (
    id                INT IDENTITY(1,1) PRIMARY KEY,
    product_color_id  INT          NOT NULL REFERENCES dbo.product_colors(id) ON DELETE CASCADE,
    size              NVARCHAR(10) NOT NULL,
    stock             INT          NOT NULL DEFAULT 0 CHECK (stock >= 0),
    sort_order        INT          NOT NULL DEFAULT 0,
    CONSTRAINT uq_variant UNIQUE (product_color_id, size)
);

CREATE TABLE dbo.orders (
    id              INT IDENTITY(1,1) PRIMARY KEY,
    public_id       UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID() UNIQUE, -- used in the confirmation link
    customer_name   NVARCHAR(150) NOT NULL,
    email           NVARCHAR(200) NOT NULL,
    phone           NVARCHAR(40)  NOT NULL,
    address         NVARCHAR(200) NOT NULL,
    city            NVARCHAR(100) NOT NULL,
    postal_code     NVARCHAR(10)  NOT NULL,
    note            NVARCHAR(500) NOT NULL DEFAULT N'',
    payment_method  NVARCHAR(20)  NOT NULL DEFAULT N'cod',            -- cash on delivery
    subtotal_rsd    INT           NOT NULL,
    shipping_rsd    INT           NOT NULL,
    total_rsd       INT           NOT NULL,
    status          NVARCHAR(20)  NOT NULL DEFAULT N'new'
                    CHECK (status IN (N'new', N'confirmed', N'shipped', N'delivered', N'cancelled')),
    created_at      DATETIME2     NOT NULL DEFAULT SYSUTCDATETIME()
);

-- Order lines keep a copy of name, colour and price, so old orders stay correct
-- even if the product is later changed or deleted.
CREATE TABLE dbo.order_items (
    id               INT IDENTITY(1,1) PRIMARY KEY,
    order_id         INT           NOT NULL REFERENCES dbo.orders(id) ON DELETE CASCADE,
    variant_id       INT           NULL,               -- product_variants.id at the time of the order
    product_slug     NVARCHAR(80)  NOT NULL,
    product_name_sr  NVARCHAR(150) NOT NULL,
    product_name_en  NVARCHAR(150) NOT NULL,
    color_key        NVARCHAR(30)  NOT NULL,
    color_name_sr    NVARCHAR(60)  NOT NULL,
    color_name_en    NVARCHAR(60)  NOT NULL,
    size             NVARCHAR(10)  NOT NULL,
    unit_price_rsd   INT           NOT NULL,
    quantity         INT           NOT NULL CHECK (quantity > 0),
    image_url        NVARCHAR(500) NULL
);

-- Handy overview of the stock for the Query editor:
--   SELECT * FROM dbo.v_inventory ORDER BY product, color, size_order;
-- (CREATE VIEW must start its own batch, so it runs through EXEC; the script needs no GO.)
EXEC (N'
CREATE VIEW dbo.v_inventory AS
SELECT
    v.id          AS variant_id,
    p.slug        AS product,
    p.name_sr     AS product_name,
    c.color_key   AS color,
    v.size,
    v.stock,
    p.price_rsd,
    p.is_active,
    v.sort_order  AS size_order
FROM dbo.product_variants v
JOIN dbo.product_colors pc ON pc.id = v.product_color_id
JOIN dbo.products p        ON p.id = pc.product_id
JOIN dbo.colors c          ON c.id = pc.color_id;
');
