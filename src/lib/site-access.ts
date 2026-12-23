import { redirect } from "@tanstack/react-router";

import { supabase } from "@/integrations/supabase/client";
import { getInvestorContext, type InvestorContext } from "@/lib/investor.functions";
import { isCurrentPreviewHost } from "@/lib/preview-host";

/**
 * Site-wide gate. On the published site, the presentation is private: it opens
 * only for an investor who arrived through their personalized link, or for a
 * signed-in Nizek admin. On Lovable preview hosts, reviewers can view the
 * presentation without signing in so they can use the comment toolbar.
 */
export async function requireSiteAccess(href: string): Promise<InvestorContext | null> {
  const investor = await getInvestorContext();
  if (investor) return investor;

  if (isCurrentPreviewHost()) return null;

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw redirect({ to: "/login", search: { next: href } });
  }

  const { data: isAdmin } = await supabase.rpc("has_role", {
    _user_id: data.user.id,
    _role: "admin",
  });
  if (!isAdmin) {
    throw redirect({ to: "/login", search: { next: href } });
  }

  return null;
}
