import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://yttvyjyhwuyuoadqjwmd.supabase.co";
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl0dHZ5anlod3V5dW9hZHFqd21kIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA5NDUwNDIsImV4cCI6MjA4NjUyMTA0Mn0.-Qpfp5gldRZfn5jWQZHuBMS3_CF8WEMGJNIhai1wgfw";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);