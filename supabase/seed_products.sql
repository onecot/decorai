-- Seed products optimized for 1:Many Tagging and SD 1.5 Token Limits
-- Run directly in Supabase SQL Editor

WITH seed_data(name_vi, room_types, themes, price_vnd, affiliate_link, description, is_active) AS (
  VALUES
    -- Chameleon Items (Highly versatile, fits multiple rooms and themes)
    ('Ghế Sofa nệm vải xám', ARRAY['living_room'], ARRAY['japandi', 'modern_minimalist', 'korean_cozy'], 4500000, 'https://shopee.vn/aff/sofa-xam', 'gray fabric sofa, comfortable', true),
    ('Bàn làm việc nâng hạ thông minh', ARRAY['workspace', 'bedroom'], ARRAY['modern_minimalist', 'industrial'], 3500000, 'https://shopee.vn/aff/ban-nang-ha', 'black modern standing desk', true),
    ('Cây Monstera giả trang trí', ARRAY['living_room', 'bedroom', 'workspace'], ARRAY['japandi', 'bohemian', 'modern_minimalist'], 250000, 'https://tiki.vn/aff/monstera', 'potted green monstera plant', true),
    ('Thảm lông cừu trắng', ARRAY['living_room', 'bedroom'], ARRAY['korean_cozy', 'bohemian', 'japandi'], 550000, 'https://shopee.vn/aff/tham-long', 'fluffy white rug', true),
    ('Bàn trà gỗ sồi nguyên khối', ARRAY['living_room'], ARRAY['japandi', 'bohemian'], 1200000, 'https://tiki.vn/aff/ban-tra-go', 'solid oak coffee table', true),
    ('Đèn sàn kim loại tối giản', ARRAY['living_room', 'workspace'], ARRAY['modern_minimalist', 'industrial'], 850000, 'https://shopee.vn/aff/den-san', 'tall black metal floor lamp', true),

    -- Accent Pieces (Specific to 1 or 2 themes to give the AI its unique flavor)
    ('Trang trí treo tường Macrame', ARRAY['bedroom', 'living_room'], ARRAY['bohemian'], 150000, 'https://shopee.vn/aff/macrame', 'woven macrame wall hanging', true),
    ('Đôn ghế da nâu vintage', ARRAY['living_room', 'workspace'], ARRAY['industrial', 'bohemian'], 450000, 'https://shopee.vn/aff/don-da', 'brown leather pouf stool', true),
    ('Giường ngủ gỗ pallet', ARRAY['bedroom'], ARRAY['bohemian', 'korean_cozy'], 1800000, 'https://tiki.vn/aff/giuong-pallet', 'low wooden pallet bed', true),
    ('Kệ ống nước sắt ốp tường', ARRAY['workspace', 'living_room'], ARRAY['industrial'], 650000, 'https://shopee.vn/aff/ke-ong-nuoc', 'metal pipe wall shelf', true),
    ('Tranh canvas Wabi Sabi', ARRAY['bedroom', 'living_room'], ARRAY['japandi'], 210000, 'https://tiki.vn/aff/tranh-wabi-sabi', 'abstract textured wall art', true)
)
INSERT INTO products (name_vi, room_types, themes, price_vnd, affiliate_link, description, is_active)
SELECT s.name_vi, s.room_types, s.themes, s.price_vnd, s.affiliate_link, s.description, s.is_active
FROM seed_data s
WHERE NOT EXISTS (
  SELECT 1 FROM products p WHERE p.affiliate_link = s.affiliate_link
);