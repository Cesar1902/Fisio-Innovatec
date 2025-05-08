import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zjpmiylyqpcknfboscqp.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqcG1peWx5cXBja25mYm9zY3FwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDUyOTYwNjQsImV4cCI6MjA2MDg3MjA2NH0.LVo_cPQ1xqXwaR3MaEB3GqmkMzKQFfUCH6tdfOKXnbM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);