import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://aqafyzniqgjsxiwlegmp.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFxYWZ5em5pcWdqc3hpd2xlZ21wIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM5MjU3NTUsImV4cCI6MjA4OTUwMTc1NX0.-L6NA7MmcLAYxV7AGsqdxBbgqIPgtFEPD67mXzHSaH0';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
