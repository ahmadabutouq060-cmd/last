import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  queue: [] as { table: string; data: unknown; error: unknown }[],
  calls: [] as { table: string; operations: { name: string; args: unknown[] }[] }[],
  sendInvite: vi.fn(),
}));

vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    from(table: string) {
      const call = { table, operations: [] as { name: string; args: unknown[] }[] };
      db.calls.push(call);
      const take = () => {
        const idx = db.queue.findIndex((q) => q.table === table);
        if (idx === -1) throw new Error("Unexpected DB operation: " + table);
        const [item] = db.queue.splice(idx, 1);
        return { data: item!.data, error: item!.error };
      };
      const chain: Record<string, unknown> = {};
      for (const name of [
        "select",
        "eq",
        "is",
        "gt",
        "in",
        "order",
        "limit",
        "update",
        "insert",
        "upsert",
        "delete",
      ])
        chain[name] = (...args: unknown[]) => {
          call.operations.push({ name, args });
          return chain;
        };
      chain["maybeSingle"] = async () => take();
      chain["single"] = async () => take();
      chain["then"] = (resolve: (v: unknown) => unknown, reject: (e: unknown) => unknown) =>
        Promise.resolve().then(take).then(resolve, reject);
      return chain;
    },
  },
}));

vi.mock("@/lib/invitation-email.server", () => ({
  sendInvitationEmail: db.sendInvite,
}));

import {
  assertActive,
  inviteMember,
  joinUniversity,
  loadAccount,
  type Ctx,
} from "@/lib/account.server";
import { provisionAccount } from "@/lib/provision.server";

const row = (table: string, data: unknown, error: unknown = null) => ({ table, data, error });

function makeCtx(opts: { userId?: string; email?: string; isAdmin?: boolean } = {}): Ctx {
  const userId = opts.userId ?? "user-1";
  const email = opts.email ?? "student@example.edu";
  return {
    userId,
    supabase: {
      auth: {
        getUser: async () => ({
          data: {
            user: {
              id: userId,
              email,
              email_confirmed_at: "2026-12-22T00:00:00Z",
              user_metadata: { name: "Test User" },
            },
          },
          error: null,
        }),
      },
      rpc: async (fn: string) => ({
        data: fn === "has_role" ? Boolean(opts.isAdmin) : false,
        error: null,
      }),
    },
  } as unknown as Ctx;
}

beforeEach(() => {
  db.queue.length = 0;
  db.calls.length = 0;
  vi.clearAllMocks();
});

describe("assertActive", () => {
  it("allows an active account", async () => {
    db.queue.push(row("profiles", { status: "active" }));
    await expect(assertActive("user-1")).resolves.toBeUndefined();
  });

  it("rejects a suspended account", async () => {
    db.queue.push(row("profiles", { status: "suspended" }));
    await expect(assertActive("user-1")).rejects.toThrow("This account is suspended.");
  });

  it("fails closed when status cannot be verified", async () => {
    db.queue.push(row("profiles", null, { message: "database unavailable" }));
    await expect(assertActive("user-1")).rejects.toThrow("Could not verify your account status.");
  });

  it("fails closed when the profile is missing", async () => {
    db.queue.push(row("profiles", null));
    await expect(assertActive("user-1")).rejects.toThrow("Could not verify your account status.");
  });
});

