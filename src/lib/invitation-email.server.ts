import { supabaseAdmin as admin } from "@/integrations/supabase/client.server";
import { invitationRedirectUrl } from "./invitation-email";

export type InvitationEmailResult = {
  sent: boolean;
  reason: "" | "not_published" | "has_account" | "unavailable";
};

/**
 * Emails the invited person a link to create their account. The role itself is never in the
 * link: it is applied on the server once they sign in with the invited address.
 */
export async function sendInvitationEmail(email: string): Promise<InvitationEmailResult> {
  try {
    const result = await admin.auth.admin.inviteUserByEmail(email, {
      redirectTo: invitationRedirectUrl(process.env["APP_URL"]),
    });
    if (result.error) {
      if (result.error.code === "email_exists" || result.error.code === "user_already_exists")
        return { sent: false, reason: "has_account" };
      throw result.error;
    }
    return { sent: true, reason: "" };
  } catch (error) {
    console.error("[invitation] email unavailable", error instanceof Error ? error.message : error);
    return { sent: false, reason: "unavailable" };
  }
}
