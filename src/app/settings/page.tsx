import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SettingsClient from "./settings-client";

export default async function SettingsPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return (
      <div className="min-h-screen bg-[#080808] text-white flex items-center justify-center p-6">
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#111] p-6">
          <h1 className="text-xl font-semibold">Setup required</h1>
          <p className="mt-2 text-sm text-[#aaa]">Configure Supabase environment variables to use settings.</p>
        </div>
      </div>
    );
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <SettingsClient email={user.email ?? ""} name={(user.user_metadata?.full_name as string) || ""} />;
}
