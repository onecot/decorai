-- Seed products from products_example.json
-- Run in Supabase SQL Editor

with seed_data(name_vi, room_type, theme, price_vnd, affiliate_link, ai_description, is_active) as (
  values
    ('Bàn làm việc thông minh nâng hạ','workspace','modern_minimalist',3500000,'https://shopee.vn/aff/ban-nang-ha','black modern ergonomic standing desk, sleek matte metal frame',true),
    ('Ghế công thái học lưới xám','workspace','modern_minimalist',2800000,'https://tiki.vn/aff/ghe-cong-thai-hoc','high-end ergonomic mesh office chair, professional grey minimal design',true),
    ('Kệ màn hình gỗ óc chó','workspace','modern_minimalist',350000,'https://shopee.vn/aff/ke-man-hinh','dark walnut wood monitor stand riser, clean desk setup',true),
    ('Đèn treo màn hình chống lóa','workspace','modern_minimalist',650000,'https://tiki.vn/aff/den-treo-man-hinh','black minimalist monitor light bar, modern tech setup',true),
    ('Thảm lót chuột nỉ deskmat','workspace','modern_minimalist',150000,'https://shopee.vn/aff/tham-deskmat','large dark grey felt desk mat, clean aesthetic',true),
    ('Bảng thép Pegboard treo tường','workspace','modern_minimalist',450000,'https://tiki.vn/aff/bang-pegboard','black metal wall pegboard organizer with hooks',true),
    ('Giá đỡ laptop nhôm tản nhiệt','workspace','modern_minimalist',220000,'https://shopee.vn/aff/gia-do-laptop','silver aluminum foldable laptop stand',true),
    ('Đồng hồ LED ma trận để bàn','workspace','modern_minimalist',380000,'https://tiki.vn/aff/dong-ho-led','modern pixel led digital desk clock, cyberpunk vibe',true),
    ('Đèn bàn làm việc khớp nối','workspace','modern_minimalist',420000,'https://tiki.vn/aff/den-ban-khop-noi','black matte metal architect desk lamp, articulated arm',true),
    ('Chậu cây kim tiền giả để bàn','workspace','modern_minimalist',120000,'https://tiki.vn/aff/cay-kim-tien','small artificial potted green plant on the desk',true),
    ('Giường bệt không đầu giường','bedroom','korean_cozy',1200000,'https://shopee.vn/aff/giuong-bet','low profile floor bed mattress without headboard, cozy korean style',true),
    ('Ga trải giường đũi màu kem','bedroom','korean_cozy',450000,'https://tiki.vn/aff/ga-giuong-dui','soft beige linen bed sheets, wrinkled texture, warm vibe',true),
    ('Thảm lông cừu giả trải sàn','bedroom','korean_cozy',280000,'https://shopee.vn/aff/tham-long-cuu','fluffy white faux sheepskin rug on the floor',true),
    ('Đèn ngủ xếp ly chao vải','bedroom','korean_cozy',320000,'https://tiki.vn/aff/den-xep-ly','vintage pleated fabric lampshade table lamp, soft warm glow',true),
    ('Gương lượn sóng viền LED','bedroom','korean_cozy',650000,'https://shopee.vn/aff/guong-luon-song','trendy wavy shape standing mirror with soft led backlighting',true),
    ('Kệ trong suốt xe đẩy acrylic','bedroom','korean_cozy',550000,'https://tiki.vn/aff/ke-acrylic','clear transparent acrylic 3-tier rolling cart storage',true),
    ('Đèn chiếu hoàng hôn Tiktok','bedroom','korean_cozy',150000,'https://shopee.vn/aff/den-hoang-hon','sunset projection lamp casting a warm orange gradient light',true),
    ('Bàn học gấp gọn chân trắng','bedroom','korean_cozy',350000,'https://tiki.vn/aff/ban-gap-gon','simple small white folding study desk, clean design',true),
    ('Ghế hoa cúc xoay bọc nỉ','bedroom','korean_cozy',750000,'https://shopee.vn/aff/ghe-hoa-cuc','cute flower shaped fluffy swivel chair',true),
    ('Rèm voan trắng thấu quang','bedroom','korean_cozy',250000,'https://tiki.vn/aff/rem-voan','light sheer white window curtains gently blowing, soft natural light',true),
    ('Tranh canvas Tối giản Hàn Quốc','bedroom','korean_cozy',180000,'https://shopee.vn/aff/tranh-chu-han','minimalist abstract art canvas painting hanging on the wall',true),
    ('Tủ quần áo nhựa lắp ghép','bedroom','korean_cozy',680000,'https://tiki.vn/aff/tu-nhua','beige modular plastic wardrobe storage cabinet',true),
    ('Sofa gỗ tự nhiên đệm nỉ xanh','living_room','indochine',8500000,'https://shopee.vn/aff/sofa-indochine','indochine style dark walnut wood sofa with sage green cushions',true),
    ('Bàn trà mâm bồng gỗ gõ đỏ','living_room','indochine',2400000,'https://tiki.vn/aff/ban-tra-mam-bong','traditional round wooden carved coffee table tray',true),
    ('Kệ tivi gỗ tần bì mây đan','living_room','indochine',3200000,'https://shopee.vn/aff/ke-tivi-may','dark ash wood tv cabinet with woven rattan doors',true),
    ('Quạt trần cánh gỗ lá cọ','living_room','indochine',2800000,'https://tiki.vn/aff/quat-tran-la','tropical ceiling fan with dark palm leaf shaped wooden blades',true),
    ('Tranh hoa sen khung gỗ đen','living_room','indochine',650000,'https://shopee.vn/aff/tranh-hoa-sen','classic vietnamese lotus flower painting in dark wood frame',true),
    ('Thảm họa tiết gạch bông','living_room','indochine',850000,'https://tiki.vn/aff/tham-gach-bong','large floor rug with vintage green encaustic cement tile patterns',true),
    ('Đèn thả trần nơm tre','living_room','indochine',450000,'https://shopee.vn/aff/den-nom-tre','bamboo woven basket pendant light fixture, warm ambiance',true),
    ('Bình gốm cắm hoa mộc lan','living_room','indochine',380000,'https://tiki.vn/aff/binh-gom-hoa','antique ceramic vase with artificial magnolia branches',true),
    ('Ghế bành họa tiết nhiệt đới','living_room','indochine',2100000,'https://shopee.vn/aff/ghe-nhiet-doi','lounge armchair upholstered in green tropical leaf velvet fabric',true),
    ('Vách ngăn bình phong gỗ CNC','living_room','indochine',1800000,'https://tiki.vn/aff/vach-ngan-go','dark wood room divider screen with intricate traditional patterns',true),
    ('Tủ giày lá xách gỗ sồi','living_room','indochine',1450000,'https://shopee.vn/aff/tu-giay-go','louvered door wooden shoe cabinet in dark brown finish',true),
    ('Gối tựa lưng thêu hoa lá','living_room','indochine',180000,'https://tiki.vn/aff/goi-tua-lung','throw pillow with embroidered vintage botanical patterns on sofa',true),
    ('Đôn gốm tráng men lục thẫm','living_room','indochine',650000,'https://shopee.vn/aff/don-gom','dark green glazed ceramic stool side table',true),
    ('Sofa bệt bọc vải lanh tự nhiên','living_room','japandi',4500000,'https://tiki.vn/aff/sofa-bet','minimalist low seating fabric floor sofa, japandi style',true),
    ('Bàn trà thấp ngồi bệt mặt sồi','living_room','japandi',1250000,'https://shopee.vn/aff/ban-tra-thap','low round light oak wood coffee table, zen aesthetic',true),
    ('Đèn lồng giấy nhăn Wabi Sabi','living_room','japandi',280000,'https://tiki.vn/aff/den-long-giay','wabi sabi style wrinkled paper hanging lantern, soft diffused light',true),
    ('Kệ sách gỗ thông thiết kế hở','living_room','japandi',850000,'https://shopee.vn/aff/ke-sach-mo','simple light wood open shelving unit',true),
    ('Ghế tựa lưng uốn cong ván ép','living_room','japandi',1150000,'https://tiki.vn/aff/ghe-uon-cong','bentwood minimalist lounge chair, light birch color',true),
    ('Kệ nan tre nhiều tầng để cây','living_room','japandi',350000,'https://shopee.vn/aff/ke-cay-tre','bamboo multi-tier plant stand shelf indoor',true),
    ('Cây bàng Singapore giả góc phòng','living_room','japandi',420000,'https://tiki.vn/aff/cay-bang-gia','artificial fiddle leaf fig tree in a minimal white pot indoor',true),
    ('Thảm cói đan tròn trải sàn','living_room','japandi',180000,'https://shopee.vn/aff/tham-coi','round woven natural seagrass rug on the living room floor',true),
    ('Kệ treo quần áo chữ A bằng tre','bedroom','japandi',320000,'https://shopee.vn/aff/ke-treo-tre','light bamboo wood A-frame clothing rack',true),
    ('Giường bệt kiểu Nhật gỗ sồi','bedroom','japandi',2800000,'https://tiki.vn/aff/giuong-bet-nhat','minimalist low japanese style light oak wood bed frame',true),
    ('Tủ quần áo cánh lùa vân gỗ','bedroom','japandi',4100000,'https://shopee.vn/aff/tu-quan-ao-lua','sliding door wardrobe with light wood grain finish, minimalist',true),
    ('Gương đứng viền gỗ thông','bedroom','japandi',650000,'https://tiki.vn/aff/guong-dung-go','full length standing mirror with light pine wood frame',true),
    ('Rèm sáo gỗ cản nắng','bedroom','japandi',650000,'https://tiki.vn/aff/rem-sao-go','natural light wood horizontal blinds covering window',true),
    ('Đệm lót ngồi bệt bằng cói','bedroom','japandi',120000,'https://shopee.vn/aff/dem-ngoi-coi','round woven tatami floor cushion seat',true),
    ('Tranh nghệ thuật Wabi Sabi','bedroom','japandi',210000,'https://tiki.vn/aff/tranh-wabi-sabi','abstract textured wabi sabi wall art in light wood frame',true)
)
insert into products (name_vi, room_type, theme, price_vnd, affiliate_link, ai_description, is_active)
select s.name_vi, s.room_type, s.theme, s.price_vnd, s.affiliate_link, s.ai_description, s.is_active
from seed_data s
where not exists (
  select 1 from products p where p.affiliate_link = s.affiliate_link
);