describe("provisionAccount fail-closed behavior", () => {
  it("applies a pending super-admin invitation after the invited user verifies their email", async () => {
    const invitedUser = { id: "u-admin", email: "admin@example.edu", name: "Admin" };
    db.queue.push(
      row("profiles", null),
      row("role_invitations", [
        {
          id: "invite-admin",
          email: "admin@example.edu",
          role: "super_admin",
          university_id: "uni-1",
          invited_by: null,
          note: "Platform owner",
        },
      ]),
      row("profiles", null),
      row("profiles", {
        id: "u-admin",
        email: "admin@example.edu",
        status: "active",
        university_id: null,
      }),
      row("user_roles", [{ id: "student-role" }]),
      row("role_history", null),
      row("audit_logs", null),
      row("user_roles", [{ id: "admin-role" }]),
      row("role_history", null),
      row("user_roles", [{ id: "student-role" }]),
      row("role_history", null),
      row("profiles", null),
      row("role_invitations", null),
      row("audit_logs", null),
      row("profiles", null),
    );

    await expect(provisionAccount(invitedUser, { signIn: true })).resolves.toBe("active");

    const roleCalls = db.calls.filter((call) => call.table === "user_roles");
    expect(
      roleCalls[0]?.operations.find((operation) => operation.name === "upsert")?.args[0],
    ).toEqual({
      user_id: "u-admin",
      role: "student",
    });
    expect(
      roleCalls[1]?.operations.find((operation) => operation.name === "upsert")?.args[0],
    ).toEqual({
      user_id: "u-admin",
      role: "super_admin",
    });

    const inviteUpdate = db.calls.find(
      (call) =>
        call.table === "role_invitations" &&
        call.operations.some((operation) => operation.name === "update"),
    );
    expect(
      inviteUpdate?.operations.find((operation) => operation.name === "update")?.args[0],
    ).toEqual({
      accepted_by: "u-admin",
      accepted_at: expect.any(String),
    });
  });

  it("closes registration when platform_settings returns null", async () => {
    db.queue.push(
      row("profiles", null),
      row("role_invitations", []),
      row("platform_settings", null),
    );
    expect(
      await provisionAccount(
        { id: "u-new", email: "new@example.edu", name: "New" },
        { signIn: true },
      ),
    ).toBe("closed");
  });

  it("closes registration when platform_settings query errors", async () => {
    db.queue.push(
      row("profiles", null),
      row("role_invitations", []),
      row("platform_settings", null, { message: "boom" }),
    );
    expect(
      await provisionAccount(
        { id: "u-new", email: "new@example.edu", name: "New" },
        { signIn: true },
      ),
    ).toBe("closed");
  });

  it("closes registration when student_signup_open is false", async () => {
    db.queue.push(
      row("profiles", null),
      row("role_invitations", []),
      row("platform_settings", { student_signup_open: false }),
    );
    expect(
      await provisionAccount(
        { id: "u-new", email: "new@example.edu", name: "New" },
        { signIn: true },
      ),
    ).toBe("closed");
  });
});

describe("account.server hardening", () => {
  const activeProfile = {
    id: "user-1",
    email: "student@example.edu",
    status: "active",
    university_id: "uni-1",
  };

  it("throws in loadAccount when user_roles query errors", async () => {
    db.queue.push(
      row("profiles", activeProfile),
      row("role_invitations", []),
      row("profiles", activeProfile),
      row("user_roles", null, { message: "roles unavailable" }),
      row("universities", { id: "uni-1", name: "Test U" }),
      row("doctor_settings", null),
    );
    await expect(loadAccount(makeCtx())).rejects.toThrow("Could not load your account details");
  });

  it("throws in loadAccount when universities query errors", async () => {
    db.queue.push(
      row("profiles", activeProfile),
      row("role_invitations", []),
      row("profiles", activeProfile),
      row("user_roles", [{ role: "student" }]),
      row("universities", null, { message: "uni unavailable" }),
      row("doctor_settings", null),
    );
    await expect(loadAccount(makeCtx())).rejects.toThrow("Could not load your account details");
  });

  it("throws in loadAccount when doctor_settings query errors", async () => {
    db.queue.push(
      row("profiles", activeProfile),
      row("role_invitations", []),
      row("profiles", activeProfile),
      row("user_roles", [{ role: "doctor" }]),
      row("universities", { id: "uni-1", name: "Test U" }),
      row("doctor_settings", null, { message: "settings unavailable" }),
    );
    await expect(loadAccount(makeCtx())).rejects.toThrow("Could not load your account details");
  });

  it("does not disclose another university in inviteMember", async () => {
    db.queue.push(
      row("profiles", { university_id: "uni-1", status: "active" }),
      row("profiles", { id: "other-user", university_id: "uni-2" }),
    );
    await expect(
      inviteMember(makeCtx({ isAdmin: true }), "other@other.edu", "doctor"),
    ).rejects.toThrow("That email cannot be invited to this university.");
    expect(db.sendInvite).not.toHaveBeenCalled();
  });

  it("records an audit entry when a user joins a university", async () => {
    db.queue.push(
      row("universities", { id: "uni-1", name: "Test U" }),
      row("profiles", { university_id: null }),
      row("profiles", null),
      row("audit_logs", null),
    );
    const joined = await joinUniversity(makeCtx(), "abcd");
    expect(joined).toEqual({ id: "uni-1", name: "Test U" });
    const auditCall = db.calls.find((c) => c.table === "audit_logs");
    expect(auditCall).toBeDefined();
    expect(auditCall?.operations.find((o) => o.name === "insert")?.args[0]).toMatchObject({
      actor_id: "user-1",
      action: "university.joined",
      target_type: "university",
      target_id: "uni-1",
      target_label: "Test U",
    });
  });
});
