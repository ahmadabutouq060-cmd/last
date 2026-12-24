import { describe, expect, it } from "vitest";
import { testDoctorProvisioningSafetyError } from "../../scripts/seed-test-doctors-safety.mjs";

const safeStagingEnv = {
  DENTBRIDGE_ENVIRONMENT: "staging",
  DENTBRIDGE_CONFIRM_TEST_DOCTOR_PROVISIONING: "STAGING_ONLY",
  DENTBRIDGE_EXPECTED_PROJECT_REF: "staging-project",
  DOCTOR_UNIVERSITY_ID: "university-fixture",
  SUPABASE_URL: "https://staging-project.supabase.co",
};

describe("test doctor provisioning safety", () => {
  it("requires an explicit staging environment and confirmation", () => {
    expect(testDoctorProvisioningSafetyError({})).toMatch(/staging/i);
    expect(
      testDoctorProvisioningSafetyError({
        ...safeStagingEnv,
        DENTBRIDGE_CONFIRM_TEST_DOCTOR_PROVISIONING: undefined,
      }),
    ).toMatch(/confirmation/i);
  });

  it("requires an explicit university and matching HTTPS Supabase project ref", () => {
    expect(
      testDoctorProvisioningSafetyError({
        ...safeStagingEnv,
        DOCTOR_UNIVERSITY_ID: undefined,
      }),
    ).toMatch(/DOCTOR_UNIVERSITY_ID/);
    expect(
      testDoctorProvisioningSafetyError({
        ...safeStagingEnv,
        DENTBRIDGE_EXPECTED_PROJECT_REF: "different-project",
      }),
    ).toMatch(/project.ref/i);
    expect(
      testDoctorProvisioningSafetyError({
        ...safeStagingEnv,
        SUPABASE_URL: "http://staging-project.supabase.co",
      }),
    ).toMatch(/HTTPS/i);
  });

  it("allows only a fully confirmed staging target", () => {
    expect(testDoctorProvisioningSafetyError(safeStagingEnv)).toBeNull();
  });
});
