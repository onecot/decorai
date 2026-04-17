# SYSTEM CONTEXT: DECORAI MVP DATABASE SCHEMA (SUPABASE/POSTGRESQL)
You are an expert Full-stack developer assisting in building the "Decorai" MVP using ReactJS and Supabase.
Follow this relational schema strictly for all database operations, API edge functions, and UI data-fetching code.

## 1. SQL Schema (PostgreSQL)

### Table: `profiles`
Extends Supabase Auth metadata.
```sql
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text unique not null,
  display_name text,
  role text default 'user' check (role in ('user', 'admin')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

### Table: `products`
Curated affiliate furniture items.
```sql
create table products (
  id uuid default gen_random_uuid() primary key,
  name_vi text not null,
  room_type text not null, -- e.g., 'living_room', 'bedroom'
  theme text not null,     -- e.g., 'japandi', 'indochine'
  price_vnd bigint not null,
  affiliate_link text not null,
  ai_description text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now())
);
```

### Table: `designs`
Storage for AI generation history.
```sql
create table designs (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references profiles(id) on delete cascade not null,
  original_image_url text not null,
  generated_image_url text not null,
  room_type text not null,
  theme text not null,
  color_palette text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
```

### Table: `design_products` (Junction Table)
Links specific designs to the recommended products (Many-to-Many).
```sql
create table design_products (
  design_id uuid references designs(id) on delete cascade not null,
  product_id uuid references products(id) on delete cascade not null,
  primary key (design_id, product_id)
);
```

## 2. TypeScript Interfaces

```typescript
export type RoomType = 'living_room' | 'bedroom' | 'workspace';
export type ThemeType = 'japandi' | 'korean_cozy' | 'indochine' | 'modern_minimalist';

export interface Profile {
  id: string;
  email: string;
  display_name: string;
  role: 'user' | 'admin';
}

export interface Product {
  id: string;
  name_vi: string;
  room_type: string;
  theme: string;
  price_vnd: number;
  affiliate_link: string;
  ai_description: string;
  is_active: boolean;
}

export interface Design {
  id: string;
  user_id: string;
  original_image_url: string;
  generated_image_url: string;
  room_type: RoomType;
  theme: ThemeType;
  color_palette: string;
  created_at: string;
}
```

## 3. Row Level Security (RLS) Logic
- `profiles`: Users can read/write only their own profile.
- `products`: Everyone can read `is_active` products. Only admins can write.
- `designs`: Users can read/write only their own design history.
- `design_products`: Users can read/write only if the associated `design_id` belongs to them.
```

### Một số lưu ý quan trọng khi triển khai Supabase:

1.  **Storage:** Supabase cung cấp 1GB miễn phí. Bạn nên tạo 2 "Buckets" là `original-images` và `generated-images`. Hãy thiết lập chính sách bảo mật (Policy) để user chỉ có thể upload vào thư mục mang tên `uid` của chính họ.
2.  **Edge Functions:** Nếu sau này bạn muốn chạy logic Python trực tiếp trên Supabase, bạn có thể tìm hiểu về Edge Functions, nhưng trong giai đoạn MVP này, việc giữ logic AI trên Kaggle/Colab và gọi qua API vẫn là phương án tiết kiệm nhất.
3.  **Realtime:** Supabase hỗ trợ tính năng Realtime. Bạn có thể dùng nó để thông báo cho Frontend ngay khi AI hoàn thành việc vẽ ảnh mà không cần bắt user phải đợi (polling).