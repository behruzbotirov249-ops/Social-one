alter table public.profiles
  add column full_name text check (char_length(full_name) <= 60),
  add column bio text check (char_length(bio) <= 160);
