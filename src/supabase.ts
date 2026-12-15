import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
    "https://veidojgwlpqzvfrtursc.supabase.co",

  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZlaWRvamd3bHBxenZmcnR1cnNjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTczNTM0MjMsImV4cCI6MjExMjkyOTQyM30.oKoOW_MhKga9agruqG3mIAoZD5aiNmOsQdrp8pIzA08"
);
