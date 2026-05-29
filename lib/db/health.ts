import "dotenv/config";

import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

async function checkConnection() {
  const { error } = await supabase.auth.getSession();

  if (error) {
    console.log("Supabase connection failed");
    console.log(error.message);
    return;
  }

  console.log("Supabase connected successfully");
}

checkConnection();